import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { maybeApplyDynamicRedirect } from '@/lib/cms/redirects';
import { Download, Share2 } from 'lucide-react';
import { getPublishedArticleBySlug, getPublishedArticles } from '@/db/queries';
import { formatMetadataTitle, getDictionary, type Lang } from '@/lib/i18n';
import { renderMarkdownWithToc, sanitizeUrl } from '@/lib/security/sanitize';
import { Breadcrumb } from '@/components/layout/Breadcrumb';
import { ReadingProgress } from '@/components/content/ReadingProgress';
import { AudioNarrationBar } from '@/components/content/AudioNarrationBar';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Lang; slug: string }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  const art = await getPublishedArticleBySlug(slug, lang);
  if (!art) return {};
  return {
    title: formatMetadataTitle(art.seoTitle),
    description: art.seoDescription,
    alternates: {
      canonical: `https://ansor.studio/${lang}/journal/${slug}`,
      languages: {
        id: `https://ansor.studio/id/journal/${slug}`,
        en: `https://ansor.studio/en/journal/${slug}`,
      },
    },
    openGraph: {
      title: art.seoTitle,
      description: art.seoDescription,
      type: 'article',
      images: art.coverUrl ? [art.coverUrl] : [],
    },
  };
}

export default async function JournalArticlePage({
  params,
}: {
  params: Promise<{ lang: Lang; slug: string }>;
}) {
  const { lang, slug } = await params;
  const dict = getDictionary(lang);
  const [article, allArticles] = await Promise.all([
    getPublishedArticleBySlug(slug, lang),
    getPublishedArticles(lang),
  ]);

  if (!article) {
    await maybeApplyDynamicRedirect(`/${lang}/journal/${slug}`);
    notFound();
  }

  const { html, toc } = renderMarkdownWithToc(article.bodyMd);
  const related = allArticles.filter((a) => a.slug !== article.slug).slice(0, 2);
  const shareUrl = encodeURIComponent(`https://ansor.studio/${lang}/journal/${article.slug}`);
  const shareTitle = encodeURIComponent(article.title);

  const schemaJson = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.excerpt,
    author: { '@type': 'Person', name: article.author.name },
    datePublished: article.publishedAt,
    url: `https://ansor.studio/${lang}/journal/${article.slug}`,
  };

  return (
    <div className="container">
      <ReadingProgress />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaJson) }} />

      <Breadcrumb
        items={[
          { label: dict.nav.home, href: `/${lang}` },
          { label: dict.nav.journal, href: `/${lang}/journal` },
          { label: article.title },
        ]}
      />

      <article style={{ maxWidth: 960, margin: '0 auto' }}>
        <header style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
            <span className="badge badge-gold">{dict.journalCategories[article.category] ?? article.category}</span>
            <span className="badge badge-soft">{article.readingMinutes} {dict.common.readingTime}</span>
          </div>
          <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', marginBottom: 12 }}>{article.title}</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', marginBottom: 18 }}>{article.excerpt}</p>

          {(article.pdfUrl || article.epubUrl) && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
              {article.pdfUrl && (
                <a
                  href={sanitizeUrl(article.pdfUrl)}
                  download={!article.pdfUrl.startsWith('http')}
                  target={article.pdfUrl.startsWith('http') ? '_blank' : undefined}
                  rel={article.pdfUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="btn btn-forest btn-sm"
                >
                  <Download size={14} /> Unduh PDF
                </a>
              )}
              {article.epubUrl && (
                <a
                  href={sanitizeUrl(article.epubUrl)}
                  download={!article.epubUrl.startsWith('http')}
                  target={article.epubUrl.startsWith('http') ? '_blank' : undefined}
                  rel={article.epubUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="btn btn-gold btn-sm"
                >
                  <Download size={14} /> Unduh EPUB
                </a>
              )}
            </div>
          )}
        </header>

        {article.coverUrl && (
          <div
            style={{
              marginBottom: 24,
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
              border: '1px solid var(--border-subtle)',
              background: 'var(--bg-surface-2)',
            }}
          >
            <img
              src={article.coverUrl}
              alt={article.title}
              width={960}
              height={540}
              style={{ width: '100%', height: 'auto', maxHeight: 460, objectFit: 'cover', display: 'block' }}
            />
          </div>
        )}

        {article.audioEnabled && <AudioNarrationBar targetSelector="#articleBody" />}

        <div style={{ display: 'grid', gridTemplateColumns: toc.length ? 'minmax(0, 1fr)' : '1fr', gap: 24 }}>
          {toc.length > 0 && (
            <aside className="surface-card" aria-label={dict.common.tableOfContents}>
              <h2 style={{ fontSize: '1rem', marginBottom: 10 }}>{dict.common.tableOfContents}</h2>
              <ul style={{ listStyle: 'none', display: 'flex', flexWrap: 'wrap', gap: '8px 16px' }}>
                {toc.map((h) => (
                  <li key={h.id} style={{ fontSize: '0.86rem' }}>
                    <a href={`#${h.id}`} style={{ color: 'var(--accent-strong)', fontWeight: 600 }}>
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </aside>
          )}

          <div id="articleBody" className="surface-card prose" style={{ padding: '28px 32px' }} dangerouslySetInnerHTML={{ __html: html }} />
        </div>

        {/* Tags & Social Share */}
        <div className="surface-card" style={{ marginTop: 24, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 14 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {article.tags.map((t) => (
              <Link key={t} href={`/${lang}/journal?tag=${t}`} className="tech-tag">
                #{t}
              </Link>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Share2 size={15} />
            <a
              href={`https://wa.me/?text=${shareTitle}%20${shareUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm"
            >
              WhatsApp
            </a>
            <a
              href={`https://x.com/intent/tweet?text=${shareTitle}&url=${shareUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm"
            >
              X / Share
            </a>
          </div>
        </div>

        {/* Author Box */}
        <div className="forest-panel" style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)', fontSize: '0.74rem' }}>AUTHOR</span>
          <h2 style={{ fontSize: '1.25rem' }}>{article.author.name}</h2>
          <p style={{ color: 'var(--forest-muted)', fontSize: '0.88rem' }}>{article.author.role}</p>
          <p style={{ fontSize: '0.9rem' }}>{article.author.bio}</p>
        </div>

        {/* Related Articles */}
        {related.length > 0 && (
          <section style={{ marginTop: 40 }}>
            <h2 style={{ fontSize: '1.4rem', marginBottom: 14 }}>{dict.common.relatedContent}</h2>
            <div className="grid-2">
              {related.map((r) => (
                <article key={r.id} className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <span className="badge badge-gold" style={{ width: 'fit-content' }}>
                    {dict.journalCategories[r.category] ?? r.category}
                  </span>
                  <h3 style={{ fontSize: '1.1rem' }}>
                    <Link href={`/${lang}/journal/${r.slug}`}>{r.title}</Link>
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{r.excerpt}</p>
                </article>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
