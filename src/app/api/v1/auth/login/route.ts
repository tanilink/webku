import { NextResponse } from 'next/server';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { adminUsers, roles } from '@/db/schema';
import { verifyPassword } from '@/lib/security/crypto';
import {
  createAdminSession,
  recordAuditLog,
  SESSION_COOKIE_NAME,
  SESSION_TTL_MS,
  CHALLENGE_TTL_MS,
} from '@/lib/security/auth';
import {
  checkRateLimit,
  clearRateLimit,
  getClientIp,
  hashIpAddress,
  isRateLimitBlocked,
} from '@/lib/security/rate-limit';

const LoginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(6).max(200),
});

export async function POST(req: Request) {
  const db = await getDb();
  const ip = getClientIp(req.headers);
  const ipHash = await hashIpAddress(ip);

  const body = await req.json().catch(() => null);
  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: 'VALIDATION_ERROR', message: 'Email atau kata sandi tidak valid' } },
      { status: 400 },
    );
  }

  const email = parsed.data.email.toLowerCase();
  const limitKey = `login-fail:${ipHash}:${email}`;
  if (await isRateLimitBlocked(db, limitKey, 5)) {
    return NextResponse.json(
      { error: { code: 'RATE_LIMITED', message: 'Terlalu banyak percobaan login. Tunggu 15 menit.' } },
      { status: 429 },
    );
  }

  const user = await db
    .select({
      id: adminUsers.id,
      email: adminUsers.email,
      displayName: adminUsers.displayName,
      passwordHash: adminUsers.passwordHash,
      mfaEnabled: adminUsers.mfaEnabled,
      isActive: adminUsers.isActive,
      roleSlug: roles.slug,
    })
    .from(adminUsers)
    .innerJoin(roles, eq(adminUsers.roleId, roles.id))
    .where(eq(adminUsers.email, email))
    .get();

  const passwordValid = user ? await verifyPassword(parsed.data.password, user.passwordHash) : false;
  if (!user || !user.isActive || !passwordValid) {
    await checkRateLimit(db, limitKey, 5, 15 * 60_000);
    await recordAuditLog(db, {
      actorUserId: user?.id ?? null,
      action: 'LOGIN_FAILED',
      entityType: 'auth',
      entityId: email,
      ipHash,
    });
    return NextResponse.json(
      { error: { code: 'INVALID_CREDENTIALS', message: 'Email atau kata sandi salah' } },
      { status: 401 },
    );
  }

  await clearRateLimit(db, limitKey);

  // If MFA is enabled, issue an unverified challenge session (cannot access /api/v1/admin/* until MFA passes)
  const mfaVerified = !user.mfaEnabled;
  const session = await createAdminSession(
    db,
    user.id,
    mfaVerified,
    ip,
    req.headers.get('user-agent') || 'unknown',
  );

  if (mfaVerified) {
    await db
      .update(adminUsers)
      .set({ lastLoginAt: new Date().toISOString() })
      .where(eq(adminUsers.id, user.id));
  }

  await recordAuditLog(db, {
    actorUserId: user.id,
    action: user.mfaEnabled ? 'LOGIN_MFA_CHALLENGE' : 'LOGIN_SUCCESS',
    entityType: 'auth',
    entityId: user.id,
    ipHash,
  });

  const res = NextResponse.json({
    ok: true,
    mfaRequired: user.mfaEnabled,
    user: mfaVerified
      ? { id: user.id, email: user.email, displayName: user.displayName, role: user.roleSlug }
      : null,
  });

  const isHttps = req.url.startsWith('https://') || req.headers.get('x-forwarded-proto') === 'https';
  res.cookies.set(SESSION_COOKIE_NAME, session.rawToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    path: '/',
    maxAge: Math.floor((mfaVerified ? SESSION_TTL_MS : CHALLENGE_TTL_MS) / 1000),
  });

  return res;
}
