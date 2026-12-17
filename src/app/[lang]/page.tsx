import Link from 'next/link';
import { ArrowRight, Check, ChevronDown, Code2, Cpu, Layers, Shield, Smartphone, Terminal } from 'lucide-react';
import { getPublishedArticles, getPublishedProducts, getPublishedServices } from '@/db/queries';
import type { Lang } from '@/lib/i18n';
import { HeroShowcaseClient, type ShowcaseSlide } from '@/components/content/HeroShowcaseClient';
import { HeroPortraitInteractive } from '@/components/content/HeroPortraitInteractive';
import { ProductCard } from '@/components/content/ProductCard';
import { InquiryForm } from '@/components/content/InquiryForm';

export const dynamic = 'force-dynamic';

export default async function HomePage({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const [products, services, articles] = await Promise.all([
    getPublishedProducts(lang),
    getPublishedServices(lang),
    getPublishedArticles(lang),
  ]);

  const featuredProducts = products.filter((p) => p.isFeatured).slice(0, 6);
  const showcaseIds = ['smart-hpp', 'markaz-laundry', 'desa-kebonrejo'];
  const slides: ShowcaseSlide[] = showcaseIds
    .map((slug) => products.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .map((p) => ({
      slug: p.slug,
      title: p.title,
      tagline: p.tagline,
      version: p.version,
      category: p.categoryName,
      imageUrl: p.coverUrl || '/images/covers/garudatel.webp',
      iconUrl: p.iconUrl,
    }));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Ansor Studio',
    url: `https://ansor.studio/${lang}`,
    founder: { '@type': 'Person', name: 'Mas Ansor' },
    address: { '@type': 'PostalAddress', addressLocality: 'Kediri', addressRegion: 'Jawa Timur', addressCountry: 'ID' },
    sameAs: ['https://github.com/tanilink/webku'],
  };

  return (
    <div className="container">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* 1. EDITORIAL HERO */}
      <section className="hero-editorial" aria-labelledby="heroHeading">
        <div className="hero-copy-col">
          <div className="hero-meta-table">
            <span>STUDIO</span>
            <span>ANSOR STUDIO 2.0</span>
            <span>ARTISAN</span>
            <span>MAS ANSOR — KEDIRI</span>
          </div>

          <h1 className="hero-title" id="heroHeading">
            Android &amp; Web <br />
            <span className="gold-word">Artisan.</span>
          </h1>

          <p className="hero-script-line">
            {lang === 'id' ? '— Merangkai Kode Menjadi Produk Digital Nyata' : '— Crafting Code Into Real Digital Products'}
          </p>

          <div className="about-pill">
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)' }} />
            {lang === 'id' ? 'Studio Teknologi Digital • Siap Kolaborasi' : 'Digital Technology Studio • Open for Projects'}
          </div>

          <p style={{ maxWidth: '58ch', color: 'var(--text-muted)', marginBottom: 22 }}>
            {lang === 'id'
              ? 'Halo! Saya Mas Ansor — 7+ tahun membangun aplikasi Android, sistem POS UMKM, platform PPOB, portal desa digital, serta bot WhatsApp & Telegram berbasis AI.'
              : 'Hello! I am Mas Ansor — 7+ years crafting Android apps, SME POS platforms, PPOB systems, civic village portals, and AI-ready WhatsApp & Telegram bots.'}
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <Link href={`/${lang}/products`} className="btn btn-forest">
              {lang === 'id' ? `Jelajahi ${products.length} Produk` : `Explore ${products.length} Products`} <ArrowRight size={16} />
            </Link>
            <Link href={`/${lang}/services`} className="btn btn-gold">
              {lang === 'id' ? 'Lihat Layanan Bot & Web' : 'Bot & Web Services'}
            </Link>
          </div>
        </div>

        <HeroPortraitInteractive lang={lang} />
      </section>

      {/* 2. DARK FOREST CONTACT & STACK STRIP */}
      <section className="forest-panel section-block" aria-label="Quick contact and stack">
        <div className="grid-2" style={{ alignItems: 'center' }}>
          <div>
            <div style={{ color: 'var(--accent)', fontWeight: 700, fontSize: '0.85rem', marginBottom: 10 }}>
              {lang === 'id' ? 'Kontak & Ekosistem Studio' : 'Studio Contact & Ecosystem'}
            </div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: 10 }}>
              {lang === 'id' ? 'Satu Studio untuk Web, Android & Automasi' : 'One Studio for Web, Android & Automation'}
            </h2>
            <p style={{ color: 'var(--forest-muted)', fontSize: '0.9rem', marginBottom: 16 }}>
              WhatsApp: +62 878-5900-0779 &bull; Email: hello@ansor.studio &bull; Kediri, Jawa Timur
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <Link href={`/${lang}/ecosystem`} className="btn btn-gold btn-sm">
                {lang === 'id' ? 'Peta Ekosistem' : 'Ecosystem Map'}
              </Link>
              <Link href={`/${lang}/lab`} className="btn btn-secondary btn-sm">
                Innovation Lab
              </Link>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(84px, 1fr))', gap: 10 }}>
            {['Kotlin', 'Flutter', 'Next.js', 'React', 'Laravel', 'Node.js', 'MySQL', 'Cloudflare', 'WA API', 'QRIS'].map((tech) => (
              <div
                key={tech}
                style={{
                  background: '#fffdf8',
                  color: '#162c24',
                  borderRadius: 12,
                  padding: '10px 6px',
                  textAlign: 'center',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                }}
              >
                {tech}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. WHAT WE BUILD */}
      <section className="section-block" aria-labelledby="pillarsHeading">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, marginBottom: 22 }}>
          <div>
            <h2 id="pillarsHeading" style={{ fontSize: 'clamp(1.5rem, 3vw, 2.1rem)' }}>
              {lang === 'id' ? 'Kapabilitas Utama Studio' : 'Core Studio Capabilities'}
            </h2>
            <p style={{ color: 'var(--text-muted)', marginTop: 6 }}>
              {lang === 'id' ? 'Setiap layanan dan produk dibangun sebagai sistem terintegrasi dengan URL dan dokumentasi mandiri.' : 'Every solution is engineered as a standalone documented experience.'}
            </p>
          </div>
          <Link href={`/${lang}/stack`} className="btn btn-secondary btn-sm">
            {lang === 'id' ? 'Lihat Tech Stack Lengkap' : 'Full Tech Stack'}
          </Link>
        </div>

        <div className="grid-3">
          {[
            { icon: Smartphone, titleId: 'Aplikasi Android & APK', titleEn: 'Android & APK Apps', descId: 'Kotlin, Flutter, dan React Native untuk kasir, laundry, dan utilitas.', descEn: 'Kotlin, Flutter, and React Native mobile engineering.', href: `/${lang}/products/category/mobile-applications` },
            { icon: Layers, titleId: 'Platform Web & POS UMKM', titleEn: 'SME Web & POS Platforms', descId: 'Smart HPP, TokoUMKM, dan GarudaTel PPOB untuk operasional harian.', descEn: 'Smart HPP, TokoUMKM, and GarudaTel PPOB systems.', href: `/${lang}/products/category/business-enterprise` },
            { icon: Terminal, titleId: 'Bot WhatsApp & Telegram AI', titleEn: 'AI WhatsApp & Telegram Bots', descId: 'Otomatisasi 24/7, deposit QRIS, one-reply admin, dan auto-refund.', descEn: '24/7 automation, QRIS wallets, and instant auto-refunds.', href: `/${lang}/services/whatsapp-bot-business-api` },
            { icon: Cpu, titleId: 'Innovation Lab & R&D', titleEn: 'Innovation Lab & R&D', descId: 'Eksperimen jaringan, Web Speech API, dan prototipe HTML5 Canvas.', descEn: 'Network utilities, Web Speech API, and HTML5 experiments.', href: `/${lang}/lab` },
            { icon: Shield, titleId: 'Portal Komunitas & Desa', titleEn: 'Civic & Community Portals', descId: 'Desa Kebonrejo dan Moeslem Daily Tracker untuk layanan publik & ibadah.', descEn: 'Desa Kebonrejo civic portal and daily habit tools.', href: `/${lang}/products/category/education-community` },
            { icon: Code2, titleId: 'Jurnal & Karya Literasi', titleEn: 'Journal & Literary Works', descId: 'Catatan engineering dan novel Layar Retak lengkap dengan Audio Reader.', descEn: 'Engineering notes and Layar Retak novel with Audio Reader.', href: `/${lang}/journal` },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.titleEn} href={item.href} className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--forest)', color: 'var(--accent)', display: 'grid', placeItems: 'center' }}>
                  <Icon size={20} />
                </div>
                <h3 style={{ fontSize: '1.05rem' }}>{lang === 'id' ? item.titleId : item.titleEn}</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{lang === 'id' ? item.descId : item.descEn}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. FEATURED PRODUCTS */}
      <section className="section-block" aria-labelledby="featuredHeading">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, marginBottom: 22 }}>
          <div>
            <h2 id="featuredHeading" style={{ fontSize: 'clamp(1.5rem, 3vw, 2.1rem)' }}>
              {lang === 'id' ? 'Produk Unggulan' : 'Featured Products'}
            </h2>
            <p style={{ color: 'var(--text-muted)', marginTop: 6 }}>
              {lang === 'id' ? 'Setiap produk memiliki halaman detail, arsitektur, changelog, dan tautan unduhan mandiri.' : 'Each product has its own canonical detail page, architecture notes, and downloads.'}
            </p>
          </div>
          <Link href={`/${lang}/products`} className="btn btn-forest btn-sm">
            {lang === 'id' ? `Semua Produk (${products.length})` : `All Products (${products.length})`} &rarr;
          </Link>
        </div>

        <div className="grid-3">
          {featuredProducts.map((p) => (
            <ProductCard key={p.id} product={p} lang={lang} />
          ))}
        </div>

        {slides.length > 0 && (
          <div style={{ marginTop: 26 }}>
            <HeroShowcaseClient slides={slides} lang={lang} />
          </div>
        )}
      </section>

      {/* 5. SERVICES & PACKAGES */}
      <section className="section-block" aria-labelledby="servicesHeading">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, marginBottom: 22 }}>
          <div>
            <h2 id="servicesHeading" style={{ fontSize: 'clamp(1.5rem, 3vw, 2.1rem)' }}>
              {lang === 'id' ? 'Layanan & Paket Solusi' : 'Services & Solution Packages'}
            </h2>
          </div>
          <Link href={`/${lang}/services`} className="btn btn-secondary btn-sm">
            {lang === 'id' ? 'Detail Semua Layanan' : 'All Services'}
          </Link>
        </div>

        <div className="grid-3">
          {services.map((s, idx) => {
            const pricing = s.pricing as { minIdr?: number; maxIdr?: number; labelId?: string; labelEn?: string; popular?: boolean } | null;
            const isPopular = Boolean(pricing?.popular || idx === 0);
            const priceText = pricing?.minIdr
              ? `Rp ${(pricing.minIdr / 1000).toLocaleString('id-ID')}rb – ${(pricing.maxIdr! / 1_000_000).toLocaleString('id-ID')}jt`
              : (lang === 'en' ? pricing?.labelEn : pricing?.labelId) || (lang === 'id' ? 'Sesuai Kebutuhan' : 'Custom Quote');

            return (
              <article
                key={s.id}
                className="surface-card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                  border: isPopular ? '2px solid var(--accent)' : undefined,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <h3 style={{ fontSize: '1.15rem' }}>{s.title}</h3>
                  {isPopular && <span className="badge badge-gold">{lang === 'id' ? 'Populer' : 'Popular'}</span>}
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                  {priceText}
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{s.summary}</p>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 'auto' }}>
                  {s.deliverables.slice(0, 3).map((d) => (
                    <li key={d} style={{ display: 'flex', gap: 8, fontSize: '0.84rem' }}>
                      <Check size={16} color="var(--accent-strong)" style={{ flexShrink: 0, marginTop: 3 }} />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
                <Link href={`/${lang}/services/${s.slug}`} className={`btn ${isPopular ? 'btn-gold' : 'btn-forest'} btn-sm`}>
                  {lang === 'id' ? 'Pelajari Layanan' : 'Service Details'} &rarr;
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      {/* 6. LATEST JOURNAL */}
      <section className="section-block" aria-labelledby="journalHeading">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, marginBottom: 22 }}>
          <h2 id="journalHeading" style={{ fontSize: 'clamp(1.5rem, 3vw, 2.1rem)' }}>
            {lang === 'id' ? 'Jurnal & Literasi Terbaru' : 'Latest Journal & Literacy'}
          </h2>
          <Link href={`/${lang}/journal`} className="btn btn-secondary btn-sm">
            {lang === 'id' ? 'Buka Jurnal' : 'All Articles'} &rarr;
          </Link>
        </div>

        <div className="grid-2">
          {articles.slice(0, 4).map((art) => (
            <article key={art.id} className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <span className="badge badge-gold">{art.category}</span>
                <span className="badge badge-soft">{art.readingMinutes} {lang === 'id' ? 'mnt' : 'min'}</span>
              </div>
              <h3 style={{ fontSize: '1.15rem' }}>
                <Link href={`/${lang}/journal/${art.slug}`}>{art.title}</Link>
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{art.excerpt}</p>
              <Link href={`/${lang}/journal/${art.slug}`} style={{ marginTop: 'auto', fontWeight: 700, color: 'var(--accent-strong)', fontSize: '0.86rem' }}>
                {lang === 'id' ? 'Baca Artikel' : 'Read Article'} &rarr;
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* 7. FAQ & INQUIRY */}
      <section className="section-block" aria-labelledby="faqContactHeading">
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h2 id="faqContactHeading" style={{ fontSize: '1.6rem', marginBottom: 8 }}>
              {lang === 'id' ? 'Pertanyaan Umum' : 'Frequently Asked Questions'}
            </h2>
            {[
              {
                qId: 'Berapa lama pengerjaan bot atau aplikasi?',
                aId: 'Bot Telegram/WhatsApp standar selesai dalam 3–7 hari kerja, sedangkan aplikasi web POS atau Android multi-fitur memakan waktu 2–4 minggu.',
                qEn: 'How long does it take to build a bot or app?',
                aEn: 'Standard Telegram/WhatsApp bots typically take 3–7 business days; full web POS or multi-module Android apps take 2–4 weeks.',
              },
              {
                qId: 'Apakah semua produk bisa diuji atau dilihat detailnya?',
                aId: 'Ya, setiap produk kini memiliki halaman detail mandiri lengkap dengan arsitektur, changelog, galeri screenshot, dan tautan unduhan APK/demo.',
                qEn: 'Can every product be explored in detail?',
                aEn: 'Yes, every product has a dedicated canonical page with architecture notes, changelogs, screenshots, and direct APK or demo links.',
              },
              {
                qId: 'Apakah mendukung QRIS, Midtrans, dan Digiflazz?',
                aId: 'Ya, integrasi QRIS dinamis, Midtrans, dan API produk digital Digiflazz lengkap dengan auto-refund sudah tersedia.',
                qEn: 'Do you support QRIS, Midtrans, and Digiflazz?',
                aEn: 'Yes, dynamic QRIS, Midtrans gateways, and Digiflazz fulfillment with automated refunds are supported.',
              },
            ].map((item, i) => (
              <details key={item.qEn} className="faq-item" open={i === 0}>
                <summary>
                  <span>{lang === 'id' ? item.qId : item.qEn}</span>
                  <ChevronDown size={18} color="var(--accent-strong)" />
                </summary>
                <div className="faq-answer">{lang === 'id' ? item.aId : item.aEn}</div>
              </details>
            ))}
          </div>

          <div className="surface-card" style={{ padding: 26 }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: 6 }}>
              {lang === 'id' ? 'Mulai Konsultasi Proyek' : 'Start a Project Inquiry'}
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: 16 }}>
              {lang === 'id'
                ? 'Permintaan divalidasi di server, disimpan ke sistem admin, dan terhubung langsung ke WhatsApp Mas Ansor.'
                : 'Submissions are server-validated, logged in the CMS, and connected directly to WhatsApp.'}
            </p>
            <InquiryForm lang={lang} />
          </div>
        </div>
      </section>
    </div>
  );
}
