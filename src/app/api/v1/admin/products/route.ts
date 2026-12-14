import { NextResponse } from 'next/server';
import { z } from 'zod';
import { desc, eq } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { productCategories, products, productTranslations } from '@/db/schema';
import { recordAuditLog, requireAdminApi } from '@/lib/security/auth';
import { createProductSnapshot, saveRevisionSnapshot } from '@/lib/cms/revisions';

const CreateProductSchema = z.object({
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/),
  categoryId: z.number().int().positive(),
  status: z.enum(['live', 'development', 'maintenance', 'experimental', 'discontinued', 'beta']).default('development'),
  workflowState: z.enum(['draft', 'scheduled', 'published', 'archived']).default('draft'),
  isFeatured: z.boolean().default(false),
  version: z.string().trim().max(30).default('1.0.0'),
  packageSize: z.string().trim().max(40).default(''),
  techStack: z.array(z.string().trim().min(1)).default([]),
  downloadUrl: z.string().trim().nullable().optional(),
  externalUrl: z.string().trim().nullable().optional(),
  titleId: z.string().trim().min(2).max(120),
  taglineId: z.string().trim().min(2).max(240),
  overviewId: z.string().trim().min(2),
  titleEn: z.string().trim().optional(),
  taglineEn: z.string().trim().optional(),
  overviewEn: z.string().trim().optional(),
  seoTitleId: z.string().trim().optional(),
  seoDescId: z.string().trim().optional(),
});

export async function GET(req: Request) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'content:read');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }

  const rows = await db.select().from(products).orderBy(desc(products.updatedAt)).all();
  const cats = await db.select().from(productCategories).all();
  const trans = await db.select().from(productTranslations).all();
  const catMap = new Map(cats.map((c) => [c.id, c]));

  const items = rows.map((p) => {
    const pTrans = trans.filter((t) => t.productId === p.id);
    const idT = pTrans.find((t) => t.lang === 'id');
    const enT = pTrans.find((t) => t.lang === 'en');
    return {
      ...p,
      techStack: JSON.parse(p.techStackJson || '[]'),
      categoryName: catMap.get(p.categoryId)?.nameId ?? '',
      translations: { id: idT ?? null, en: enT ?? null },
    };
  });

  return NextResponse.json({ items, categories: cats });
}

export async function POST(req: Request) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'content:write');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }

  const body = await req.json().catch(() => null);
  const parsed = CreateProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: 'VALIDATION_ERROR', message: 'Invalid product payload', details: parsed.error.flatten() } },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const existing = await db.select({ id: products.id }).from(products).where(eq(products.slug, d.slug)).get();
  if (existing) {
    return NextResponse.json({ error: { code: 'CONFLICT', message: 'Slug already exists' } }, { status: 409 });
  }

  const now = new Date().toISOString();
  const inserted = await db
    .insert(products)
    .values({
      slug: d.slug,
      categoryId: d.categoryId,
      status: d.status,
      workflowState: d.workflowState,
      isFeatured: d.isFeatured,
      version: d.version,
      packageSize: d.packageSize,
      techStackJson: JSON.stringify(d.techStack),
      downloadUrl: d.downloadUrl ?? null,
      externalUrl: d.externalUrl ?? null,
      publishedAt: d.workflowState === 'published' ? now : null,
      updatedAt: now,
    })
    .returning({ id: products.id });

  const productId = inserted[0].id;

  await db.insert(productTranslations).values([
    {
      productId,
      lang: 'id',
      title: d.titleId,
      tagline: d.taglineId,
      overviewMd: d.overviewId,
      seoTitle: d.seoTitleId || `${d.titleId} — Ansor.studio`,
      seoDescription: d.seoDescId || d.taglineId,
    },
    {
      productId,
      lang: 'en',
      title: d.titleEn || d.titleId,
      tagline: d.taglineEn || d.taglineId,
      overviewMd: d.overviewEn || d.overviewId,
      seoTitle: `${d.titleEn || d.titleId} — Ansor.studio`,
      seoDescription: d.taglineEn || d.taglineId,
    },
  ]);

  const snapshot = await createProductSnapshot(db, productId);
  await saveRevisionSnapshot(db, {
    entityType: 'product',
    entityId: productId,
    snapshot,
    authorId: auth.admin.userId,
    note: 'Created via Admin CMS',
  });

  await recordAuditLog(db, {
    actorUserId: auth.admin.userId,
    action: 'CREATE_PRODUCT',
    entityType: 'product',
    entityId: productId,
    diff: { slug: d.slug },
    ipHash: auth.ipHash,
  });

  return NextResponse.json({ ok: true, id: productId }, { status: 201 });
}
