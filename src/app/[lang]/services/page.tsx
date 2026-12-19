import type { Metadata } from 'next';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { getPublishedServices } from '@/db/queries';
import { getDictionary, type Lang } from '@/lib/i18n';
import { formatServicePrice, parseServicePricing } from '@/lib/cms/service-pricing';
import { Breadcrumb } from '@/components/layout/Breadcrumb';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: lang === 'id' ? 'Layanan & Solusi Teknologi' : 'Technology Services',
    alternates: {
      canonical: `https://ansor.studio/${lang}/services`,
      languages: { id: 'https://ansor.studio/id/services', en: 'https://ansor.studio/en/services' },
    },
  };
}

export default async function ServicesPage({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const dict = getDictionary(lang);
  const services = await getPublishedServices(lang);

  return (
    <div className="container">
      <Breadcrumb items={[{ label: dict.nav.home, href: `/${lang}` }, { label: dict.nav.services }]} />

      <div style={{ marginBottom: 22 }}>
        <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', marginBottom: 8 }}>
          {lang === 'id' ? 'Layanan Engineering & Kustomisasi Studio' : 'Engineering & Custom Studio Services'}
        </h1>
        <p style={{ color: 'var(--text-muted)', maxWidth: '68ch' }}>
          {lang === 'id'
            ? 'Seluruh aplikasi publik Ansor Studio tetap gratis untuk dicoba. Layanan profesional di bawah ini ditujukan bagi mitra yang membutuhkan setup khusus, branding usaha sendiri (white-label), integrasi server/WhatsApp/QRIS, atau pengembangan sistem custom.'
            : 'All public showcase apps remain free to try. The services below are for partners seeking dedicated setup, white-label branding, private servers, WhatsApp/QRIS integration, or tailor-made builds.'}
        </p>
      </div>

      <div
        className="surface-card"
        style={{
          marginBottom: 26,
          padding: '14px 18px',
          background: 'linear-gradient(135deg, var(--accent-soft) 0%, var(--bg-surface) 100%)',
          borderColor: 'var(--accent-border)',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div style={{ fontSize: '0.88rem', lineHeight: 1.55 }}>
          <strong>{lang === 'id' ? 'Prinsip Transparansi:' : 'Transparent Positioning:'}</strong>{' '}
          {lang === 'id'
            ? 'Tarif "Mulai Rp ..." adalah patokan jasa setup, integrasi API, & kepemilikan sistem pribadi — biaya akhir menyesuaikan ruang lingkup fitur.'
            : '"From IDR ..." rates benchmark engineering setup, API integration, and private deployment — final quotes follow your exact scope.'}
        </div>
        <Link href={`/${lang}/contact`} className="btn btn-gold btn-sm">
          {lang === 'id' ? 'Diskusi Kebutuhan Gratis' : 'Free Scoping Chat'} &rarr;
        </Link>
      </div>

      <div className="grid-3">
        {services.map((s) => {
          const pricing = parseServicePricing(s.pricing);
          const priceText = formatServicePrice(pricing, lang);
          const scopeLabel = lang === 'en' ? pricing?.scopeBadgeEn : pricing?.scopeBadgeId;

          return (
            <article
              key={s.id}
              className="surface-card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                border: pricing?.popular ? '2px solid var(--accent)' : undefined,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--accent-strong)', fontWeight: 700, textTransform: 'uppercase' }}>
                  {scopeLabel || s.categorySlug}
                </span>
                {pricing?.popular && <span className="badge badge-gold">{lang === 'id' ? 'Populer' : 'Popular'}</span>}
              </div>
              <h2 style={{ fontSize: '1.2rem' }}>{s.title}</h2>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', fontWeight: 800 }}>
                {priceText}
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{s.summary}</p>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 'auto' }}>
                {s.deliverables.map((d) => (
                  <li key={d} style={{ display: 'flex', gap: 8, fontSize: '0.86rem' }}>
                    <Check size={16} color="var(--accent-strong)" style={{ flexShrink: 0, marginTop: 3 }} />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
              <Link href={`/${lang}/services/${s.slug}`} className="btn btn-forest btn-sm">
                {dict.common.viewDetail} &rarr;
              </Link>
            </article>
          );
        })}
      </div>
    </div>
  );
}
