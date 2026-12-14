import { NextResponse } from 'next/server';
import { z } from 'zod';
import { desc } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { publishingSchedules } from '@/db/schema';
import { recordAuditLog, requireAdminApi } from '@/lib/security/auth';
import { processDueSchedules } from '@/lib/cms/revisions';

const ScheduleSchema = z.object({
  entityType: z.enum(['product', 'service', 'article']),
  entityId: z.number().int().positive(),
  targetState: z.enum(['published', 'archived']),
  scheduledFor: z.string().min(10),
});

export async function GET(req: Request) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'content:read');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }
  const executed = await processDueSchedules(db);
  const items = await db.select().from(publishingSchedules).orderBy(desc(publishingSchedules.id)).all();
  return NextResponse.json({ items, executed });
}

export async function POST(req: Request) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'content:publish');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }

  const body = await req.json().catch(() => null);
  const parsed = ScheduleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: { code: 'VALIDATION_ERROR', details: parsed.error.flatten() } }, { status: 400 });
  }

  const inserted = await db
    .insert(publishingSchedules)
    .values({ ...parsed.data, status: 'pending' })
    .returning();

  await recordAuditLog(db, {
    actorUserId: auth.admin.userId,
    action: 'SCHEDULE_PUBLISH',
    entityType: parsed.data.entityType,
    entityId: parsed.data.entityId,
    diff: parsed.data,
    ipHash: auth.ipHash,
  });

  return NextResponse.json({ ok: true, schedule: inserted[0] }, { status: 201 });
}
