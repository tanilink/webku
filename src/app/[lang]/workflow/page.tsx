import type { Metadata } from 'next';
import Link from 'next/link';
import { getDictionary, type Lang } from '@/lib/i18n';
import { Breadcrumb } from '@/components/layout/Breadcrumb';

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: lang === 'id' ? 'Alur Kerja' : 'Our Workflow',
    alternates: {
      canonical: `https://ansor.studio/${lang}/workflow`,
      languages: { id: 'https://ansor.studio/id/workflow', en: 'https://ansor.studio/en/workflow' },
    },
  };
}

export default async function WorkflowPage({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const dict = getDictionary(lang);

  const steps = [
    { num: '01', titleId: 'Discovery & Audit', titleEn: 'Discovery & Audit', descId: 'Memahami alur operasional, masalah utama, dan target pengguna.', descEn: 'Understand business operations, bottlenecks, and user goals.' },
    { num: '02', titleId: 'Perencanaan & Skema', titleEn: 'Planning & Schema', descId: 'Menyusun arsitektur database, integrasi API, dan estimasi jadwal.', descEn: 'Define database architecture, API integrations, and milestones.' },
    { num: '03', titleId: 'Desain UI/UX', titleEn: 'UI/UX Design', descId: 'Merancang antarmuka responsif dan aksesibel di mobile serta desktop.', descEn: 'Craft accessible responsive interfaces for mobile and desktop.' },
    { num: '04', titleId: 'Pengembangan Sistem', titleEn: 'Engineering', descId: 'Implementasi aplikasi web/Android, bot AI, dan payment gateway.', descEn: 'Build web/Android apps, AI bots, and payment integrations.' },
    { num: '05', titleId: 'Pengujian & Keamanan', titleEn: 'QA & Security Testing', descId: 'Uji transaksi, auto-refund, aksesibilitas, dan performa.', descEn: 'Verify transaction safety, auto-refunds, accessibility, and speed.' },
    { num: '06', titleId: 'Rilis & Pemeliharaan', titleEn: 'Release & Support', descId: 'Deploy ke produksi, serah terima panduan, dan dukungan berlanjut.', descEn: 'Production deployment, admin training, and ongoing support.' },
  ];

  return (
    <div className="container">
      <Breadcrumb items={[{ label: dict.nav.home, href: `/${lang}` }, { label: dict.nav.workflow }]} />

      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', marginBottom: 8 }}>
          {lang === 'id' ? 'Alur Kerja Studio' : 'Studio Delivery Workflow'}
        </h1>
        <p style={{ color: 'var(--text-muted)', maxWidth: '64ch' }}>
          {lang === 'id' ? 'Enam tahapan terstruktur agar proyek selesai tepat sasaran, aman, dan mudah dirawat.' : 'Six structured engineering stages from initial discovery to production maintenance.'}
        </p>
      </div>

      <div className="grid-3" style={{ marginBottom: 32 }}>
        {steps.map((s) => (
          <div key={s.num} className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="badge badge-gold" style={{ width: 'fit-content' }}>STEP {s.num}</span>
            <h2 style={{ fontSize: '1.2rem' }}>{lang === 'en' ? s.titleEn : s.titleId}</h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{lang === 'en' ? s.descEn : s.descId}</p>
          </div>
        ))}
      </div>

      <Link href={`/${lang}/contact`} className="btn btn-gold">
        {dict.nav.startProject} &rarr;
      </Link>
    </div>
  );
}
