import type { Metadata } from 'next';
import Link from 'next/link';
import { getDictionary, type Lang } from '@/lib/i18n';
import { Breadcrumb } from '@/components/layout/Breadcrumb';

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: lang === 'id' ? 'Tentang Studio' : 'About Studio',
    alternates: {
      canonical: `https://ansor.studio/${lang}/about`,
      languages: { id: 'https://ansor.studio/id/about', en: 'https://ansor.studio/en/about' },
    },
  };
}

export default async function AboutPage({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const dict = getDictionary(lang);

  return (
    <div className="container">
      <Breadcrumb items={[{ label: dict.nav.home, href: `/${lang}` }, { label: dict.nav.about }]} />

      <section className="forest-panel section-block" style={{ marginBottom: 28 }}>
        <span className="badge badge-gold" style={{ marginBottom: 12 }}>KEDIRI, JAWA TIMUR — INDONESIA</span>
        <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', marginBottom: 12 }}>
          {lang === 'id' ? 'Tentang Ansor Studio' : 'About Ansor Studio'}
        </h1>
        <p style={{ color: 'var(--forest-muted)', maxWidth: '68ch', fontSize: '1.05rem' }}>
          {lang === 'id'
            ? 'Didirikan oleh Mas Ansor, seorang Android & Web Artisan dengan 7+ tahun pengalaman merancang perangkat lunak fungsional untuk UMKM, komunitas lokal, sistem PPOB, dan otomasi bisnis berbasis bot.'
            : 'Founded by Mas Ansor, an Android & Web Artisan with 7+ years of experience building practical software for Indonesian SMEs, civic portals, PPOB platforms, and AI bot automation.'}
        </p>
      </section>

      <div className="grid-2" style={{ marginBottom: 40 }}>
        <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ fontSize: '1.3rem' }}>{lang === 'id' ? 'Fokus & Filosofi Kerja' : 'Engineering Philosophy'}</h2>
          <p style={{ color: 'var(--text-muted)' }}>
            {lang === 'id'
              ? 'Membangun ekosistem digital dengan ketelitian dan hati. Setiap baris kode ditujukan untuk memecahkan masalah nyata di lapangan — mulai dari menghitung modal porsi UMKM, mempercepat layanan surat warga desa, hingga otomasi transaksi 24/7.'
              : 'Every line of code is crafted to solve tangible operational challenges — from SME portion-costing and digital village services to 24/7 chat automation.'}
          </p>
        </div>

        <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ fontSize: '1.3rem' }}>{lang === 'id' ? 'Bidang Utama' : 'Core Domains'}</h2>
          <ul style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6, color: 'var(--text-secondary)' }}>
            <li>{lang === 'id' ? 'Aplikasi Android Native & Cross-Platform (Kotlin, Flutter, React Native)' : 'Android Native & Cross-Platform Apps (Kotlin, Flutter, React Native)'}</li>
            <li>{lang === 'id' ? 'Platform Web UMKM, Kasir POS & PPOB (Next.js, React, Vue, Laravel)' : 'SME Web Apps, POS & PPOB Platforms (Next.js, React, Vue, Laravel)'}</li>
            <li>{lang === 'id' ? 'Otomasi Bot WhatsApp & Telegram + AI (Node.js, Digiflazz, QRIS)' : 'WhatsApp & Telegram Bot Automation + AI (Node.js, Digiflazz, QRIS)'}</li>
            <li>{lang === 'id' ? 'Literasi Digital & Publikasi (Novel Layar Retak)' : 'Digital Literacy & Publishing (Layar Retak)'}</li>
          </ul>
          <div style={{ marginTop: 'auto', paddingTop: 10 }}>
            <Link href={`/${lang}/contact`} className="btn btn-forest btn-sm">
              {dict.nav.contact} &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
