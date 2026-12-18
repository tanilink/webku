import { NextResponse } from 'next/server';
import { z } from 'zod';
import { and, eq, ne } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { contentTags, journalArticles, journalTranslations, redirects } from '@/db/schema';
import { recordAuditLog, requireAdminApi } from '@/lib/security/auth';
import { createArticleSnapshot, saveRevisionSnapshot } from '@/lib/cms/revisions';
import { isSafeMediaUrl, resolveOrCreateMediaId } from '@/lib/cms/media';
import { syncArticleTags } from '@/lib/cms/journal-tags';
import { revalidatePublicContent } from '@/lib/cms/revalidate';
import { convertCloudDownloadUrl } from '@/lib/cms/download-links';

const UpdateArticleSchema = z.object({
  slug: z.string().trim().min(2).max(100).regex(/^[a-z0-9-]+$/).optional(),
  category: z.enum(['technology', 'tutorials', 'engineering', 'umkm', 'stories', 'innovation', 'updates']).optional(),
  workflowState: z.enum(['draft', 'scheduled', 'published', 'archived']).optional(),
  audioEnabled: z.boolean().optional(),
  coverMediaId: z.number().int().positive().nullable().optional(),
  coverUrl: z.string().trim().nullable().optional(),
  pdfUrl: z.string().trim().nullable().optional(),
  epubUrl: z.string().trim().nullable().optional(),
  tags: z.array(z.string().trim().min(1)).max(12).optional(),
  readingMinutes: z.number().int().min(1).max(180).optional(),
  titleId: z.string().trim().min(2).max(180).optional(),
  excerptId: z.string().trim().min(2).max(400).optional(),
  bodyMdId: z.string().trim().min(5).optional(),
  seoTitleId: z.string().trim().max(160).optional(),
  seoDescId: z.string().trim().max(320).optional(),
  titleEn: z.string().trim().optional(),
  excerptEn: z.string().trim().optional(),
  bodyMdEn: z.string().trim().optional(),
  seoTitleEn: z.string().trim().max(160).optional(),
  seoDescEn: z.string().trim().max(320).optional(),
  revisionNote: z.string().trim().max(160).optional(),
});

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'content:write');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }

  const { id } = await context.params;
  const articleId = Number(id);
  if (!Number.isInteger(articleId) || articleId <= 0) {
    return NextResponse.json({ error: { code: 'BAD_ID', message: 'Invalid article id' } }, { status: 400 });
  }

  const existing = await db.select().from(journalArticles).where(eq(journalArticles.id, articleId)).get();
  if (!existing) {
    return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Article not found' } }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const parsed = UpdateArticleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: 'VALIDATION_ERROR', message: 'Data update artikel tidak valid.', details: parsed.error.flatten() } },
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

  if (d.slug && d.slug !== existing.slug) {
    const conflict = await db
      .select({ id: journalArticles.id })
      .from(journalArticles)
      .where(and(eq(journalArticles.slug, d.slug), ne(journalArticles.id, articleId)))
      .get();
    if (conflict) {
      return NextResponse.json({ error: { code: 'SLUG_CONFLICT', message: 'Slug artikel sudah dipakai.' } }, { status: 409 });
    }
  }

  let nextCoverMediaId: number | null | undefined;
  try {
    nextCoverMediaId = await resolveOrCreateMediaId(db, {
      mediaId: d.coverMediaId,
      url: d.coverUrl,
      altText: `${d.titleId || existing.slug} — cover`,
      altEn: `${d.titleEn || d.titleId || existing.slug} — cover`,
      userId: auth.admin.userId,
    });
  } catch (err) {
    return NextResponse.json(
      { error: { code: 'VALIDATION_ERROR', message: (err as Error).message } },
      { status: 400 },
    );
  }

  if (d.slug && d.slug !== existing.slug && existing.workflowState === 'published') {
    for (const lang of ['id', 'en'] as const) {
      await db
        .insert(redirects)
        .values({
          sourcePath: `/${lang}/journal/${existing.slug}`,
          targetPath: `/${lang}/journal/${d.slug}`,
          statusCode: 301,
          isActive: true,
        })
        .onConflictDoUpdate({
          target: redirects.sourcePath,
          set: { targetPath: `/${lang}/journal/${d.slug}`, isActive: true },
        });
    }
  }

  const normalizedPdfUrl =
    d.pdfUrl === undefined ? undefined : d.pdfUrl?.trim() ? convertCloudDownloadUrl(d.pdfUrl).url : null;
  const normalizedEpubUrl =
    d.epubUrl === undefined ? undefined : d.epubUrl?.trim() ? convertCloudDownloadUrl(d.epubUrl).url : null;

  await db
    .update(journalArticles)
    .set({
      ...(d.slug !== undefined ? { slug: d.slug } : {}),
      ...(d.category !== undefined ? { category: d.category } : {}),
      ...(d.workflowState !== undefined ? { workflowState: d.workflowState } : {}),
      ...(d.audioEnabled !== undefined ? { audioEnabled: d.audioEnabled } : {}),
      ...(nextCoverMediaId !== undefined ? { coverMediaId: nextCoverMediaId } : {}),
      ...(normalizedPdfUrl !== undefined ? { pdfUrl: normalizedPdfUrl } : {}),
      ...(normalizedEpubUrl !== undefined ? { epubUrl: normalizedEpubUrl } : {}),
      ...(d.workflowState === 'published' && !existing.publishedAt ? { publishedAt: now } : {}),
      updatedAt: now,
    })
    .where(eq(journalArticles.id, articleId));

  const idFields = {
    ...(d.titleId !== undefined ? { title: d.titleId } : {}),
    ...(d.excerptId !== undefined ? { excerpt: d.excerptId } : {}),
    ...(d.bodyMdId !== undefined ? { bodyMd: d.bodyMdId } : {}),
    ...(d.readingMinutes !== undefined ? { readingMinutes: d.readingMinutes } : {}),
    ...(d.seoTitleId !== undefined ? { seoTitle: d.seoTitleId } : {}),
    ...(d.seoDescId !== undefined ? { seoDescription: d.seoDescId } : {}),
  };

  if (Object.keys(idFields).length > 0) {
    const existingIdTrans = await db
      .select()
      .from(journalTranslations)
      .where(and(eq(journalTranslations.articleId, articleId), eq(journalTranslations.lang, 'id')))
      .get();
    if (existingIdTrans) {
      await db
        .update(journalTranslations)
        .set(idFields)
        .where(and(eq(journalTranslations.articleId, articleId), eq(journalTranslations.lang, 'id')));
    } else if (d.titleId && d.excerptId && d.bodyMdId) {
      await db.insert(journalTranslations).values({
        articleId,
        lang: 'id',
        title: d.titleId,
        excerpt: d.excerptId,
        bodyMd: d.bodyMdId,
        readingMinutes: d.readingMinutes ?? 5,
        seoTitle: d.seoTitleId || `${d.titleId} — Jurnal Ansor.studio`,
        seoDescription: d.seoDescId || d.excerptId,
      });
    }
  }

  const enFields = {
    ...(d.titleEn !== undefined && d.titleEn !== '' ? { title: d.titleEn } : {}),
    ...(d.excerptEn !== undefined && d.excerptEn !== '' ? { excerpt: d.excerptEn } : {}),
    ...(d.bodyMdEn !== undefined && d.bodyMdEn !== '' ? { bodyMd: d.bodyMdEn } : {}),
    ...(d.readingMinutes !== undefined ? { readingMinutes: d.readingMinutes } : {}),
    ...(d.seoTitleEn !== undefined ? { seoTitle: d.seoTitleEn } : {}),
    ...(d.seoDescEn !== undefined ? { seoDescription: d.seoDescEn } : {}),
  };

  if (Object.keys(enFields).length > 0) {
    const existingEnTrans = await db
      .select()
      .from(journalTranslations)
      .where(and(eq(journalTranslations.articleId, articleId), eq(journalTranslations.lang, 'en')))
      .get();
    if (existingEnTrans) {
      await db
        .update(journalTranslations)
        .set(enFields)
        .where(and(eq(journalTranslations.articleId, articleId), eq(journalTranslations.lang, 'en')));
    } else if (d.titleEn || d.titleId) {
      const title = d.titleEn || d.titleId || existing.slug;
      const excerpt = d.excerptEn || d.excerptId || title;
      const bodyMd = d.bodyMdEn || d.bodyMdId || excerpt;
      await db.insert(journalTranslations).values({
        articleId,
        lang: 'en',
        title,
        excerpt,
        bodyMd,
        readingMinutes: d.readingMinutes ?? 5,
        seoTitle: d.seoTitleEn || `${title} — Ansor.studio`,
        seoDescription: d.seoDescEn || excerpt,
      });
    }
  }

  await syncArticleTags(db, articleId, d.tags);

  const snapshot = await createArticleSnapshot(db, articleId);
  const versionNum = await saveRevisionSnapshot(db, {
    entityType: 'article',
    entityId: articleId,
    snapshot,
    authorId: auth.admin.userId,
    note: d.revisionNote || 'Updated via Admin CMS',
  });

  await recordAuditLog(db, {
    actorUserId: auth.admin.userId,
    action: 'UPDATE_ARTICLE',
    entityType: 'article',
    entityId: articleId,
    diff: { slug: d.slug ?? existing.slug, state: d.workflowState ?? existing.workflowState },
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
  const articleId = Number(id);
  if (!Number.isInteger(articleId) || articleId <= 0) {
    return NextResponse.json({ error: { code: 'BAD_ID', message: 'Invalid article id' } }, { status: 400 });
  }

  const existing = await db.select().from(journalArticles).where(eq(journalArticles.id, articleId)).get();
  if (!existing) {
    return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Article not found' } }, { status: 404 });
  }

  await db
    .delete(contentTags)
    .where(and(eq(contentTags.entityType, 'article'), eq(contentTags.entityId, articleId)));
  await db.delete(journalArticles).where(eq(journalArticles.id, articleId));

  await recordAuditLog(db, {
    actorUserId: auth.admin.userId,
    action: 'DELETE_ARTICLE',
    entityType: 'article',
    entityId: articleId,
    diff: { slug: existing.slug },
    ipHash: auth.ipHash,
  });

  revalidatePublicContent();
  return NextResponse.json({ ok: true });
}
