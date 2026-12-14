import type { Metadata } from 'next';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { getPublishedServices } from '@/db/queries';
import { getDictionary, type Lang } from '@/lib/i18n';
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

      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', marginBottom: 8 }}>
          {lang === 'id' ? 'Layanan Engineering & Automasi Bot' : 'Engineering & Bot Automation Services'}
        </h1>
        <p style={{ color: 'var(--text-muted)', maxWidth: '64ch' }}>
          {lang === 'id'
            ? 'Dari bot WhatsApp & Telegram AI 24/7 hingga aplikasi web dan Android custom yang dirancang untuk kebutuhan operasional nyata.'
            : 'From 24/7 WhatsApp & Telegram AI bots to tailored web platforms and Android applications.'}
        </p>
      </div>

      <div className="grid-3">
        {services.map((s) => {
          const pricing = s.pricing as { minIdr?: number; maxIdr?: number; labelId?: string; labelEn?: string; popular?: boolean } | null;
          const priceText = pricing?.minIdr
            ? `Rp ${(pricing.minIdr / 1000).toLocaleString('id-ID')}rb – ${(pricing.maxIdr! / 1_000_000).toLocaleString('id-ID')}jt`
            : (lang === 'en' ? pricing?.labelEn : pricing?.labelId) || (lang === 'id' ? 'Sesuai Kebutuhan' : 'Custom Quote');

          return (
            <article key={s.id} className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: '1.25rem' }}>{s.title}</h2>
                {pricing?.popular && <span className="badge badge-gold">{lang === 'id' ? 'Populer' : 'Popular'}</span>}
              </div>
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
