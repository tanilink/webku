import { LAYAR_RETAK_BODY_ID } from './novel-content';

export const SEED_CATEGORIES = [
  {
    slug: 'business-enterprise',
    sortOrder: 1,
    nameId: 'Solusi Bisnis & Enterprise',
    nameEn: 'Business & Enterprise Solutions',
    descId: 'Platform POS, kasir UMKM, PPOB, dan sistem operasional bisnis.',
    descEn: 'POS systems, SME accounting, PPOB billing platforms, and business operations.',
  },
  {
    slug: 'mobile-applications',
    sortOrder: 2,
    nameId: 'Aplikasi Mobile',
    nameEn: 'Mobile Applications',
    descId: 'Aplikasi Android (Kotlin, Flutter, React Native) dan APK siap pasang.',
    descEn: 'Android applications (Kotlin, Flutter, React Native) and installable APKs.',
  },
  {
    slug: 'web-platforms',
    sortOrder: 3,
    nameId: 'Aplikasi & Platform Web',
    nameEn: 'Web Applications & Platforms',
    descId: 'Aplikasi web responsif, toko online terintegrasi, dan portal layanan.',
    descEn: 'Responsive web applications, integrated e-commerce, and service portals.',
  },
  {
    slug: 'automation-integration',
    sortOrder: 4,
    nameId: 'Automasi & Integrasi',
    nameEn: 'Automation & Integration',
    descId: 'Bot WhatsApp & Telegram berbasis AI, payment gateway, dan sinkronisasi API.',
    descEn: 'AI-ready WhatsApp & Telegram bots, payment gateways, and API integrations.',
  },
  {
    slug: 'productivity-utilities',
    sortOrder: 5,
    nameId: 'Produktivitas & Utilitas',
    nameEn: 'Productivity & Utilities',
    descId: 'Alat bantu jaringan, privasi email sementara, dan utilitas kerja harian.',
    descEn: 'Network utilities, disposable email privacy tools, and daily productivity helpers.',
  },
  {
    slug: 'education-community',
    sortOrder: 6,
    nameId: 'Edukasi & Komunitas',
    nameEn: 'Education & Community',
    descId: 'Portal desa digital, pelacak ibadah harian, dan karya literasi masyarakat.',
    descEn: 'Digital village portals, daily worship trackers, and community literacy works.',
  },
  {
    slug: 'experimental-products',
    sortOrder: 7,
    nameId: 'Produk Eksperimental',
    nameEn: 'Experimental Products',
    descId: 'Eksplorasi game HTML5, prototipe R&D, dan eksperimen Innovation Lab.',
    descEn: 'HTML5 game explorations, R&D prototypes, and Innovation Lab experiments.',
  },
] as const;

export interface SeedProduct {
  slug: string;
  categorySlug: string;
  status: 'live' | 'development' | 'maintenance' | 'experimental' | 'discontinued' | 'beta';
  isFeatured: boolean;
  popularityScore: number;
  version: string;
  packageSize: string;
  pricingJson: string | null;
  techStack: string[];
  downloadUrl: string | null;
  externalUrl: string | null;
  repoUrl: string | null;
  coverUrl: string;
  iconUrl: string | null;
  screenshots: string[];
  id: {
    title: string;
    tagline: string;
    overviewMd: string;
    problemMd: string;
    features: string[];
    benefits: string[];
    workflowMd: string;
    architectureMd: string;
    caseStudyMd: string;
    docsMd: string;
    changelogMd: string;
    faq: { q: string; a: string }[];
  };
  en: {
    title: string;
    tagline: string;
    overviewMd: string;
    problemMd: string;
    features: string[];
    benefits: string[];
    workflowMd: string;
    architectureMd: string;
    caseStudyMd: string;
    docsMd: string;
    changelogMd: string;
    faq: { q: string; a: string }[];
  };
}

export const SEED_PRODUCTS: SeedProduct[] = [
  {
    slug: 'garudatel-ppob',
    categorySlug: 'business-enterprise',
    status: 'live',
    isFeatured: true,
    popularityScore: 98,
    version: 'v1.0',
    packageSize: 'Web App',
    pricingJson: JSON.stringify({ model: 'custom', labelId: 'Platform Live', labelEn: 'Live Platform' }),
    techStack: ['Laravel 10', 'MySQL', 'Midtrans', 'Bootstrap 5', 'jQuery', 'AJAX'],
    downloadUrl: null,
    externalUrl: 'https://garudatel.my.id',
    repoUrl: null,
    coverUrl: '/images/covers/garudatel.webp',
    iconUrl: null,
    screenshots: [],
    id: {
      title: 'GarudaTel PPOB',
      tagline: 'Platform Payment Point Online Bank (PPOB) cepat, aman, dan terintegrasi.',
      overviewMd:
        'GarudaTel PPOB adalah platform pembayaran tagihan dan produk digital (pulsa semua operator, paket data, token PLN & pascabayar, PDAM, BPJS Kesehatan, voucher game, e-money, dan deposit QRIS).',
      problemMd:
        'Konter dan agen pulsa membutuhkan satu portal terpadu dengan top-up otomatis serta pencatatan transaksi realtime tanpa berganti-ganti aplikasi.',
      features: [
        'Pembayaran PLN token & pascabayar, PDAM, BPJS, Telkom',
        'Top-up pulsa, paket data, e-money, dan voucher game',
        'Integrasi Midtrans payment gateway & QRIS dinamis',
        'Enkripsi SSL dan laporan transaksi realtime',
      ],
      benefits: [
        'Proses transaksi cepat dalam satu dashboard terpusat',
        'Terintegrasi dengan dompet utama Bot WhatsApp PPOB',
      ],
      workflowMd: '1. Agen memilih produk/tagihan -> 2. Pembayaran via saldo/Midtrans -> 3. Server memproses dan menerbitkan struk/SN realtime.',
      architectureMd: 'Backend Laravel 10 + MySQL untuk ledger saldo & transaksi, antarmuka Bootstrap 5/AJAX, dan webhook pembayaran Midtrans.',
      caseStudyMd:
        '> **Contoh Data Demo Ilustrasi:**\n\n| Layanan | Total Transaksi | Nominal (Rp) |\n| :--- | :---: | :--- |\n| Listrik | 342 | 42.500.000 |\n| Pulsa & Data | 1.280 | 28.750.000 |\n| BPJS | 210 | 14.700.000 |\n| Game Voucher | 95 | 5.500.000 |',
      docsMd: 'Akses langsung melalui portal web resmi `garudatel.my.id` atau hubungkan saldo Anda dengan Bot WhatsApp PPOB.',
      changelogMd: '### v1.0\n- Rilis perdana portal web PPOB dengan integrasi Midtrans & QRIS.',
      faq: [
        { q: 'Apakah transaksi berjalan 24 jam?', a: 'Ya, pemrosesan produk digital dan top-up berjalan otomatis 24/7.' },
      ],
    },
    en: {
      title: 'GarudaTel PPOB',
      tagline: 'Fast, secure, and integrated Payment Point Online Bank (PPOB) web platform.',
      overviewMd:
        'GarudaTel PPOB unifies bill payments and digital products including mobile airtime, data packages, PLN electricity tokens, PDAM water, BPJS health insurance, game vouchers, e-money, and QRIS top-ups.',
      problemMd:
        'Digital kiosks and resellers need a single unified web portal with automated top-ups and real-time transaction logs without juggling multiple apps.',
      features: [
        'PLN electricity, PDAM, BPJS, and Telkom bill payments',
        'All-operator airtime, data bundles, e-money, and game vouchers',
        'Midtrans payment gateway and dynamic QRIS integration',
        'SSL-secured real-time transaction reporting',
      ],
      benefits: [
        'Unified fast checkout workflow',
        'Shares main wallet architecture with WhatsApp PPOB Bot',
      ],
      workflowMd: '1. Select product or bill -> 2. Pay via wallet/Midtrans -> 3. Automated fulfillment & instant receipt/SN.',
      architectureMd: 'Laravel 10 + MySQL transactional ledger paired with Bootstrap 5/AJAX frontend and Midtrans webhooks.',
      caseStudyMd:
        '> **Sample Demo Figures:**\n\n| Service | Transactions | Volume (IDR) |\n| :--- | :---: | :--- |\n| Electricity | 342 | 42,500,000 |\n| Mobile & Data | 1,280 | 28,750,000 |\n| BPJS | 210 | 14,700,000 |\n| Game Vouchers | 95 | 5,500,000 |',
      docsMd: 'Accessible directly at `garudatel.my.id` and compatible with the WhatsApp PPOB companion bot.',
      changelogMd: '### v1.0\n- Initial PPOB web release with Midtrans & QRIS integration.',
      faq: [{ q: 'Is processing available 24/7?', a: 'Yes, automated digital fulfillment operates 24/7.' }],
    },
  },
  {
    slug: 'bot-whatsapp-ppob',
    categorySlug: 'automation-integration',
    status: 'live',
    isFeatured: true,
    popularityScore: 99,
    version: 'v2.0',
    packageSize: 'Full Automation',
    pricingJson: JSON.stringify({ model: 'range', minIdr: 500000, maxIdr: 12000000 }),
    techStack: ['Node.js', 'WhatsApp Business API', 'Digiflazz', 'QRIS', 'MySQL', 'Express.js'],
    downloadUrl: null,
    externalUrl: 'https://wa.me/6287859000779?text=menu',
    repoUrl: null,
    coverUrl: '/images/covers/wabot-ppob.webp',
    iconUrl: null,
    screenshots: [],
    id: {
      title: 'Bot WhatsApp PPOB',
      tagline: 'Otomatisasi transaksi PPOB & produk digital 24/7 via WhatsApp dengan auto-refund.',
      overviewMd:
        'Bot WhatsApp canggih untuk transaksi PPOB dan produk digital otomatis 24/7. Dilengkapi Panel Admin "One-Reply Action", sistem deposit QRIS & Dompet Utama terpusat, mesin Watcher auto-refund akurat, fitur kasir POS, dan Radar Gatekeeper anti-spam.',
      problemMd:
        'Owner usaha pulsa dan produk digital sering kewalahan membalas chat manual tengah malam, mengurus komplain gagal transaksi, dan mengelola produk manual tanpa membuka dashboard berat.',
      features: [
        'Transaksi PPOB & Digital Otomatis (Autopilot 24/7) terintegrasi Digiflazz',
        'Panel Admin "One-Reply Action" untuk pemrosesan/refund produk manual langsung dari chat WA',
        'Deposit QRIS dinamis & arsitektur Dompet Utama (Main Wallet) terpusat',
        'Mesin Watcher & Radar dengan Auto-Refund realtime jika server pusat bermasalah',
        'Adaptasi fitur Kasir (POS) pencatatan stok, piutang, dan dukungan Thermal Printer',
        'Radar Pengintai & Gatekeeper anti-spam dengan forwarding laporan ke Owner',
      ],
      benefits: [
        'Transaksi dan pengiriman Serial Number (SN) selesai dalam hitungan detik',
        'Meminimalkan komplain saldo nyangkut berkat auto-refund akurat',
      ],
      workflowMd: 'Pelanggan kirim kode produk -> Bot potong saldo Main Wallet -> Tembak API Digiflazz -> Kirim struk + SN (atau auto-refund jika gagal).',
      architectureMd: 'Node.js + Express.js event worker, WhatsApp Business API, MySQL transactional wallet, Digiflazz provider API, dan QRIS payment callback.',
      caseStudyMd: 'Mendukung skenario produk otomatis (pulsa/PLN/data) sekaligus produk manual (streaming/source code) via satu antarmuka WhatsApp.',
      docsMd: 'Ketik `menu` ke nomor demo resmi `0878-5900-0779` melalui WhatsApp untuk mencoba alur interaksi bot secara langsung.',
      changelogMd: '### v2.0\n- Penambahan Panel Admin One-Reply Action, Watcher Auto-Refund, dan Radar Gatekeeper.',
      faq: [
        { q: 'Bagaimana jika produk manual dibatalkan?', a: 'Admin cukup reply notifikasi pesanan dengan perintah `batal` atau `refund`, dan saldo otomatis kembali ke pelanggan.' },
      ],
    },
    en: {
      title: 'WhatsApp PPOB Bot',
      tagline: '24/7 automated PPOB & digital product transactions on WhatsApp with instant auto-refund.',
      overviewMd:
        'Full-automation WhatsApp bot for 24/7 PPOB and digital goods fulfillment. Features a "One-Reply Action" hidden admin panel, dynamic QRIS Main Wallet deposits, real-time Watcher auto-refunds, integrated offline POS support, and anti-spam Gatekeeper alerts.',
      problemMd:
        'Digital merchants struggle with late-night manual order fulfillment, failed transaction disputes, and managing manual digital products without opening a heavy web dashboard.',
      features: [
        '24/7 Autopilot PPOB fulfillment integrated with Digiflazz',
        'One-Reply Admin Action for instant manual product delivery or refund from WhatsApp',
        'Dynamic QRIS deposits with centralized Main Wallet ledger',
        'Real-time Watcher & Radar auto-refund on upstream failures',
        'Integrated offline POS mode (stock, credit tracking, thermal receipt printing)',
        'Anti-spam Gatekeeper blocking unauthorized numbers and alerting the owner',
      ],
      benefits: [
        'Delivers receipts and Serial Numbers within seconds',
        'Eliminates stuck balances via real-time automatic refunds',
      ],
      workflowMd: 'Customer sends SKU -> Main Wallet debit -> Digiflazz API fulfillment -> Instant receipt + SN (or automatic wallet refund on error).',
      architectureMd: 'Node.js + Express.js asynchronous processor, WhatsApp Business API, MySQL ACID wallet tables, Digiflazz & QRIS webhooks.',
      caseStudyMd: 'Combines automated telecom/utility SKUs and manual digital fulfillment inside one unified WhatsApp workflow.',
      docsMd: 'Message `menu` to the verified demo WhatsApp number `+62 878-5900-0779` to test the live command flow.',
      changelogMd: '### v2.0\n- Added One-Reply Admin Panel, Watcher Auto-Refund, and Gatekeeper alerts.',
      faq: [
        { q: 'How are manual orders refunded?', a: 'Admins simply reply `batal` or `refund` to the order alert in WhatsApp to return the customer balance automatically.' },
      ],
    },
  },
  {
    slug: 'smart-hpp',
    categorySlug: 'business-enterprise',
    status: 'live',
    isFeatured: true,
    popularityScore: 95,
    version: 'v1.0',
    packageSize: '1.2 MB APK',
    pricingJson: null,
    techStack: ['React.js', 'HTML5', 'CSS3', 'Modern JavaScript'],
    downloadUrl: '/apk/Smart%20HPP.apk',
    externalUrl: null,
    repoUrl: null,
    coverUrl: '/images/screenshots/Smart HPP/hpp1.jpeg',
    iconUrl: '/images/icons/hpp.png',
    screenshots: [
      '/images/screenshots/Smart HPP/hpp1.jpeg',
      '/images/screenshots/Smart HPP/hpp2.jpeg',
      '/images/screenshots/Smart HPP/hpp3.jpeg',
    ],
    id: {
      title: 'Smart HPP',
      tagline: 'Sistem Kasir & Kalkulator Harga Pokok Produksi (HPP) pintar untuk UMKM.',
      overviewMd:
        'Smart HPP (Smart POS) adalah aplikasi web & Android untuk pelaku UMKM yang menggabungkan manajemen kasir harian, kontrol stok bahan, dan Kalkulator HPP untuk menghitung modal per porsi secara akurat.',
      problemMd:
        'Banyak pelaku usaha kuliner kesulitan menentukan harga jual yang sehat karena harga bahan baku sering berubah dan biaya operasional tidak terhitung per porsi.',
      features: [
        'Kalkulator HPP otomatis per resep & per porsi',
        'Manajemen kasir harian & rekap pembayaran tunai/QRIS',
        'Peringatan stok menipis & analitik laba kotor/bersih',
      ],
      benefits: ['Menghindari salah harga jual', 'Mempercepat pencatatan pesanan harian'],
      workflowMd: 'Input resep bahan baku -> Hitung HPP otomatis -> Catat penjualan di kasir -> Pantau margin laba.',
      architectureMd: 'React.js + HTML5/CSS3 modern yang dikemas menjadi Android APK ringan (1.2 MB).',
      caseStudyMd:
        '> **Contoh Data Demo Ilustrasi:**\n\n| Nama Bahan | Harga |\n| :--- | :--- |\n| Beras Pera (1 Kg) | Rp 16.000 |\n| Bumbu Lengkap | Rp 15.000 |\n| Daging Ayam (500gr) | Rp 25.000 |\n| Minyak & Gas | Rp 5.000 |\n| **Total Modal per Batch** | **Rp 61.000** |',
      docsMd: 'Unduh file APK `Smart HPP.apk` dan pasang di perangkat Android Anda.',
      changelogMd: '### v1.0\n- Rilis publik kalkulator HPP + kasir pesanan.',
      faq: [{ q: 'Apakah Smart HPP tersedia dalam APK?', a: 'Ya, file APK berukuran ~1.2 MB tersedia untuk diunduh langsung.' }],
    },
    en: {
      title: 'Smart HPP',
      tagline: 'Smart POS & Cost of Goods Sold (COGS/HPP) calculator for SMEs.',
      overviewMd:
        'Smart HPP combines daily point-of-sale checkout, ingredient stock tracking, and an accurate recipe COGS calculator so small culinary businesses can price every portion profitably.',
      problemMd:
        'Small food businesses often misprice menu items because raw ingredient costs fluctuate and per-portion overhead is rarely tracked accurately.',
      features: [
        'Per-recipe & per-portion COGS (HPP) calculator',
        'Daily POS order recording for cash and QRIS',
        'Low-stock alerts and gross/net margin summaries',
      ],
      benefits: ['Prevents underpricing menu items', 'Speeds up daily checkout and profit tracking'],
      workflowMd: 'Enter recipe ingredients -> Auto-calculate COGS -> Ring up daily orders -> Review margin summary.',
      architectureMd: 'React.js + modern HTML5/CSS3 packaged as a lightweight 1.2 MB Android APK.',
      caseStudyMd:
        '> **Sample Demo Calculation:**\n\n| Ingredient | Cost (IDR) |\n| :--- | :--- |\n| Rice (1 Kg) | Rp 16,000 |\n| Seasoning Set | Rp 15,000 |\n| Chicken (500g) | Rp 25,000 |\n| Oil & Gas | Rp 5,000 |\n| **Total Batch Cost** | **Rp 61,000** |',
      docsMd: 'Download `Smart HPP.apk` directly from the download bar above.',
      changelogMd: '### v1.0\n- Initial release with HPP calculator and POS.',
      faq: [{ q: 'Is an Android APK available?', a: 'Yes, the ~1.2 MB APK is available for direct download.' }],
    },
  },
  {
    slug: 'markaz-laundry',
    categorySlug: 'mobile-applications',
    status: 'live',
    isFeatured: true,
    popularityScore: 92,
    version: 'v2.4.1',
    packageSize: '1.2 MB APK',
    pricingJson: null,
    techStack: ['Kotlin', 'Firebase', 'Retrofit', 'FCM', 'WA API'],
    downloadUrl: '/apk/Markaz%20Laundry.apk',
    externalUrl: null,
    repoUrl: null,
    coverUrl: '/images/screenshots/markaz/2.png',
    iconUrl: '/images/icons/icon-markaz-laundry.png',
    screenshots: [
      '/images/screenshots/markaz/2.png',
      '/images/screenshots/markaz/3.png',
      '/images/screenshots/markaz/screenshot-4.jpeg',
      '/images/screenshots/markaz/screenshot-5.jpeg',
      '/images/screenshots/markaz/screenshot-6.jpeg',
      '/images/screenshots/markaz/screenshot-10.jpeg',
    ],
    id: {
      title: 'Markaz Laundry',
      tagline: 'Manajemen laundry all-in-one dengan notifikasi WA otomatis & multi-outlet.',
      overviewMd:
        'Aplikasi manajemen operasional laundry all-in-one yang mendukung pencatatan tarif kiloan & satuan, membership pelanggan, laporan keuangan realtime multi-cabang, serta notifikasi status cucian otomatis ke WhatsApp.',
      problemMd: 'Nota kertas sering hilang dan pelanggan harus berulang kali menanyakan apakah cuciannya sudah selesai.',
      features: [
        'Manajemen pelanggan, membership & tarif bervariasi (kg/satuan)',
        'Notifikasi WhatsApp otomatis saat cucian diterima & selesai',
        'Dashboard multi-outlet, backup cloud & export Excel',
      ],
      benefits: ['Operasional cabang terpantau realtime', 'Komunikasi pelanggan lebih profesional'],
      workflowMd: 'Input order -> Proses cucian -> Update status -> Notifikasi WA terkirim otomatis ke pelanggan.',
      architectureMd: 'Native Kotlin Android client dengan Firebase Cloud Messaging (FCM) & Retrofit REST API.',
      caseStudyMd:
        '> **Contoh Ringkasan Cabang Demo:**\n\n| Outlet | Order Selesai | Pendapatan |\n| :--- | :---: | :--- |\n| Cabang A | 245 | Rp 12.250.000 |\n| Cabang B | 187 | Rp 8.930.000 |\n| Cabang C | 312 | Rp 15.600.000 |',
      docsMd: 'Unduh `Markaz Laundry.apk` dan login menggunakan akun outlet terdaftar.',
      changelogMd: '### v2.4.1\n- Perbaikan sinkronisasi multi-outlet dan template notifikasi WhatsApp.',
      faq: [{ q: 'Apakah mendukung tarif kiloan dan satuan sekaligus?', a: 'Ya, kedua jenis layanan dapat dikombinasikan dalam satu nota.' }],
    },
    en: {
      title: 'Markaz Laundry',
      tagline: 'All-in-one multi-outlet laundry management with automated WhatsApp notifications.',
      overviewMd:
        'Complete laundry management Android app featuring per-kg and per-item pricing, customer memberships, cloud backup, multi-branch financial dashboards, and automated WhatsApp order-ready notifications.',
      problemMd: 'Paper receipts get misplaced easily and customers repeatedly ask when their laundry is ready for pickup.',
      features: [
        'Customer CRM, memberships, and flexible weight/item pricing',
        'Automated WhatsApp status notifications',
        'Multi-outlet dashboard, cloud backup, and Excel export',
      ],
      benefits: ['Real-time visibility across branches', 'Fewer customer status inquiries'],
      workflowMd: 'Create order -> Track wash cycle -> Mark ready -> Automatic WhatsApp receipt/pickup alert.',
      architectureMd: 'Native Kotlin Android app backed by Firebase, FCM push alerts, and Retrofit REST integration.',
      caseStudyMd:
        '> **Sample Branch Summary:**\n\n| Branch | Completed Orders | Revenue |\n| :--- | :---: | :--- |\n| Branch A | 245 | Rp 12,250,000 |\n| Branch B | 187 | Rp 8,930,000 |\n| Branch C | 312 | Rp 15,600,000 |',
      docsMd: 'Download `Markaz Laundry.apk` directly for Android devices.',
      changelogMd: '### v2.4.1\n- Improved multi-outlet sync and WhatsApp notification templates.',
      faq: [{ q: 'Does it support both weight and item pricing?', a: 'Yes, both pricing modes work side by side.' }],
    },
  },
  {
    slug: 'desa-kebonrejo',
    categorySlug: 'education-community',
    status: 'live',
    isFeatured: true,
    popularityScore: 90,
    version: 'v3.0.2',
    packageSize: '1.2 MB APK',
    pricingJson: JSON.stringify({ model: 'free', labelId: 'Gratis / Layanan Publik', labelEn: 'Free / Public Service' }),
    techStack: ['Flutter', 'Laravel', 'MySQL', 'REST API'],
    downloadUrl: '/apk/Web%20Desa.apk',
    externalUrl: null,
    repoUrl: null,
    coverUrl: '/images/screenshots/desa/1.png',
    iconUrl: '/images/icons/icon-web-desa.png',
    screenshots: [
      '/images/screenshots/desa/1.png',
      '/images/screenshots/desa/2.png',
      '/images/screenshots/desa/3.png',
    ],
    id: {
      title: 'Desa Kebonrejo',
      tagline: 'Portal desa digital untuk surat online, informasi warga, dan transparansi anggaran.',
      overviewMd:
        'Portal desa digital yang memudahkan pengajuan surat keterangan secara online (SKTM, domisili usaha, surat pindah), penyampaian informasi agenda desa, monitoring BUMDes, serta transparansi realisasi APBDes bagi 2.000+ warga.',
      problemMd: 'Pengurusan surat warga sering membutuhkan antre fisik berulang dan informasi anggaran desa kurang mudah diakses publik.',
      features: [
        'Pengajuan surat online (SKTM, Domisili Usaha, Pindah)',
        'Transparansi realisasi APBDes & proyek infrastruktur',
        'Pengaduan warga & informasi kegiatan BUMDes',
      ],
      benefits: ['Memangkas waktu tunggu pelayanan warga', 'Meningkatkan akuntabilitas anggaran desa'],
      workflowMd: 'Warga ajukan surat dari HP -> Perangkat desa verifikasi -> Status surat diperbarui realtime.',
      architectureMd: 'Aplikasi mobile Flutter yang terhubung ke REST API Laravel + MySQL.',
      caseStudyMd:
        '> **Contoh Statistik Layanan Bulanan:**\n\n| Jenis Surat | Jumlah | Diproses |\n| :--- | :---: | :---: |\n| SKTM | 45 | 43 |\n| Domisili Usaha | 28 | 27 |\n| Keterangan Pindah | 19 | 19 |',
      docsMd: 'Unduh `Web Desa.apk` untuk mengakses layanan warga dari perangkat Android.',
      changelogMd: '### v3.0.2\n- Peningkatan modul transparansi APBDes dan pelacakan status surat.',
      faq: [{ q: 'Apakah layanan ini berbayar untuk warga?', a: 'Tidak, portal layanan desa disediakan gratis untuk warga.' }],
    },
    en: {
      title: 'Desa Kebonrejo',
      tagline: 'Digital village portal for online citizen letters, announcements, and budget transparency.',
      overviewMd:
        'A digital village service platform enabling residents to apply for administrative certificates online, report local issues, follow village events, and inspect public budget (APBDes) realization.',
      problemMd: 'Traditional manual certificate requests require repeated visits to the village office, and public budget data lacks accessible reporting.',
      features: [
        'Online administrative requests (SKTM, business domicile, relocation)',
        'Public APBDes budget and infrastructure project transparency',
        'Citizen complaint channel and BUMDes updates',
      ],
      benefits: ['Faster citizen service turnaround', 'Greater local governance transparency'],
      workflowMd: 'Resident submits request -> Village staff verifies -> Real-time status updates.',
      architectureMd: 'Flutter cross-platform mobile app connected to a Laravel + MySQL REST backend.',
      caseStudyMd:
        '> **Sample Monthly Service Metrics:**\n\n| Letter Type | Submitted | Processed |\n| :--- | :---: | :---: |\n| SKTM | 45 | 43 |\n| Business Domicile | 28 | 27 |\n| Relocation Notice | 19 | 19 |',
      docsMd: 'Download `Web Desa.apk` to install the Android client.',
      changelogMd: '### v3.0.2\n- Enhanced APBDes budget dashboard and request status tracking.',
      faq: [{ q: 'Is the app free for citizens?', a: 'Yes, it is provided free as a public service.' }],
    },
  },
  {
    slug: 'moeslem-daily-tracker',
    categorySlug: 'education-community',
    status: 'live',
    isFeatured: false,
    popularityScore: 86,
    version: 'v2.0',
    packageSize: '1.2 MB APK',
    pricingJson: null,
    techStack: ['HTML5', 'JavaScript', 'WA API'],
    downloadUrl: '/apk/moeslem-daily-tracker.apk',
    externalUrl: null,
    repoUrl: null,
    coverUrl: '/images/screenshots/moeslem-daily-tracker/1.jpg',
    iconUrl: '/images/icons/moeslem-daily-tracker.png',
    screenshots: [
      '/images/screenshots/moeslem-daily-tracker/1.jpg',
      '/images/screenshots/moeslem-daily-tracker/2.jpg',
    ],
    id: {
      title: 'Moeslem Daily Tracker',
      tagline: 'Asisten digital pelacak ibadah harian, jadwal sholat, tadarus, dan pengingat WA.',
      overviewMd:
        'Aplikasi habit tracker ibadah harian untuk membantu umat Muslim menjaga konsistensi sholat fardhu, puasa sunnah, tadarus Al-Qur’an, catatan doa harian, dan dzikir pagi/petang lengkap dengan pengingat WhatsApp.',
      problemMd: 'Kesibukan kerja dan gangguan layar gawai sering membuat rutinitas ibadah harian tidak tercatat konsisten.',
      features: [
        'Jadwal sholat otomatis sesuai lokasi',
        'Checklist sholat fardhu, puasa sunnah, tadarus & dzikir',
        'Pengingat jadwal sholat dan motivasi harian via WhatsApp API',
      ],
      benefits: ['Membantu membangun kebiasaan ibadah terukur', 'Terinspirasi langsung dari kisah novel Layar Retak'],
      workflowMd: 'Buka checklist harian -> Tandai target ibadah -> Terima pengingat WA terjadwal.',
      architectureMd: 'HTML5 + JavaScript ringan dengan integrasi WA API untuk pengingat.',
      caseStudyMd: 'Konsep aplikasi ini turut diceritakan sebagai instrumen kebangkitan tokoh dalam novel *Layar Retak*.',
      docsMd: 'Unduh `moeslem-daily-tracker.apk` (perbaikan tautan dari bug sebelumnya telah selesai).',
      changelogMd: '### v2.0\n- Pembaruan antarmuka checklist harian dan pengingat WhatsApp.',
      faq: [{ q: 'Apakah data checklist tersimpan di perangkat?', a: 'Ya, checklist harian tersimpan lokal sehingga tetap cepat diakses.' }],
    },
    en: {
      title: 'Moeslem Daily Tracker',
      tagline: 'Digital daily worship & habit tracker with prayer schedules and WhatsApp reminders.',
      overviewMd:
        'A lightweight digital assistant helping Muslims maintain consistent daily habits including the five daily prayers, voluntary fasting, Qur’an recitation, and morning/evening remembrance with WhatsApp reminders.',
      problemMd: 'Busy schedules and digital distractions make it easy to lose track of consistent daily spiritual routines.',
      features: [
        'Location-aware prayer schedules',
        'Daily tracker for prayers, fasting, Qur’an reading, and dhikr',
        'Automated WhatsApp prayer & motivation reminders',
      ],
      benefits: ['Builds measurable daily consistency', 'Featured conceptually in the novel Layar Retak'],
      workflowMd: 'Open daily checklist -> Log completed habits -> Receive scheduled WhatsApp reminders.',
      architectureMd: 'Lightweight HTML5 + JavaScript client paired with WhatsApp API notifications.',
      caseStudyMd: 'Also plays a central role in the social-literacy story *Layar Retak*.',
      docsMd: 'Download `moeslem-daily-tracker.apk` directly (fixing the legacy modal download bug).',
      changelogMd: '### v2.0\n- Refreshed daily checklist UI and WhatsApp reminder integration.',
      faq: [{ q: 'Are daily logs stored locally?', a: 'Yes, daily progress is stored locally for fast offline access.' }],
    },
  },
  {
    slug: 'scanner-pro',
    categorySlug: 'productivity-utilities',
    status: 'live',
    isFeatured: false,
    popularityScore: 84,
    version: 'v2.7',
    packageSize: '1.2 MB APK',
    pricingJson: null,
    techStack: ['HTML5', 'Vanilla JavaScript', 'Fetch API', 'Express.js', 'net.Socket', 'Axios'],
    downloadUrl: '/apk/scannerpro.apk',
    externalUrl: null,
    repoUrl: null,
    coverUrl: '/images/screenshots/scannerpro/1a.png',
    iconUrl: '/images/icons/scannerpro.png',
    screenshots: [
      '/images/screenshots/scannerpro/1a.png',
      '/images/screenshots/scannerpro/2a.png',
      '/images/screenshots/scannerpro/3a.png',
    ],
    id: {
      title: 'Scanner Pro',
      tagline: 'Utilitas cepat enumerasi subdomain & deteksi IP aktif (Cloudflare / Non-CF).',
      overviewMd:
        'Alat praktis bagi pengembang dan administrator jaringan untuk mencari ratusan subdomain, memindai IP aktif, mendeteksi status Cloudflare vs Non-CF, memeriksa port dasar, serta mengekspor hasil ke CSV.',
      problemMd: 'Pengecekan manual status DNS dan Cloudflare pada banyak subdomain memakan waktu lama saat melakukan audit infrastruktur.',
      features: [
        'Enumerasi subdomain cepat dalam satu sentuhan',
        'Deteksi IP aktif & status proxy Cloudflare / Non-CF',
        'Deteksi teknologi web dasar dan export hasil CSV',
      ],
      benefits: ['Mempercepat inventarisasi aset domain yang sah', 'Ringan dijalankan dari web maupun Android APK'],
      workflowMd: 'Masukkan domain target -> Jalankan scan subdomain -> Lihat tabel IP & status Cloudflare -> Export CSV.',
      architectureMd: 'Frontend HTML5/Fetch API terhubung ke backend Express.js + `net.Socket` + Axios.',
      caseStudyMd: '> **Catatan Etika:** Gunakan alat ini hanya untuk pengujian dan eksplorasi aset yang sah.',
      docsMd: 'Unduh `scannerpro.apk` untuk memasang utilitas pada perangkat Android.',
      changelogMd: '### v2.7\n- Peningkatan kecepatan pemindaian dan tampilan ringkasan total aktif vs CF.',
      faq: [{ q: 'Untuk siapa Scanner Pro ditujukan?', a: 'Untuk developer, sysadmin, dan peneliti keamanan pada domain miliknya atau yang berizin.' }],
    },
    en: {
      title: 'Scanner Pro',
      tagline: 'Fast subdomain enumeration & active IP detector (Cloudflare / Non-CF).',
      overviewMd:
        'A handy utility for developers and network administrators to enumerate subdomains, inspect active IPs, distinguish Cloudflare-proxied vs origin hosts, run basic port checks, and export CSV reports.',
      problemMd: 'Manually verifying DNS records and Cloudflare proxy status across dozens of subdomains slows down infrastructure audits.',
      features: [
        'One-tap subdomain enumeration',
        'Active IP & Cloudflare vs Non-CF detection',
        'Basic web technology fingerprinting and CSV export',
      ],
      benefits: ['Accelerates authorized domain asset audits', 'Lightweight web and Android APK client'],
      workflowMd: 'Enter target domain -> Run scan -> Inspect active IP & CF badges -> Export CSV.',
      architectureMd: 'HTML5/Fetch UI backed by Express.js, `net.Socket`, and Axios.',
      caseStudyMd: '> **Usage Note:** Intended strictly for authorized testing and asset inspection.',
      docsMd: 'Download `scannerpro.apk` directly for Android.',
      changelogMd: '### v2.7\n- Faster scan throughput and active/CF summary cards.',
      faq: [{ q: 'Who is Scanner Pro built for?', a: 'Developers and sysadmins auditing their own or authorized domains.' }],
    },
  },
  {
    slug: 'mas-ansor-mail',
    categorySlug: 'productivity-utilities',
    status: 'live',
    isFeatured: false,
    popularityScore: 82,
    version: 'v2.0',
    packageSize: '1.2 MB APK',
    pricingJson: null,
    techStack: ['JavaScript', 'HTML5', 'Node.js', 'Firebase'],
    downloadUrl: '/apk/MSMAIL.apk',
    externalUrl: null,
    repoUrl: null,
    coverUrl: '/images/screenshots/masansor-mail/aa.png',
    iconUrl: '/images/icons/msmail.png',
    screenshots: [
      '/images/screenshots/masansor-mail/aa.png',
      '/images/screenshots/masansor-mail/bb.png',
      '/images/screenshots/masansor-mail/cc.png',
    ],
    id: {
      title: 'Mas Ansor Mail',
      tagline: 'Platform alamat email sementara (disposable email) cepat untuk QA testing & privasi.',
      overviewMd:
        'MasAnsorMail menyediakan alamat email sekali pakai secara instan dengan inbox otomatis, masa aktif fleksibel (10 menit hingga 24 jam), dukungan lampiran kecil, dan penghapusan otomatis tanpa log permanen.',
      problemMd: 'Menggunakan email pribadi saat uji coba QA atau registrasi layanan uji coba sering memicu spam.',
      features: [
        'Pembuatan alamat email disposable dalam hitungan detik',
        'Inbox otomatis dengan masa aktif 10 menit – 24 jam',
        'Penghapusan otomatis setelah kedaluwarsa tanpa log permanen',
      ],
      benefits: ['Melindungi inbox utama dari spam testing', 'Mempercepat alur registrasi QA & otomasi'],
      workflowMd: 'Generate alamat sementara -> Terima OTP/email uji di inbox -> Kedaluwarsa & terhapus otomatis.',
      architectureMd: 'HTML5/JS client dengan backend Node.js & Firebase.',
      caseStudyMd: 'Ideal bagi developer yang rutin menguji alur verifikasi email dan OTP aplikasi.',
      docsMd: 'Unduh `MSMAIL.apk` untuk akses cepat dari Android.',
      changelogMd: '### v2.0\n- Mode gelap baru dan peningkatan kecepatan pemuatan inbox.',
      faq: [{ q: 'Apakah email tersimpan permanen?', a: 'Tidak, pesan dan alamat sementara otomatis dihapus setelah masa aktif berakhir.' }],
    },
    en: {
      title: 'Mas Ansor Mail',
      tagline: 'Instant disposable email addresses for QA testing, automation, and privacy protection.',
      overviewMd:
        'MasAnsorMail generates temporary email addresses in seconds with an auto-refreshing inbox, configurable lifespan (10 minutes to 24 hours), small attachment support, and automatic deletion with zero permanent logs.',
      problemMd: 'Using personal email accounts for repetitive QA signups and testing floods primary inboxes with clutter.',
      features: [
        'Instant disposable inbox generation',
        'Configurable lifespan from 10 minutes to 24 hours',
        'Automatic expiration cleanup with no permanent logs',
      ],
      benefits: ['Keeps personal inboxes clean during QA', 'Speeds up automated registration testing'],
      workflowMd: 'Generate temporary address -> Receive verification emails -> Auto-expire cleanly.',
      architectureMd: 'HTML5/JS client backed by Node.js and Firebase.',
      caseStudyMd: 'Built for developers testing email verification and onboarding flows.',
      docsMd: 'Download `MSMAIL.apk` for Android devices.',
      changelogMd: '### v2.0\n- Dark mode UI and faster inbox polling.',
      faq: [{ q: 'Are messages kept permanently?', a: 'No, all temporary inboxes expire and delete automatically.' }],
    },
  },
  {
    slug: 'ayam-sorri',
    categorySlug: 'experimental-products',
    status: 'experimental',
    isFeatured: false,
    popularityScore: 78,
    version: 'v2.7',
    packageSize: '1.2 MB APK',
    pricingJson: null,
    techStack: ['HTML5', 'Canvas', 'Vanilla JavaScript'],
    downloadUrl: '/apk/ayamsorri.apk',
    externalUrl: null,
    repoUrl: null,
    coverUrl: '/images/screenshots/ayamsorri/1b.png',
    iconUrl: '/images/icons/ayamsorri.png',
    screenshots: [
      '/images/screenshots/ayamsorri/1b.png',
      '/images/screenshots/ayamsorri/2b.png',
    ],
    id: {
      title: 'Ayam SorrI',
      tagline: 'Game arkade retro HTML5 Canvas bertema ayam dengan mode klasik & malam.',
      overviewMd:
        'Game arkade retro bergaya Flappy Chicken yang menantang: kendalikan Ayam Jago melewati pipa-pipa rintangan dengan akselerasi bertahap, mode klasik & malam, efek suara, dan penyimpanan skor tertinggi.',
      problemMd: 'Eksperimen performa HTML5 Canvas 60fps pada perangkat mobile kelas entri dalam ukuran paket minimal.',
      features: [
        'Mode klasik & mode malam',
        'Kontrol sentuh (tap) & keyboard (spasi)',
        'Efek suara dan pencatatan skor tertinggi lokal',
      ],
      benefits: ['Demonstrasi animasi Canvas ringan tanpa engine berat', 'Ukuran APK sangat ringkas (1.2 MB)'],
      workflowMd: 'Tap/Spasi untuk mengepak -> Lewati rintangan pipa -> Kecepatan meningkat setiap level.',
      architectureMd: 'Pure HTML5 Canvas + Vanilla JavaScript game loop.',
      caseStudyMd: 'Dikembangkan di Innovation Lab untuk menguji efisiensi loop animasi 2D pada WebView Android.',
      docsMd: 'Unduh `ayamsorri.apk` untuk bermain di perangkat Android.',
      changelogMd: '### v2.7\n- Penambahan mode malam dan penyesuaian fisika lompatan.',
      faq: [{ q: 'Apakah butuh koneksi internet untuk bermain?', a: 'Tidak, game dapat dimainkan secara offline.' }],
    },
    en: {
      title: 'Ayam SorrI',
      tagline: 'Retro HTML5 Canvas arcade game featuring classic & night modes.',
      overviewMd:
        'A retro Flappy-inspired arcade game where you guide a rooster past escalating pipe obstacles with classic & night themes, sound effects, and local high-score tracking.',
      problemMd: 'Built to benchmark smooth 60fps HTML5 Canvas rendering on entry-level Android WebViews in a minimal bundle.',
      features: ['Classic & night visual modes', 'Touch tap & spacebar controls', 'Sound effects & local high score'],
      benefits: ['Zero heavy game-engine overhead', 'Tiny 1.2 MB APK footprint'],
      workflowMd: 'Tap or press Space to flap -> Clear pipes -> Progressive speed levels.',
      architectureMd: 'Pure HTML5 Canvas + Vanilla JavaScript `requestAnimationFrame` loop.',
      caseStudyMd: 'An Innovation Lab experiment testing lightweight 2D game physics on Android.',
      docsMd: 'Download `ayamsorri.apk` to play on Android.',
      changelogMd: '### v2.7\n- Added night mode and tuned flap physics.',
      faq: [{ q: 'Can it be played offline?', a: 'Yes, gameplay runs fully offline.' }],
    },
  },
  {
    slug: 'layar-retak',
    categorySlug: 'education-community',
    status: 'live',
    isFeatured: true,
    popularityScore: 93,
    version: 'Edisi 1',
    packageSize: '248 Hal • PDF/EPUB',
    pricingJson: JSON.stringify({ model: 'free', labelId: 'Gratis (Web / PDF / EPUB)', labelEn: 'Free (Web / PDF / EPUB)' }),
    techStack: ['Novel', 'Literasi Digital', 'Web Speech API', 'PDF', 'EPUB'],
    downloadUrl: '/novel/layar-retak.pdf',
    externalUrl: '/id/journal/layar-retak',
    repoUrl: null,
    coverUrl: '/images/covers/layar-retak.webp',
    iconUrl: null,
    screenshots: [],
    id: {
      title: 'Layar Retak',
      tagline: 'Kewarasan di Ujung Gang — Novel drama sosial & literasi digital karya Mas Ansor.',
      overviewMd:
        'Novel 248 halaman yang mengisahkan empat pemuda di Gang Cempaka dalam menghadapi jerat judi online, pinjaman online ilegal, dan apatis sosial. Tersedia untuk dibaca online lengkap dengan Audio Reader, maupun diunduh dalam format PDF dan EPUB.',
      problemMd: 'Banyak anak muda terjebak algoritma hiburan adiktif, pinjol, dan judi online tanpa ruang refleksi yang dekat dengan keseharian mereka.',
      features: [
        'Naskah lengkap 8 Bab + Prolog + Penutup (248 halaman)',
        'Pembaca online di Jurnal dengan pemutar Audio Web Speech API (Bahasa Indonesia)',
        'Unduhan resmi format PDF (317 KB) dan EPUB (36 KB)',
      ],
      benefits: ['Dapat dibaca di browser, e-reader, maupun didengarkan via audio', 'Mengenalkan gagasan di balik lahirnya Moeslem Daily Tracker'],
      workflowMd: 'Baca online di Jurnal / Dengarkan via Audio Reader / Unduh PDF & EPUB gratis.',
      architectureMd: 'Disajikan di modul Editorial Jurnal dengan TOC otomatis, progress bar baca, dan Web Speech API.',
      caseStudyMd: '> “Apatis itu bukan keren. Apatis itu penyakit. Perlawanan kita adalah dengan kembali jadi manusia yang punya adab dan berhenti dikendalikan layar.”',
      docsMd: 'Buka `/id/journal/layar-retak` untuk membaca secara utuh atau unduh PDF/EPUB langsung.',
      changelogMd: '### Edisi 1\n- Penyatuan naskah penuh 8 bab dengan fitur Audio Reader dan tautan PDF/EPUB nyata.',
      faq: [{ q: 'Apakah novel ini gratis diunduh?', a: 'Ya, versi Web, PDF, dan EPUB dapat diakses gratis.' }],
    },
    en: {
      title: 'Layar Retak (Cracked Screen)',
      tagline: 'Sanity at the End of the Alley — Social-drama & digital literacy novel by Mas Ansor.',
      overviewMd:
        'A 248-page Indonesian social-drama novel following four young friends confronting online gambling, predatory digital loans, and social apathy. Available as an interactive online reader with audio narration plus downloadable PDF and EPUB.',
      problemMd: 'Young people face escalating traps from addictive algorithms, illegal online loans, and digital gambling.',
      features: [
        'Complete 8-chapter manuscript + Prologue & Author Note',
        'Interactive online reader with Web Speech API audio narration',
        'Official PDF (317 KB) and EPUB (36 KB) downloads',
      ],
      benefits: ['Read online, listen via speech synthesis, or load onto e-readers'],
      workflowMd: 'Read online in Journal / Listen with Audio Reader / Download PDF & EPUB.',
      architectureMd: 'Published through the Journal engine with TOC, reading progress, and Web Speech API.',
      caseStudyMd: 'Features the real-world origin story behind Moeslem Daily Tracker.',
      docsMd: 'Available at `/id/journal/layar-retak` (original Indonesian edition) and `/en/journal/layar-retak`.',
      changelogMd: '### 1st Edition\n- Unified 8-chapter manuscript with audio narration and PDF/EPUB downloads.',
      faq: [{ q: 'Is the e-book free?', a: 'Yes, online reading, PDF, and EPUB are free.' }],
    },
  },
  {
    slug: 'kasir-pintar',
    categorySlug: 'mobile-applications',
    status: 'development',
    isFeatured: false,
    popularityScore: 80,
    version: 'Roadmap',
    packageSize: 'Dalam Pengembangan',
    pricingJson: null,
    techStack: ['React Native', 'Node.js', 'MongoDB'],
    downloadUrl: null,
    externalUrl: null,
    repoUrl: null,
    coverUrl: '/images/covers/kasir-pintar.webp',
    iconUrl: null,
    screenshots: [],
    id: {
      title: 'Kasir Pintar',
      tagline: 'Aplikasi kasir Android offline-first dengan stok multi-varian & laporan realtime.',
      overviewMd:
        'Aplikasi kasir mobile generasi berikutnya yang sedang dikembangkan untuk toko ritel dan F&B dengan dukungan sinkronisasi offline-first, aturan diskon dinamis, dan pencetakan struk Bluetooth.',
      problemMd: 'Kasir toko sering terhenti saat koneksi internet di area ritel tidak stabil.',
      features: [
        'Sinkronisasi offline-first saat sinyal kembali online',
        'Manajemen stok multi-varian & diskon bundling otomatis',
        'Dukungan printer thermal Bluetooth 58mm/80mm',
      ],
      benefits: ['Transaksi tetap lancar tanpa tergantung sinyal', 'Rekap penjualan tersinkron otomatis ke cloud'],
      workflowMd: 'Catat transaksi offline -> Simpan di queue lokal -> Sinkronisasi otomatis ke server Node.js/MongoDB.',
      architectureMd: 'React Native mobile client + Node.js API + MongoDB.',
      caseStudyMd: 'Saat ini berada pada tahap pengembangan aktif (*Coming Soon*).',
      docsMd: 'Gunakan formulir kontak/waitlist untuk mendapatkan notifikasi rilis awal.',
      changelogMd: '### Roadmap\n- Desain UI POS & arsitektur sinkronisasi offline-first.',
      faq: [{ q: 'Kapan Kasir Pintar dirilis?', a: 'Saat ini masih dalam tahap pengembangan; Anda dapat mendaftar notifikasi rilis via form kontak.' }],
    },
    en: {
      title: 'Kasir Pintar',
      tagline: 'Offline-first Android POS app with multi-variant inventory and real-time reporting.',
      overviewMd:
        'A next-generation mobile Point of Sale application in active development for retail and F&B merchants, featuring offline-first synchronization, dynamic discounting, and Bluetooth thermal printing.',
      problemMd: 'Store checkouts stall whenever cellular or Wi-Fi connectivity drops.',
      features: [
        'Offline-first local transaction queue with automatic cloud sync',
        'Multi-variant inventory and bundle discount rules',
        '58mm/80mm Bluetooth thermal receipt printing',
      ],
      benefits: ['Uninterrupted checkout regardless of signal', 'Automatic cloud sales reconciliation'],
      workflowMd: 'Ring up order offline -> Queue locally -> Auto-sync to Node.js/MongoDB backend.',
      architectureMd: 'React Native mobile app paired with Node.js and MongoDB.',
      caseStudyMd: 'Currently in active development (Coming Soon).',
      docsMd: 'Submit an inquiry to join the early-access release notification list.',
      changelogMd: '### Roadmap\n- POS interface design and offline-first sync architecture.',
      faq: [{ q: 'When will it launch?', a: 'It is currently in development; you can request launch notification via the inquiry form.' }],
    },
  },
  {
    slug: 'toko-umkm',
    categorySlug: 'web-platforms',
    status: 'beta',
    isFeatured: false,
    popularityScore: 85,
    version: 'Beta',
    packageSize: 'Web Platform',
    pricingJson: null,
    techStack: ['Vue.js', 'Firebase', 'Tailwind CSS'],
    downloadUrl: null,
    externalUrl: null,
    repoUrl: null,
    coverUrl: '/images/covers/toko-umkm.webp',
    iconUrl: null,
    screenshots: [],
    id: {
      title: 'TokoUMKM',
      tagline: 'Platform toko online terintegrasi POS & inventaris terpusat untuk UMKM.',
      overviewMd:
        'Platform toko online + Point of Sale dalam status Public Beta yang menyatukan katalog etalase web dengan pencatatan stok kasir agar pemilik UMKM tidak perlu input data dua kali.',
      problemMd: 'Pemilik UMKM sering mengalami selisih stok antara penjualan offline di toko dan pesanan online.',
      features: [
        'Katalog web instan siap bagikan ke WhatsApp & media sosial',
        'Inventaris terpusat yang berkurang otomatis dari order online & offline',
        'Checkout keranjang terintegrasi ke WhatsApp & manajemen pengiriman lokal',
      ],
      benefits: ['Satu sumber kebenaran stok untuk toko fisik & online', 'Mengurangi risiko kehabisan stok mendadak'],
      workflowMd: 'Kelola produk di satu dashboard -> Pelanggan pesan via katalog web -> Stok otomatis terpotong.',
      architectureMd: 'Vue.js + Tailwind CSS SPA terhubung ke Firebase Realtime/Firestore.',
      caseStudyMd: 'Tersedia untuk uji coba terbatas (Beta) bagi mitra UMKM.',
      docsMd: 'Ajukan permintaan demo Beta melalui halaman Kontak atau WhatsApp.',
      changelogMd: '### Beta\n- Peluncuran modul katalog web, keranjang belanja, dan sinkronisasi stok dasar.',
      faq: [{ q: 'Bagaimana cara mencoba versi Beta?', a: 'Kirim permintaan demo melalui form konsultasi atau WhatsApp untuk mendapatkan akses uji coba.' }],
    },
    en: {
      title: 'TokoUMKM',
      tagline: 'Integrated online storefront & POS inventory platform for small businesses (Beta).',
      overviewMd:
        'A Public Beta e-commerce and POS platform uniting a fast online storefront with centralized inventory tracking so SME owners never have to reconcile stock manually twice.',
      problemMd: 'Small merchants face stock mismatches between in-store sales and online chat orders.',
      features: [
        'Shareable instant web storefront catalog',
        'Unified inventory synced across online and POS sales',
        'WhatsApp-integrated cart checkout and local delivery tracking',
      ],
      benefits: ['Single source of truth for inventory', 'Prevents accidental overselling'],
      workflowMd: 'Manage catalog once -> Customer checks out online -> Stock updates automatically.',
      architectureMd: 'Vue.js + Tailwind CSS frontend backed by Firebase.',
      caseStudyMd: 'Currently open for limited Public Beta partner trials.',
      docsMd: 'Request Beta demo access through the Contact inquiry form.',
      changelogMd: '### Beta\n- Released web catalog, cart drawer, and core inventory sync.',
      faq: [{ q: 'How can I try the Beta?', a: 'Submit a demo request through our Contact form or WhatsApp.' }],
    },
  },
];

export const SEED_SERVICES = [
  {
    slug: 'whatsapp-bot-business-api',
    categorySlug: 'automation',
    isFeatured: true,
    sortOrder: 1,
    pricingJson: JSON.stringify({
      model: 'starting_from',
      minIdr: 350000,
      labelId: 'Mulai Rp 350rb',
      labelEn: 'From IDR 350k',
      popular: true,
      scopeBadgeId: 'Setup Bot & Integrasi AI',
      scopeBadgeEn: 'Bot Setup & AI Integration',
      relatedProductSlugs: ['bot-whatsapp-ppob', 'markaz-laundry', 'moeslem-daily-tracker'],
    }),
    id: {
      title: 'Setup Bot WhatsApp Business & AI',
      summary: 'Jasa instalasi alur auto-reply, asisten AI berbasis knowledge usaha, notifikasi order, dan broadcast terjadwal langsung di nomor WhatsApp bisnis Anda.',
      problemsMd: 'Pelanggan menuntut respon instan 24 jam, sementara membalas pesan secara manual membuat admin kewalahan dan pencatatan pesanan rawan terlewat.',
      scopeMd: 'Perancangan alur percakapan interaktif, integrasi AI/LLM (opsional), koneksi webhook database/Google Sheets, notifikasi admin one-reply, serta deployment ke server pribadi Anda.',
      deliverables: [
        'Bot WhatsApp 24/7 berjalan di nomor & server milik klien',
        'Integrasi AI/FAQ produk atau notifikasi status order otomatis',
        'Gatekeeper anti-spam & kontrol admin ringkas',
        'Panduan pengoperasian & serah terima konfigurasi',
      ],
      methodologyMd: 'Pengembangan iteratif berbasis Node.js dengan webhook terverifikasi, antrean pesan stabil, dan uji coba skenario nyata sebelum live.',
      process: ['Mapping Alur Chat', 'Setup Bot & AI Prompt', 'Uji Skenario & Notifikasi', 'Go-Live & Panduan Admin'],
      faq: [
        { q: 'Apakah tarif mulai Rp 350rb itu sudah termasuk aplikasinya?', a: 'Produk publik Ansor Studio tetap gratis untuk dicoba. Tarif jasa mulai Rp 350rb adalah biaya setup alur bot khusus, konfigurasi AI, dan pemasangan di nomor/server Anda.' },
        { q: 'Apakah bisa memakai nomor WhatsApp Business resmi?', a: 'Ya, mendukung integrasi API resmi WhatsApp Business maupun gateway hemat biaya sesuai kebutuhan skala usaha.' },
      ],
    },
    en: {
      title: 'WhatsApp Business & AI Bot Setup',
      summary: 'Tailored auto-reply flows, AI customer support trained on your catalog, automated order alerts, and scheduled notifications on your own WhatsApp number.',
      problemsMd: 'Customers expect instant 24/7 responses while manual chat handling causes delays and missed order records.',
      scopeMd: 'Interactive conversation flow design, optional AI/LLM assistant, database or spreadsheet webhook sync, one-reply admin alerts, and private server deployment.',
      deliverables: [
        '24/7 WhatsApp bot deployed on client-owned number & server',
        'AI FAQ assistant or automated order status notifications',
        'Anti-spam gatekeeper & concise admin controls',
        'Operations handbook & configuration handover',
      ],
      methodologyMd: 'Iterative Node.js engineering with verified webhooks, reliable message queues, and end-to-end scenario testing.',
      process: ['Chat Flow Mapping', 'Bot & AI Setup', 'Scenario Testing', 'Go-Live & Handover'],
      faq: [
        { q: 'Why is there a fee when your showcase apps are free?', a: 'Public showcase apps remain free to try. Service fees starting at IDR 350k cover dedicated setup, AI prompt tuning, and deployment on your private WhatsApp & server.' },
        { q: 'Does it support official WhatsApp Business API?', a: 'Yes, both official Cloud API and cost-efficient gateway setups are supported.' },
      ],
    },
  },
  {
    slug: 'integrasi-ppob-qris-otomasi',
    categorySlug: 'integration',
    isFeatured: true,
    sortOrder: 2,
    pricingJson: JSON.stringify({
      model: 'starting_from',
      minIdr: 750000,
      labelId: 'Mulai Rp 750rb',
      labelEn: 'From IDR 750k',
      popular: true,
      scopeBadgeId: 'Pembayaran & Transaksi 24/7',
      scopeBadgeEn: 'Payments & 24/7 Automation',
      relatedProductSlugs: ['garudatel-ppob', 'bot-whatsapp-ppob', 'toko-umkm'],
    }),
    id: {
      title: 'Integrasi PPOB, QRIS & Otomasi API',
      summary: 'Jasa pemasangan mesin transaksi digital 24/7, deposit QRIS dinamis otomatis, webhook auto-refund akurat, dan koneksi API provider PPOB milik mitra.',
      problemsMd: 'Pemilik usaha PPOB dan toko digital sering kerepotan mengecek mutasi transfer manual, menangani transaksi pending tengah malam, atau mencocokkan saldo API.',
      scopeMd: 'Konfigurasi koneksi API supplier (Digiflazz/lainnya), integrasi callback pembayaran QRIS/Midtrans ke dompet utama, mesin Watcher auto-refund, serta pengujian transaksi.',
      deliverables: [
        'Koneksi penuh ke akun API supplier & payment gateway milik klien',
        'Sistem deposit QRIS dinamis & pencatatan saldo otomatis',
        'Mesin Watcher auto-refund & notifikasi error realtime',
        'Dokumentasi teknis webhook & pemulihan transaksi',
      ],
      methodologyMd: 'Arsitektur transaksi idempoten untuk mencegah saldo ganda, dilengkapi logging audit serta simulasi kegagalan jaringan.',
      process: ['Audit API & Rekening Mitra', 'Integrasi Callback & QRIS', 'Simulasi Sukses & Auto-Refund', 'Aktivasi Produksi'],
      faq: [
        { q: 'Apakah API & akun pembayaran memakai atas nama bisnis saya?', a: 'Ya, seluruh kredensial supplier PPOB dan payment gateway QRIS menggunakan akun resmi milik Anda sendiri.' },
      ],
    },
    en: {
      title: 'PPOB, QRIS & API Automation Integration',
      summary: 'Dedicated setup of 24/7 digital fulfillment engines, automated dynamic QRIS deposits, auto-refund watchers, and supplier API integrations on your merchant accounts.',
      problemsMd: 'Digital goods sellers struggle with manual bank mutation checks, midnight failed transactions, and disconnected supplier balances.',
      scopeMd: 'Supplier API wiring, QRIS/Midtrans callback ledger integration, automated refund watchers, and end-to-end transaction verification.',
      deliverables: [
        'Direct connection to your own supplier & payment gateway accounts',
        'Dynamic QRIS deposit workflow & automated wallet ledger',
        'Real-time auto-refund watcher & alert logging',
        'Webhook & recovery technical guide',
      ],
      methodologyMd: 'Idempotent ledger design preventing double credits, verified with failure-recovery simulations.',
      process: ['API & Merchant Audit', 'Callback & QRIS Wiring', 'Refund Simulation QA', 'Production Activation'],
      faq: [
        { q: 'Are all APIs and payment accounts registered under my business?', a: 'Yes, all supplier credentials and QRIS payment accounts belong strictly to you.' },
      ],
    },
  },
  {
    slug: 'whitelabel-umkm-desa',
    categorySlug: 'whitelabel',
    isFeatured: true,
    sortOrder: 3,
    pricingJson: JSON.stringify({
      model: 'starting_from',
      minIdr: 1500000,
      labelId: 'Mulai Rp 1,5jt',
      labelEn: 'From IDR 1.5M',
      popular: false,
      scopeBadgeId: 'Branding & Server Pribadi',
      scopeBadgeEn: 'White-Label & Private Server',
      relatedProductSlugs: ['smart-hpp', 'markaz-laundry', 'desa-kebonrejo'],
    }),
    id: {
      title: 'Kustomisasi & White-Label UMKM / Desa',
      summary: 'Semua aplikasi publik kami tetap gratis dicoba; layanan ini membantu bisnis, laundry, atau desa memiliki versi berlogo sendiri di domain & database pribadi.',
      problemsMd: 'Banyak UMKM dan lembaga menyukai aplikasi gratis kami, tetapi membutuhkan identitas logo usaha sendiri, privasi database terpisah, serta penyesuaian alur cetak/laporan.',
      scopeMd: 'Re-branding logo, nama APK/web, domain custom, setup database terisolasi, penyesuaian struktur struk/surat, input data awal, serta pendampingan tim admin.',
      deliverables: [
        'Aplikasi Web / Android berlogo & domain milik usaha/desa Anda',
        'Database & penyimpanan cloud privat (terpisah dari server publik)',
        'Penyesuaian format struk, surat warga, atau laporan Excel',
        'Sesi training online & panduan penggunaan untuk staf',
      ],
      methodologyMd: 'Mengadaptasi modul inti teruji (Smart HPP, Markaz Laundry, Desa Kebonrejo, TokoUMKM) agar klien hemat biaya riset namun tetap memperoleh sistem eksklusif.',
      process: ['Pilih Basis Aplikasi & Kebutuhan', 'Re-branding & Setup Server Pribadi', 'Migrasi Data & Penyesuaian Format', 'Pelatihan Staf & Serah Terima'],
      faq: [
        { q: 'Apa bedanya dengan aplikasi gratis yang bisa di-download di halaman Produk?', a: 'Versi publik memakai branding & konfigurasi standar secara gratis. Paket White-Label ini memberikan nama brand/logo usaha Anda sendiri, domain & database pribadi, serta penyesuaian alur kerja.' },
      ],
    },
    en: {
      title: 'SME & Village White-Label Customization',
      summary: 'Our public showcase apps remain free to try; this service equips your store, laundry, or civic organization with your own brand, private domain, and isolated database.',
      problemsMd: 'Growing SMEs and local institutions love our free tools but require custom branding, isolated data privacy, and tailored receipt or administrative formats.',
      scopeMd: 'Custom logo and APK/web re-branding, private domain & database setup, tailored report/receipt templates, initial data import, and staff onboarding.',
      deliverables: [
        'Web or Android app carrying your own logo & custom domain',
        'Isolated private database & cloud storage',
        'Tailored thermal receipt, civic letter, or spreadsheet exports',
        'Live admin onboarding session & documentation',
      ],
      methodologyMd: 'Built atop battle-tested engines (Smart HPP, Markaz Laundry, Desa Kebonrejo) to keep costs accessible while delivering exclusive ownership.',
      process: ['Baseline Selection & Scoping', 'Re-branding & Private Setup', 'Data & Format Tailoring', 'Staff Onboarding'],
      faq: [
        { q: 'How does this differ from downloading the free apps in the catalog?', a: 'Catalog apps are free community releases with default branding. White-label services deliver custom logos, private servers/databases, and tailored business templates.' },
      ],
    },
  },
  {
    slug: 'telegram-bot-ai',
    categorySlug: 'automation',
    isFeatured: false,
    sortOrder: 4,
    pricingJson: JSON.stringify({
      model: 'starting_from',
      minIdr: 300000,
      labelId: 'Mulai Rp 300rb',
      labelEn: 'From IDR 300k',
      popular: false,
      scopeBadgeId: 'Bot Operasional & Laporan',
      scopeBadgeEn: 'Ops Bot & Real-Time Alerts',
      relatedProductSlugs: ['bot-whatsapp-ppob', 'scanner-pro', 'mas-ansor-mail'],
    }),
    id: {
      title: 'Setup Bot Telegram AI & Monitoring',
      summary: 'Jasa pembuatan bot Telegram cepat untuk absensi tim multi-cabang, notifikasi stok/omzet harian, monitoring server, serta asisten AI interaktif.',
      problemsMd: 'Tim operasional sering kesulitan memantau laporan cabang, absensi lapangan, atau alert server secara cepat tanpa membuka dashboard yang berat.',
      scopeMd: 'Pengembangan bot Telegram dengan perintah terstruktur, integrasi AI/NLP untuk tanya jawab data, penjadwalan rekap harian, serta koneksi ke database bisnis.',
      deliverables: [
        'Bot Telegram siap pakai sesuai alur kerja tim Anda',
        'Notifikasi realtime & rekap laporan harian/mingguan otomatis',
        'Modul AI/NLP atau verifikasi lokasi absensi (opsional)',
      ],
      methodologyMd: 'Webhook Telegram berlatensi rendah dengan validasi hak akses grup/pengguna serta pengujian skenario lapangan.',
      process: ['Analisis Perintah & Hak Akses', 'Integrasi AI & Database', 'Uji Notifikasi Cabang', 'Deployment & Monitoring'],
      faq: [
        { q: 'Apakah bot Telegram bisa mengirim laporan omzet harian ke grup owner?', a: 'Ya, penjadwalan ringkasan omzet, stok kritis, atau alert gangguan server didukung penuh.' },
      ],
    },
    en: {
      title: 'Telegram AI Bot & Monitoring Setup',
      summary: 'Fast Telegram bots for multi-branch attendance, daily sales digests, server/uptime alerts, and interactive AI operations assistants.',
      problemsMd: 'Operations teams need instant branch summaries, field check-ins, and server notifications without opening heavy dashboards.',
      scopeMd: 'Command-driven Telegram bots, AI/NLP query assistants, automated daily digests, and database webhook integrations.',
      deliverables: [
        'Custom Telegram bot tailored to your team workflow',
        'Real-time alerts & scheduled daily/weekly summaries',
        'Optional AI assistant or branch check-in verification',
      ],
      methodologyMd: 'Low-latency Telegram webhooks with strict chat authorization checks and real-world scenario QA.',
      process: ['Command & Role Scoping', 'AI & Database Wiring', 'Alert Testing', 'Deployment'],
      faq: [
        { q: 'Can it send daily revenue summaries to an owner group?', a: 'Yes, automated daily and weekly operational summaries are fully supported.' },
      ],
    },
  },
  {
    slug: 'custom-web-android-umkm',
    categorySlug: 'engineering',
    isFeatured: false,
    sortOrder: 5,
    pricingJson: JSON.stringify({
      model: 'starting_from',
      minIdr: 4500000,
      labelId: 'Mulai Rp 4,5jt',
      labelEn: 'From IDR 4.5M',
      popular: false,
      scopeBadgeId: 'Bangun Sistem Custom',
      scopeBadgeEn: 'Custom Full-Stack Build',
      relatedProductSlugs: ['kasir-pintar', 'toko-umkm', 'garudatel-ppob'],
    }),
    id: {
      title: 'Pengembangan Web & Android Custom',
      summary: 'Jasa pembangunan sistem dari nol untuk kebutuhan unik di luar produk standar kami — meliputi UI/UX custom, database, API, serta aplikasi Android/Web.',
      problemsMd: 'Ketika alur bisnis memiliki aturan khusus (skema komisi bertingkat, gudang multi-tahap, atau integrasi internal), template siap pakai tidak lagi mencukupi.',
      scopeMd: 'Sesi discovery arsitektur, desain UI/UX modern, pembangunan aplikasi Web (Next.js/React/Laravel) atau Android (Kotlin/Flutter), QA otomatis, hingga rilis CI/CD.',
      deliverables: [
        'Aplikasi Web / Android custom sesuai spesifikasi bisnis Anda',
        'Arsitektur database aman, Admin CMS, & hak akses bertingkat',
        'Dokumentasi teknis, backup database, & dukungan pasca-rilis',
      ],
      methodologyMd: 'Pengembangan bertahap berbasis milestone transparan: Discovery -> Desain -> Engineering -> QA -> Rilis Produksi.',
      process: ['Discovery & Scoping', 'UI/UX & Skema Database', 'Engineering & Integrasi', 'QA & Production Release'],
      faq: [
        { q: 'Bagaimana cara menentukan biaya pasti proyek custom?', a: 'Biaya menyesuaikan jumlah modul dan integrasi API. Setelah sesi diskusi kebutuhan (gratis), Anda mendapat estimasi tertulis per milestone.' },
      ],
    },
    en: {
      title: 'Custom Web & Android App Engineering',
      summary: 'End-to-end engineering for unique business requirements beyond standard templates — custom UI/UX, relational databases, APIs, and Web/Android builds.',
      problemsMd: 'Unique business rules like multi-tier commissions or custom warehouse flows cannot be served by off-the-shelf software.',
      scopeMd: 'Architecture discovery, custom UI/UX, full-stack web (Next.js/Laravel) or mobile (Kotlin/Flutter) engineering, automated QA, and CI/CD release.',
      deliverables: [
        'Tailor-made Web or Android application built for your exact workflow',
        'Secure schema design, admin controls, and role-based access',
        'Technical docs, backup strategy, and post-launch support options',
      ],
      methodologyMd: 'Transparent milestone delivery: Discovery -> Design -> Engineering -> QA -> Production.',
      process: ['Discovery & Scoping', 'UI/UX & Database Design', 'Full-Stack Engineering', 'QA & Production Release'],
      faq: [
        { q: 'How is final custom project pricing determined?', a: 'After a free scoping call, we provide a clear milestone-based estimate matching your required modules and integrations.' },
      ],
    },
  },
  {
    slug: 'audit-server-mail-maintenance',
    categorySlug: 'maintenance',
    isFeatured: false,
    sortOrder: 6,
    pricingJson: JSON.stringify({
      model: 'starting_from',
      minIdr: 250000,
      labelId: 'Mulai Rp 250rb',
      labelEn: 'From IDR 250k',
      popular: false,
      scopeBadgeId: 'Audit, Server & Perawatan',
      scopeBadgeEn: 'Audit, Server & Care',
      relatedProductSlugs: ['mas-ansor-mail', 'scanner-pro', 'ayam-sorri'],
    }),
    id: {
      title: 'Audit Teknis, Mail System & Maintenance',
      summary: 'Jasa optimasi kecepatan web & SEO teknis di Cloudflare, setup sistem email domain/disposable QA, perbaikan bug aplikasi, serta perawatan rutin bulanan.',
      problemsMd: 'Banyak website atau aplikasi usaha lambat diakses di HP, bermasalah saat deploy Cloudflare/SSL, atau belum memiliki jadwal backup dan pemeliharaan rutin.',
      scopeMd: 'Audit Core Web Vitals & keamanan header, konfigurasi DNS/Worker Cloudflare, instalasi utilitas QA mail/domain internal, serta maintenance berkala.',
      deliverables: [
        'Laporan audit performa, SEO teknis, & perbaikan konfigurasi Cloudflare',
        'Setup server mail domain / utilitas testing QA internal (opsional)',
        'Opsi retainer maintenance bulanan & backup berkala',
      ],
      methodologyMd: 'Diagnostik berbasis metrik nyata (LCP/INP/CLS, header keamanan, query database) dengan perubahan terukur tanpa mengganggu layanan aktif.',
      process: ['Diagnostik & Audit Masalah', 'Perbaikan & Optimasi Edge', 'Verifikasi Kecepatan & Keamanan', 'Serah Terima / Monitoring'],
      faq: [
        { q: 'Apakah layanan ini bisa dipesan untuk memperbaiki website yang sudah ada?', a: 'Bisa. Anda dapat memesan audit satu kali mulai Rp 250rb maupun paket perawatan bulanan sesuai kebutuhan.' },
      ],
    },
    en: {
      title: 'Technical Audit, Mail System & Maintenance',
      summary: 'Web speed & technical SEO tuning on Cloudflare, domain/disposable QA mail setup, targeted bug fixing, and monthly maintenance retainers.',
      problemsMd: 'Existing business sites often suffer from slow mobile load times, misconfigured Cloudflare DNS/SSL, or lack scheduled database backups.',
      scopeMd: 'Core Web Vitals & security header audit, Cloudflare Workers/DNS optimization, internal QA mail setup, and ongoing maintenance.',
      deliverables: [
        'Actionable speed, SEO, and Cloudflare configuration fixes',
        'Optional custom domain / disposable QA mail infrastructure setup',
        'Flexible monthly backup and maintenance retainer options',
      ],
      methodologyMd: 'Metrics-first diagnostics measuring LCP/CLS, security headers, and query efficiency before safe production rollout.',
      process: ['Diagnostics & Audit', 'Edge Optimization', 'Security & Speed Verification', 'Handover / Monitoring'],
      faq: [
        { q: 'Can I book a one-off audit for an existing website?', a: 'Yes, both one-off troubleshooting audits starting at IDR 250k and ongoing monthly care are available.' },
      ],
    },
  },
];

export const SEED_JOURNAL_ARTICLES = [
  {
    slug: 'layar-retak',
    category: 'stories',
    audioEnabled: true,
    pdfUrl: '/novel/layar-retak.pdf',
    epubUrl: '/novel/layar-retak.epub',
    coverUrl: '/images/covers/layar-retak.webp',
    tags: ['literasi-digital', 'novel', 'moeslem-daily-tracker'],
    id: {
      title: 'Layar Retak: Kewarasan di Ujung Gang',
      excerpt:
        'Novel 248 halaman tentang empat pemuda di Gang Cempaka yang memilih tetap waras di tengah gempuran judi online, pinjol, dan apatis sosial.',
      bodyMd: LAYAR_RETAK_BODY_ID,
      readingMinutes: 45,
    },
    en: {
      title: 'Layar Retak: Sanity at the End of the Alley (Original Indonesian Edition)',
      excerpt:
        'A 248-page Indonesian social-drama novel exploring digital addiction, illegal online loans, and community solidarity.',
      bodyMd:
        '> **Language Note:** The full 8-chapter novel manuscript is preserved in its original Bahasa Indonesia literary edition below, alongside official PDF and EPUB downloads.\n\n' +
        LAYAR_RETAK_BODY_ID,
      readingMinutes: 45,
    },
  },
  {
    slug: 'arsitektur-bot-ppob-auto-refund',
    category: 'engineering',
    audioEnabled: false,
    pdfUrl: null,
    epubUrl: null,
    coverUrl: '/images/covers/wabot-ppob.webp',
    tags: ['whatsapp-api', 'nodejs', 'ppob', 'mysql'],
    id: {
      title: 'Merancang Arsitektur Dompet Terpusat & Auto-Refund pada Bot WhatsApp PPOB',
      excerpt:
        'Bagaimana arsitektur Main Wallet dan mesin Watcher mencegah saldo nyangkut saat terjadi gangguan provider.',
      bodyMd: `## Mengapa Transaksi Bot Rentan Konflik Saldo

Pada sistem bot transaksi PPOB 24/7, masalah terbesar bukan pada pengiriman pesan, melainkan **konsistensi saldo** ketika API provider mengalami *timeout* atau nomor tujuan pelanggan keliru.

## Pola Main Wallet & Watcher

1. **Debet Atomik di Database:** Saldo dipotong dalam transaksi database (ACID) sebelum permintaan ditembak ke gateway provider.
2. **Idempotency Key per Order:** Mencegah pemotongan ganda apabila webhook atau retry berjalan ulang.
3. **Mesin Watcher & Auto-Refund:** Memantau status \`PENDING\` dan mengembalikan saldo secara otomatis bila provider mengonfirmasi kegagalan.

\`\`\`ts
// Contoh pseudocode guard transaksi atomik
async function processOrder(walletId: number, amount: number, refId: string) {
  // Validasi saldo & catat mutasi DEBIT sebelum eksekusi API eksternal
  return { refId, status: 'QUEUED' };
}
\`\`\`

## Panel Admin One-Reply

Untuk produk digital non-otomatis, admin cukup membalas pesan notifikasi di WhatsApp dengan data produk atau perintah \`refund\`, sehingga operasional tetap ringkas tanpa harus membuka dashboard terpisah.`,
      readingMinutes: 6,
    },
    en: {
      title: 'Designing Centralized Main Wallets & Real-Time Auto-Refunds for WhatsApp PPOB Bots',
      excerpt:
        'How an ACID Main Wallet ledger and Watcher engine prevent stuck balances when upstream telecom gateways fail.',
      bodyMd: `## Why Chat Commerce Breaks Without Atomic Ledgers

In 24/7 WhatsApp PPOB automation, the hardest engineering problem is **balance consistency** when an upstream provider times out or a customer enters an invalid destination number.

## Main Wallet + Watcher Pattern

1. **Atomic Database Debit:** Deduct funds inside a database transaction before calling the external fulfillment API.
2. **Per-Order Idempotency Keys:** Prevent double charges on webhook retries.
3. **Watcher Auto-Refund:** Monitor \`PENDING\` transactions and credit funds back immediately upon confirmed upstream failure.

\`\`\`ts
// Illustrative atomic order guard
async function processOrder(walletId: number, amount: number, refId: string) {
  return { refId, status: 'QUEUED' };
}
\`\`\`

## One-Reply Admin Operations

For manual digital goods, replying directly to the order notification in WhatsApp triggers delivery or instant refund without opening an external panel.`,
      readingMinutes: 6,
    },
  },
  {
    slug: 'menghitung-hpp-akurat-umkm-kuliner',
    category: 'umkm',
    audioEnabled: false,
    pdfUrl: null,
    epubUrl: null,
    coverUrl: '/images/covers/toko-umkm.webp',
    tags: ['umkm', 'smart-hpp', 'pos'],
    id: {
      title: 'Menghitung Modal per Porsi Secara Akurat untuk UMKM Kuliner dengan Smart HPP',
      excerpt:
        'Pelajaran praktis membangun kalkulator Harga Pokok Produksi (HPP) yang menyatu dengan kasir harian.',
      bodyMd: `## Masalah Klasik Usaha Kuliner

Banyak pelaku UMKM merasa omzet harian ramai, tetapi kas akhir bulan tipis karena komponen bumbu, minyak, gas, dan susut bahan tidak masuk ke perhitungan harga jual.

## Komponen Wajib di Smart HPP

- **Bahan Utama & Pendukung:** Dihitung dari harga beli per kg/liter ke gramasi tiap porsi.
- **Energi & Kemasan:** Gas, listrik, cup, atau kotak makanan dicatat sebagai biaya variabel per transaksi.
- **Target Margin Sehat:** Menampilkan proyeksi laba kotor dan margin persentase secara langsung sebelum menu dijual.`,
      readingMinutes: 4,
    },
    en: {
      title: 'Accurate Per-Portion COGS Calculation for Culinary SMEs with Smart HPP',
      excerpt:
        'Practical lessons from building an integrated Cost of Goods Sold calculator inside a daily POS tool.',
      bodyMd: `## Why Busy Culinary SMEs Still Lose Margin

High daily revenue often hides thin margins when spices, cooking oil, gas, and packaging are omitted from per-portion pricing.

## Essential Smart HPP Building Blocks

- **Primary & Secondary Ingredients:** Convert wholesale kg/liter purchases into exact per-serving gram costs.
- **Packaging & Utilities:** Include gas and takeaway packaging per unit sold.
- **Live Margin Preview:** Compute gross profit and margin percentage before setting menu prices.`,
      readingMinutes: 4,
    },
  },
  {
    slug: 'arsitektur-ansor-studio-2-cloudflare',
    category: 'updates',
    audioEnabled: false,
    pdfUrl: null,
    epubUrl: null,
    coverUrl: '/images/covers/garudatel.webp',
    tags: ['nextjs', 'cloudflare', 'cms', 'security'],
    id: {
      title: 'Evolusi Ansor Studio 2.0: Dari Halaman Statis ke Platform Edge Hybrid',
      excerpt:
        'Catatan arsitektur migrasi ansor.studio menuju Next.js di Cloudflare Workers, D1, R2, serta CMS bilingual dengan MFA.',
      bodyMd: `## Mengapa Berevolusi ke Platform 2.0

Sebelumnya, \`ansor.studio\` berjalan sebagai satu berkas HTML statis tanpa rute produk terpisah, tanpa CMS, dan tanpa pengujian otomatis.

## Pilar Ansor Studio 2.0

1. **Rute Hierarkis Bilingual (\`/id/*\` & \`/en/*\`):** Setiap produk, layanan, dan artikel memiliki halaman standalone kanonikal.
2. **Cloudflare Edge Stack:** Next.js melalui OpenNext di Workers, database D1 (SQLite), dan penyimpanan R2 tanpa biaya egress.
3. **Keamanan CMS:** Login dengan PBKDF2, TOTP MFA, RBAC 3 peran, serta riwayat revisi dan *audit log*.`,
      readingMinutes: 5,
    },
    en: {
      title: 'Ansor Studio 2.0 Evolution: From Static Single-Page to Hybrid Edge Platform',
      excerpt:
        'Architecture notes behind migrating ansor.studio to Next.js on Cloudflare Workers, D1, R2, and a bilingual MFA-protected CMS.',
      bodyMd: `## Why Upgrade to a Full Platform

Previously, \`ansor.studio\` operated as a single monolithic static HTML page with modal-only project details, no CMS, and no automated QA gates.

## Core 2.0 Pillars

1. **Hierarchical Bilingual Routing (\`/id/*\` & \`/en/*\`):** Standalone canonical pages for every product, service, and article.
2. **Cloudflare Edge Infrastructure:** Next.js via OpenNext on Workers, D1 SQLite database, and zero-egress R2 media storage.
3. **Enterprise CMS Security:** PBKDF2 hashing, TOTP MFA, 3-role RBAC, revision rollback, and immutable audit logs.`,
      readingMinutes: 5,
    },
  },
];
