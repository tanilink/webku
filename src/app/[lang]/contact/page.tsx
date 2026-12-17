import type { Metadata } from 'next';
import { getDictionary, type Lang } from '@/lib/i18n';
import { Breadcrumb } from '@/components/layout/Breadcrumb';
import { InquiryForm } from '@/components/content/InquiryForm';

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: lang === 'id' ? 'Kontak & Konsultasi' : 'Contact & Inquiry',
    alternates: {
      canonical: `https://ansor.studio/${lang}/contact`,
      languages: { id: 'https://ansor.studio/id/contact', en: 'https://ansor.studio/en/contact' },
    },
  };
}

export default async function ContactPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: Lang }>;
  searchParams: Promise<{ service?: string }>;
}) {
  const { lang } = await params;
  const sp = await searchParams;
  const dict = getDictionary(lang);

  return (
    <div className="container">
      <Breadcrumb items={[{ label: dict.nav.home, href: `/${lang}` }, { label: dict.nav.contact }]} />

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="forest-panel" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <span className="badge badge-gold" style={{ width: 'fit-content' }}>
            {lang === 'id' ? 'KONSULTASI GRATIS' : 'FREE CONSULTATION'}
          </span>
          <h1 style={{ fontSize: 'clamp(1.8rem, 3.8vw, 2.5rem)' }}>
            {lang === 'id' ? 'Mari Diskusikan Proyek Anda' : "Let's Build Together"}
          </h1>
          <p style={{ color: 'var(--forest-muted)' }}>
            {lang === 'id'
              ? 'Kirimkan brief kebutuhan aplikasi Android, Web POS/PPOB, atau Bot WhatsApp/Telegram Anda melalui formulir ini.'
              : 'Share your Android app, Web POS/PPOB, or WhatsApp/Telegram automation requirements using this validated inquiry form.'}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 10 }}>
            <div><strong>WhatsApp:</strong> <a href="https://wa.me/6287859000779?text=Halo%20Mas%20Ansor" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)' }}>+62 878-5900-0779</a></div>
            <div><strong>{lang === 'id' ? 'Lokasi' : 'Location'}:</strong> Kediri, Jawa Timur — Indonesia</div>
            <div style={{ color: 'var(--forest-muted)', fontSize: '0.88rem' }}>
              {lang === 'id' ? 'Atau kirimkan brief lengkap melalui formulir konsultasi di samping.' : 'Or submit your complete project brief via the form beside.'}
            </div>
          </div>
        </div>

        <div className="surface-card" style={{ padding: 28 }}>
          <InquiryForm lang={lang} defaultService={sp.service || 'Bot WhatsApp Business / PPOB'} />
        </div>
      </div>
    </div>
  );
}
