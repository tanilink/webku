import { NextResponse } from 'next/server';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { adminUsers, roles } from '@/db/schema';
import { hashPassword } from '@/lib/security/crypto';
import { recordAuditLog, requireAdminApi } from '@/lib/security/auth';

const CreateUserSchema = z.object({
  email: z.string().trim().email(),
  displayName: z.string().trim().min(2).max(80),
  password: z.string().min(10).max(200),
  roleSlug: z.enum(['super_admin', 'editor', 'viewer']),
});

export async function GET(req: Request) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'users:manage');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }

  const users = await db
    .select({
      id: adminUsers.id,
      email: adminUsers.email,
      displayName: adminUsers.displayName,
      mfaEnabled: adminUsers.mfaEnabled,
      isActive: adminUsers.isActive,
      lastLoginAt: adminUsers.lastLoginAt,
      roleSlug: roles.slug,
    })
    .from(adminUsers)
    .innerJoin(roles, eq(adminUsers.roleId, roles.id))
    .all();

  return NextResponse.json({ items: users });
}

export async function POST(req: Request) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'users:manage');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }

  const body = await req.json().catch(() => null);
  const parsed = CreateUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: { code: 'VALIDATION_ERROR', details: parsed.error.flatten() } }, { status: 400 });
  }

  const role = await db.select().from(roles).where(eq(roles.slug, parsed.data.roleSlug)).get();
  if (!role) return NextResponse.json({ error: { code: 'BAD_ROLE', message: 'Invalid role' } }, { status: 400 });

  const email = parsed.data.email.toLowerCase();
  const existing = await db.select().from(adminUsers).where(eq(adminUsers.email, email)).get();
  if (existing) {
    return NextResponse.json({ error: { code: 'CONFLICT', message: 'User already exists' } }, { status: 409 });
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const inserted = await db
    .insert(adminUsers)
    .values({
      email,
      displayName: parsed.data.displayName,
      passwordHash,
      roleId: role.id,
      mfaEnabled: false,
      isActive: true,
      createdAt: new Date().toISOString(),
    })
    .returning({ id: adminUsers.id });

  await recordAuditLog(db, {
    actorUserId: auth.admin.userId,
    action: 'CREATE_ADMIN_USER',
    entityType: 'user',
    entityId: inserted[0].id,
    diff: { email, role: parsed.data.roleSlug },
    ipHash: auth.ipHash,
  });

  return NextResponse.json({ ok: true, id: inserted[0].id }, { status: 201 });
}
