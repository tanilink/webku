import { cache } from 'react';
import { and, desc, eq } from 'drizzle-orm';
import { getDb } from './client';
import {
  authors,
  contentTags,
  journalArticles,
  journalTranslations,
  mediaAssets,
  navigationMenus,
  productCategories,
  productMedia,
  products,
  productTranslations,
  redirects,
  services,
  serviceTranslations,
  tags,
} from './schema';
import type { Lang } from '@/lib/i18n';

export interface PublicProductSummary {
  id: number;
  slug: string;
  categorySlug: string;
  categoryName: string;
  status: string;
  isFeatured: boolean;
  popularityScore: number;
  version: string;
  packageSize: string;
  techStack: string[];
  downloadUrl: string | null;
  externalUrl: string | null;
  coverUrl: string | null;
  iconUrl: string | null;
  title: string;
  tagline: string;
  usedFallbackLang: boolean;
}

export interface PublicProductDetail extends PublicProductSummary {
  pricing: Record<string, unknown> | null;
  repoUrl: string | null;
  overviewMd: string;
  problemMd: string;
  features: string[];
  benefits: string[];
  workflowMd: string;
  architectureMd: string;
  caseStudyMd: string;
  docsMd: string;
  changelogMd: string;
  faq: { q: string; a: string }[];
  screenshots: { url: string; alt: string }[];
  seoTitle: string;
  seoDescription: string;
}

export interface PublicServiceItem {
  id: number;
  slug: string;
  categorySlug: string;
  isFeatured: boolean;
  pricing: Record<string, unknown> | null;
  title: string;
  summary: string;
  problemsMd: string;
  scopeMd: string;
  deliverables: string[];
  methodologyMd: string;
  process: string[];
  faq: { q: string; a: string }[];
  seoTitle: string;
  seoDescription: string;
}

export interface PublicJournalItem {
  id: number;
  slug: string;
  category: string;
  audioEnabled: boolean;
  pdfUrl: string | null;
  epubUrl: string | null;
  coverUrl: string | null;
  publishedAt: string | null;
  author: {
    name: string;
    role: string;
    bio: string;
  };
  title: string;
  excerpt: string;
  bodyMd: string;
  readingMinutes: number;
  tags: string[];
  seoTitle: string;
  seoDescription: string;
  usedFallbackLang: boolean;
}

function safeParseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const getCategories = cache(async () => {
  const db = await getDb();
  return db.select().from(productCategories).orderBy(productCategories.sortOrder).all();
});

const getPublishedProductsCached = cache(
  async (lang: Lang, categorySlug?: string, status?: string, featuredOnly?: boolean): Promise<PublicProductSummary[]> => {
    const db = await getDb();
    const [rows, cats, transRows, allMedia] = await Promise.all([
      db
        .select()
        .from(products)
        .where(eq(products.workflowState, 'published'))
        .orderBy(desc(products.isFeatured), desc(products.popularityScore))
        .all(),
      db.select().from(productCategories).all(),
      db
        .select({
          productId: productTranslations.productId,
          lang: productTranslations.lang,
          title: productTranslations.title,
          tagline: productTranslations.tagline,
        })
        .from(productTranslations)
        .all(),
      db.select({ id: mediaAssets.id, publicUrl: mediaAssets.publicUrl }).from(mediaAssets).all(),
    ]);

    const catById = new Map(cats.map((c) => [c.id, c]));
    const transByProd = new Map<number, typeof transRows>();
    for (const t of transRows) {
      const arr = transByProd.get(t.productId) ?? [];
      arr.push(t);
      transByProd.set(t.productId, arr);
    }
    const mediaById = new Map(allMedia.map((m) => [m.id, m]));

    const result: PublicProductSummary[] = [];

    for (const p of rows) {
      const cat = catById.get(p.categoryId);
      if (!cat) continue;
      if (categorySlug && cat.slug !== categorySlug) continue;
      if (status && p.status !== status) continue;
      if (featuredOnly && !p.isFeatured) continue;

      const list = transByProd.get(p.id) ?? [];
      const exact = list.find((t) => t.lang === lang);
      const fallback = list.find((t) => t.lang === 'id') ?? list[0];
      const t = exact ?? fallback;
      if (!t) continue;

      result.push({
        id: p.id,
        slug: p.slug,
        categorySlug: cat.slug,
        categoryName: lang === 'en' ? cat.nameEn : cat.nameId,
        status: p.status,
        isFeatured: p.isFeatured,
        popularityScore: p.popularityScore,
        version: p.version,
        packageSize: p.packageSize,
        techStack: safeParseJson<string[]>(p.techStackJson, []),
        downloadUrl: p.downloadUrl,
        externalUrl: p.externalUrl,
        coverUrl: p.coverMediaId ? (mediaById.get(p.coverMediaId)?.publicUrl ?? null) : null,
        iconUrl: p.iconMediaId ? (mediaById.get(p.iconMediaId)?.publicUrl ?? null) : null,
        title: t.title,
        tagline: t.tagline,
        usedFallbackLang: !exact && t.lang !== lang,
      });
    }

    return result;
  },
);

export async function getPublishedProducts(
  lang: Lang,
  filters?: { categorySlug?: string; status?: string; featuredOnly?: boolean },
): Promise<PublicProductSummary[]> {
  return getPublishedProductsCached(lang, filters?.categorySlug, filters?.status, filters?.featuredOnly);
}

export const getPublishedProductBySlug = cache(async (
  slug: string,
  lang: Lang,
): Promise<PublicProductDetail | null> => {
  const db = await getDb();
  const p = await db
    .select()
    .from(products)
    .where(and(eq(products.slug, slug), eq(products.workflowState, 'published')))
    .get();
  if (!p) return null;

  const [cat, transRows, cover, icon, gallery] = await Promise.all([
    db.select().from(productCategories).where(eq(productCategories.id, p.categoryId)).get(),
    db.select().from(productTranslations).where(eq(productTranslations.productId, p.id)).all(),
    p.coverMediaId ? db.select({ publicUrl: mediaAssets.publicUrl }).from(mediaAssets).where(eq(mediaAssets.id, p.coverMediaId)).get() : Promise.resolve(null),
    p.iconMediaId ? db.select({ publicUrl: mediaAssets.publicUrl }).from(mediaAssets).where(eq(mediaAssets.id, p.iconMediaId)).get() : Promise.resolve(null),
    db
      .select({
        url: mediaAssets.publicUrl,
        altId: mediaAssets.altId,
        altEn: mediaAssets.altEn,
        sortOrder: productMedia.sortOrder,
      })
      .from(productMedia)
      .innerJoin(mediaAssets, eq(productMedia.mediaId, mediaAssets.id))
      .where(eq(productMedia.productId, p.id))
      .orderBy(productMedia.sortOrder)
      .all(),
  ]);
  if (!cat) return null;

  const exact = transRows.find((t) => t.lang === lang);
  const t = exact ?? transRows.find((r) => r.lang === 'id') ?? transRows[0];
  if (!t) return null;

  return {
    id: p.id,
    slug: p.slug,
    categorySlug: cat.slug,
    categoryName: lang === 'en' ? cat.nameEn : cat.nameId,
    status: p.status,
    isFeatured: p.isFeatured,
    popularityScore: p.popularityScore,
    version: p.version,
    packageSize: p.packageSize,
    pricing: safeParseJson<Record<string, unknown> | null>(p.pricingJson, null),
    techStack: safeParseJson<string[]>(p.techStackJson, []),
    downloadUrl: p.downloadUrl,
    externalUrl: p.externalUrl,
    repoUrl: p.repoUrl,
    coverUrl: cover?.publicUrl ?? null,
    iconUrl: icon?.publicUrl ?? null,
    title: t.title,
    tagline: t.tagline,
    overviewMd: t.overviewMd,
    problemMd: t.problemMd,
    features: safeParseJson<string[]>(t.featuresJson, []),
    benefits: safeParseJson<string[]>(t.benefitsJson, []),
    workflowMd: t.workflowMd,
    architectureMd: t.architectureMd,
    caseStudyMd: t.caseStudyMd,
    docsMd: t.docsMd,
    changelogMd: t.changelogMd,
    faq: safeParseJson<{ q: string; a: string }[]>(t.faqJson, []),
    screenshots: gallery.map((g) => ({ url: g.url, alt: (lang === 'en' ? g.altEn : g.altId) || t.title })),
    seoTitle: t.seoTitle || `${t.title} — Ansor.studio`,
    seoDescription: t.seoDescription || t.tagline,
    usedFallbackLang: !exact && t.lang !== lang,
  };
});

export const getPublishedServices = cache(async (lang: Lang): Promise<PublicServiceItem[]> => {
  const db = await getDb();
  const [rows, transRows] = await Promise.all([
    db
      .select()
      .from(services)
      .where(eq(services.workflowState, 'published'))
      .orderBy(services.sortOrder)
      .all(),
    db.select().from(serviceTranslations).all(),
  ]);
  const out: PublicServiceItem[] = [];

  for (const s of rows) {
    const list = transRows.filter((t) => t.serviceId === s.id);
    const t = list.find((x) => x.lang === lang) ?? list.find((x) => x.lang === 'id') ?? list[0];
    if (!t) continue;
    out.push({
      id: s.id,
      slug: s.slug,
      categorySlug: s.categorySlug,
      isFeatured: s.isFeatured,
      pricing: safeParseJson<Record<string, unknown> | null>(s.pricingJson, null),
      title: t.title,
      summary: t.summary,
      problemsMd: t.problemsMd,
      scopeMd: t.scopeMd,
      deliverables: safeParseJson<string[]>(t.deliverablesJson, []),
      methodologyMd: t.methodologyMd,
      process: safeParseJson<string[]>(t.processJson, []),
      faq: safeParseJson<{ q: string; a: string }[]>(t.faqJson, []),
      seoTitle: t.seoTitle || `${t.title} — Ansor.studio`,
      seoDescription: t.seoDescription || t.summary,
    });
  }
  return out;
});

export async function getPublishedServiceBySlug(slug: string, lang: Lang): Promise<PublicServiceItem | null> {
  const all = await getPublishedServices(lang);
  return all.find((s) => s.slug === slug) ?? null;
}

const getPublishedArticlesCached = cache(
  async (lang: Lang, category?: string, tag?: string): Promise<PublicJournalItem[]> => {
  const db = await getDb();
  const [rows, trans, allAuthors, allMedia, allTagLinks] = await Promise.all([
    db
      .select()
      .from(journalArticles)
      .where(eq(journalArticles.workflowState, 'published'))
      .orderBy(desc(journalArticles.publishedAt))
      .all(),
    db
      .select({
        articleId: journalTranslations.articleId,
        lang: journalTranslations.lang,
        title: journalTranslations.title,
        excerpt: journalTranslations.excerpt,
        readingMinutes: journalTranslations.readingMinutes,
        seoTitle: journalTranslations.seoTitle,
        seoDescription: journalTranslations.seoDescription,
      })
      .from(journalTranslations)
      .all(),
    db.select().from(authors).all(),
    db.select({ id: mediaAssets.id, publicUrl: mediaAssets.publicUrl }).from(mediaAssets).all(),
    db
      .select({ entityId: contentTags.entityId, entityType: contentTags.entityType, slug: tags.slug })
      .from(contentTags)
      .innerJoin(tags, eq(contentTags.tagId, tags.id))
      .all(),
  ]);

  const authorMap = new Map(allAuthors.map((a) => [a.id, a]));
  const mediaMap = new Map(allMedia.map((m) => [m.id, m]));

  const result: PublicJournalItem[] = [];

  for (const a of rows) {
    if (category && a.category !== category) continue;
    const itemTags = allTagLinks
      .filter((tl) => tl.entityType === 'article' && tl.entityId === a.id)
      .map((tl) => tl.slug);
    if (tag && !itemTags.includes(tag)) continue;

    const list = trans.filter((t) => t.articleId === a.id);
    const exact = list.find((t) => t.lang === lang);
    const t = exact ?? list.find((x) => x.lang === 'id') ?? list[0];
    const author = authorMap.get(a.authorId);
    if (!t || !author) continue;

    result.push({
      id: a.id,
      slug: a.slug,
      category: a.category,
      audioEnabled: a.audioEnabled,
      pdfUrl: a.pdfUrl,
      epubUrl: a.epubUrl,
      coverUrl: a.coverMediaId ? (mediaMap.get(a.coverMediaId)?.publicUrl ?? null) : null,
      publishedAt: a.publishedAt,
      author: {
        name: author.name,
        role: lang === 'en' ? author.roleEnText : author.roleIdText,
        bio: lang === 'en' ? author.bioEn : author.bioId,
      },
      title: t.title,
      excerpt: t.excerpt,
      bodyMd: '',
      readingMinutes: t.readingMinutes,
      tags: itemTags,
      seoTitle: t.seoTitle || `${t.title} — Ansor.studio`,
      seoDescription: t.seoDescription || t.excerpt,
      usedFallbackLang: !exact && t.lang !== lang,
    });
  }
  return result;
});

export async function getPublishedArticles(
  lang: Lang,
  filters?: { category?: string; tag?: string },
): Promise<PublicJournalItem[]> {
  return getPublishedArticlesCached(lang, filters?.category, filters?.tag);
}

export const getPublishedArticleBySlug = cache(async (slug: string, lang: Lang): Promise<PublicJournalItem | null> => {
  const db = await getDb();
  const a = await db
    .select()
    .from(journalArticles)
    .where(and(eq(journalArticles.slug, slug), eq(journalArticles.workflowState, 'published')))
    .get();
  if (!a) return null;

  const [trans, author, cover, tagLinks] = await Promise.all([
    db.select().from(journalTranslations).where(eq(journalTranslations.articleId, a.id)).all(),
    db.select().from(authors).where(eq(authors.id, a.authorId)).get(),
    a.coverMediaId
      ? db.select({ publicUrl: mediaAssets.publicUrl }).from(mediaAssets).where(eq(mediaAssets.id, a.coverMediaId)).get()
      : Promise.resolve(null),
    db
      .select({ entityType: contentTags.entityType, entityId: contentTags.entityId, slug: tags.slug })
      .from(contentTags)
      .innerJoin(tags, eq(contentTags.tagId, tags.id))
      .where(eq(contentTags.entityId, a.id))
      .all(),
  ]);

  const exact = trans.find((t) => t.lang === lang);
  const t = exact ?? trans.find((x) => x.lang === 'id') ?? trans[0];
  if (!t || !author) return null;

  return {
    id: a.id,
    slug: a.slug,
    category: a.category,
    audioEnabled: a.audioEnabled,
    pdfUrl: a.pdfUrl,
    epubUrl: a.epubUrl,
    coverUrl: cover?.publicUrl ?? null,
    publishedAt: a.publishedAt,
    author: {
      name: author.name,
      role: lang === 'en' ? author.roleEnText : author.roleIdText,
      bio: lang === 'en' ? author.bioEn : author.bioId,
    },
    title: t.title,
    excerpt: t.excerpt,
    bodyMd: t.bodyMd,
    readingMinutes: t.readingMinutes,
    tags: tagLinks.filter((tl) => tl.entityType === 'article').map((tl) => tl.slug),
    seoTitle: t.seoTitle || `${t.title} — Ansor.studio`,
    seoDescription: t.seoDescription || t.excerpt,
    usedFallbackLang: !exact && t.lang !== lang,
  };
});

export async function searchAllContent(query: string, lang: Lang) {
  const q = query.trim().toLowerCase();
  if (!q) return { products: [], services: [], articles: [] };

  const [prods, servs, arts] = await Promise.all([
    getPublishedProducts(lang),
    getPublishedServices(lang),
    getPublishedArticles(lang),
  ]);

  return {
    products: prods.filter((p) =>
      [p.title, p.tagline, p.categoryName, ...p.techStack].join(' ').toLowerCase().includes(q),
    ),
    services: servs.filter((s) =>
      [s.title, s.summary, ...s.deliverables].join(' ').toLowerCase().includes(q),
    ),
    articles: arts.filter((a) =>
      [a.title, a.excerpt, a.category, ...a.tags].join(' ').toLowerCase().includes(q),
    ),
  };
}

export async function getNavigationMenu(location: 'header' | 'footer', lang: Lang) {
  const db = await getDb();
  const row = await db
    .select()
    .from(navigationMenus)
    .where(and(eq(navigationMenus.location, location), eq(navigationMenus.lang, lang)))
    .get();
  return safeParseJson<{ label: string; href: string }[]>(row?.itemsJson, []);
}

export async function getActiveRedirect(pathname: string) {
  const db = await getDb();
  return db
    .select()
    .from(redirects)
    .where(and(eq(redirects.sourcePath, pathname), eq(redirects.isActive, true)))
    .get();
}
