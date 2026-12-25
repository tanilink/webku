'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Cpu, Layers, Share2, Sparkles } from 'lucide-react';
import type { Lang } from '@/lib/i18n';

export interface LiveProductRef {
  slug: string;
  title: string;
  categorySlug: string;
}

type ClusterKey = 'all' | 'fintech' | 'umkm' | 'civic' | 'lab';

interface EcoNode {
  id: string;
  cluster: Exclude<ClusterKey, 'all'>;
  label: string;
  sublabel: string;
  x: number;
  y: number;
  isHub?: boolean;
  matchKeywords: string[];
  fallbackHref: string;
  roleId: string;
  roleEn: string;
  storyId: string;
  storyEn: string;
  flowId: string;
  flowEn: string;
  sharedModules: string[];
}

const NODES: EcoNode[] = [
  {
    id: 'core',
    cluster: 'fintech',
    label: 'Ansor Core Bridge',
    sublabel: 'Edge · D1 · WA · QRIS',
    x: 320,
    y: 250,
    isHub: true,
    matchKeywords: [],
    fallbackHref: '/services',
    roleId: 'Jantung Arsitektur Bersama',
    roleEn: 'Shared Architecture Core',
    storyId:
      'Semua produk Ansor Studio berbagi fondasi yang sama: Cloudflare Workers & D1 di edge, mesin notifikasi WhatsApp, webhook QRIS dinamis, serta standar keamanan SQLite lokal agar aplikasi tetap cepat meski sinyal lemah.',
    storyEn:
      'Every Ansor Studio product shares battle-tested building blocks: Cloudflare Workers & D1 edge storage, WhatsApp notification hooks, dynamic QRIS payments, and offline-ready mobile sync.',
    flowId: 'Input Pengguna → Edge / Lokal SQLite → Notif WA & Rekap Cloud',
    flowEn: 'User Input → Edge / Local SQLite → WA Alerts & Cloud Ledger',
    sharedModules: ['Cloudflare Edge & D1', 'WA Notification Engine', 'QRIS Webhook', 'Offline-First SQLite'],
  },
  {
    id: 'ppob',
    cluster: 'fintech',
    label: 'GarudaTel / iPay PPOB',
    sublabel: 'Portal Transaksi',
    x: 150,
    y: 95,
    matchKeywords: ['garudatel', 'ipay'],
    fallbackHref: '/products',
    roleId: 'Gerbang Produk Digital & Tagihan',
    roleEn: 'Digital Fulfillment & Billing Portal',
    storyId:
      'Portal web transaksi pulsa, paket data, PLN, PDAM, dan voucher 24/7. Terhubung ke Dompet Utama yang sama dengan Bot WhatsApp sehingga agen bisa bertransaksi lewat browser maupun chat tanpa pindah saldo.',
    storyEn:
      '24/7 web platform for mobile top-ups, utility bills, and digital vouchers sharing a single Main Wallet ledger with our WhatsApp Bot.',
    flowId: 'Deposit QRIS → Dompet Utama → API Digiflazz → Status Real-Time',
    flowEn: 'QRIS Deposit → Main Wallet → Supplier API → Live Status',
    sharedModules: ['QRIS Dynamic Deposit', 'Shared Main Wallet', 'Supplier API Switch'],
  },
  {
    id: 'wabot',
    cluster: 'fintech',
    label: 'Bot WA PPOB & AI',
    sublabel: 'Otomasi 24/7',
    x: 490,
    y: 95,
    matchKeywords: ['bot-whatsapp', 'wabot'],
    fallbackHref: '/products/bot-whatsapp-ppob',
    roleId: 'Mesin Otomasi Chat & Watcher',
    roleEn: '24/7 Chat Automation & Watcher',
    storyId:
      'Mesin percakapan WhatsApp yang melayani order otomatis tengah malam, dilengkapi Watcher Auto-Refund bila supplier gagal, Gatekeeper anti-spam, serta modul notifikasi WA yang juga dipakai aplikasi UMKM & desa.',
    storyEn:
      'Round-the-clock WhatsApp transaction engine with Watcher auto-refunds, anti-spam gatekeeper, and reusable alert webhooks.',
    flowId: 'Pesan WA → Gatekeeper → Eksekusi Saldo / Auto-Refund → Struk Chat',
    flowEn: 'WA Chat → Gatekeeper → Ledger / Auto-Refund → Chat Receipt',
    sharedModules: ['One-Reply Admin', 'Watcher Auto-Refund', 'Anti-Spam Gatekeeper'],
  },
  {
    id: 'pos',
    cluster: 'umkm',
    label: 'POS, HPP & F&B',
    sublabel: 'Smart HPP · DrinkCafe',
    x: 115,
    y: 250,
    matchKeywords: ['smart-hpp', 'drinkcafe', 'kasir-pintar', 'kasir-umkm', 'toko-umkm'],
    fallbackHref: '/products/smart-hpp',
    roleId: 'Tulang Punggung Kasir & Modal',
    roleEn: 'Offline POS & COGS Engine',
    storyId:
      'Dari kalkulasi modal porsi di Smart HPP, kasir kedai minuman DrinkCafe / DrinkPOS, hingga Kasir UMKM Cepat & TokoUMKM. Dirancang offline-first di Android agar kasir tetap lancar walau koneksi toko terputus.',
    storyEn:
      'Unit costing in Smart HPP, cafe ordering in DrinkCafe, and mobile/web retail in Kasir Pintar & TokoUMKM—engineered offline-first.',
    flowId: 'Resep & HPP → Transaksi Kasir Offline → Struk Thermal / WA',
    flowEn: 'Recipe COGS → Offline Checkout → Thermal / WA Receipt',
    sharedModules: ['Offline-First SQLite', 'Bluetooth Thermal Print', 'HPP Calculator'],
  },
  {
    id: 'laundry',
    cluster: 'umkm',
    label: 'Markaz Laundry',
    sublabel: 'Multi-Outlet + WA',
    x: 525,
    y: 250,
    matchKeywords: ['markaz-laundry'],
    fallbackHref: '/products/markaz-laundry',
    roleId: 'Operasional Jasa & Struk Digital',
    roleEn: 'Service Tracking & WA Alerts',
    storyId:
      'Menghilangkan buku nota kertas di usaha laundry: setiap tahap cuci, setrika, hingga siap ambil otomatis memicu struk & notifikasi ke WhatsApp pelanggan tanpa pelanggan perlu menginstal aplikasi tambahan.',
    storyEn:
      'Replaces fragile paper slips with automated WhatsApp status alerts from wash intake to ready-for-pickup.',
    flowId: 'Order Timbang → Update Status Tahap → Notif WA Pelanggan',
    flowEn: 'Intake Weight → Stage Update → Customer WA Alert',
    sharedModules: ['WA Receipt Hook', 'Multi-Outlet Sync', 'PDF/Excel Export'],
  },
  {
    id: 'civic',
    cluster: 'civic',
    label: 'Desa & Kas Warga',
    sublabel: 'Kebonrejo · Kas RT',
    x: 135,
    y: 405,
    matchKeywords: ['desa-kebonrejo', 'iuran-kas-rt', 'kas-rt'],
    fallbackHref: '/products/desa-kebonrejo',
    roleId: 'Transparansi Layanan Publik',
    roleEn: 'Civic & Neighborhood Transparency',
    storyId:
      'Portal Desa Kebonrejo dan aplikasi Iuran & Kas RT membawa keterbukaan surat warga, iuran wajib/acara, serta laporan kas PDF yang mudah diakses warga di HP spesifikasi standar maupun jaringan desa.',
    storyEn:
      'Desa Kebonrejo portal and Kas RT ledger bring transparent PDF reports and citizen service requests to entry-level smartphones.',
    flowId: 'Pengajuan / Iuran Warga → Verifikasi Pengurus → Laporan PDF Terbuka',
    flowEn: 'Citizen Request / Dues → Committee Ledger → Public PDF Report',
    sharedModules: ['PDF Financial Report', 'Edge Fast Load', 'Role-Based Access'],
  },
  {
    id: 'agri',
    cluster: 'civic',
    label: 'TaniPintar & Ibadah',
    sublabel: 'Pertanian · Komunitas',
    x: 320,
    y: 425,
    matchKeywords: ['nota-petani', 'tanipintar', 'daily-tracker', 'moeslem'],
    fallbackHref: '/products/moeslem-daily-tracker',
    roleId: 'Produktivitas Tani & Kebiasaan Harian',
    roleEn: 'Agri Records & Daily Habits',
    storyId:
      'Membawa teknologi tepat guna ke ladang dan komunitas: Nota Petani & TaniPintar Hortikultura mencatat biaya panen/budidaya secara rapi, sementara Moeslem Daily Tracker menjaga konsistensi ibadah harian.',
    storyEn:
      'Practical field tools for horticulture & farm accounting alongside consistent daily worship tracking with gentle reminders.',
    flowId: 'Catat Aktivitas / Panen → Analisis Harian → Pengingat Otomatis',
    flowEn: 'Log Field / Habit → Daily Analytics → Smart Reminders',
    sharedModules: ['Lightweight Mobile UI', 'Offline Ledger', 'Scheduled Reminders'],
  },
  {
    id: 'lab',
    cluster: 'lab',
    label: 'Utilitas QA & Literasi',
    sublabel: 'Scanbug · Mail · Novel',
    x: 505,
    y: 405,
    matchKeywords: ['scanbug', 'scanner-pro', 'mas-ansor-mail', 'layar-retak', 'ayam-sorri'],
    fallbackHref: '/lab',
    roleId: 'Lab Riset, Keamanan & Cerita',
    roleEn: 'R&D Diagnostics & Digital Fiction',
    storyId:
      'Laboratorium tempat lahirnya Scanner/Scanbug Pro (audit TLS/SNI & Cloudflare dari HP), Mas Ansor Mail (email QA sementara), Ayam SorrI (HTML5 Canvas), hingga novel Layar Retak dengan Audio Narration.',
    storyEn:
      'Internal R&D lab producing TLS/Cloudflare inspection tools, disposable QA mail, Canvas arcade games, and our audio-enabled digital novel.',
    flowId: 'Eksperimen Lab / Audit → Validasi Produk → Publikasi Web & APK',
    flowEn: 'Lab Prototype / Audit → Field QA → Public Web & APK',
    sharedModules: ['TLS/SNI Checker', 'Disposable Mail QA', 'Web Speech Reader'],
  },
];

const EDGES: { from: string; to: string; cluster: Exclude<ClusterKey, 'all'> }[] = [
  { from: 'core', to: 'ppob', cluster: 'fintech' },
  { from: 'core', to: 'wabot', cluster: 'fintech' },
  { from: 'ppob', to: 'wabot', cluster: 'fintech' },
  { from: 'core', to: 'pos', cluster: 'umkm' },
  { from: 'core', to: 'laundry', cluster: 'umkm' },
  { from: 'wabot', to: 'laundry', cluster: 'umkm' },
  { from: 'core', to: 'civic', cluster: 'civic' },
  { from: 'core', to: 'agri', cluster: 'civic' },
  { from: 'civic', to: 'agri', cluster: 'civic' },
  { from: 'core', to: 'lab', cluster: 'lab' },
  { from: 'wabot', to: 'agri', cluster: 'lab' },
];

export function EcosystemDiagram({
  lang,
  liveProducts = [],
}: {
  lang: Lang;
  liveProducts?: LiveProductRef[];
}) {
  const [selectedId, setSelectedId] = useState<string>('core');
  const [clusterFilter, setClusterFilter] = useState<ClusterKey>('all');

  const nodeMap = useMemo(() => new Map(NODES.map((n) => [n.id, n])), []);
  const active = nodeMap.get(selectedId) ?? NODES[0];

  const matchedLiveProducts = useMemo(() => {
    if (!active.matchKeywords.length) return liveProducts.slice(0, 4);
    return liveProducts.filter((p) =>
      active.matchKeywords.some((kw) => p.slug.toLowerCase().includes(kw) || p.title.toLowerCase().includes(kw)),
    );
  }, [active, liveProducts]);

  const clusters: { key: ClusterKey; labelId: string; labelEn: string }[] = [
    { key: 'all', labelId: 'Semua Klaster (Full Map)', labelEn: 'All Clusters (Full Map)' },
    { key: 'fintech', labelId: '1. PPOB & Bot Otomasi', labelEn: '1. PPOB & Bot Automation' },
    { key: 'umkm', labelId: '2. Kasir, Kuliner & Laundry', labelEn: '2. POS, F&B & Laundry' },
    { key: 'civic', labelId: '3. Desa, Tani & Komunitas', labelEn: '3. Civic, Agri & Community' },
    { key: 'lab', labelId: '4. Lab QA & Literasi', labelEn: '4. QA Lab & Fiction' },
  ];

  function handleSelectCluster(key: ClusterKey) {
    setClusterFilter(key);
    if (key !== 'all') {
      const firstMatch = NODES.find((n) => !n.isHub && n.cluster === key);
      if (firstMatch) setSelectedId(firstMatch.id);
    }
  }

  return (
    <div>
      <div className="eco-cluster-tabs" role="tablist" aria-label={lang === 'id' ? 'Filter klaster ekosistem' : 'Filter ecosystem clusters'}>
        {clusters.map((c) => (
          <button
            key={c.key}
            type="button"
            role="tab"
            aria-selected={clusterFilter === c.key}
            onClick={() => handleSelectCluster(c.key)}
            className={`btn btn-sm ${clusterFilter === c.key ? 'btn-gold' : 'btn-secondary'}`}
          >
            {lang === 'en' ? c.labelEn : c.labelId}
          </button>
        ))}
      </div>

      <div className="grid-2" style={{ alignItems: 'stretch' }}>
        <div className="forest-panel eco-grid-bg eco-svg-shell" style={{ padding: 18, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem', fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}>
            <span>INTERACTIVE TOPOLOGY · CLICK ANY NODE</span>
            <span>{NODES.length} NODES ACTIVE</span>
          </div>

          <svg
            viewBox="0 0 640 500"
            role="img"
            aria-label="Ansor Studio Technology Ecosystem Diagram"
            style={{ width: '100%', height: 'auto', display: 'block' }}
          >
            <defs>
              <radialGradient id="ecoHubGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#E4A83B" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#E4A83B" stopOpacity="0" />
              </radialGradient>
            </defs>

            <circle cx={320} cy={250} r={120} fill="url(#ecoHubGlow)" />
            <circle cx={320} cy={250} r={54} fill="none" stroke="rgba(228,168,59,0.45)" strokeWidth={2} className="eco-hub-pulse" />
            <circle cx={320} cy={250} r={78} fill="none" stroke="rgba(246,239,226,0.16)" strokeWidth={1.5} className="eco-hub-pulse" />

            {EDGES.map((edge) => {
              const a = nodeMap.get(edge.from);
              const b = nodeMap.get(edge.to);
              if (!a || !b) return null;
              const isHighlighted =
                edge.from === selectedId ||
                edge.to === selectedId ||
                (clusterFilter !== 'all' && edge.cluster === clusterFilter);
              return (
                <line
                  key={`${edge.from}-${edge.to}`}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  className={isHighlighted ? 'eco-edge-active' : undefined}
                  stroke={isHighlighted ? '#E4A83B' : 'rgba(246,239,226,0.22)'}
                  strokeWidth={isHighlighted ? 3 : 1.5}
                  strokeDasharray={isHighlighted ? '8 6' : '4 5'}
                  opacity={clusterFilter !== 'all' && !isHighlighted ? 0.28 : 1}
                />
              );
            })}

            {NODES.map((n) => {
              const isSel = n.id === selectedId;
              const matchesCluster = clusterFilter === 'all' || n.cluster === clusterFilter || n.isHub;
              const boxW = n.isHub ? 174 : 158;
              const boxH = n.isHub ? 58 : 52;
              return (
                <g
                  key={n.id}
                  className="eco-node-group"
                  onClick={() => setSelectedId(n.id)}
                  opacity={matchesCluster ? 1 : 0.38}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSel}
                  aria-label={`${n.label} — ${n.sublabel}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedId(n.id);
                    }
                  }}
                >
                  <rect
                    x={n.x - boxW / 2}
                    y={n.y - boxH / 2}
                    width={boxW}
                    height={boxH}
                    rx={n.isHub ? 18 : 14}
                    className="eco-node-pill"
                    fill={isSel ? '#E4A83B' : n.isHub ? '#0D1F18' : '#1B352B'}
                    stroke={isSel ? '#FFFDF8' : n.isHub ? '#E4A83B' : 'rgba(228,168,59,0.5)'}
                    strokeWidth={isSel ? 2.5 : 1.75}
                  />
                  <text
                    x={n.x}
                    y={n.y - 3}
                    textAnchor="middle"
                    fontSize={n.isHub ? '13' : '12'}
                    fontWeight="800"
                    fill={isSel ? '#162C24' : '#FAF6EE'}
                  >
                    {n.label}
                  </text>
                  <text
                    x={n.x}
                    y={n.y + 14}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="600"
                    fill={isSel ? '#234236' : '#C8D3CD'}
                  >
                    {n.sublabel}
                  </text>
                </g>
              );
            })}
          </svg>

          <p style={{ fontSize: '0.78rem', color: 'var(--forest-muted)', margin: 0 }}>
            {lang === 'id'
              ? 'Garis emas bergerak menandakan jalur integrasi aktif (API, dompet terpusat, & webhook WhatsApp).'
              : 'Animated gold lines indicate active integration paths across shared APIs, wallets, and WhatsApp hooks.'}
          </p>
        </div>

        {/* Rich Inspector Card */}
        <div className="surface-card" style={{ padding: 26, display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <span className="badge badge-gold">
              <Sparkles size={13} /> {lang === 'en' ? active.roleEn : active.roleId}
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              NODE: {active.id.toUpperCase()}
            </span>
          </div>

          <h2 style={{ fontSize: 'clamp(1.4rem, 2.5vw, 1.85rem)', margin: 0 }}>{active.label}</h2>

          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.65 }}>
            {lang === 'en' ? active.storyEn : active.storyId}
          </p>

          <div className="eco-flow-pills">
            <Share2 size={14} color="var(--accent-strong)" />
            <span>{lang === 'en' ? active.flowEn : active.flowId}</span>
          </div>

          <div>
            <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <Cpu size={13} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 5 }} />
              {lang === 'id' ? 'Komponen Arsitektur Terbagi' : 'Shared Architecture Modules'}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {active.sharedModules.map((mod) => (
                <span key={mod} className="tech-tag">
                  {mod}
                </span>
              ))}
            </div>
          </div>

          {matchedLiveProducts.length > 0 && (
            <div style={{ marginTop: 4 }}>
              <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                <Layers size={13} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 5 }} />
                {lang === 'id' ? 'Produk Nyata di Simpul Ini' : 'Live Products in This Node'}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {matchedLiveProducts.map((prod) => (
                  <Link key={prod.slug} href={`/${lang}/products/${prod.slug}`} className="eco-linked-app">
                    <span style={{ fontWeight: 700, fontSize: '0.88rem', flex: 1 }}>{prod.title}</span>
                    <ArrowRight size={14} color="var(--accent-strong)" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {matchedLiveProducts.length === 0 && (
            <Link href={`/${lang}${active.fallbackHref}`} className="btn btn-forest btn-sm" style={{ width: 'fit-content', marginTop: 'auto' }}>
              {lang === 'id' ? 'Lihat Detail Terkait' : 'Explore Related Solution'} <ArrowRight size={14} />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
