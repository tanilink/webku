import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Bot, Building2, FlaskConical, Network, ShoppingBag, Sprout, Workflow } from 'lucide-react';
import { getPublishedProducts, getPublishedServices, type PublicProductSummary } from '@/db/queries';
import { getDictionary, type Lang } from '@/lib/i18n';
import { Breadcrumb } from '@/components/layout/Breadcrumb';
import { EcosystemDiagram } from '@/components/content/EcosystemDiagram';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  const title = lang === 'id' ? 'Ekosistem Teknologi & Story Arsitektur' : 'Technology Ecosystem & Architecture Story';
  const description =
    lang === 'id'
      ? 'Bagaimana seluruh aplikasi Ansor Studio — dari Bot WhatsApp PPOB, POS UMKM, Portal Desa & Tani, hingga Innovation Lab — terhubung dalam satu ekosistem kode.'
      : 'Explore how Ansor Studio applications—PPOB bots, SME POS, civic & agriculture tools, and R&D labs—connect inside one shared architecture.';

  return {
    title,
    description,
    alternates: {
      canonical: `https://ansor.studio/${lang}/ecosystem`,
      languages: { id: 'https://ansor.studio/id/ecosystem', en: 'https://ansor.studio/en/ecosystem' },
    },
    openGraph: {
      title: `${title} — Ansor.studio`,
      description,
      url: `https://ansor.studio/${lang}/ecosystem`,
      siteName: 'Ansor.studio',
      type: 'website',
    },
  };
}

function classifyProductToChapter(p: PublicProductSummary): 1 | 2 | 3 | 4 {
  const key = `${p.slug} ${p.title}`.toLowerCase();
  if (key.includes('ppob') || key.includes('bot-whatsapp') || p.categorySlug === 'automation-integration') {
    return 1;
  }
  if (
    key.includes('desa') ||
    key.includes('kas-rt') ||
    key.includes('tani') ||
    key.includes('petani') ||
    key.includes('tracker') ||
    key.includes('muslim') ||
    key.includes('moeslem')
  ) {
    return 3;
  }
  if (
    key.includes('layar-retak') ||
    key.includes('scan') ||
    key.includes('mail') ||
    key.includes('ayam') ||
    p.categorySlug === 'productivity-utilities' ||
    p.categorySlug === 'experimental-products'
  ) {
    return 4;
  }
  return 2;
}

export default async function EcosystemPage({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const dict = getDictionary(lang);
  const [products, services] = await Promise.all([
    getPublishedProducts(lang),
    getPublishedServices(lang),
  ]);

  const byChapter: Record<1 | 2 | 3 | 4, PublicProductSummary[]> = { 1: [], 2: [], 3: [], 4: [] };
  for (const p of products) {
    byChapter[classifyProductToChapter(p)].push(p);
  }

  const chapters = [
    {
      num: 1 as const,
      kicker: lang === 'id' ? 'Bab 01 · Fintech & Otomasi Chat' : 'Chapter 01 · Fintech & Chat Automation',
      title: lang === 'id' ? 'Satu Dompet Utama, Dua Pintu Transaksi (Web & WhatsApp)' : 'One Main Wallet, Two Interfaces (Web & WhatsApp)',
      story:
        lang === 'id'
          ? 'Banyak usaha PPOB kerepotan karena saldo portal web terpisah dari bot WhatsApp. Di ekosistem ini, keduanya berbagi ledger yang sama: deposit QRIS masuk otomatis, supplier dieksekusi di latar belakang, dan mesin Watcher melakukan auto-refund seketika jika transaksi gagal.'
          : 'Instead of splitting web portals from chat bots, both share one transactional ledger: dynamic QRIS top-ups credit immediately while our background Watcher automatically refunds failed supplier calls.',
      flow:
        lang === 'id'
          ? ['Chat WA / Portal Web', 'QRIS & Dompet Utama', 'API Supplier + Auto-Refund']
          : ['WA Chat / Web Portal', 'QRIS Main Wallet', 'Supplier API + Auto-Refund'],
      icon: Bot,
      serviceHref: `/${lang}/services/integrasi-ppob-qris-otomasi`,
      serviceLabel: lang === 'id' ? 'Lihat Layanan Integrasi PPOB & QRIS' : 'Explore PPOB & QRIS Service',
    },
    {
      num: 2 as const,
      kicker: lang === 'id' ? 'Bab 02 · Kasir, Kuliner & Jasa UMKM' : 'Chapter 02 · SME POS, F&B & Services',
      title: lang === 'id' ? 'Dari Hitung HPP ke Kasir Offline & Struk WhatsApp Pelanggan' : 'From Unit COGS to Offline POS & WhatsApp Receipts',
      story:
        lang === 'id'
          ? 'Di kedai kopi, konter ritel, maupun usaha laundry, internet sering tidak stabil. Aplikasi kami dibangun dengan penyimpanan lokal Android agar kasir tetap lancar tanpa sinyal, sambil menyambungkan modul notifikasi WhatsApp untuk mengirim nota digital agar kebocoran kas berkurang.'
          : 'Cafes and laundry shops cannot pause when WiFi drops. Our Android POS apps store ledgers offline-first on-device while triggering clean WhatsApp customer receipts and pickup alerts.',
      flow:
        lang === 'id'
          ? ['Hitung Modal HPP', 'Kasir Android Offline-First', 'Struk Thermal & Notif WA']
          : ['COGS Calculation', 'Offline Android POS', 'Thermal & WA Receipts'],
      icon: ShoppingBag,
      serviceHref: `/${lang}/services/whitelabel-umkm-desa`,
      serviceLabel: lang === 'id' ? 'Layanan White-Label Brand UMKM' : 'SME White-Label Service',
    },
    {
      num: 3 as const,
      kicker: lang === 'id' ? 'Bab 03 · Warga Desa, RT & Pertanian' : 'Chapter 03 · Civic Villages, Neighborhoods & Agri',
      title: lang === 'id' ? 'Teknologi Ringan untuk Balai Desa, Kas RT & Catatan Petani' : 'Lightweight Tech for Village Halls, RT Ledgers & Farmers',
      story:
        lang === 'id'
          ? 'Digitalisasi warga gagal bila aplikasinya berat. Ekosistem ini memadukan portal desa cepat di Cloudflare Edge, pembukuan transparan kas RT berbasis laporan PDF, catatan biaya tani & hortikultura, serta pelacak ibadah harian yang ramah di ponsel standar.'
          : 'Community tools fail when apps feel bloated. This cluster combines fast Cloudflare edge portals, transparent neighborhood PDF cash reports, field farming ledgers, and daily worship trackers.',
      flow:
        lang === 'id'
          ? ['Input Lapangan / Warga', 'Validasi Pengurus / Petani', 'Laporan PDF & Transparansi']
          : ['Field / Citizen Input', 'Admin Verification', 'Transparent PDF Reports'],
      icon: Sprout,
      serviceHref: `/${lang}/services/whitelabel-umkm-desa`,
      serviceLabel: lang === 'id' ? 'Paket Portal Desa & Komunitas' : 'Civic & Village Portal Setup',
    },
    {
      num: 4 as const,
      kicker: lang === 'id' ? 'Bab 04 · Utilitas QA, R&D & Literasi' : 'Chapter 04 · QA Lab, Utilities & Fiction',
      title: lang === 'id' ? 'Alat Uji Keamanan Mandiri hingga Ruang Cerita Digital' : 'From Self-Audit Utilities to Audio-Enabled Storytelling',
      story:
        lang === 'id'
          ? 'Sebelum produk apa pun dirilis, tim kami menguji domain, sertifikat TLS/SNI, Cloudflare proxy, dan formulir menggunakan perkakas internal yang akhirnya kami bagikan gratis — berdampingan dengan eksperimen gim arkade serta karya literasi Layar Retak dengan narasi audio.'
          : 'Before shipping any app, we validate TLS/SNI handshakes, Cloudflare routing, and QA forms using in-house utilities shared freely alongside HTML5 arcade experiments and audio-narrated fiction.',
      flow:
        lang === 'id'
          ? ['Riset Lab & Self-Audit', 'Validasi TLS / Mail QA', 'Karya Terbuka & Edukasi']
          : ['Lab R&D & Self-Audit', 'TLS / Mail QA Checks', 'Open Tools & Literature'],
      icon: FlaskConical,
      serviceHref: `/${lang}/services/audit-server-mail-maintenance`,
      serviceLabel: lang === 'id' ? 'Layanan Audit Cloudflare & QA' : 'Cloudflare & QA Audit Service',
    },
  ];

  const pipelineSteps = [
    {
      step: '01 · INPUT',
      title: lang === 'id' ? 'Android, Web & Chat WA' : 'Android, Web & WA Chat',
      desc:
        lang === 'id'
          ? 'Pengguna memesan lewat WhatsApp, mencatat kasir offline, atau mengirim formulir desa dari ponsel.'
          : 'Users place orders via WhatsApp, log offline POS sales, or submit civic forms from mobile.',
    },
    {
      step: '02 · EDGE',
      title: lang === 'id' ? 'Cloudflare Workers & Validasi' : 'Cloudflare Workers & Validation',
      desc:
        lang === 'id'
          ? 'Request divalidasi ketat dengan Zod, rate-limiter, serta enkripsi TLS di node edge terdekat.'
          : 'Requests pass strict Zod schema validation, rate limiting, and edge TLS inspection.',
    },
    {
      step: '03 · ENGINE',
      title: lang === 'id' ? 'D1 Ledger, Webhook & AI' : 'D1 Ledger, Webhooks & AI',
      desc:
        lang === 'id'
          ? 'Data dicatat konsisten di SQLite/D1, lalu memicu callback QRIS, auto-refund, atau asisten AI.'
          : 'Transactions persist consistently in SQLite/D1, triggering QRIS callbacks, refunds, or AI flows.',
    },
    {
      step: '04 · OUTPUT',
      title: lang === 'id' ? 'Struk WA, PDF & Update Live' : 'WA Receipts, PDF & Live Sync',
      desc:
        lang === 'id'
          ? 'Pelanggan menerima struk WhatsApp, laporan kas PDF siap cetak, dan katalog web sinkron otomatis.'
          : 'Customers receive WhatsApp receipts, print-ready PDF cash reports, and synced catalogs.',
    },
  ];

  return (
    <div className="container">
      <Breadcrumb items={[{ label: dict.nav.home, href: `/${lang}` }, { label: dict.nav.ecosystem }]} />

      {/* 1. STORY HERO */}
      <section className="forest-panel eco-grid-bg section-block" style={{ marginBottom: 32, position: 'relative', overflow: 'hidden' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--accent)', fontWeight: 700, fontSize: '0.84rem', marginBottom: 12 }}>
          <Network size={18} />
          {lang === 'id' ? 'ARSITEKTUR TERINTEGRASI · 4 PILAR EKOSISTEM' : 'CONNECTED ARCHITECTURE · 4 ECOSYSTEM PILLARS'}
        </div>

        <h1 style={{ fontSize: 'clamp(1.9rem, 4.2vw, 3rem)', lineHeight: 1.12, maxWidth: '24ch', marginBottom: 14 }}>
          {lang === 'id'
            ? 'Satu Fondasi Kode, Menghidupkan Ekosistem Digital Nyata.'
            : 'One Engineering Core Powering a Real-World Digital Ecosystem.'}
        </h1>

        <p style={{ color: 'var(--forest-muted)', maxWidth: '68ch', fontSize: '1.02rem', lineHeight: 1.68, marginBottom: 22 }}>
          {lang === 'id'
            ? 'Ansor Studio tidak membangun aplikasi yang berdiri terpisah-pisah. Dari Bot WhatsApp PPOB, kasir & laundry UMKM, pembukuan kas RT & petani, hingga perkakas audit domain — semuanya dirancang sebagai blok modular yang saling berbagi mesin notifikasi, pembayaran QRIS, dan kecepatan Cloudflare Edge.'
            : 'Ansor Studio never builds isolated throwaway software. From 24/7 PPOB bots and SME POS apps to neighborhood cash ledgers and agri tools, every release shares modular engines across WhatsApp notifications, QRIS payments, and Cloudflare Edge.'}
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <span className="badge badge-gold">
            {products.length} {lang === 'id' ? 'Aplikasi Aktif Terhubung' : 'Connected Live Apps'}
          </span>
          <span className="badge">
            4 {lang === 'id' ? 'Klaster Solusi Utama' : 'Core Solution Clusters'}
          </span>
          <span className="badge">
            {services.length} {lang === 'id' ? 'Layanan Integrasi & Kustomisasi' : 'Integration & Custom Services'}
          </span>
        </div>
      </section>

      {/* 2. INTERACTIVE ANIMATED TOPOLOGY */}
      <section className="section-block" aria-labelledby="topologyHeading">
        <div style={{ marginBottom: 18 }}>
          <h2 id="topologyHeading" style={{ fontSize: 'clamp(1.45rem, 3vw, 2rem)', marginBottom: 6 }}>
            {lang === 'id' ? 'Peta Jaringan & Alur Integrasi Interaktif' : 'Interactive Architecture & Integration Map'}
          </h2>
          <p style={{ color: 'var(--text-muted)', maxWidth: '66ch', fontSize: '0.94rem' }}>
            {lang === 'id'
              ? 'Pilih klaster atau klik simpul mana saja pada peta untuk melihat bagaimana data, dompet digital, dan notifikasi WhatsApp mengalir antar produk.'
              : 'Select a cluster tab or click any node to inspect how APIs, shared wallets, and WhatsApp alerts flow across products.'}
          </p>
        </div>

        <EcosystemDiagram
          lang={lang}
          liveProducts={products.map((p) => ({ slug: p.slug, title: p.title, categorySlug: p.categorySlug }))}
        />
      </section>

      {/* 3. FOUR-CHAPTER ECOSYSTEM STORY */}
      <section className="section-block" aria-labelledby="storyHeading">
        <div style={{ marginBottom: 22 }}>
          <h2 id="storyHeading" style={{ fontSize: 'clamp(1.5rem, 3vw, 2.1rem)', marginBottom: 6 }}>
            {lang === 'id' ? 'Kisah di Balik 4 Pilar Ekosistem' : 'The Story Behind 4 Connected Pillars'}
          </h2>
          <p style={{ color: 'var(--text-muted)', maxWidth: '66ch', fontSize: '0.94rem' }}>
            {lang === 'id'
              ? 'Setiap bab lahir dari masalah operasional nyata di lapangan — mulai dari mutasi bank tengah malam hingga nota kertas kas RT dan catatan tani.'
              : 'Each chapter grew out of real-world operational bottlenecks—from midnight supplier retries to paper receipts in neighborhood shops and farms.'}
          </p>
        </div>

        <div className="eco-story-grid">
          {chapters.map((ch) => {
            const Icon = ch.icon;
            const list = byChapter[ch.num];
            return (
              <article key={ch.num} className="eco-chapter-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                  <span className="eco-chapter-kicker">{ch.kicker}</span>
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 11,
                      background: 'var(--forest)',
                      color: 'var(--accent)',
                      display: 'grid',
                      placeItems: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Icon size={18} />
                  </div>
                </div>

                <h3 style={{ fontSize: '1.25rem', lineHeight: 1.3 }}>{ch.title}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.65 }}>{ch.story}</p>

                <div className="eco-flow-pills" aria-label="Architecture flow">
                  {ch.flow.map((step, idx) => (
                    <span key={step} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <span>{step}</span>
                      {idx < ch.flow.length - 1 && <ArrowRight size={13} color="var(--accent-strong)" />}
                    </span>
                  ))}
                </div>

                {list.length > 0 && (
                  <div>
                    <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
                      {lang === 'id' ? `Aplikasi Nyata (${list.length})` : `Live Applications (${list.length})`}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {list.map((prod) => (
                        <Link key={prod.slug} href={`/${lang}/products/${prod.slug}`} className="eco-linked-app">
                          {prod.iconUrl ? (
                            <img
                              src={prod.iconUrl}
                              alt=""
                              width={32}
                              height={32}
                              style={{ width: 32, height: 32, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }}
                            />
                          ) : (
                            <span
                              style={{
                                width: 32,
                                height: 32,
                                borderRadius: 8,
                                background: 'var(--forest)',
                                color: 'var(--accent)',
                                display: 'grid',
                                placeItems: 'center',
                                fontSize: '0.72rem',
                                fontWeight: 800,
                                flexShrink: 0,
                              }}
                              aria-hidden="true"
                            >
                              {prod.title.slice(0, 2).toUpperCase()}
                            </span>
                          )}
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{prod.title}</div>
                            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {prod.tagline}
                            </div>
                          </div>
                          <span className="badge" style={{ fontSize: '0.7rem' }}>
                            {dict.statusLabels[prod.status] ?? prod.status}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                <div style={{ marginTop: 'auto', paddingTop: 6 }}>
                  <Link href={ch.serviceHref} className="btn btn-secondary btn-sm">
                    {ch.serviceLabel} &rarr;
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. END-TO-END REQUEST PIPELINE */}
      <section className="forest-panel eco-grid-bg section-block" aria-labelledby="pipelineHeading">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 14, marginBottom: 20 }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, color: 'var(--accent)', fontWeight: 700, fontSize: '0.8rem', marginBottom: 6 }}>
              <Workflow size={16} /> END-TO-END DATA LIFECYCLE
            </div>
            <h2 id="pipelineHeading" style={{ fontSize: 'clamp(1.4rem, 2.8vw, 1.95rem)' }}>
              {lang === 'id' ? 'Perjalanan Data dalam Ekosistem Ansor Studio' : 'How Data Moves Through the Ecosystem'}
            </h2>
          </div>
          <Link href={`/${lang}/stack`} className="btn btn-gold btn-sm">
            {lang === 'id' ? 'Lihat Tech Stack Lengkap' : 'Full Tech Stack'} &rarr;
          </Link>
        </div>

        <div className="eco-pipeline-grid">
          {pipelineSteps.map((st) => (
            <div key={st.step} className="eco-pipeline-step">
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', fontWeight: 700, color: 'var(--accent)' }}>
                {st.step}
              </span>
              <h3 style={{ fontSize: '1.04rem', color: 'var(--forest-text)' }}>{st.title}</h3>
              <p style={{ fontSize: '0.84rem', color: 'var(--forest-muted)', lineHeight: 1.58, margin: 0 }}>{st.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. CLOSING CALL TO ACTION */}
      <section className="surface-card section-block" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 18 }}>
        <div style={{ maxWidth: '60ch' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, color: 'var(--accent-strong)', fontWeight: 700, fontSize: '0.8rem', marginBottom: 6 }}>
            <Building2 size={15} /> {lang === 'id' ? 'BANGUN EKOSISTEM BISNIS ANDA' : 'BUILD YOUR OWN CONNECTED STACK'}
          </div>
          <h2 style={{ fontSize: '1.4rem', marginBottom: 6 }}>
            {lang === 'id'
              ? 'Ingin Menghubungkan Aplikasi Kasir, Website & Bot WhatsApp Usaha Anda?'
              : 'Want to Connect Your Own POS, Website & WhatsApp Automation?'}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            {lang === 'id'
              ? 'Seluruh produk publik tetap gratis dipakai. Jika butuh versi dengan brand usaha sendiri, domain pribadi, atau integrasi antar modul di atas, tim studio siap membantu.'
              : 'Public releases stay free. If you need custom branding, private cloud hosting, or cross-module integration, explore our studio services.'}
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <Link href={`/${lang}/services`} className="btn btn-gold">
            {lang === 'id' ? 'Lihat Layanan Studio' : 'Studio Services'}
          </Link>
          <Link href={`/${lang}/contact`} className="btn btn-forest">
            {lang === 'id' ? 'Konsultasi Proyek' : 'Start Project'} <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}
