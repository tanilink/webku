import { NextResponse } from 'next/server';
import { z } from 'zod';
import { asc, desc, eq } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { mediaAssets, productCategories, productMedia, products, productTranslations } from '@/db/schema';
import { recordAuditLog, requireAdminApi } from '@/lib/security/auth';
import { createProductSnapshot, saveRevisionSnapshot } from '@/lib/cms/revisions';
import { isSafeMediaUrl, resolveOrCreateMediaId, syncProductScreenshots } from '@/lib/cms/media';
import { revalidatePublicContent } from '@/lib/cms/revalidate';
import { convertCloudDownloadUrl } from '@/lib/cms/download-links';
import publicApks from '@/generated/public-apks.json';

const FaqItemSchema = z.object({ q: z.string().trim().min(1), a: z.string().trim().min(1) });
const ScreenshotSchema = z.object({
  url: z.string().trim().min(1),
  altId: z.string().trim().max(200).optional(),
  altEn: z.string().trim().max(200).optional(),
});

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
  repoUrl: z.string().trim().nullable().optional(),
  coverMediaId: z.number().int().positive().nullable().optional(),
  iconMediaId: z.number().int().positive().nullable().optional(),
  coverUrl: z.string().trim().nullable().optional(),
  iconUrl: z.string().trim().nullable().optional(),
  screenshots: z.array(ScreenshotSchema).max(20).optional(),
  pricingLabelId: z.string().trim().max(120).optional(),
  pricingLabelEn: z.string().trim().max(120).optional(),
  titleId: z.string().trim().min(2).max(120),
  taglineId: z.string().trim().min(2).max(240),
  overviewId: z.string().trim().min(2),
  problemId: z.string().trim().optional(),
  featuresId: z.array(z.string().trim().min(1)).optional(),
  benefitsId: z.array(z.string().trim().min(1)).optional(),
  workflowId: z.string().trim().optional(),
  architectureId: z.string().trim().optional(),
  caseStudyId: z.string().trim().optional(),
  docsId: z.string().trim().optional(),
  changelogId: z.string().trim().optional(),
  faqId: z.array(FaqItemSchema).optional(),
  titleEn: z.string().trim().optional(),
  taglineEn: z.string().trim().optional(),
  overviewEn: z.string().trim().optional(),
  problemEn: z.string().trim().optional(),
  featuresEn: z.array(z.string().trim().min(1)).optional(),
  benefitsEn: z.array(z.string().trim().min(1)).optional(),
  workflowEn: z.string().trim().optional(),
  architectureEn: z.string().trim().optional(),
  caseStudyEn: z.string().trim().optional(),
  docsEn: z.string().trim().optional(),
  changelogEn: z.string().trim().optional(),
  faqEn: z.array(FaqItemSchema).optional(),
  seoTitleId: z.string().trim().optional(),
  seoDescId: z.string().trim().optional(),
  seoTitleEn: z.string().trim().optional(),
  seoDescEn: z.string().trim().optional(),
});

export async function GET(req: Request) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'content:read');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }

  const [rows, cats, trans, allMedia, prodMediaRows] = await Promise.all([
    db.select().from(products).orderBy(desc(products.updatedAt)).all(),
    db.select().from(productCategories).all(),
    db.select().from(productTranslations).all(),
    db.select({ id: mediaAssets.id, publicUrl: mediaAssets.publicUrl, altId: mediaAssets.altId, altEn: mediaAssets.altEn }).from(mediaAssets).all(),
    db.select().from(productMedia).where(eq(productMedia.kind, 'screenshot')).orderBy(asc(productMedia.sortOrder)).all(),
  ]);
  const catMap = new Map(cats.map((c) => [c.id, c]));
  const mediaMap = new Map(allMedia.map((m) => [m.id, m]));

  const items = rows.map((p) => {
    const pTrans = trans.filter((t) => t.productId === p.id);
    const idT = pTrans.find((t) => t.lang === 'id');
    const enT = pTrans.find((t) => t.lang === 'en');
    const screenshots = prodMediaRows
      .filter((pm) => pm.productId === p.id)
      .map((pm) => {
        const m = mediaMap.get(pm.mediaId);
        return m
          ? { mediaId: m.id, url: m.publicUrl, altId: m.altId, altEn: m.altEn, sortOrder: pm.sortOrder }
          : null;
      })
      .filter(Boolean);
    return {
      ...p,
      techStack: JSON.parse(p.techStackJson || '[]'),
      pricing: p.pricingJson ? JSON.parse(p.pricingJson) : null,
      coverUrl: p.coverMediaId ? (mediaMap.get(p.coverMediaId)?.publicUrl ?? null) : null,
      iconUrl: p.iconMediaId ? (mediaMap.get(p.iconMediaId)?.publicUrl ?? null) : null,
      screenshots,
      categoryName: catMap.get(p.categoryId)?.nameId ?? '',
      translations: { id: idT ?? null, en: enT ?? null },
    };
  });

  return NextResponse.json({ items, categories: cats, media: allMedia, publicApks });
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

  if (d.screenshots?.some((s) => s.url.trim() && !isSafeMediaUrl(s.url))) {
    return NextResponse.json(
      { error: { code: 'INVALID_MEDIA', message: 'URL screenshot harus diawali / atau https://' } },
      { status: 400 },
    );
  }

  let coverMediaId: number | null | undefined;
  let iconMediaId: number | null | undefined;
  try {
    coverMediaId = await resolveOrCreateMediaId(db, {
      mediaId: d.coverMediaId,
      url: d.coverUrl,
      altText: d.titleId,
      userId: auth.admin.userId,
    });
    iconMediaId = await resolveOrCreateMediaId(db, {
      mediaId: d.iconMediaId,
      url: d.iconUrl,
      altText: `${d.titleId} icon`,
      userId: auth.admin.userId,
    });
  } catch (err) {
    return NextResponse.json({ error: { code: 'INVALID_MEDIA', message: (err as Error).message } }, { status: 400 });
  }

  const pricingJson =
    d.pricingLabelId || d.pricingLabelEn
      ? JSON.stringify({ model: 'custom', labelId: d.pricingLabelId || d.pricingLabelEn, labelEn: d.pricingLabelEn || d.pricingLabelId })
      : null;

  const normalizedDownloadUrl = d.downloadUrl ? convertCloudDownloadUrl(d.downloadUrl).url || null : null;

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
      pricingJson,
      techStackJson: JSON.stringify(d.techStack),
      downloadUrl: normalizedDownloadUrl,
      externalUrl: d.externalUrl ?? null,
      repoUrl: d.repoUrl ?? null,
      coverMediaId: coverMediaId ?? null,
      iconMediaId: iconMediaId ?? null,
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
      problemMd: d.problemId || '',
      featuresJson: JSON.stringify(d.featuresId || []),
      benefitsJson: JSON.stringify(d.benefitsId || []),
      workflowMd: d.workflowId || '',
      architectureMd: d.architectureId || '',
      caseStudyMd: d.caseStudyId || '',
      docsMd: d.docsId || '',
      changelogMd: d.changelogId || '',
      faqJson: JSON.stringify(d.faqId || []),
      seoTitle: d.seoTitleId || `${d.titleId} — Ansor.studio`,
      seoDescription: d.seoDescId || d.taglineId,
    },
    {
      productId,
      lang: 'en',
      title: d.titleEn || d.titleId,
      tagline: d.taglineEn || d.taglineId,
      overviewMd: d.overviewEn || d.overviewId,
      problemMd: d.problemEn || d.problemId || '',
      featuresJson: JSON.stringify(d.featuresEn || d.featuresId || []),
      benefitsJson: JSON.stringify(d.benefitsEn || d.benefitsId || []),
      workflowMd: d.workflowEn || d.workflowId || '',
      architectureMd: d.architectureEn || d.architectureId || '',
      caseStudyMd: d.caseStudyEn || d.caseStudyId || '',
      docsMd: d.docsEn || d.docsId || '',
      changelogMd: d.changelogEn || d.changelogId || '',
      faqJson: JSON.stringify(d.faqEn || d.faqId || []),
      seoTitle: d.seoTitleEn || `${d.titleEn || d.titleId} — Ansor.studio`,
      seoDescription: d.seoDescEn || d.taglineEn || d.taglineId,
    },
  ]);

  await syncProductScreenshots(db, {
    productId,
    screenshots: d.screenshots,
    productTitle: d.titleId,
    userId: auth.admin.userId,
  });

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

  revalidatePublicContent();
  return NextResponse.json({ ok: true, id: productId }, { status: 201 });
}
