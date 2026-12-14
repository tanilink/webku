import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { adminUsers } from '@/db/schema';
import {
  encryptSecret,
  generateTotpSecret,
  randomBytes,
  sha256Hex,
  toHex,
} from '@/lib/security/crypto';
import { recordAuditLog, requireAdminApi } from '@/lib/security/auth';

export async function POST(req: Request) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'content:read');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }

  const secretBase32 = generateTotpSecret();
  const masterKey = process.env.MFA_ENCRYPTION_KEY || process.env.AUTH_SESSION_SECRET || 'ansor-dev-mfa-key';
  const enc = await encryptSecret(secretBase32, masterKey);

  // Generate 6 single-use recovery backup codes
  const plainBackupCodes: string[] = [];
  const hashedBackupCodes: string[] = [];
  for (let i = 0; i < 6; i++) {
    const code = toHex(randomBytes(4)).toUpperCase();
    plainBackupCodes.push(code);
    hashedBackupCodes.push(await sha256Hex(code));
  }

  await db
    .update(adminUsers)
    .set({
      mfaSecretEnc: enc,
      backupCodesHashJson: JSON.stringify(hashedBackupCodes),
      mfaEnabled: true,
    })
    .where(eq(adminUsers.id, auth.admin.userId));

  await recordAuditLog(db, {
    actorUserId: auth.admin.userId,
    action: 'MFA_ENABLED',
    entityType: 'auth',
    entityId: auth.admin.userId,
    ipHash: auth.ipHash,
  });

  const otpauthUri = `otpauth://totp/AnsorStudio:${encodeURIComponent(auth.admin.email)}?secret=${secretBase32}&issuer=AnsorStudio`;

  return NextResponse.json({
    ok: true,
    secretBase32,
    otpauthUri,
    backupCodes: plainBackupCodes,
  });
}
