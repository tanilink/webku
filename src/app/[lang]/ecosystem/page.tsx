import type { Metadata } from 'next';
import { getDictionary, type Lang } from '@/lib/i18n';
import { Breadcrumb } from '@/components/layout/Breadcrumb';
import { EcosystemDiagram } from '@/components/content/EcosystemDiagram';

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: lang === 'id' ? 'Ekosistem Teknologi' : 'Technology Ecosystem',
    alternates: {
      canonical: `https://ansor.studio/${lang}/ecosystem`,
      languages: { id: 'https://ansor.studio/id/ecosystem', en: 'https://ansor.studio/en/ecosystem' },
    },
  };
}

export default async function EcosystemPage({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const dict = getDictionary(lang);

  return (
    <div className="container">
      <Breadcrumb items={[{ label: dict.nav.home, href: `/${lang}` }, { label: dict.nav.ecosystem }]} />

      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', marginBottom: 8 }}>
          {lang === 'id' ? 'Ekosistem Teknologi Ansor Studio' : 'Ansor Studio Technology Ecosystem'}
        </h1>
        <p style={{ color: 'var(--text-muted)', maxWidth: '66ch' }}>
          {lang === 'id'
            ? 'Bagaimana produk PPOB, bot WhatsApp, kasir UMKM, notifikasi laundry, hingga karya literasi saling terhubung dalam arsitektur terintegrasi.'
            : 'How PPOB portals, WhatsApp bots, SME POS apps, laundry operations, and literary tools connect across shared APIs and wallets.'}
        </p>
      </div>

      <EcosystemDiagram lang={lang} />
    </div>
  );
}
