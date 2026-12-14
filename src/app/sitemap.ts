import type { MetadataRoute } from 'next';
import { getCategories, getPublishedArticles, getPublishedProducts, getPublishedServices } from '@/db/queries';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://ansor.studio';
  const staticSegments = [
    '',
    '/products',
    '/services',
    '/ecosystem',
    '/lab',
    '/journal',
    '/about',
    '/workflow',
    '/stack',
    '/contact',
    '/privacy',
    '/terms',
  ];

  const entries: MetadataRoute.Sitemap = [];
  const now = new Date();

  for (const lang of ['id', 'en'] as const) {
    for (const seg of staticSegments) {
      entries.push({
        url: `${baseUrl}/${lang}${seg}`,
        lastModified: now,
        changeFrequency: seg === '' ? 'weekly' : 'monthly',
        priority: seg === '' ? 1 : 0.8,
      });
    }
  }

  try {
    const [categories, products, services, articles] = await Promise.all([
      getCategories(),
      getPublishedProducts('id'),
      getPublishedServices('id'),
      getPublishedArticles('id'),
    ]);

    for (const lang of ['id', 'en'] as const) {
      for (const c of categories) {
        entries.push({ url: `${baseUrl}/${lang}/products/category/${c.slug}`, lastModified: now, priority: 0.7 });
      }
      for (const p of products) {
        entries.push({ url: `${baseUrl}/${lang}/products/${p.slug}`, lastModified: now, priority: 0.9 });
      }
      for (const s of services) {
        entries.push({ url: `${baseUrl}/${lang}/services/${s.slug}`, lastModified: now, priority: 0.85 });
      }
      for (const a of articles) {
        entries.push({ url: `${baseUrl}/${lang}/journal/${a.slug}`, lastModified: now, priority: 0.85 });
      }
    }
  } catch {
    // Graceful fallback if DB is not yet seeded during static analysis
  }

  return entries;
}
