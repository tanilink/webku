import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { maybeApplyDynamicRedirect } from '@/lib/cms/redirects';
import { BookOpen, Check, ChevronDown, Code2, Download, ExternalLink, History, Layers, Sparkles } from 'lucide-react';
import { getPublishedProductBySlug, getPublishedProducts } from '@/db/queries';
import { formatMetadataTitle, getDictionary, type Lang } from '@/lib/i18n';
import { renderMarkdownWithToc, sanitizeUrl } from '@/lib/security/sanitize';
import { Breadcrumb } from '@/components/layout/Breadcrumb';
import { ScreenshotGallery } from '@/components/content/ScreenshotGallery';
import { ProductCard } from '@/components/content/ProductCard';

export const dynamic = 'force-dynamic';

function parseWorkflowSteps(workflowMd: string): string[] {
  const trimmed = workflowMd.trim();
  if (!trimmed || trimmed.includes('\n\n')) return [];
  const parts = trimmed
    .split(/\s*(?:->|→)\s*/)
    .map((s) => s.replace(/^\d+[\.\)]\s*/, '').trim())
    .filter(Boolean);
  return parts.length >= 2 ? parts : [];
}

function getPricingLabel(pricing: Record<string, unknown> | null, lang: Lang): string | null {
  if (!pricing) return null;
  const val = lang === 'en' ? (pricing.labelEn ?? pricing.labelId) : (pricing.labelId ?? pricing.labelEn);
  return typeof val === 'string' && val.trim() ? val.trim() : null;
}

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

  if (!product) {
    await maybeApplyDynamicRedirect(`/${lang}/products/${slug}`);
    notFound();
  }

  const related = allProducts.filter((p) => p.slug !== product.slug).slice(0, 3);
  const statusLabel = dict.statusLabels[product.status] ?? product.status;
  const pricingLabel = getPricingLabel(product.pricing, lang);
  const workflowSteps = product.workflowMd ? parseWorkflowSteps(product.workflowMd) : [];

  const cleanedOverviewMd = product.overviewMd
    .replace(/^\s*#{1,3}\s*(?:Ringkasan Produk|Product Overview|Overview)\s*(?:\r?\n)+/i, '')
    .trim();

  const overviewHtml = renderMarkdownWithToc(cleanedOverviewMd || product.overviewMd).html;
  const problemHtml = product.problemMd ? renderMarkdownWithToc(product.problemMd).html : '';
  const workflowHtml =
    product.workflowMd && workflowSteps.length === 0 ? renderMarkdownWithToc(product.workflowMd).html : '';
  const architectureHtml = product.architectureMd ? renderMarkdownWithToc(product.architectureMd).html : '';
  const caseStudyHtml = product.caseStudyMd ? renderMarkdownWithToc(product.caseStudyMd).html : '';
  const docsHtml = product.docsMd ? renderMarkdownWithToc(product.docsMd).html : '';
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

  let sectionNum = 0;
  const nextKicker = () => String(++sectionNum).padStart(2, '0');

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
      <section className="forest-panel product-hero">
        <div className="product-hero-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <span className="badge badge-gold">{product.categoryName}</span>
              <span className="badge">{statusLabel}</span>
              <span className="badge">{product.version}</span>
              {product.packageSize && <span className="badge">{product.packageSize}</span>}
              {pricingLabel && <span className="badge">{pricingLabel}</span>}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              {product.iconUrl && (
                <img
                  src={product.iconUrl}
                  alt={product.title}
                  width={56}
                  height={56}
                  style={{
                    borderRadius: 14,
                    objectFit: 'cover',
                    border: '1px solid rgba(255,255,255,0.2)',
                    flexShrink: 0,
                  }}
                />
              )}
              <h1 style={{ fontSize: 'clamp(1.85rem, 3.8vw, 2.75rem)' }}>{product.title}</h1>
            </div>

            <p style={{ color: 'var(--forest-muted)', fontSize: '1.05rem', lineHeight: 1.65, maxWidth: '58ch' }}>
              {product.tagline}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
              {product.downloadUrl && (
                <a
                  href={sanitizeUrl(product.downloadUrl)}
                  download={!product.downloadUrl.startsWith('http')}
                  target={product.downloadUrl.startsWith('http') ? '_blank' : undefined}
                  rel={product.downloadUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="btn btn-gold"
                >
                  <Download size={16} /> {dict.common.download} ({product.packageSize || 'File'})
                </a>
              )}
              {product.externalUrl && (
                <a
                  href={sanitizeUrl(product.externalUrl)}
                  target={product.externalUrl.startsWith('http') ? '_blank' : undefined}
                  rel={product.externalUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="btn btn-secondary"
                >
                  <ExternalLink size={16} /> {dict.common.visitSite}
                </a>
              )}
              {product.repoUrl && (
                <a
                  href={sanitizeUrl(product.repoUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                >
                  <Code2 size={16} /> {lang === 'id' ? 'Source Repo' : 'Source Repo'}
                </a>
              )}
              <Link href={`/${lang}/contact?service=${encodeURIComponent(product.title)}`} className="btn btn-secondary">
                {lang === 'id' ? 'Tanya / Request Demo' : 'Inquire / Request Demo'}
              </Link>
            </div>
          </div>

          {product.coverUrl && (
            <div className="product-hero-cover">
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

      {/* Asymmetric Editorial Spec Shell */}
      <div className="product-detail-shell">
        {/* Main Editorial Narrative */}
        <article className="product-editorial-sheet">
          <section className="product-section">
            <span className="product-kicker">{nextKicker()} · Overview</span>
            <h2 className="product-section-title">{lang === 'id' ? 'Ringkasan Produk' : 'Product Overview'}</h2>
            <div className="prose" dangerouslySetInnerHTML={{ __html: overviewHtml }} />

            {problemHtml && (
              <div className="product-callout" style={{ marginTop: 22 }}>
                <h3 style={{ fontSize: '1.02rem', fontWeight: 600, marginBottom: 8, color: 'var(--text-primary)' }}>
                  {lang === 'id' ? 'Masalah yang Diselesaikan' : 'Problem Solved'}
                </h3>
                <div className="prose" style={{ fontSize: '0.94rem' }} dangerouslySetInnerHTML={{ __html: problemHtml }} />
              </div>
            )}
          </section>

          {(product.features.length > 0 || product.benefits.length > 0) && (
            <section className="product-section">
              <span className="product-kicker">{nextKicker()} · Capabilities</span>
              {product.features.length > 0 && (
                <>
                  <h2 className="product-section-title">{lang === 'id' ? 'Fitur Utama' : 'Key Features'}</h2>
                  <ul className="product-check-grid">
                    {product.features.map((f) => (
                      <li key={f} className="product-check-item">
                        <span className="product-check-icon" aria-hidden="true">
                          <Check size={14} strokeWidth={2.5} />
                        </span>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {product.benefits.length > 0 && (
                <div style={{ marginTop: product.features.length > 0 ? 24 : 0 }}>
                  <h3 style={{ fontSize: '1.08rem', fontWeight: 600, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Sparkles size={16} color="var(--accent-strong)" />
                    {lang === 'id' ? 'Manfaat & Dampak Operasional' : 'Key Benefits & Outcomes'}
                  </h3>
                  <ul className="product-check-grid">
                    {product.benefits.map((b) => (
                      <li key={b} className="product-check-item">
                        <span className="product-check-icon" aria-hidden="true">
                          <Check size={14} strokeWidth={2.5} />
                        </span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          {(workflowSteps.length > 0 || workflowHtml || architectureHtml) && (
            <section className="product-section">
              <span className="product-kicker">{nextKicker()} · System Design</span>
              <h2 className="product-section-title">
                {lang === 'id' ? 'Arsitektur & Alur Kerja' : 'Workflow & Architecture'}
              </h2>

              {workflowSteps.length > 0 && (
                <ol className="product-workflow-track" style={{ listStyle: 'none' }}>
                  {workflowSteps.map((step, idx) => (
                    <li key={`${idx}-${step}`} className="product-workflow-step">
                      <span className="product-step-num">{String(idx + 1).padStart(2, '0')}</span>
                      <span style={{ fontSize: '0.92rem', lineHeight: 1.55, color: 'var(--text-primary)' }}>{step}</span>
                    </li>
                  ))}
                </ol>
              )}

              {workflowHtml && (
                <div className="prose" style={{ marginBottom: 18 }} dangerouslySetInnerHTML={{ __html: workflowHtml }} />
              )}

              {architectureHtml && (
                <div className="product-arch-box">
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.72rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      color: 'var(--text-muted)',
                      marginBottom: 6,
                    }}
                  >
                    {lang === 'id' ? 'Spesifikasi Arsitektur' : 'Architecture Notes'}
                  </div>
                  <div className="prose" style={{ fontSize: '0.93rem' }} dangerouslySetInnerHTML={{ __html: architectureHtml }} />
                </div>
              )}
            </section>
          )}

          {caseStudyHtml && (
            <section className="product-section">
              <span className="product-kicker">{nextKicker()} · Simulation</span>
              <h2 className="product-section-title">
                {lang === 'id' ? 'Simulasi & Data Ilustrasi' : 'Sample Figures & Case Notes'}
              </h2>
              <div className="prose" dangerouslySetInnerHTML={{ __html: caseStudyHtml }} />
            </section>
          )}

          {product.faq.length > 0 && (
            <section className="product-section">
              <span className="product-kicker">{nextKicker()} · Answers</span>
              <h2 className="product-section-title">FAQ</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {product.faq.map((item) => (
                  <details key={item.q} className="faq-item">
                    <summary>
                      <span>{item.q}</span>
                      <ChevronDown size={16} />
                    </summary>
                    <div className="faq-answer">{item.a}</div>
                  </details>
                ))}
              </div>
            </section>
          )}
        </article>

        {/* Right Sticky Technical Sidebar */}
        <aside className="product-sidebar">
          <section className="product-side-card">
            <h2 className="product-side-title">
              <Layers size={17} color="var(--accent-strong)" />
              {lang === 'id' ? 'Informasi & Stack' : 'Specs & Tech Stack'}
            </h2>
            <div className="spec-list">
              <div className="spec-row">
                <span className="spec-label">{lang === 'id' ? 'Kategori' : 'Category'}</span>
                <span className="spec-val">{product.categoryName}</span>
              </div>
              <div className="spec-row">
                <span className="spec-label">Status</span>
                <span className="spec-val">{statusLabel}</span>
              </div>
              <div className="spec-row">
                <span className="spec-label">{lang === 'id' ? 'Versi' : 'Version'}</span>
                <span className="spec-val">{product.version}</span>
              </div>
              {product.packageSize && (
                <div className="spec-row">
                  <span className="spec-label">{lang === 'id' ? 'Paket / Platform' : 'Package / Type'}</span>
                  <span className="spec-val">{product.packageSize}</span>
                </div>
              )}
              {pricingLabel && (
                <div className="spec-row">
                  <span className="spec-label">{lang === 'id' ? 'Skema' : 'Pricing'}</span>
                  <span className="spec-val">{pricingLabel}</span>
                </div>
              )}
            </div>

            {product.techStack.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {product.techStack.map((tech) => (
                  <span key={tech} className="tech-tag">
                    {tech}
                  </span>
                ))}
              </div>
            )}
          </section>

          <section
            className="product-side-card"
            style={{
              background: 'linear-gradient(135deg, var(--accent-soft) 0%, var(--bg-surface) 100%)',
              borderColor: 'var(--accent-border)',
            }}
          >
            <h2 className="product-side-title" style={{ fontSize: '0.96rem' }}>
              {lang === 'id' ? 'Butuh Versi Brand Usaha Anda?' : 'Need a Custom-Branded Version?'}
            </h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', lineHeight: 1.55, marginBottom: 12 }}>
              {lang === 'id'
                ? 'Versi publik ini gratis digunakan. Jika butuh logo usaha sendiri, server pribadi, atau integrasi WhatsApp/QRIS khusus, lihat layanan studio kami.'
                : 'This public release is free to use. Looking for custom branding, a private server, or tailored WhatsApp/QRIS integration?'}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <Link href={`/${lang}/services/whitelabel-umkm-desa`} className="btn btn-gold btn-sm">
                {lang === 'id' ? 'Layanan Kustomisasi' : 'Custom Service'}
              </Link>
              <Link href={`/${lang}/contact?service=${encodeURIComponent(`Kustomisasi ${product.title}`)}`} className="btn btn-secondary btn-sm">
                {lang === 'id' ? 'Konsultasi' : 'Inquire'}
              </Link>
            </div>
          </section>

          {docsHtml && (
            <section className="product-side-card">
              <h2 className="product-side-title">
                <BookOpen size={17} color="var(--accent-strong)" />
                {lang === 'id' ? 'Panduan Akses & Penggunaan' : 'Documentation & Access'}
              </h2>
              <div className="prose prose-compact" dangerouslySetInnerHTML={{ __html: docsHtml }} />
            </section>
          )}

          {changelogHtml && (
            <section className="product-side-card">
              <h2 className="product-side-title">
                <History size={17} color="var(--accent-strong)" />
                Changelog
              </h2>
              <div className="prose prose-compact" dangerouslySetInnerHTML={{ __html: changelogHtml }} />
            </section>
          )}
        </aside>
      </div>

      {/* Screenshot Gallery */}
      {product.screenshots.length > 0 && (
        <section className="section-block">
          <h2 style={{ fontSize: '1.5rem', marginBottom: 16 }}>
            {lang === 'id' ? `Galeri Screenshot (${product.screenshots.length})` : `Screenshot Gallery (${product.screenshots.length})`}
          </h2>
          <ScreenshotGallery images={product.screenshots} />
        </section>
      )}

      {/* Related Products */}
      <section className="section-block">
        <h2 style={{ fontSize: '1.5rem', marginBottom: 16 }}>{dict.common.relatedContent}</h2>
        <div className="grid-3">
          {related.map((p) => (
            <ProductCard key={p.id} product={p} lang={lang} />
          ))}
        </div>
      </section>
    </div>
  );
}
