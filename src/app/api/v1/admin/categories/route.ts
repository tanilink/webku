import { NextResponse } from 'next/server';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { productCategories } from '@/db/schema';
import { recordAuditLog, requireAdminApi } from '@/lib/security/auth';

const CategorySchema = z.object({
  slug: z.string().trim().min(2).max(60).regex(/^[a-z0-9-]+$/),
  sortOrder: z.number().int().default(0),
  nameId: z.string().trim().min(2).max(100),
  nameEn: z.string().trim().min(2).max(100),
  descId: z.string().trim().max(240).default(''),
  descEn: z.string().trim().max(240).default(''),
});

export async function GET(req: Request) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'content:read');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }
  const items = await db.select().from(productCategories).orderBy(productCategories.sortOrder).all();
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'content:write');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }

  const body = await req.json().catch(() => null);
  const parsed = CategorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: { code: 'VALIDATION_ERROR', details: parsed.error.flatten() } }, { status: 400 });
  }

  const existing = await db.select().from(productCategories).where(eq(productCategories.slug, parsed.data.slug)).get();
  if (existing) {
    return NextResponse.json({ error: { code: 'CONFLICT', message: 'Category slug already exists' } }, { status: 409 });
  }

  const inserted = await db.insert(productCategories).values(parsed.data).returning({ id: productCategories.id });
  await recordAuditLog(db, {
    actorUserId: auth.admin.userId,
    action: 'CREATE_CATEGORY',
    entityType: 'category',
    entityId: inserted[0].id,
    ipHash: auth.ipHash,
  });

  return NextResponse.json({ ok: true, id: inserted[0].id }, { status: 201 });
}
