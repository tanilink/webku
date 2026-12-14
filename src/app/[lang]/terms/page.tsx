import type { Metadata } from 'next';
import { getDictionary, type Lang } from '@/lib/i18n';
import { Breadcrumb } from '@/components/layout/Breadcrumb';

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: lang === 'id' ? 'Ketentuan Layanan' : 'Terms of Service' };
}

export default async function TermsPage({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const dict = getDictionary(lang);
  return (
    <div className="container" style={{ maxWidth: 820 }}>
      <Breadcrumb items={[{ label: dict.nav.home, href: `/${lang}` }, { label: lang === 'id' ? 'Ketentuan Layanan' : 'Terms of Service' }]} />
      <div className="surface-card prose" style={{ padding: 32 }}>
        <h1>{lang === 'id' ? 'Ketentuan Layanan' : 'Terms of Service'}</h1>
        <p>
          {lang === 'id'
            ? 'Seluruh APK, utilitas, dan karya literasi yang disediakan untuk diunduh di Ansor.studio ditujukan untuk penggunaan yang sah dan bertanggung jawab.'
            : 'All APK packages, utilities, and literary works hosted on Ansor.studio are provided for lawful and authorized use only.'}
        </p>
        <p>
          {lang === 'id'
            ? 'Layanan pengembangan aplikasi dan bot komersial tunduk pada ruang lingkup proyek yang disepakati bersama klien.'
            : 'Commercial software and bot development engagements are governed by mutually agreed project scopes.'}
        </p>
      </div>
    </div>
  );
}
