import { NextResponse } from 'next/server';
import { z } from 'zod';
import { and, eq, ne } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { products, productTranslations, redirects } from '@/db/schema';
import { recordAuditLog, requireAdminApi } from '@/lib/security/auth';
import { createProductSnapshot, saveRevisionSnapshot } from '@/lib/cms/revisions';
import { isSafeMediaUrl, resolveOrCreateMediaId, syncProductScreenshots } from '@/lib/cms/media';
import { revalidatePublicContent } from '@/lib/cms/revalidate';
import { convertCloudDownloadUrl } from '@/lib/cms/download-links';

const FaqItemSchema = z.object({ q: z.string().trim().min(1), a: z.string().trim().min(1) });
const ScreenshotSchema = z.object({
  url: z.string().trim().min(1),
  altId: z.string().trim().max(200).optional(),
  altEn: z.string().trim().max(200).optional(),
});

const TranslationPatchSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  tagline: z.string().trim().min(2).max(240).optional(),
  overviewMd: z.string().trim().min(2).optional(),
  problemMd: z.string().trim().optional(),
  features: z.array(z.string().trim().min(1)).optional(),
  benefits: z.array(z.string().trim().min(1)).optional(),
  workflowMd: z.string().trim().optional(),
  architectureMd: z.string().trim().optional(),
  caseStudyMd: z.string().trim().optional(),
  docsMd: z.string().trim().optional(),
  changelogMd: z.string().trim().optional(),
  faq: z.array(FaqItemSchema).optional(),
  seoTitle: z.string().trim().max(160).optional(),
  seoDescription: z.string().trim().max(320).optional(),
});

const UpdateProductSchema = z.object({
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/).optional(),
  categoryId: z.number().int().positive().optional(),
  status: z.enum(['live', 'development', 'maintenance', 'experimental', 'discontinued', 'beta']).optional(),
  workflowState: z.enum(['draft', 'scheduled', 'published', 'archived']).optional(),
  isFeatured: z.boolean().optional(),
  popularityScore: z.number().int().min(0).max(1000).optional(),
  version: z.string().trim().max(30).optional(),
  packageSize: z.string().trim().max(40).optional(),
  pricingLabelId: z.string().trim().max(120).nullable().optional(),
  pricingLabelEn: z.string().trim().max(120).nullable().optional(),
  techStack: z.array(z.string().trim().min(1)).optional(),
  downloadUrl: z.string().trim().nullable().optional(),
  externalUrl: z.string().trim().nullable().optional(),
  repoUrl: z.string().trim().nullable().optional(),
  coverMediaId: z.number().int().positive().nullable().optional(),
  iconMediaId: z.number().int().positive().nullable().optional(),
  coverUrl: z.string().trim().nullable().optional(),
  iconUrl: z.string().trim().nullable().optional(),
  screenshots: z.array(ScreenshotSchema).max(20).optional(),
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

  if (d.slug && d.slug !== existing.slug) {
    const slugConflict = await db
      .select({ id: products.id })
      .from(products)
      .where(and(eq(products.slug, d.slug), ne(products.id, productId)))
      .get();
    if (slugConflict) {
      return NextResponse.json({ error: { code: 'CONFLICT', message: 'Slug already exists' } }, { status: 409 });
    }
    for (const lang of ['id', 'en']) {
      await db
        .insert(redirects)
        .values({
          sourcePath: `/${lang}/products/${existing.slug}`,
          targetPath: `/${lang}/products/${d.slug}`,
          statusCode: 301,
          isActive: true,
        })
        .onConflictDoUpdate({
          target: redirects.sourcePath,
          set: { targetPath: `/${lang}/products/${d.slug}`, statusCode: 301, isActive: true },
        });
    }
  }

  if (d.screenshots?.some((s) => s.url.trim() && !isSafeMediaUrl(s.url))) {
    return NextResponse.json(
      { error: { code: 'INVALID_MEDIA', message: 'URL screenshot harus diawali / atau https://' } },
      { status: 400 },
    );
  }

  let nextCoverId: number | null | undefined;
  let nextIconId: number | null | undefined;
  try {
    nextCoverId = await resolveOrCreateMediaId(db, {
      mediaId: d.coverMediaId,
      url: d.coverUrl,
      altText: d.translations?.id?.title || d.title || existing.slug,
      userId: auth.admin.userId,
    });
    nextIconId = await resolveOrCreateMediaId(db, {
      mediaId: d.iconMediaId,
      url: d.iconUrl,
      altText: `${d.translations?.id?.title || d.title || existing.slug} icon`,
      userId: auth.admin.userId,
    });
  } catch (err) {
    return NextResponse.json({ error: { code: 'INVALID_MEDIA', message: (err as Error).message } }, { status: 400 });
  }

  const nextPricingJson =
    d.pricingLabelId !== undefined || d.pricingLabelEn !== undefined
      ? d.pricingLabelId || d.pricingLabelEn
        ? JSON.stringify({
            model: 'custom',
            labelId: d.pricingLabelId || d.pricingLabelEn || '',
            labelEn: d.pricingLabelEn || d.pricingLabelId || '',
          })
        : null
      : undefined;

  const normalizedDownloadUrl =
    d.downloadUrl === undefined
      ? undefined
      : d.downloadUrl
        ? convertCloudDownloadUrl(d.downloadUrl).url || null
        : null;

  await db
    .update(products)
    .set({
      ...(d.slug !== undefined ? { slug: d.slug } : {}),
      ...(d.categoryId !== undefined ? { categoryId: d.categoryId } : {}),
      ...(d.status !== undefined ? { status: d.status } : {}),
      ...(d.workflowState !== undefined
        ? {
            workflowState: d.workflowState,
            publishedAt: d.workflowState === 'published' && !existing.publishedAt ? now : existing.publishedAt,
          }
        : {}),
      ...(d.isFeatured !== undefined ? { isFeatured: d.isFeatured } : {}),
      ...(d.popularityScore !== undefined ? { popularityScore: d.popularityScore } : {}),
      ...(d.version !== undefined ? { version: d.version } : {}),
      ...(d.packageSize !== undefined ? { packageSize: d.packageSize } : {}),
      ...(nextPricingJson !== undefined ? { pricingJson: nextPricingJson } : {}),
      ...(d.techStack !== undefined ? { techStackJson: JSON.stringify(d.techStack) } : {}),
      ...(normalizedDownloadUrl !== undefined ? { downloadUrl: normalizedDownloadUrl } : {}),
      ...(d.externalUrl !== undefined ? { externalUrl: d.externalUrl } : {}),
      ...(d.repoUrl !== undefined ? { repoUrl: d.repoUrl } : {}),
      ...(nextCoverId !== undefined ? { coverMediaId: nextCoverId } : {}),
      ...(nextIconId !== undefined ? { iconMediaId: nextIconId } : {}),
      updatedAt: now,
    })
    .where(eq(products.id, productId));

  type TranslationPatch = z.infer<typeof TranslationPatchSchema> & { lang: 'id' | 'en' };
  const translationPatches: TranslationPatch[] = [];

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
          ...(tp.problemMd !== undefined ? { problemMd: tp.problemMd } : {}),
          ...(tp.features !== undefined ? { featuresJson: JSON.stringify(tp.features) } : {}),
          ...(tp.benefits !== undefined ? { benefitsJson: JSON.stringify(tp.benefits) } : {}),
          ...(tp.workflowMd !== undefined ? { workflowMd: tp.workflowMd } : {}),
          ...(tp.architectureMd !== undefined ? { architectureMd: tp.architectureMd } : {}),
          ...(tp.caseStudyMd !== undefined ? { caseStudyMd: tp.caseStudyMd } : {}),
          ...(tp.docsMd !== undefined ? { docsMd: tp.docsMd } : {}),
          ...(tp.changelogMd !== undefined ? { changelogMd: tp.changelogMd } : {}),
          ...(tp.faq !== undefined ? { faqJson: JSON.stringify(tp.faq) } : {}),
          ...(tp.seoTitle !== undefined ? { seoTitle: tp.seoTitle } : {}),
          ...(tp.seoDescription !== undefined ? { seoDescription: tp.seoDescription } : {}),
        })
        .where(eq(productTranslations.id, existingTrans.id));
    } else {
      await db.insert(productTranslations).values({
        productId,
        lang: tp.lang,
        title: tp.title || d.slug || existing.slug,
        tagline: tp.tagline || '',
        overviewMd: tp.overviewMd || '',
        problemMd: tp.problemMd || '',
        featuresJson: JSON.stringify(tp.features || []),
        benefitsJson: JSON.stringify(tp.benefits || []),
        workflowMd: tp.workflowMd || '',
        architectureMd: tp.architectureMd || '',
        caseStudyMd: tp.caseStudyMd || '',
        docsMd: tp.docsMd || '',
        changelogMd: tp.changelogMd || '',
        faqJson: JSON.stringify(tp.faq || []),
        seoTitle: tp.seoTitle || '',
        seoDescription: tp.seoDescription || '',
      });
    }
  }

  await syncProductScreenshots(db, {
    productId,
    screenshots: d.screenshots,
    productTitle: d.translations?.id?.title || d.title || existing.slug,
    userId: auth.admin.userId,
  });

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

  revalidatePublicContent();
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

  revalidatePublicContent();
  return NextResponse.json({ ok: true });
}
