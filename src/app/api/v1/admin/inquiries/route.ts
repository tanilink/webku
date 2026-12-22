import { NextResponse } from 'next/server';
import { z } from 'zod';
import { desc, eq } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { inquiries } from '@/db/schema';
import { recordAuditLog, requireAdminApi } from '@/lib/security/auth';

const UpdateInquirySchema = z.object({
  id: z.number().int().positive(),
  status: z.enum(['new', 'contacted', 'archived']),
});

export async function GET(req: Request) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'inquiries:read');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }
  const items = await db.select().from(inquiries).orderBy(desc(inquiries.id)).all();
  return NextResponse.json({ items });
}

export async function PATCH(req: Request) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'inquiries:manage');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }
  const body = await req.json().catch(() => null);
  const parsed = UpdateInquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: { code: 'VALIDATION_ERROR', details: parsed.error.flatten() } }, { status: 400 });
  }
  await db.update(inquiries).set({ status: parsed.data.status }).where(eq(inquiries.id, parsed.data.id));

  await recordAuditLog(db, {
    actorUserId: auth.admin.userId,
    action: 'UPDATE_INQUIRY_STATUS',
    entityType: 'inquiry',
    entityId: parsed.data.id,
    diff: { status: parsed.data.status },
    ipHash: auth.ipHash,
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'inquiries:manage');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }
  const id = Number(new URL(req.url).searchParams.get('id'));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: { code: 'BAD_ID', message: 'ID inquiry tidak valid' } }, { status: 400 });
  }
  const existing = await db.select().from(inquiries).where(eq(inquiries.id, id)).get();
  if (!existing) {
    return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Inquiry tidak ditemukan' } }, { status: 404 });
  }
  await db.delete(inquiries).where(eq(inquiries.id, id));
  await recordAuditLog(db, {
    actorUserId: auth.admin.userId,
    action: 'DELETE_INQUIRY',
    entityType: 'inquiry',
    entityId: id,
    diff: { email: existing.email },
    ipHash: auth.ipHash,
  });
  return NextResponse.json({ ok: true });
}
