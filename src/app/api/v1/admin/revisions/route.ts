import { NextResponse } from 'next/server';
import { z } from 'zod';
import { and, desc, eq } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { contentRevisions } from '@/db/schema';
import { recordAuditLog, requireAdminApi } from '@/lib/security/auth';
import { rollbackProductToRevision } from '@/lib/cms/revisions';

export async function GET(req: Request) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'content:read');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }

  const { searchParams } = new URL(req.url);
  const entityType = searchParams.get('entityType');
  const entityId = Number(searchParams.get('entityId'));

  if (entityType && Number.isInteger(entityId) && entityId > 0) {
    const items = await db
      .select()
      .from(contentRevisions)
      .where(and(eq(contentRevisions.entityType, entityType), eq(contentRevisions.entityId, entityId)))
      .orderBy(desc(contentRevisions.versionNum))
      .all();
    return NextResponse.json({ items });
  }

  const items = await db.select().from(contentRevisions).orderBy(desc(contentRevisions.id)).limit(50).all();
  return NextResponse.json({ items });
}

const RollbackSchema = z.object({
  revisionId: z.number().int().positive(),
});

export async function POST(req: Request) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'content:publish');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }

  const body = await req.json().catch(() => null);
  const parsed = RollbackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: { code: 'VALIDATION_ERROR', details: parsed.error.flatten() } }, { status: 400 });
  }

  const ok = await rollbackProductToRevision(db, parsed.data.revisionId, auth.admin.userId);
  if (!ok) {
    return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Revision not found or unsupported type' } }, { status: 404 });
  }

  await recordAuditLog(db, {
    actorUserId: auth.admin.userId,
    action: 'ROLLBACK_REVISION',
    entityType: 'revision',
    entityId: parsed.data.revisionId,
    ipHash: auth.ipHash,
  });

  return NextResponse.json({ ok: true });
}
