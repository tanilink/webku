import { NextResponse } from 'next/server';
import { z } from 'zod';
import { and, eq } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { products, productTranslations } from '@/db/schema';
import { recordAuditLog, requireAdminApi } from '@/lib/security/auth';
import { createProductSnapshot, saveRevisionSnapshot } from '@/lib/cms/revisions';

const UpdateProductSchema = z.object({
  categoryId: z.number().int().positive().optional(),
  status: z.enum(['live', 'development', 'maintenance', 'experimental', 'discontinued', 'beta']).optional(),
  workflowState: z.enum(['draft', 'scheduled', 'published', 'archived']).optional(),
  isFeatured: z.boolean().optional(),
  version: z.string().trim().max(30).optional(),
  packageSize: z.string().trim().max(40).optional(),
  techStack: z.array(z.string().trim().min(1)).optional(),
  downloadUrl: z.string().trim().nullable().optional(),
  externalUrl: z.string().trim().nullable().optional(),
  lang: z.enum(['id', 'en']).optional(),
  title: z.string().trim().min(2).max(120).optional(),
  tagline: z.string().trim().min(2).max(240).optional(),
  overviewMd: z.string().trim().min(2).optional(),
  seoTitle: z.string().trim().max(160).optional(),
  seoDescription: z.string().trim().max(320).optional(),
  revisionNote: z.string().trim().max(160).optional(),
});

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'content:write');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }

  const { id } = await context.params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json({ error: { code: 'BAD_ID', message: 'Invalid product id' } }, { status: 400 });
  }

  const existing = await db.select().from(products).where(eq(products.id, productId)).get();
  if (!existing) {
    return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Product not found' } }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const parsed = UpdateProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: 'VALIDATION_ERROR', message: 'Invalid update payload', details: parsed.error.flatten() } },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const now = new Date().toISOString();

  await db
    .update(products)
    .set({
      ...(d.categoryId !== undefined ? { categoryId: d.categoryId } : {}),
      ...(d.status !== undefined ? { status: d.status } : {}),
      ...(d.workflowState !== undefined
        ? {
            workflowState: d.workflowState,
            publishedAt: d.workflowState === 'published' && !existing.publishedAt ? now : existing.publishedAt,
          }
        : {}),
      ...(d.isFeatured !== undefined ? { isFeatured: d.isFeatured } : {}),
      ...(d.version !== undefined ? { version: d.version } : {}),
      ...(d.packageSize !== undefined ? { packageSize: d.packageSize } : {}),
      ...(d.techStack !== undefined ? { techStackJson: JSON.stringify(d.techStack) } : {}),
      ...(d.downloadUrl !== undefined ? { downloadUrl: d.downloadUrl } : {}),
      ...(d.externalUrl !== undefined ? { externalUrl: d.externalUrl } : {}),
      updatedAt: now,
    })
    .where(eq(products.id, productId));

  if (d.lang && (d.title || d.tagline || d.overviewMd || d.seoTitle || d.seoDescription)) {
    const existingTrans = await db
      .select()
      .from(productTranslations)
      .where(and(eq(productTranslations.productId, productId), eq(productTranslations.lang, d.lang)))
      .get();

    if (existingTrans) {
      await db
        .update(productTranslations)
        .set({
          ...(d.title !== undefined ? { title: d.title } : {}),
          ...(d.tagline !== undefined ? { tagline: d.tagline } : {}),
          ...(d.overviewMd !== undefined ? { overviewMd: d.overviewMd } : {}),
          ...(d.seoTitle !== undefined ? { seoTitle: d.seoTitle } : {}),
          ...(d.seoDescription !== undefined ? { seoDescription: d.seoDescription } : {}),
        })
        .where(eq(productTranslations.id, existingTrans.id));
    } else {
      await db.insert(productTranslations).values({
        productId,
        lang: d.lang,
        title: d.title || existing.slug,
        tagline: d.tagline || '',
        overviewMd: d.overviewMd || '',
        seoTitle: d.seoTitle || '',
        seoDescription: d.seoDescription || '',
      });
    }
  }

  const snapshot = await createProductSnapshot(db, productId);
  const versionNum = await saveRevisionSnapshot(db, {
    entityType: 'product',
    entityId: productId,
    snapshot,
    authorId: auth.admin.userId,
    note: d.revisionNote || 'Updated via Admin CMS',
  });

  await recordAuditLog(db, {
    actorUserId: auth.admin.userId,
    action: 'UPDATE_PRODUCT',
    entityType: 'product',
    entityId: productId,
    diff: d,
    ipHash: auth.ipHash,
  });

  return NextResponse.json({ ok: true, versionNum });
}

export async function DELETE(req: Request, context: { params: Promise<{ id: string }> }) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'content:publish');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }

  const { id } = await context.params;
  const productId = Number(id);
  await db.delete(products).where(eq(products.id, productId));

  await recordAuditLog(db, {
    actorUserId: auth.admin.userId,
    action: 'DELETE_PRODUCT',
    entityType: 'product',
    entityId: productId,
    ipHash: auth.ipHash,
  });

  return NextResponse.json({ ok: true });
}
