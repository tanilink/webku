import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCategories, getPublishedProducts } from '@/db/queries';
import { getDictionary, type Lang } from '@/lib/i18n';
import { Breadcrumb } from '@/components/layout/Breadcrumb';
import { ProductCard } from '@/components/content/ProductCard';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Lang; categorySlug: string }>;
}): Promise<Metadata> {
  const { lang, categorySlug } = await params;
  const cats = await getCategories();
  const cat = cats.find((c) => c.slug === categorySlug);
  if (!cat) return {};
  return {
    title: lang === 'en' ? cat.nameEn : cat.nameId,
    description: lang === 'en' ? cat.descEn : cat.descId,
    alternates: {
      canonical: `https://ansor.studio/${lang}/products/category/${categorySlug}`,
      languages: {
        id: `https://ansor.studio/id/products/category/${categorySlug}`,
        en: `https://ansor.studio/en/products/category/${categorySlug}`,
      },
    },
  };
}

export default async function CategoryProductsPage({
  params,
}: {
  params: Promise<{ lang: Lang; categorySlug: string }>;
}) {
  const { lang, categorySlug } = await params;
  const dict = getDictionary(lang);
  const [cats, products] = await Promise.all([
    getCategories(),
    getPublishedProducts(lang, { categorySlug }),
  ]);

  const category = cats.find((c) => c.slug === categorySlug);
  if (!category) notFound();

  const catName = lang === 'en' ? category.nameEn : category.nameId;
  const catDesc = lang === 'en' ? category.descEn : category.descId;

  return (
    <div className="container">
      <Breadcrumb
        items={[
          { label: dict.nav.home, href: `/${lang}` },
          { label: dict.nav.products, href: `/${lang}/products` },
          { label: catName },
        ]}
      />

      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.6rem)', marginBottom: 8 }}>{catName}</h1>
        <p style={{ color: 'var(--text-muted)', maxWidth: '64ch' }}>{catDesc}</p>
      </div>

      {products.length === 0 ? (
        <div className="surface-card" style={{ textAlign: 'center', padding: 48 }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>{dict.common.noResults}</p>
          <Link href={`/${lang}/products`} className="btn btn-forest btn-sm">
            {dict.common.allCategories}
          </Link>
        </div>
      ) : (
        <div className="grid-3">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} lang={lang} />
          ))}
        </div>
      )}
    </div>
  );
}
