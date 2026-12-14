import type { Metadata } from 'next';
import { getDictionary, type Lang } from '@/lib/i18n';
import { Breadcrumb } from '@/components/layout/Breadcrumb';

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: lang === 'id' ? 'Kebijakan Privasi' : 'Privacy Policy' };
}

export default async function PrivacyPage({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const dict = getDictionary(lang);
  return (
    <div className="container" style={{ maxWidth: 820 }}>
      <Breadcrumb items={[{ label: dict.nav.home, href: `/${lang}` }, { label: lang === 'id' ? 'Kebijakan Privasi' : 'Privacy Policy' }]} />
      <div className="surface-card prose" style={{ padding: 32 }}>
        <h1>{lang === 'id' ? 'Kebijakan Privasi' : 'Privacy Policy'}</h1>
        <p>
          {lang === 'id'
            ? 'Ansor.studio hanya mengumpulkan informasi yang Anda kirimkan secara sadar melalui formulir konsultasi proyek (nama, email, nomor WhatsApp opsional, dan ringkasan kebutuhan) untuk menindaklanjuti permintaan Anda.'
            : 'Ansor.studio collects only the contact details you voluntarily submit through the project inquiry form (name, email, optional WhatsApp phone, and project details) solely to respond to your request.'}
        </p>
        <p>
          {lang === 'id'
            ? 'Alamat IP hanya disimpan dalam bentuk hash satu arah (SHA-256) untuk pembatasan laju permintaan (rate limiting) dan perlindungan anti-spam.'
            : 'IP addresses are stored only as one-way salted SHA-256 hashes for abuse prevention and rate limiting.'}
        </p>
      </div>
    </div>
  );
}
