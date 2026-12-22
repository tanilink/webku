import { NextResponse } from 'next/server';
import { z } from 'zod';
import { and, eq } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { redirects } from '@/db/schema';
import { recordAuditLog, requireAdminApi } from '@/lib/security/auth';

const RedirectSchema = z.object({
  sourcePath: z.string().trim().startsWith('/'),
  targetPath: z.string().trim().min(1),
  statusCode: z.number().int().refine((v) => v === 301 || v === 302).default(301),
});

export async function GET(req: Request) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'content:read');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }
  const items = await db.select().from(redirects).all();
  return NextResponse.json({ redirects: items });
}

export async function POST(req: Request) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'seo:manage');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }
  const body = await req.json().catch(() => null);
  const parsed = RedirectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: { code: 'VALIDATION_ERROR', details: parsed.error.flatten() } }, { status: 400 });
  }

  if (parsed.data.sourcePath === parsed.data.targetPath) {
    return NextResponse.json(
      { error: { code: 'REDIRECT_LOOP', message: 'Source path dan Target path tidak boleh sama.' } },
      { status: 400 },
    );
  }

  // Clean up any stale reverse rule (targetPath -> sourcePath) to prevent 2-hop loops
  await db
    .delete(redirects)
    .where(and(eq(redirects.sourcePath, parsed.data.targetPath), eq(redirects.targetPath, parsed.data.sourcePath)));

  await db
    .insert(redirects)
    .values({ ...parsed.data, isActive: true })
    .onConflictDoUpdate({
      target: redirects.sourcePath,
      set: { targetPath: parsed.data.targetPath, statusCode: parsed.data.statusCode, isActive: true },
    });

  await recordAuditLog(db, {
    actorUserId: auth.admin.userId,
    action: 'UPSERT_REDIRECT',
    entityType: 'redirect',
    entityId: parsed.data.sourcePath,
    ipHash: auth.ipHash,
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function DELETE(req: Request) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'seo:manage');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }
  const id = Number(new URL(req.url).searchParams.get('id'));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: { code: 'BAD_ID', message: 'Invalid id' } }, { status: 400 });
  }
  await db.delete(redirects).where(eq(redirects.id, id));
  return NextResponse.json({ ok: true });
}
