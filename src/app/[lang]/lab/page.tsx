import type { Metadata } from 'next';
import Link from 'next/link';
import { FlaskConical } from 'lucide-react';
import { getPublishedProducts } from '@/db/queries';
import { getDictionary, type Lang } from '@/lib/i18n';
import { Breadcrumb } from '@/components/layout/Breadcrumb';
import { ProductCard } from '@/components/content/ProductCard';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: 'Innovation Lab',
    alternates: {
      canonical: `https://ansor.studio/${lang}/lab`,
      languages: { id: 'https://ansor.studio/id/lab', en: 'https://ansor.studio/en/lab' },
    },
  };
}

export default async function InnovationLabPage({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const dict = getDictionary(lang);
  const all = await getPublishedProducts(lang);
  const labItems = all.filter((p) =>
    ['experimental', 'development', 'beta'].includes(p.status) || p.categorySlug === 'productivity-utilities',
  );

  return (
    <div className="container">
      <Breadcrumb items={[{ label: dict.nav.home, href: `/${lang}` }, { label: dict.nav.lab }]} />

      <section className="forest-panel section-block" style={{ marginBottom: 28 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--accent)', fontWeight: 700, marginBottom: 10 }}>
          <FlaskConical size={18} /> R&amp;D &bull; Prototypes &bull; Experimental
        </div>
        <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.7rem)', marginBottom: 10 }}>Innovation Lab</h1>
        <p style={{ color: 'var(--forest-muted)', maxWidth: '64ch' }}>
          {lang === 'id'
            ? 'Ruang eksperimen teknologi, prototipe Beta, utilitas jaringan, dan riset antarmuka — dipisahkan secara jelas dari produk produksi utama.'
            : 'An experimental sandbox for Beta prototypes, developer utilities, and R&D — clearly separated from production-ready enterprise releases.'}
        </p>
      </section>

      <div className="grid-3" style={{ marginBottom: 32 }}>
        {labItems.map((item) => (
          <ProductCard key={item.id} product={item} lang={lang} />
        ))}
      </div>

      <div className="surface-card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
        <div>
          <h2 style={{ fontSize: '1.25rem' }}>{lang === 'id' ? 'Cari Produk Siap Produksi?' : 'Looking for Production-Ready Software?'}</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            {lang === 'id' ? 'Lihat daftar produk berstatus Live di katalog utama.' : 'Browse Live production solutions in the main catalog.'}
          </p>
        </div>
        <Link href={`/${lang}/products?status=live`} className="btn btn-forest btn-sm">
          {lang === 'id' ? 'Lihat Produk Live' : 'View Live Products'} &rarr;
        </Link>
      </div>
    </div>
  );
}
