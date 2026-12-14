import { NextResponse } from 'next/server';
import { z } from 'zod';
import { desc, eq } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { authors, journalArticles, journalTranslations } from '@/db/schema';
import { recordAuditLog, requireAdminApi } from '@/lib/security/auth';
import { createArticleSnapshot, saveRevisionSnapshot } from '@/lib/cms/revisions';

const ArticleUpsertSchema = z.object({
  slug: z.string().trim().min(2).max(100).regex(/^[a-z0-9-]+$/),
  category: z.enum(['technology', 'tutorials', 'engineering', 'umkm', 'stories', 'innovation', 'updates']),
  workflowState: z.enum(['draft', 'scheduled', 'published', 'archived']).default('draft'),
  audioEnabled: z.boolean().default(false),
  titleId: z.string().trim().min(2).max(180),
  excerptId: z.string().trim().min(2).max(400),
  bodyMdId: z.string().trim().min(5),
  titleEn: z.string().trim().optional(),
  excerptEn: z.string().trim().optional(),
  bodyMdEn: z.string().trim().optional(),
  readingMinutes: z.number().int().min(1).max(180).default(5),
  seoTitleId: z.string().trim().optional(),
  seoDescId: z.string().trim().optional(),
});

export async function GET(req: Request) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'content:read');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }
  const rows = await db.select().from(journalArticles).orderBy(desc(journalArticles.updatedAt)).all();
  const trans = await db.select().from(journalTranslations).all();
  const items = rows.map((a) => ({
    ...a,
    translations: {
      id: trans.find((t) => t.articleId === a.id && t.lang === 'id') ?? null,
      en: trans.find((t) => t.articleId === a.id && t.lang === 'en') ?? null,
    },
  }));
  return NextResponse.json({ items });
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
    return NextResponse.json({ error: { code: 'VALIDATION_ERROR', details: parsed.error.flatten() } }, { status: 400 });
  }
  const d = parsed.data;
  const now = new Date().toISOString();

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

  await db
    .insert(journalArticles)
    .values({
      slug: d.slug,
      category: d.category,
      authorId: author.id,
      audioEnabled: d.audioEnabled,
      workflowState: d.workflowState,
      publishedAt: d.workflowState === 'published' ? now : null,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: journalArticles.slug,
      set: {
        category: d.category,
        audioEnabled: d.audioEnabled,
        workflowState: d.workflowState,
        publishedAt: d.workflowState === 'published' ? now : undefined,
        updatedAt: now,
      },
    });

  const artRow = await db.select().from(journalArticles).where(eq(journalArticles.slug, d.slug)).get();
  if (!artRow) return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message: 'Failed' } }, { status: 500 });

  for (const [lang, title, excerpt, bodyMd] of [
    ['id', d.titleId, d.excerptId, d.bodyMdId] as const,
    ['en', d.titleEn || d.titleId, d.excerptEn || d.excerptId, d.bodyMdEn || d.bodyMdId] as const,
  ]) {
    await db
      .insert(journalTranslations)
      .values({
        articleId: artRow.id,
        lang,
        title,
        excerpt,
        bodyMd,
        readingMinutes: d.readingMinutes,
        seoTitle: (lang === 'id' ? d.seoTitleId : undefined) || `${title} — Jurnal Ansor.studio`,
        seoDescription: (lang === 'id' ? d.seoDescId : undefined) || excerpt,
      })
      .onConflictDoUpdate({
        target: [journalTranslations.articleId, journalTranslations.lang],
        set: { title, excerpt, bodyMd, readingMinutes: d.readingMinutes },
      });
  }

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

  return NextResponse.json({ ok: true, id: artRow.id }, { status: 201 });
}
