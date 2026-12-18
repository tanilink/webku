import { NextResponse } from 'next/server';
import { z } from 'zod';
import { desc, eq } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { authors, contentTags, journalArticles, journalTranslations, mediaAssets, tags } from '@/db/schema';
import { recordAuditLog, requireAdminApi } from '@/lib/security/auth';
import { createArticleSnapshot, saveRevisionSnapshot } from '@/lib/cms/revisions';
import { isSafeMediaUrl, resolveOrCreateMediaId } from '@/lib/cms/media';
import { syncArticleTags } from '@/lib/cms/journal-tags';
import { revalidatePublicContent } from '@/lib/cms/revalidate';
import { convertCloudDownloadUrl } from '@/lib/cms/download-links';

const ArticleUpsertSchema = z.object({
  slug: z.string().trim().min(2).max(100).regex(/^[a-z0-9-]+$/),
  category: z.enum(['technology', 'tutorials', 'engineering', 'umkm', 'stories', 'innovation', 'updates']),
  workflowState: z.enum(['draft', 'scheduled', 'published', 'archived']).default('draft'),
  audioEnabled: z.boolean().default(false),
  coverMediaId: z.number().int().positive().nullable().optional(),
  coverUrl: z.string().trim().nullable().optional(),
  pdfUrl: z.string().trim().nullable().optional(),
  epubUrl: z.string().trim().nullable().optional(),
  tags: z.array(z.string().trim().min(1)).max(12).optional(),
  titleId: z.string().trim().min(2).max(180),
  excerptId: z.string().trim().min(2).max(400),
  bodyMdId: z.string().trim().min(5),
  titleEn: z.string().trim().optional(),
  excerptEn: z.string().trim().optional(),
  bodyMdEn: z.string().trim().optional(),
  readingMinutes: z.number().int().min(1).max(180).default(5),
  seoTitleId: z.string().trim().max(160).optional(),
  seoDescId: z.string().trim().max(320).optional(),
  seoTitleEn: z.string().trim().max(160).optional(),
  seoDescEn: z.string().trim().max(320).optional(),
});

export async function GET(req: Request) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'content:read');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }

  const [rows, trans, allMedia, tagRows] = await Promise.all([
    db.select().from(journalArticles).orderBy(desc(journalArticles.updatedAt)).all(),
    db.select().from(journalTranslations).all(),
    db.select({ id: mediaAssets.id, publicUrl: mediaAssets.publicUrl, altId: mediaAssets.altId, altEn: mediaAssets.altEn }).from(mediaAssets).all(),
    db
      .select({ entityType: contentTags.entityType, entityId: contentTags.entityId, slug: tags.slug })
      .from(contentTags)
      .innerJoin(tags, eq(contentTags.tagId, tags.id))
      .all(),
  ]);

  const mediaMap = new Map(allMedia.map((m) => [m.id, m]));

  const items = rows.map((a) => ({
    ...a,
    coverUrl: a.coverMediaId ? (mediaMap.get(a.coverMediaId)?.publicUrl ?? null) : null,
    tags: tagRows.filter((tl) => tl.entityType === 'article' && tl.entityId === a.id).map((tl) => tl.slug),
    translations: {
      id: trans.find((t) => t.articleId === a.id && t.lang === 'id') ?? null,
      en: trans.find((t) => t.articleId === a.id && t.lang === 'en') ?? null,
    },
  }));

  return NextResponse.json({ items, media: allMedia });
}

export async function POST(req: Request) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'content:write');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }

  const body = await req.json().catch(() => null);
  const parsed = ArticleUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: 'VALIDATION_ERROR', message: 'Data artikel belum valid.', details: parsed.error.flatten() } },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const now = new Date().toISOString();

  for (const docUrl of [d.pdfUrl, d.epubUrl]) {
    if (docUrl && docUrl.trim() && !isSafeMediaUrl(docUrl)) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'URL lampiran PDF/EPUB harus diawali / atau https://' } },
        { status: 400 },
      );
    }
  }

  let coverMediaId: number | null | undefined;
  try {
    coverMediaId = await resolveOrCreateMediaId(db, {
      mediaId: d.coverMediaId,
      url: d.coverUrl,
      altText: `${d.titleId} — cover`,
      altEn: `${d.titleEn || d.titleId} — cover`,
      userId: auth.admin.userId,
    });
  } catch (err) {
    return NextResponse.json(
      { error: { code: 'VALIDATION_ERROR', message: (err as Error).message } },
      { status: 400 },
    );
  }

  let author = await db.select().from(authors).get();
  if (!author) {
    const ins = await db
      .insert(authors)
      .values({
        slug: 'mas-ansor',
        name: 'Mas Ansor',
        roleIdText: 'Android & Web Artisan',
        roleEnText: 'Android & Web Artisan',
        bioId: 'Pengembang teknologi Ansor.studio',
        bioEn: 'Developer at Ansor.studio',
      })
      .returning();
    author = ins[0];
  }

  const normalizedPdfUrl = d.pdfUrl?.trim() ? convertCloudDownloadUrl(d.pdfUrl).url : null;
  const normalizedEpubUrl = d.epubUrl?.trim() ? convertCloudDownloadUrl(d.epubUrl).url : null;

  await db
    .insert(journalArticles)
    .values({
      slug: d.slug,
      category: d.category,
      authorId: author.id,
      coverMediaId: coverMediaId ?? null,
      audioEnabled: d.audioEnabled,
      pdfUrl: normalizedPdfUrl,
      epubUrl: normalizedEpubUrl,
      workflowState: d.workflowState,
      publishedAt: d.workflowState === 'published' ? now : null,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: journalArticles.slug,
      set: {
        category: d.category,
        ...(coverMediaId !== undefined ? { coverMediaId } : {}),
        audioEnabled: d.audioEnabled,
        ...(d.pdfUrl !== undefined ? { pdfUrl: normalizedPdfUrl } : {}),
        ...(d.epubUrl !== undefined ? { epubUrl: normalizedEpubUrl } : {}),
        workflowState: d.workflowState,
        publishedAt: d.workflowState === 'published' ? now : undefined,
        updatedAt: now,
      },
    });

  const artRow = await db.select().from(journalArticles).where(eq(journalArticles.slug, d.slug)).get();
  if (!artRow) {
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message: 'Failed saving article' } }, { status: 500 });
  }

  const enTitle = d.titleEn?.trim() || d.titleId;
  const enExcerpt = d.excerptEn?.trim() || d.excerptId;
  const enBody = d.bodyMdEn?.trim() || d.bodyMdId;

  for (const [lang, title, excerpt, bodyMd, seoTitle, seoDesc] of [
    ['id', d.titleId, d.excerptId, d.bodyMdId, d.seoTitleId, d.seoDescId] as const,
    ['en', enTitle, enExcerpt, enBody, d.seoTitleEn, d.seoDescEn] as const,
  ]) {
    const finalSeoTitle = seoTitle?.trim() || `${title} — Jurnal Ansor.studio`;
    const finalSeoDesc = seoDesc?.trim() || excerpt;
    await db
      .insert(journalTranslations)
      .values({
        articleId: artRow.id,
        lang,
        title,
        excerpt,
        bodyMd,
        readingMinutes: d.readingMinutes,
        seoTitle: finalSeoTitle,
        seoDescription: finalSeoDesc,
      })
      .onConflictDoUpdate({
        target: [journalTranslations.articleId, journalTranslations.lang],
        set: {
          title,
          excerpt,
          bodyMd,
          readingMinutes: d.readingMinutes,
          seoTitle: finalSeoTitle,
          seoDescription: finalSeoDesc,
        },
      });
  }

  await syncArticleTags(db, artRow.id, d.tags);

  const snap = await createArticleSnapshot(db, artRow.id);
  await saveRevisionSnapshot(db, {
    entityType: 'article',
    entityId: artRow.id,
    snapshot: snap,
    authorId: auth.admin.userId,
    note: 'Saved via Admin CMS',
  });
  await recordAuditLog(db, {
    actorUserId: auth.admin.userId,
    action: 'UPSERT_ARTICLE',
    entityType: 'article',
    entityId: artRow.id,
    diff: { slug: d.slug, state: d.workflowState },
    ipHash: auth.ipHash,
  });

  revalidatePublicContent();
  return NextResponse.json({ ok: true, id: artRow.id }, { status: 201 });
}
