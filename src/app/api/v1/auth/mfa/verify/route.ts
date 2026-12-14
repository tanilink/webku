import { NextResponse } from 'next/server';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { adminSessions, adminUsers } from '@/db/schema';
import {
  decryptSecret,
  sha256Hex,
  verifyTotpCode,
  constantTimeEqual,
} from '@/lib/security/crypto';
import {
  createAdminSession,
  recordAuditLog,
  resolveSessionFromToken,
  SESSION_COOKIE_NAME,
  SESSION_TTL_MS,
} from '@/lib/security/auth';
import { checkRateLimit, getClientIp, hashIpAddress } from '@/lib/security/rate-limit';

const VerifySchema = z.object({
  code: z.string().trim().min(6).max(24),
});

export async function POST(req: Request) {
  const db = await getDb();
  const ip = getClientIp(req.headers);
  const ipHash = await hashIpAddress(ip);

  const cookieHeader = req.headers.get('cookie') || '';
  const match = cookieHeader
    .split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${SESSION_COOKIE_NAME}=`));
  const rawToken = match ? decodeURIComponent(match.split('=').slice(1).join('=')) : undefined;

  const session = await resolveSessionFromToken(db, rawToken);
  if (!session) {
    return NextResponse.json(
      { error: { code: 'UNAUTHORIZED', message: 'Sesi tantangan tidak valid atau kedaluwarsa' } },
      { status: 401 },
    );
  }

  const limit = await checkRateLimit(db, `mfa:${ipHash}:${session.userId}`, 5, 15 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: { code: 'RATE_LIMITED', message: 'Terlalu banyak percobaan MFA' } },
      { status: 429 },
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = VerifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: 'VALIDATION_ERROR', message: 'Kode OTP tidak valid' } },
      { status: 400 },
    );
  }

  const user = await db.select().from(adminUsers).where(eq(adminUsers.id, session.userId)).get();
  if (!user || !user.mfaSecretEnc) {
    return NextResponse.json(
      { error: { code: 'MFA_NOT_CONFIGURED', message: 'MFA belum dikonfigurasi' } },
      { status: 400 },
    );
  }

  const masterKey = process.env.MFA_ENCRYPTION_KEY || process.env.AUTH_SESSION_SECRET || 'ansor-dev-mfa-key';
  const secretBase32 = await decryptSecret(user.mfaSecretEnc, masterKey);

  let verified = await verifyTotpCode(secretBase32, parsed.data.code);
  let usedBackupIdx = -1;
  let backupHashes: string[] = [];

  if (!verified && user.backupCodesHashJson) {
    backupHashes = JSON.parse(user.backupCodesHashJson) as string[];
    const candidateHash = await sha256Hex(parsed.data.code.toUpperCase());
    usedBackupIdx = backupHashes.findIndex((h) => constantTimeEqual(h, candidateHash));
    if (usedBackupIdx >= 0) verified = true;
  }

  if (!verified) {
    await recordAuditLog(db, {
      actorUserId: user.id,
      action: 'MFA_FAILED',
      entityType: 'auth',
      entityId: user.id,
      ipHash,
    });
    return NextResponse.json(
      { error: { code: 'INVALID_OTP', message: 'Kode MFA salah' } },
      { status: 401 },
    );
  }

  if (usedBackupIdx >= 0) {
    backupHashes.splice(usedBackupIdx, 1);
    await db
      .update(adminUsers)
      .set({ backupCodesHashJson: JSON.stringify(backupHashes) })
      .where(eq(adminUsers.id, user.id));
  }

  // Rotate challenge session into a full MFA-verified session
  await db.delete(adminSessions).where(eq(adminSessions.id, session.sessionIdHash));
  const fullSession = await createAdminSession(
    db,
    user.id,
    true,
    ip,
    req.headers.get('user-agent') || 'unknown',
  );

  await db
    .update(adminUsers)
    .set({ mfaEnabled: true, lastLoginAt: new Date().toISOString() })
    .where(eq(adminUsers.id, user.id));

  await recordAuditLog(db, {
    actorUserId: user.id,
    action: 'MFA_VERIFIED',
    entityType: 'auth',
    entityId: user.id,
    ipHash,
  });

  const res = NextResponse.json({
    ok: true,
    user: { id: user.id, email: user.email, displayName: user.displayName, role: session.role },
  });
  const isHttps = req.url.startsWith('https://') || req.headers.get('x-forwarded-proto') === 'https';
  res.cookies.set(SESSION_COOKIE_NAME, fullSession.rawToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    path: '/',
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
  return res;
}
