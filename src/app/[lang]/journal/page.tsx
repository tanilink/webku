import type { Metadata } from 'next';
import Link from 'next/link';
import { getPublishedArticles } from '@/db/queries';
import { getDictionary, type Lang } from '@/lib/i18n';
import { Breadcrumb } from '@/components/layout/Breadcrumb';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: dictTitle(lang),
    alternates: {
      canonical: `https://ansor.studio/${lang}/journal`,
      languages: { id: 'https://ansor.studio/id/journal', en: 'https://ansor.studio/en/journal' },
    },
  };
}

function dictTitle(lang: Lang) {
  return lang === 'id' ? 'Jurnal & Publikasi Editorial' : 'Journal & Editorial';
}

export default async function JournalIndexPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: Lang }>;
  searchParams: Promise<{ category?: string; tag?: string; q?: string }>;
}) {
  const { lang } = await params;
  const sp = await searchParams;
  const dict = getDictionary(lang);

  let articles = await getPublishedArticles(lang, {
    category: sp.category || undefined,
    tag: sp.tag || undefined,
  });

  const q = (sp.q || '').trim().toLowerCase();
  if (q) {
    articles = articles.filter((a) =>
      [a.title, a.excerpt, a.category, ...a.tags].join(' ').toLowerCase().includes(q),
    );
  }

  const categoryKeys = Object.keys(dict.journalCategories);

  return (
    <div className="container">
      <Breadcrumb items={[{ label: dict.nav.home, href: `/${lang}` }, { label: dict.nav.journal }]} />

      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', marginBottom: 8 }}>{dictTitle(lang)}</h1>
        <p style={{ color: 'var(--text-muted)', maxWidth: '64ch' }}>
          {lang === 'id'
            ? 'Catatan rekayasa perangkat lunak, panduan bisnis UMKM, pembaruan studio, serta karya literasi digital termasuk novel Layar Retak.'
            : 'Engineering deep dives, SME digital business notes, studio updates, and literary works including Layar Retak.'}
        </p>
      </div>

      <div className="surface-card" style={{ marginBottom: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <form method="GET" action={`/${lang}/journal`} style={{ display: 'flex', gap: 10 }}>
          <label htmlFor="journalSearch" className="sr-only">
            {dict.common.search}
          </label>
          <input
            id="journalSearch"
            name="q"
            type="search"
            defaultValue={sp.q || ''}
            className="form-control"
            placeholder={lang === 'id' ? 'Cari artikel atau novel...' : 'Search articles...'}
          />
          <button type="submit" className="btn btn-forest btn-sm">
            {dict.common.search}
          </button>
        </form>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <Link href={`/${lang}/journal`} className={`btn btn-sm ${!sp.category ? 'btn-gold' : 'btn-secondary'}`}>
            {dict.common.allCategories}
          </Link>
          {categoryKeys.map((k) => (
            <Link
              key={k}
              href={`/${lang}/journal?category=${k}`}
              className={`btn btn-sm ${sp.category === k ? 'btn-gold' : 'btn-secondary'}`}
            >
              {dict.journalCategories[k]}
            </Link>
          ))}
        </div>
      </div>

      {articles.length === 0 ? (
        <div className="surface-card" style={{ textAlign: 'center', padding: 44 }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: 14 }}>{dict.common.noResults}</p>
          <Link href={`/${lang}/journal`} className="btn btn-forest btn-sm">
            {dict.common.allCategories}
          </Link>
        </div>
      ) : (
        <div className="grid-2">
          {articles.map((art) => (
            <article key={art.id} className="product-card">
              {art.coverUrl && (
                <Link href={`/${lang}/journal/${art.slug}`} className="card-media">
                  <img src={art.coverUrl} alt={art.title} width={640} height={360} loading="lazy" />
                  <div className="badge-row">
                    <span className="badge badge-gold">{dict.journalCategories[art.category] ?? art.category}</span>
                    <span className="badge">{art.readingMinutes} {dict.common.readingTime}</span>
                  </div>
                </Link>
              )}
              <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                <h2 style={{ fontSize: '1.25rem' }}>
                  <Link href={`/${lang}/journal/${art.slug}`}>{art.title}</Link>
                </h2>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{art.excerpt}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 'auto' }}>
                  {art.tags.map((t) => (
                    <Link key={t} href={`/${lang}/journal?tag=${t}`} className="tech-tag">
                      #{t}
                    </Link>
                  ))}
                </div>
                <div style={{ paddingTop: 10, borderTop: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{art.author.name}</span>
                  <Link href={`/${lang}/journal/${art.slug}`} className="btn btn-forest btn-sm">
                    {dict.common.readMore} &rarr;
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
