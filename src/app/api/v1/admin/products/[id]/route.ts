import { NextResponse } from 'next/server';
import { z } from 'zod';
import { and, eq } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { products, productTranslations } from '@/db/schema';
import { recordAuditLog, requireAdminApi } from '@/lib/security/auth';
import { createProductSnapshot, saveRevisionSnapshot } from '@/lib/cms/revisions';

const TranslationPatchSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  tagline: z.string().trim().min(2).max(240).optional(),
  overviewMd: z.string().trim().min(2).optional(),
  seoTitle: z.string().trim().max(160).optional(),
  seoDescription: z.string().trim().max(320).optional(),
});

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
  coverMediaId: z.number().int().positive().nullable().optional(),
  lang: z.enum(['id', 'en']).optional(),
  title: z.string().trim().min(2).max(120).optional(),
  tagline: z.string().trim().min(2).max(240).optional(),
  overviewMd: z.string().trim().min(2).optional(),
  seoTitle: z.string().trim().max(160).optional(),
  seoDescription: z.string().trim().max(320).optional(),
  translations: z
    .object({
      id: TranslationPatchSchema.optional(),
      en: TranslationPatchSchema.optional(),
    })
    .optional(),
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
      ...(d.coverMediaId !== undefined ? { coverMediaId: d.coverMediaId } : {}),
      updatedAt: now,
    })
    .where(eq(products.id, productId));

  const translationPatches: Array<{
    lang: 'id' | 'en';
    title?: string;
    tagline?: string;
    overviewMd?: string;
    seoTitle?: string;
    seoDescription?: string;
  }> = [];

  if (d.lang && (d.title || d.tagline || d.overviewMd || d.seoTitle || d.seoDescription)) {
    translationPatches.push({
      lang: d.lang,
      title: d.title,
      tagline: d.tagline,
      overviewMd: d.overviewMd,
      seoTitle: d.seoTitle,
      seoDescription: d.seoDescription,
    });
  }
  if (d.translations?.id) {
    translationPatches.push({ lang: 'id', ...d.translations.id });
  }
  if (d.translations?.en) {
    translationPatches.push({ lang: 'en', ...d.translations.en });
  }

  for (const tp of translationPatches) {
    if (!tp.title && !tp.tagline && !tp.overviewMd && !tp.seoTitle && !tp.seoDescription) continue;
    const existingTrans = await db
      .select()
      .from(productTranslations)
      .where(and(eq(productTranslations.productId, productId), eq(productTranslations.lang, tp.lang)))
      .get();

    if (existingTrans) {
      await db
        .update(productTranslations)
        .set({
          ...(tp.title !== undefined ? { title: tp.title } : {}),
          ...(tp.tagline !== undefined ? { tagline: tp.tagline } : {}),
          ...(tp.overviewMd !== undefined ? { overviewMd: tp.overviewMd } : {}),
          ...(tp.seoTitle !== undefined ? { seoTitle: tp.seoTitle } : {}),
          ...(tp.seoDescription !== undefined ? { seoDescription: tp.seoDescription } : {}),
        })
        .where(eq(productTranslations.id, existingTrans.id));
    } else {
      await db.insert(productTranslations).values({
        productId,
        lang: tp.lang,
        title: tp.title || existing.slug,
        tagline: tp.tagline || '',
        overviewMd: tp.overviewMd || '',
        seoTitle: tp.seoTitle || '',
        seoDescription: tp.seoDescription || '',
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
