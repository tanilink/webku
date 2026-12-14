import type { Metadata } from 'next';
import Link from 'next/link';
import { searchAllContent } from '@/db/queries';
import { getDictionary, type Lang } from '@/lib/i18n';
import { Breadcrumb } from '@/components/layout/Breadcrumb';
import { ProductCard } from '@/components/content/ProductCard';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: lang === 'id' ? 'Hasil Pencarian' : 'Search Results',
    robots: { index: false, follow: true },
  };
}

export default async function SearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: Lang }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { lang } = await params;
  const sp = await searchParams;
  const q = (sp.q || '').trim();
  const dict = getDictionary(lang);
  const results = await searchAllContent(q, lang);
  const total = results.products.length + results.services.length + results.articles.length;

  return (
    <div className="container">
      <Breadcrumb items={[{ label: dict.nav.home, href: `/${lang}` }, { label: dict.common.search }]} />

      <h1 style={{ fontSize: 'clamp(1.7rem, 3.5vw, 2.4rem)', marginBottom: 14 }}>
        {lang === 'id' ? 'Pencarian Global' : 'Global Search'}
      </h1>

      <form method="GET" action={`/${lang}/search`} className="surface-card" style={{ display: 'flex', gap: 10, marginBottom: 24 }}>
        <label htmlFor="searchPageInput" className="sr-only">
          {dict.nav.searchPlaceholder}
        </label>
        <input
          id="searchPageInput"
          name="q"
          type="search"
          defaultValue={q}
          className="form-control"
          placeholder={dict.nav.searchPlaceholder}
        />
        <button type="submit" className="btn btn-forest btn-sm">
          {dict.common.search}
        </button>
      </form>

      {q && (
        <p style={{ marginBottom: 24, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '0.84rem' }}>
          {lang === 'id'
            ? `Ditemukan ${total} hasil untuk "${q}"`
            : `Found ${total} results for "${q}"`}
        </p>
      )}

      {q && total === 0 && (
        <div className="surface-card" style={{ textAlign: 'center', padding: 40 }}>
          <p style={{ color: 'var(--text-muted)' }}>{dict.common.noResults}</p>
        </div>
      )}

      {results.products.length > 0 && (
        <section className="section-block">
          <h2 style={{ fontSize: '1.4rem', marginBottom: 14 }}>{dict.nav.products} ({results.products.length})</h2>
          <div className="grid-3">
            {results.products.map((p) => (
              <ProductCard key={p.id} product={p} lang={lang} />
            ))}
          </div>
        </section>
      )}

      {results.services.length > 0 && (
        <section className="section-block">
          <h2 style={{ fontSize: '1.4rem', marginBottom: 14 }}>{dict.nav.services} ({results.services.length})</h2>
          <div className="grid-2">
            {results.services.map((s) => (
              <div key={s.id} className="surface-card">
                <h3 style={{ fontSize: '1.1rem', marginBottom: 6 }}>
                  <Link href={`/${lang}/services/${s.slug}`}>{s.title}</Link>
                </h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{s.summary}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {results.articles.length > 0 && (
        <section className="section-block">
          <h2 style={{ fontSize: '1.4rem', marginBottom: 14 }}>{dict.nav.journal} ({results.articles.length})</h2>
          <div className="grid-2">
            {results.articles.map((a) => (
              <div key={a.id} className="surface-card">
                <h3 style={{ fontSize: '1.1rem', marginBottom: 6 }}>
                  <Link href={`/${lang}/journal/${a.slug}`}>{a.title}</Link>
                </h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{a.excerpt}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
