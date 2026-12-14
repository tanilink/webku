import type { Metadata } from 'next';
import Link from 'next/link';
import { getCategories, getPublishedProducts } from '@/db/queries';
import { getDictionary, type Lang } from '@/lib/i18n';
import { Breadcrumb } from '@/components/layout/Breadcrumb';
import { ProductCard } from '@/components/content/ProductCard';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: lang === 'id' ? 'Katalog Produk' : 'Product Catalog',
    alternates: {
      canonical: `https://ansor.studio/${lang}/products`,
      languages: { id: 'https://ansor.studio/id/products', en: 'https://ansor.studio/en/products' },
    },
  };
}

export default async function ProductsCatalogPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: Lang }>;
  searchParams: Promise<{ category?: string; status?: string }>;
}) {
  const { lang } = await params;
  const sp = await searchParams;
  const dict = getDictionary(lang);

  const [categories, allProducts] = await Promise.all([
    getCategories(),
    getPublishedProducts(lang, {
      categorySlug: sp.category || undefined,
      status: sp.status || undefined,
    }),
  ]);

  const statuses = ['live', 'beta', 'development', 'experimental', 'maintenance', 'discontinued'] as const;

  return (
    <div className="container">
      <Breadcrumb items={[{ label: dict.nav.home, href: `/${lang}` }, { label: dict.nav.products }]} />

      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', marginBottom: 8 }}>
          {lang === 'id' ? 'Katalog Produk & Karya' : 'Product Catalog'}
        </h1>
        <p style={{ color: 'var(--text-muted)', maxWidth: '64ch' }}>
          {lang === 'id'
            ? 'Seluruh produk teknologi, aplikasi Android, platform web, bot automasi, dan karya literasi Ansor Studio dalam satu katalog terstruktur.'
            : 'All Android apps, web platforms, automation bots, utilities, and literary works engineered by Ansor Studio.'}
        </p>
      </div>

      {/* Category Links */}
      <div className="surface-card" style={{ marginBottom: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <Link
            href={`/${lang}/products`}
            className={`btn btn-sm ${!sp.category ? 'btn-forest' : 'btn-secondary'}`}
          >
            {dict.common.allCategories}
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/${lang}/products/category/${cat.slug}`}
              className={`btn btn-sm ${sp.category === cat.slug ? 'btn-forest' : 'btn-secondary'}`}
            >
              {lang === 'en' ? cat.nameEn : cat.nameId}
            </Link>
          ))}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            Status:
          </span>
          <Link
            href={`/${lang}/products${sp.category ? `?category=${sp.category}` : ''}`}
            className={`tech-tag`}
            style={{ background: !sp.status ? 'var(--accent)' : undefined, color: !sp.status ? 'var(--accent-ink)' : undefined }}
          >
            All
          </Link>
          {statuses.map((st) => (
            <Link
              key={st}
              href={`/${lang}/products?status=${st}${sp.category ? `&category=${sp.category}` : ''}`}
              className="tech-tag"
              style={{
                background: sp.status === st ? 'var(--forest)' : undefined,
                color: sp.status === st ? 'var(--forest-text)' : undefined,
              }}
            >
              {dict.statusLabels[st]}
            </Link>
          ))}
        </div>
      </div>

      {allProducts.length === 0 ? (
        <div className="surface-card" style={{ textAlign: 'center', padding: 48 }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>{dict.common.noResults}</p>
          <Link href={`/${lang}/products`} className="btn btn-forest btn-sm">
            {dict.common.allCategories}
          </Link>
        </div>
      ) : (
        <div className="grid-3">
          {allProducts.map((p) => (
            <ProductCard key={p.id} product={p} lang={lang} />
          ))}
        </div>
      )}
    </div>
  );
}
