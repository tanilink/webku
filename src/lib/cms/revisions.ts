import { and, desc, eq } from 'drizzle-orm';
import type { DbInstance } from '@/db/client';
import {
  contentRevisions,
  journalArticles,
  journalTranslations,
  products,
  productTranslations,
  publishingSchedules,
  services,
  serviceTranslations,
} from '@/db/schema';

export type RevisionEntityType = 'product' | 'service' | 'article' | 'page';

export async function saveRevisionSnapshot(
  db: DbInstance,
  params: {
    entityType: RevisionEntityType;
    entityId: number;
    snapshot: unknown;
    authorId: number | null;
    note?: string;
  },
): Promise<number> {
  const existing = await db
    .select({ versionNum: contentRevisions.versionNum })
    .from(contentRevisions)
    .where(
      and(
        eq(contentRevisions.entityType, params.entityType),
        eq(contentRevisions.entityId, params.entityId),
      ),
    )
    .orderBy(desc(contentRevisions.versionNum))
    .get();

  const nextVersion = (existing?.versionNum ?? 0) + 1;
  await db.insert(contentRevisions).values({
    entityType: params.entityType,
    entityId: params.entityId,
    versionNum: nextVersion,
    snapshotJson: JSON.stringify(params.snapshot),
    authorId: params.authorId,
    note: params.note ?? '',
    createdAt: new Date().toISOString(),
  });

  return nextVersion;
}

export async function rollbackProductToRevision(
  db: DbInstance,
  revisionId: number,
  actorUserId: number,
): Promise<boolean> {
  const rev = await db
    .select()
    .from(contentRevisions)
    .where(eq(contentRevisions.id, revisionId))
    .get();

  if (!rev || rev.entityType !== 'product') return false;

  const snap = JSON.parse(rev.snapshotJson) as {
    status?: string;
    workflowState?: string;
    version?: string;
    packageSize?: string;
    isFeatured?: boolean;
    techStack?: string[];
    downloadUrl?: string | null;
    externalUrl?: string | null;
    id?: { title?: string; tagline?: string; overviewMd?: string };
    en?: { title?: string; tagline?: string; overviewMd?: string };
  };

  const now = new Date().toISOString();
  await db
    .update(products)
    .set({
      status: snap.status ?? 'live',
      workflowState: snap.workflowState ?? 'published',
      version: snap.version ?? '1.0.0',
      packageSize: snap.packageSize ?? '',
      isFeatured: Boolean(snap.isFeatured),
      techStackJson: JSON.stringify(snap.techStack ?? []),
      downloadUrl: snap.downloadUrl ?? null,
      externalUrl: snap.externalUrl ?? null,
      updatedAt: now,
    })
    .where(eq(products.id, rev.entityId));

  for (const lang of ['id', 'en'] as const) {
    const t = snap[lang];
    if (!t) continue;
    await db
      .update(productTranslations)
      .set({
        ...(t.title !== undefined ? { title: t.title } : {}),
        ...(t.tagline !== undefined ? { tagline: t.tagline } : {}),
        ...(t.overviewMd !== undefined ? { overviewMd: t.overviewMd } : {}),
      })
      .where(and(eq(productTranslations.productId, rev.entityId), eq(productTranslations.lang, lang)));
  }

  await saveRevisionSnapshot(db, {
    entityType: 'product',
    entityId: rev.entityId,
    snapshot: snap,
    authorId: actorUserId,
    note: `Rollback to v${rev.versionNum}`,
  });

  return true;
}

export async function processDueSchedules(db: DbInstance): Promise<number> {
  const now = new Date().toISOString();
  const pending = await db
    .select()
    .from(publishingSchedules)
    .where(eq(publishingSchedules.status, 'pending'))
    .all();

  let executed = 0;
  for (const item of pending) {
    if (item.scheduledFor > now) continue;
    if (item.entityType === 'product') {
      await db
        .update(products)
        .set({
          workflowState: item.targetState,
          publishedAt: item.targetState === 'published' ? now : undefined,
          updatedAt: now,
        })
        .where(eq(products.id, item.entityId));
    } else if (item.entityType === 'service') {
      await db
        .update(services)
        .set({ workflowState: item.targetState, updatedAt: now })
        .where(eq(services.id, item.entityId));
    } else if (item.entityType === 'article') {
      await db
        .update(journalArticles)
        .set({
          workflowState: item.targetState,
          publishedAt: item.targetState === 'published' ? now : undefined,
          updatedAt: now,
        })
        .where(eq(journalArticles.id, item.entityId));
    }
    await db
      .update(publishingSchedules)
      .set({ status: 'done', executedAt: now })
      .where(eq(publishingSchedules.id, item.id));
    executed++;
  }
  return executed;
}

export async function createProductSnapshot(db: DbInstance, productId: number) {
  const prod = await db.select().from(products).where(eq(products.id, productId)).get();
  if (!prod) return null;
  const trans = await db
    .select()
    .from(productTranslations)
    .where(eq(productTranslations.productId, productId))
    .all();
  const idT = trans.find((t) => t.lang === 'id');
  const enT = trans.find((t) => t.lang === 'en');
  return {
    slug: prod.slug,
    status: prod.status,
    workflowState: prod.workflowState,
    version: prod.version,
    packageSize: prod.packageSize,
    isFeatured: prod.isFeatured,
    techStack: JSON.parse(prod.techStackJson || '[]'),
    downloadUrl: prod.downloadUrl,
    externalUrl: prod.externalUrl,
    id: idT ? { title: idT.title, tagline: idT.tagline, overviewMd: idT.overviewMd } : undefined,
    en: enT ? { title: enT.title, tagline: enT.tagline, overviewMd: enT.overviewMd } : undefined,
  };
}

export async function createArticleSnapshot(db: DbInstance, articleId: number) {
  const art = await db.select().from(journalArticles).where(eq(journalArticles.id, articleId)).get();
  if (!art) return null;
  const trans = await db
    .select()
    .from(journalTranslations)
    .where(eq(journalTranslations.articleId, articleId))
    .all();
  const idT = trans.find((t) => t.lang === 'id');
  const enT = trans.find((t) => t.lang === 'en');
  return {
    slug: art.slug,
    category: art.category,
    workflowState: art.workflowState,
    id: idT ? { title: idT.title, excerpt: idT.excerpt, bodyMd: idT.bodyMd } : undefined,
    en: enT ? { title: enT.title, excerpt: enT.excerpt, bodyMd: enT.bodyMd } : undefined,
  };
}

export async function createServiceSnapshot(db: DbInstance, serviceId: number) {
  const srv = await db.select().from(services).where(eq(services.id, serviceId)).get();
  if (!srv) return null;
  const trans = await db
    .select()
    .from(serviceTranslations)
    .where(eq(serviceTranslations.serviceId, serviceId))
    .all();
  const idT = trans.find((t) => t.lang === 'id');
  const enT = trans.find((t) => t.lang === 'en');
  return {
    slug: srv.slug,
    workflowState: srv.workflowState,
    id: idT ? { title: idT.title, summary: idT.summary } : undefined,
    en: enT ? { title: enT.title, summary: enT.summary } : undefined,
  };
}
