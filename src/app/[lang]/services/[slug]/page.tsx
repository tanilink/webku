import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { maybeApplyDynamicRedirect } from '@/lib/cms/redirects';
import { Check, ChevronDown } from 'lucide-react';
import { getPublishedProducts, getPublishedServiceBySlug } from '@/db/queries';
import { formatMetadataTitle, getDictionary, type Lang } from '@/lib/i18n';
import { formatServicePrice, parseServicePricing } from '@/lib/cms/service-pricing';
import { Breadcrumb } from '@/components/layout/Breadcrumb';
import { ProductCard } from '@/components/content/ProductCard';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Lang; slug: string }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  const service = await getPublishedServiceBySlug(slug, lang);
  if (!service) return {};
  return {
    title: formatMetadataTitle(service.seoTitle),
    description: service.seoDescription,
    alternates: {
      canonical: `https://ansor.studio/${lang}/services/${slug}`,
      languages: {
        id: `https://ansor.studio/id/services/${slug}`,
        en: `https://ansor.studio/en/services/${slug}`,
      },
    },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ lang: Lang; slug: string }>;
}) {
  const { lang, slug } = await params;
  const dict = getDictionary(lang);
  const [service, products] = await Promise.all([
    getPublishedServiceBySlug(slug, lang),
    getPublishedProducts(lang),
  ]);

  if (!service) {
    await maybeApplyDynamicRedirect(`/${lang}/services/${slug}`);
    notFound();
  }

  const pricing = parseServicePricing(service.pricing);
  const priceText = formatServicePrice(pricing, lang);
  const scopeLabel = lang === 'en' ? pricing?.scopeBadgeEn : pricing?.scopeBadgeId;

  const relatedSlugs = pricing?.relatedProductSlugs ?? [];
  const matchedRelated = relatedSlugs
    .map((relSlug) => products.find((p) => p.slug === relSlug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  const verifiedExamples = matchedRelated.length > 0 ? matchedRelated : products.filter((p) => p.isFeatured).slice(0, 3);

  return (
    <div className="container">
      <Breadcrumb
        items={[
          { label: dict.nav.home, href: `/${lang}` },
          { label: dict.nav.services, href: `/${lang}/services` },
          { label: service.title },
        ]}
      />

      <section className="forest-panel section-block" style={{ marginBottom: 28 }}>
        <span className="badge badge-gold" style={{ marginBottom: 12 }}>
          {(scopeLabel || service.categorySlug).toUpperCase()}
        </span>
        <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', marginBottom: 12 }}>{service.title}</h1>
        <p style={{ color: 'var(--forest-muted)', maxWidth: '64ch', fontSize: '1.04rem', marginBottom: 14 }}>
          {service.summary}
        </p>
        <p style={{ color: 'var(--forest-muted)', fontSize: '0.84rem', maxWidth: '64ch', marginBottom: 18, opacity: 0.9 }}>
          {lang === 'id'
            ? 'Catatan: Aplikasi showcase publik kami tetap gratis di halaman Produk. Layanan ini mencakup jasa setup khusus, branding bisnis Anda sendiri, atau integrasi ke server & API pribadi.'
            : 'Note: Our public showcase apps remain free on the Products catalog. This service covers custom setup, your own white-label branding, and private server/API integrations.'}
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
          <span className="badge" style={{ fontSize: '0.9rem', padding: '8px 16px' }}>
            {priceText}
          </span>
          <Link href={`/${lang}/contact?service=${encodeURIComponent(service.title)}`} className="btn btn-gold">
            {lang === 'id' ? 'Konsultasi Layanan Ini' : 'Inquire About This Service'} &rarr;
          </Link>
        </div>
      </section>

      <div className="grid-2" style={{ marginBottom: 40 }}>
        <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ fontSize: '1.3rem' }}>{lang === 'id' ? 'Masalah & Ruang Lingkup' : 'Problems & Scope'}</h2>
          {service.problemsMd && <p>{service.problemsMd}</p>}
          {service.scopeMd && <p style={{ color: 'var(--text-muted)' }}>{service.scopeMd}</p>}
          {service.methodologyMd && (
            <p>
              <strong>{lang === 'id' ? 'Metodologi:' : 'Methodology:'}</strong> {service.methodologyMd}
            </p>
          )}
        </div>

        <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ fontSize: '1.3rem' }}>{lang === 'id' ? 'Deliverables & Proses' : 'Deliverables & Process'}</h2>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {service.deliverables.map((d) => (
              <li key={d} style={{ display: 'flex', gap: 8 }}>
                <Check size={17} color="var(--accent-strong)" style={{ flexShrink: 0, marginTop: 3 }} />
                <span>{d}</span>
              </li>
            ))}
          </ul>
          {service.process.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, paddingTop: 10 }}>
              {service.process.map((step, i) => (
                <span key={step} className="tech-tag">
                  0{i + 1}. {step}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {service.faq.length > 0 && (
        <section className="section-block" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: 4 }}>FAQ</h2>
          {service.faq.map((f) => (
            <details key={f.q} className="faq-item">
              <summary>
                <span>{f.q}</span>
                <ChevronDown size={16} />
              </summary>
              <div className="faq-answer">{f.a}</div>
            </details>
          ))}
        </section>
      )}

      <section className="section-block">
        <h2 style={{ fontSize: '1.5rem', marginBottom: 16 }}>
          {lang === 'id' ? 'Contoh Proyek Terkait' : 'Related Studio Projects'}
        </h2>
        <div className="grid-3">
          {verifiedExamples.map((p) => (
            <ProductCard key={p.id} product={p} lang={lang} />
          ))}
        </div>
      </section>
    </div>
  );
}
