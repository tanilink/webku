import { cookies, headers } from 'next/headers';
import { and, eq, gt } from 'drizzle-orm';
import type { DbInstance } from '@/db/client';
import { adminSessions, adminUsers, auditLogs, roles } from '@/db/schema';
import { randomBytes, sha256Hex, toBase64Url } from './crypto';
import { hasPermission, type Permission, type RoleSlug } from './rbac';
import { getClientIp, hashIpAddress } from './rate-limit';

export const SESSION_COOKIE_NAME = 'ansor_session';
export const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
export const CHALLENGE_TTL_MS = 10 * 60 * 1000; // 10 minutes for MFA verification

export interface AuthenticatedAdmin {
  sessionIdHash: string;
  userId: number;
  email: string;
  displayName: string;
  role: RoleSlug;
  mfaEnabled: boolean;
  mfaVerified: boolean;
}

export async function recordAuditLog(
  db: DbInstance,
  params: {
    actorUserId: number | null;
    action: string;
    entityType: string;
    entityId: string | number;
    diff?: unknown;
    ipHash: string;
  },
): Promise<void> {
  await db.insert(auditLogs).values({
    actorUserId: params.actorUserId,
    action: params.action,
    entityType: params.entityType,
    entityId: String(params.entityId),
    diffJson: params.diff !== undefined ? JSON.stringify(params.diff) : null,
    ipHash: params.ipHash,
    createdAt: new Date().toISOString(),
  });
}

export async function createAdminSession(
  db: DbInstance,
  userId: number,
  mfaVerified: boolean,
  ip: string,
  userAgent: string,
): Promise<{ rawToken: string; sessionIdHash: string; expiresAt: string }> {
  const rawToken = toBase64Url(randomBytes(32));
  const sessionIdHash = await sha256Hex(rawToken);
  const ttl = mfaVerified ? SESSION_TTL_MS : CHALLENGE_TTL_MS;
  const expiresAt = new Date(Date.now() + ttl).toISOString();
  const ipHash = await hashIpAddress(ip);

  await db.insert(adminSessions).values({
    id: sessionIdHash,
    userId,
    mfaVerified,
    ipHash,
    userAgent: userAgent.slice(0, 240),
    expiresAt,
    createdAt: new Date().toISOString(),
  });

  return { rawToken, sessionIdHash, expiresAt };
}

export async function resolveSessionFromToken(
  db: DbInstance,
  rawToken: string | undefined,
): Promise<AuthenticatedAdmin | null> {
  if (!rawToken || rawToken.length < 20) return null;
  const tokenHash = await sha256Hex(rawToken);
  const nowIso = new Date().toISOString();

  const row = await db
    .select({
      sessionIdHash: adminSessions.id,
      mfaVerified: adminSessions.mfaVerified,
      userId: adminUsers.id,
      email: adminUsers.email,
      displayName: adminUsers.displayName,
      isActive: adminUsers.isActive,
      mfaEnabled: adminUsers.mfaEnabled,
      roleSlug: roles.slug,
    })
    .from(adminSessions)
    .innerJoin(adminUsers, eq(adminSessions.userId, adminUsers.id))
    .innerJoin(roles, eq(adminUsers.roleId, roles.id))
    .where(and(eq(adminSessions.id, tokenHash), gt(adminSessions.expiresAt, nowIso)))
    .get();

  if (!row || !row.isActive) return null;

  return {
    sessionIdHash: row.sessionIdHash,
    userId: row.userId,
    email: row.email,
    displayName: row.displayName,
    role: row.roleSlug as RoleSlug,
    mfaEnabled: row.mfaEnabled,
    mfaVerified: row.mfaVerified,
  };
}

export async function getCurrentAdmin(db: DbInstance): Promise<AuthenticatedAdmin | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return resolveSessionFromToken(db, token);
}

/**
 * Verifies CSRF / Origin on state-changing requests.
 * Rejects mismatched Origin/Host headers on POST/PUT/PATCH/DELETE.
 */
export function verifyCsrfOrigin(reqHeaders: Headers): boolean {
  const origin = reqHeaders.get('origin');
  const host = reqHeaders.get('host');
  if (!origin || !host) return false;
  try {
    const parsedOrigin = new URL(origin);
    return parsedOrigin.host === host;
  } catch {
    return false;
  }
}

export async function requireAdminApi(
  db: DbInstance,
  req: Request,
  permission: Permission,
): Promise<
  | { ok: true; admin: AuthenticatedAdmin; ipHash: string }
  | { ok: false; status: 401 | 403; error: string }
> {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    const reqHeaders = req.headers ?? (await headers());
    if (reqHeaders.get('origin') && !verifyCsrfOrigin(reqHeaders)) {
      return { ok: false, status: 403, error: 'CSRF origin mismatch' };
    }
  }

  const cookieHeader = req.headers.get('cookie') || '';
  const match = cookieHeader
    .split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${SESSION_COOKIE_NAME}=`));
  const rawToken = match ? decodeURIComponent(match.split('=').slice(1).join('=')) : undefined;

  const admin = await resolveSessionFromToken(db, rawToken);
  if (!admin) {
    return { ok: false, status: 401, error: 'Authentication required' };
  }

  if (admin.mfaEnabled && !admin.mfaVerified) {
    return { ok: false, status: 401, error: 'MFA verification required' };
  }

  if (!hasPermission(admin.role, permission)) {
    return { ok: false, status: 403, error: `Forbidden: missing permission ${permission}` };
  }

  const ipHash = await hashIpAddress(getClientIp(req.headers));
  return { ok: true, admin, ipHash };
}
