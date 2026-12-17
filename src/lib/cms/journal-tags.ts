import { and, eq } from 'drizzle-orm';
import type { DbInstance } from '@/db/client';
import { contentTags, tags } from '@/db/schema';

export function normalizeTagSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-\s]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export async function syncArticleTags(
  db: DbInstance,
  articleId: number,
  rawTags: string[] | undefined,
): Promise<void> {
  if (rawTags === undefined) return;

  const uniqueSlugs = Array.from(
    new Set(rawTags.map(normalizeTagSlug).filter((s) => s.length > 0)),
  ).slice(0, 12);

  await db
    .delete(contentTags)
    .where(and(eq(contentTags.entityType, 'article'), eq(contentTags.entityId, articleId)));

  for (const slug of uniqueSlugs) {
    let existing = await db.select().from(tags).where(eq(tags.slug, slug)).get();
    if (!existing) {
      const label = slug
        .split('-')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
      const inserted = await db
        .insert(tags)
        .values({ slug, nameId: label, nameEn: label })
        .returning();
      existing = inserted[0];
    }
    if (existing) {
      await db.insert(contentTags).values({
        entityType: 'article',
        entityId: articleId,
        tagId: existing.id,
      });
    }
  }
}
