import type { Metadata } from 'next';
import { getDictionary, type Lang } from '@/lib/i18n';
import { Breadcrumb } from '@/components/layout/Breadcrumb';

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: 'Technology Stack',
    alternates: {
      canonical: `https://ansor.studio/${lang}/stack`,
      languages: { id: 'https://ansor.studio/id/stack', en: 'https://ansor.studio/en/stack' },
    },
  };
}

export default async function StackPage({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const dict = getDictionary(lang);

  const groups = [
    { title: 'Frontend & Web Platforms', items: ['Next.js (App Router)', 'React 19', 'TypeScript', 'Vue.js', 'HTML5 Canvas', 'Tailwind / CSS Tokens'] },
    { title: 'Mobile Engineering', items: ['Kotlin (Android)', 'Flutter', 'React Native', 'FCM Push Notifications', 'Thermal Bluetooth Print'] },
    { title: 'Backend, Bots & APIs', items: ['Node.js', 'Express.js', 'Laravel 10', 'WhatsApp Business API', 'Telegram Bot API', 'Web Speech API'] },
    { title: 'Databases, Payments & Edge', items: ['Cloudflare Workers', 'Cloudflare D1 (SQLite)', 'Cloudflare R2', 'MySQL', 'Firebase', 'Midtrans & QRIS / Digiflazz'] },
  ];

  return (
    <div className="container">
      <Breadcrumb items={[{ label: dict.nav.home, href: `/${lang}` }, { label: dict.nav.stack }]} />

      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', marginBottom: 8 }}>Technology Stack</h1>
        <p style={{ color: 'var(--text-muted)', maxWidth: '64ch' }}>
          {lang === 'id'
            ? 'Teknologi inti yang digunakan di seluruh proyek produksi Ansor Studio.'
            : 'Core languages, frameworks, payment gateways, and edge infrastructure powering Ansor Studio projects.'}
        </p>
      </div>

      <div className="grid-2">
        {groups.map((g) => (
          <section key={g.title} className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ fontSize: '1.25rem' }}>{g.title}</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {g.items.map((item) => (
                <span key={item} className="tech-tag" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                  {item}
                </span>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
