import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Check, ChevronDown, Download, ExternalLink } from 'lucide-react';
import { getPublishedProductBySlug, getPublishedProducts } from '@/db/queries';
import { formatMetadataTitle, getDictionary, type Lang } from '@/lib/i18n';
import { renderMarkdownWithToc } from '@/lib/security/sanitize';
import { Breadcrumb } from '@/components/layout/Breadcrumb';
import { ScreenshotGallery } from '@/components/content/ScreenshotGallery';
import { ProductCard } from '@/components/content/ProductCard';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Lang; slug: string }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  const product = await getPublishedProductBySlug(slug, lang);
  if (!product) return {};
  return {
    title: formatMetadataTitle(product.seoTitle),
    description: product.seoDescription,
    alternates: {
      canonical: `https://ansor.studio/${lang}/products/${slug}`,
      languages: {
        id: `https://ansor.studio/id/products/${slug}`,
        en: `https://ansor.studio/en/products/${slug}`,
      },
    },
    openGraph: {
      title: product.seoTitle,
      description: product.seoDescription,
      images: product.coverUrl ? [product.coverUrl] : [],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ lang: Lang; slug: string }>;
}) {
  const { lang, slug } = await params;
  const dict = getDictionary(lang);
  const [product, allProducts] = await Promise.all([
    getPublishedProductBySlug(slug, lang),
    getPublishedProducts(lang),
  ]);

  if (!product) notFound();

  const related = allProducts.filter((p) => p.slug !== product.slug).slice(0, 3);
  const statusLabel = dict.statusLabels[product.status] ?? product.status;

  const overviewHtml = renderMarkdownWithToc(product.overviewMd).html;
  const caseStudyHtml = product.caseStudyMd ? renderMarkdownWithToc(product.caseStudyMd).html : '';
  const changelogHtml = product.changelogMd ? renderMarkdownWithToc(product.changelogMd).html : '';

  const schemaJson = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: product.title,
    description: product.tagline,
    applicationCategory: product.categoryName,
    softwareVersion: product.version,
    operatingSystem: product.techStack.join(', '),
    url: `https://ansor.studio/${lang}/products/${product.slug}`,
  };

  return (
    <div className="container">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaJson) }} />

      <Breadcrumb
        items={[
          { label: dict.nav.home, href: `/${lang}` },
          { label: dict.nav.products, href: `/${lang}/products` },
          { label: product.categoryName, href: `/${lang}/products/category/${product.categorySlug}` },
          { label: product.title },
        ]}
      />

      {product.usedFallbackLang && (
        <div className="surface-card" style={{ marginBottom: 18, borderColor: 'var(--accent)', background: 'var(--accent-soft)' }}>
          {dict.common.fallbackNotice}
        </div>
      )}

      {/* Product Header Hero */}
      <section className="forest-panel section-block" style={{ marginBottom: 28 }}>
        <div className="grid-2" style={{ alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <span className="badge badge-gold">{product.categoryName}</span>
              <span className="badge">{statusLabel}</span>
              <span className="badge">{product.version}</span>
              {product.packageSize && <span className="badge">{product.packageSize}</span>}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              {product.iconUrl && (
                <img
                  src={product.iconUrl}
                  alt={product.title}
                  width={56}
                  height={56}
                  style={{ borderRadius: 14, objectFit: 'cover', border: '1px solid rgba(255,255,255,0.2)' }}
                />
              )}
              <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)' }}>{product.title}</h1>
            </div>

            <p style={{ color: 'var(--forest-muted)', fontSize: '1.04rem' }}>{product.tagline}</p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 6 }}>
              {product.downloadUrl && (
                <a href={product.downloadUrl} download className="btn btn-gold">
                  <Download size={16} /> {dict.common.download} ({product.packageSize || 'File'})
                </a>
              )}
              {product.externalUrl && (
                <a
                  href={product.externalUrl}
                  target={product.externalUrl.startsWith('http') ? '_blank' : undefined}
                  rel={product.externalUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="btn btn-secondary"
                >
                  <ExternalLink size={16} /> {dict.common.visitSite}
                </a>
              )}
              <Link href={`/${lang}/contact?service=${encodeURIComponent(product.title)}`} className="btn btn-secondary">
                {lang === 'id' ? 'Tanya / Request Demo' : 'Inquire / Request Demo'}
              </Link>
            </div>
          </div>

          {product.coverUrl && (
            <div style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '2px solid rgba(246,239,226,0.2)', aspectRatio: '16 / 10', maxHeight: 380, background: '#0d1814' }}>
              <img
                src={product.coverUrl}
                alt={product.title}
                width={800}
                height={500}
                fetchPriority="high"
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }}
              />
            </div>
          )}
        </div>
      </section>

      {/* Main Content Modules */}
      <div className="grid-2" style={{ marginBottom: 40, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <section className="surface-card">
            <h2 style={{ fontSize: '1.35rem', marginBottom: 12 }}>{lang === 'id' ? 'Ringkasan Produk' : 'Overview'}</h2>
            <div className="prose" dangerouslySetInnerHTML={{ __html: overviewHtml }} />
          </section>

          {product.problemMd && (
            <section className="surface-card">
              <h2 style={{ fontSize: '1.35rem', marginBottom: 12 }}>{lang === 'id' ? 'Masalah yang Diselesaikan' : 'Problem Solved'}</h2>
              <p style={{ color: 'var(--text-secondary)' }}>{product.problemMd}</p>
            </section>
          )}

          {product.features.length > 0 && (
            <section className="surface-card">
              <h2 style={{ fontSize: '1.35rem', marginBottom: 12 }}>{lang === 'id' ? 'Fitur Utama' : 'Key Features'}</h2>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
                {product.features.map((f) => (
                  <li key={f} style={{ display: 'flex', gap: 10 }}>
                    <Check size={18} color="var(--accent-strong)" style={{ flexShrink: 0, marginTop: 3 }} />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {caseStudyHtml && (
            <section className="surface-card">
              <h2 style={{ fontSize: '1.35rem', marginBottom: 12 }}>
                {lang === 'id' ? 'Simulasi & Data Ilustrasi' : 'Sample Figures & Case Notes'}
              </h2>
              <div className="prose" dangerouslySetInnerHTML={{ __html: caseStudyHtml }} />
            </section>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <section className="surface-card">
            <h2 style={{ fontSize: '1.35rem', marginBottom: 12 }}>{lang === 'id' ? 'Arsitektur & Alur Kerja' : 'Workflow & Architecture'}</h2>
            {product.workflowMd && (
              <p style={{ marginBottom: 12 }}>
                <strong>{lang === 'id' ? 'Alur:' : 'Workflow:'}</strong> {product.workflowMd}
              </p>
            )}
            {product.architectureMd && (
              <p style={{ marginBottom: 14 }}>
                <strong>{lang === 'id' ? 'Arsitektur:' : 'Architecture:'}</strong> {product.architectureMd}
              </p>
            )}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {product.techStack.map((tech) => (
                <span key={tech} className="tech-tag">
                  {tech}
                </span>
              ))}
            </div>
          </section>

          {product.docsMd && (
            <section className="surface-card">
              <h2 style={{ fontSize: '1.35rem', marginBottom: 10 }}>{lang === 'id' ? 'Panduan Akses & Penggunaan' : 'Documentation'}</h2>
              <p style={{ color: 'var(--text-secondary)' }}>{product.docsMd}</p>
            </section>
          )}

          {changelogHtml && (
            <section className="surface-card">
              <h2 style={{ fontSize: '1.35rem', marginBottom: 10 }}>Changelog</h2>
              <div className="prose" dangerouslySetInnerHTML={{ __html: changelogHtml }} />
            </section>
          )}

          {product.faq.length > 0 && (
            <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h2 style={{ fontSize: '1.35rem', marginBottom: 4 }}>FAQ</h2>
              {product.faq.map((item) => (
                <details key={item.q} className="faq-item">
                  <summary>
                    <span>{item.q}</span>
                    <ChevronDown size={16} />
                  </summary>
                  <div className="faq-answer">{item.a}</div>
                </details>
              ))}
            </section>
          )}
        </div>
      </div>

      {/* Screenshot Gallery */}
      {product.screenshots.length > 0 && (
        <section className="section-block">
          <h2 style={{ fontSize: '1.6rem', marginBottom: 16 }}>
            {lang === 'id' ? `Galeri Screenshot (${product.screenshots.length})` : `Screenshot Gallery (${product.screenshots.length})`}
          </h2>
          <ScreenshotGallery images={product.screenshots} />
        </section>
      )}

      {/* Related Products */}
      <section className="section-block">
        <h2 style={{ fontSize: '1.6rem', marginBottom: 16 }}>{dict.common.relatedContent}</h2>
        <div className="grid-3">
          {related.map((p) => (
            <ProductCard key={p.id} product={p} lang={lang} />
          ))}
        </div>
      </section>
    </div>
  );
}
