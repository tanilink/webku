/* ==========================================================================
   Ansor.studio — Portfolio Data & Vector Icon Registry
   All icon, screenshot, APK, PDF, and EPUB paths match repository files.
   ========================================================================== */

window.ANSOR_ICONS = {
  creditCard:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',
  whatsapp:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
  calculator:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="10" x2="8" y2="10.01"/><line x1="12" y1="10" x2="12" y2="10.01"/><line x1="16" y1="10" x2="16" y2="10.01"/><line x1="8" y1="14" x2="8" y2="14.01"/><line x1="12" y1="14" x2="12" y2="14.01"/><line x1="16" y1="14" x2="16" y2="14.01"/><line x1="8" y1="18" x2="16" y2="18"/></svg>',
  book:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>',
  store:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9l1-5h16l1 5"/><path d="M3 9v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9"/><path d="M9 21v-6h6v6"/></svg>',
  cashRegister:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="12" width="20" height="8" rx="2"/><path d="M6 12V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v6"/><line x1="6" y1="16" x2="10" y2="16"/></svg>',
  download:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
  external:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
  bell:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
  arrowRight:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>'
};

window.ANSOR_PROJECTS = [
  {
    id: 'garudatel',
    title: 'GarudaTel PPOB',
    category: 'web',
    recent: true,
    badges: ['PPOB', 'BUSINESS'],
    version: 'v1.0',
    size: 'Web App',
    iconKey: 'creditCard',
    iconImage: null,
    coverImage: 'images/covers/garudatel.webp',
    summary:
      'Platform Payment Point Online Bank (PPOB) untuk pembayaran tagihan, pulsa, paket data, listrik, BPJS, dan berbagai layanan digital secara cepat dan terintegrasi.',
    techs: ['Laravel', 'MySQL', 'Midtrans', 'Bootstrap 5'],
    screenshots: [],
    primaryAction: {
      label: 'Kunjungi Web',
      href: 'https://garudatel.my.id',
      iconKey: 'external',
      external: true
    },
    detailHtml: `
      <p>GarudaTel PPOB adalah platform <strong>Payment Point Online Bank</strong> yang memudahkan pembayaran tagihan, pulsa, paket data, listrik, BPJS, dan berbagai layanan digital.</p>
      <div class="highlight-box"><strong>Layanan Tersedia:</strong> PLN token &amp; pascabayar, PDAM, BPJS Kesehatan, Telkom, Pulsa semua operator, Voucher game, E-money, dan QRIS.</div>
      <h4>Statistik Transaksi (Contoh Data Demo)</h4>
      <table>
        <thead><tr><th>Layanan</th><th>Total Transaksi</th><th>Nominal (Rp)</th></tr></thead>
        <tbody>
          <tr><td>Listrik</td><td>342</td><td>42.500.000</td></tr>
          <tr><td>Pulsa &amp; Data</td><td>1.280</td><td>28.750.000</td></tr>
          <tr><td>BPJS</td><td>210</td><td>14.700.000</td></tr>
          <tr><td>Game Voucher</td><td>95</td><td>5.500.000</td></tr>
        </tbody>
      </table>
      <p><strong>Keamanan:</strong> Integrasi Midtrans payment gateway, enkripsi SSL, dan laporan transaksi realtime.</p>
    `
  },
  {
    id: 'wabot-ppob',
    title: 'Bot WhatsApp PPOB',
    category: 'web',
    recent: true,
    badges: ['AUTOMATION', 'PPOB'],
    version: 'v2.0',
    size: 'Full Automation',
    iconKey: 'whatsapp',
    iconImage: null,
    coverImage: 'images/covers/wabot-ppob.webp',
    summary:
      'Bot WhatsApp canggih untuk transaksi PPOB & produk digital otomatis 24/7. Dilengkapi panel admin one-reply, deposit QRIS terpusat, auto-refund, dan fitur kasir.',
    techs: ['Node.js', 'WhatsApp API', 'Digiflazz', 'QRIS', 'MySQL'],
    screenshots: [],
    primaryAction: {
      label: 'Demo Bot',
      href: 'https://wa.me/6287859000779?text=menu',
      iconKey: 'whatsapp',
      external: true
    },
    detailHtml: `
      <div class="highlight-box"><strong>Otomatisasi PPOB &amp; Produk Digital 24/7</strong></div>
      <ul class="feature-list">
        <li><span class="feature-num">1</span><div><strong>Transaksi PPOB Otomatis:</strong> Terintegrasi multi-provider (Digiflazz). Ketik kode produk, saldo terpotong otomatis, struk + SN terkirim dalam hitungan detik.</div></li>
        <li><span class="feature-num">2</span><div><strong>Panel Admin One-Reply:</strong> Untuk produk manual (streaming/source code), admin cukup reply notifikasi pesanan dengan data akun atau perintah batal/refund.</div></li>
        <li><span class="feature-num">3</span><div><strong>Deposit QRIS &amp; Dompet Terpusat:</strong> Top-up saldo mandiri lewat QRIS dinamis dengan arsitektur Main Wallet yang aman.</div></li>
        <li><span class="feature-num">4</span><div><strong>Auto-Refund Akurat:</strong> Mesin Watcher mendeteksi gangguan server atau nomor tujuan keliru dan mengembalikan saldo realtime.</div></li>
        <li><span class="feature-num">5</span><div><strong>Mode Kasir POS &amp; Anti-Spam Gatekeeper:</strong> Pencatatan stok, piutang, cetak struk thermal, dan proteksi nomor tak dikenal.</div></li>
      </ul>
    `
  },
  {
    id: 'smart-hpp',
    title: 'Smart HPP',
    category: 'web',
    recent: true,
    badges: ['PRODUKTIVITAS', 'UMKM'],
    version: 'v1.0',
    size: '1.2 MB APK',
    iconKey: 'calculator',
    iconImage: 'images/icons/hpp.png',
    summary:
      'Sistem Kasir & HPP Pintar (Smart POS) untuk UMKM yang menggabungkan manajemen kasir, stok bahan, dan kalkulator HPP guna menghitung modal per porsi secara akurat.',
    techs: ['React.js', 'HTML5', 'CSS3', 'JavaScript'],
    screenshots: [
      'images/screenshots/Smart HPP/hpp1.jpeg',
      'images/screenshots/Smart HPP/hpp2.jpeg',
      'images/screenshots/Smart HPP/hpp3.jpeg'
    ],
    primaryAction: {
      label: 'Unduh APK',
      href: 'apk/Smart HPP.apk',
      iconKey: 'download',
      download: true
    },
    detailHtml: `
      <p>Sistem Kasir &amp; HPP Pintar (Smart POS) membantu pelaku UMKM menghitung modal bahan baku per porsi sekaligus mencatat transaksi kasir harian.</p>
      <div class="highlight-box"><strong>Fitur Utama:</strong> Manajemen stok realtime, kalkulator HPP otomatis, laporan laba rugi, dan rekap pembayaran tunai/QRIS.</div>
      <h4>Simulasi Modal Bahan per Porsi</h4>
      <table>
        <thead><tr><th>Nama Bahan</th><th>Biaya</th></tr></thead>
        <tbody>
          <tr><td>Beras Pera (1 Kg)</td><td>Rp 16.000</td></tr>
          <tr><td>Bumbu Lengkap</td><td>Rp 15.000</td></tr>
          <tr><td>Daging Ayam (500gr)</td><td>Rp 25.000</td></tr>
          <tr><td>Minyak &amp; Gas</td><td>Rp 5.000</td></tr>
          <tr><td><strong>Total Modal</strong></td><td><strong>Rp 61.000</strong></td></tr>
        </tbody>
      </table>
      <div class="modal-stats">
        <div class="stat-card"><strong>Rp 38.500</strong><span>Omset Bersih</span></div>
        <div class="stat-card"><strong>Rp 51.500</strong><span>Laba Kotor</span></div>
        <div class="stat-card"><strong>24%</strong><span>Margin Rata-rata</span></div>
      </div>
    `
  },
  {
    id: 'ayamsorri',
    title: 'Ayam SorrI',
    category: 'web',
    recent: false,
    badges: ['GAME', 'v2.7'],
    version: 'v2.7',
    size: '1.2 MB APK',
    iconKey: 'creditCard',
    iconImage: 'images/icons/ayamsorri.png',
    summary:
      'Game arkade retro seru: bantu si Ayam Jago mengepakkan sayap melewati rintangan pipa menantang dengan mode siang/malam dan papan skor.',
    techs: ['HTML5', 'Canvas', 'Vanilla JS'],
    screenshots: [
      'images/screenshots/ayamsorri/1b.png',
      'images/screenshots/ayamsorri/2b.png'
    ],
    primaryAction: {
      label: 'Unduh APK',
      href: 'apk/ayamsorri.apk',
      iconKey: 'download',
      download: true
    },
    detailHtml: `
      <p>Game arkade bergaya Flappy Chicken dengan kontrol responsif, efek suara, dan tantangan kecepatan bertahap.</p>
      <div class="highlight-box"><strong>Fitur Game:</strong> Mode klasik &amp; malam, skor tertinggi lokal, serta kontrol sentuh maupun tombol spasi.</div>
    `
  },
  {
    id: 'scannerpro',
    title: 'Scanner Pro',
    category: 'web',
    recent: false,
    badges: ['UTILITAS', 'v2.7'],
    version: 'v2.7',
    size: '1.2 MB APK',
    iconKey: 'creditCard',
    iconImage: 'images/icons/scannerpro.png',
    summary:
      'Alat utilitas jaringan praktis untuk enumerasi subdomain dan pemindaian IP aktif (Cloudflare / Non-CF) langsung dari perangkat Anda.',
    techs: ['HTML5', 'Fetch API', 'Express.js', 'net.Socket', 'Axios'],
    screenshots: [
      'images/screenshots/scannerpro/1a.png',
      'images/screenshots/scannerpro/2a.png',
      'images/screenshots/scannerpro/3a.png'
    ],
    primaryAction: {
      label: 'Unduh APK',
      href: 'apk/scannerpro.apk',
      iconKey: 'download',
      download: true
    },
    detailHtml: `
      <p>Utilitas cepat untuk mencari ratusan subdomain, mendeteksi status Cloudflare vs Non-CF, serta mengekspor hasil inspeksi.</p>
      <div class="highlight-box"><strong>Catatan Penggunaan:</strong> Ditujukan khusus untuk audit keamanan dan eksplorasi infrastruktur yang sah.</div>
      <table>
        <thead><tr><th>Target</th><th>Subdomain</th><th>IP</th><th>Cloudflare</th></tr></thead>
        <tbody>
          <tr><td>example.com</td><td>www</td><td>93.184.216.34</td><td>Non-CF</td></tr>
          <tr><td>example.com</td><td>mail</td><td>192.0.2.10</td><td>Protected</td></tr>
        </tbody>
      </table>
    `
  },
  {
    id: 'masansor-mail',
    title: 'Mas Ansor Mail',
    category: 'web',
    recent: false,
    badges: ['PRODUKTIVITAS', 'v2.0'],
    version: 'v2.0',
    size: '1.2 MB APK',
    iconKey: 'creditCard',
    iconImage: 'images/icons/msmail.png',
    summary:
      'Platform email sementara (disposable email) yang cepat dan aman untuk kebutuhan testing QA, registrasi aplikasi, otomasi, dan proteksi privasi.',
    techs: ['JavaScript', 'HTML5', 'Node.js', 'Firebase'],
    screenshots: [
      'images/screenshots/masansor-mail/aa.png',
      'images/screenshots/masansor-mail/bb.png',
      'images/screenshots/masansor-mail/cc.png'
    ],
    primaryAction: {
      label: 'Unduh APK',
      href: 'apk/MSMAIL.apk',
      iconKey: 'download',
      download: true
    },
    detailHtml: `
      <p>Membuat alamat email sekali pakai dalam hitungan detik dengan inbox realtime dan penghapusan otomatis demi menjaga privasi.</p>
      <div class="highlight-box"><strong>Keunggulan:</strong> Inbox otomatis, masa aktif fleksibel, tanpa log permanen.</div>
    `
  },
  {
    id: 'moeslem-daily-tracker',
    title: 'Moeslem Daily Tracker',
    category: 'web',
    recent: false,
    badges: ['IBADAH', 'v2.0'],
    version: 'v2.0',
    size: '1.2 MB APK',
    iconKey: 'creditCard',
    iconImage: 'images/icons/moeslem-daily-tracker.png',
    summary:
      'Asisten digital untuk mengelola ibadah harian umat Muslim: jadwal sholat otomatis, pelacakan puasa sunnah, tadarus Al-Qur’an, dan pengingat WhatsApp.',
    techs: ['HTML5', 'JavaScript', 'WA API'],
    screenshots: [
      'images/screenshots/moeslem-daily-tracker/1.jpg',
      'images/screenshots/moeslem-daily-tracker/2.jpg',
      'images/screenshots/moeslem-daily-tracker/3.jpg'
    ],
    primaryAction: {
      label: 'Unduh APK',
      href: 'apk/moeslem-daily-tracker.apk',
      iconKey: 'download',
      download: true
    },
    detailHtml: `
      <p>Membantu membangun konsistensi ibadah harian dengan catatan target sholat fardhu, puasa sunnah, tilawah, dan dzikir pagi/petang.</p>
      <table>
        <thead><tr><th>Ibadah</th><th>Target Harian</th><th>Status</th></tr></thead>
        <tbody>
          <tr><td>Sholat Fardhu</td><td>5 Waktu</td><td>Terpantau</td></tr>
          <tr><td>Tadarus</td><td>15 Menit / Hari</td><td>Terpantau</td></tr>
          <tr><td>Dzikir Pagi/Petang</td><td>2 Sesi</td><td>Pengingat WA</td></tr>
        </tbody>
      </table>
    `
  },
  {
    id: 'markaz',
    title: 'Markaz Laundry',
    category: 'android',
    recent: false,
    badges: ['ANDROID', 'v2.4.1'],
    version: 'v2.4.1',
    size: '1.2 MB APK',
    iconKey: 'creditCard',
    iconImage: 'images/icons/icon-markaz-laundry.png',
    summary:
      'Aplikasi manajemen laundry all-in-one dengan notifikasi WhatsApp otomatis ke pelanggan, laporan keuangan realtime, dan dukungan multi-outlet.',
    techs: ['Kotlin', 'Firebase', 'Retrofit', 'WA API'],
    screenshots: [
      'images/screenshots/markaz/1.png',
      'images/screenshots/markaz/2.png',
      'images/screenshots/markaz/3.png',
      'images/screenshots/markaz/screenshot-4.jpeg',
      'images/screenshots/markaz/screenshot-5.jpeg',
      'images/screenshots/markaz/screenshot-6.jpeg',
      'images/screenshots/markaz/screenshot-7.jpeg',
      'images/screenshots/markaz/screenshot-8.jpeg',
      'images/screenshots/markaz/screenshot-9.jpeg',
      'images/screenshots/markaz/screenshot-10.jpeg'
    ],
    primaryAction: {
      label: 'Unduh APK',
      href: 'apk/Markaz Laundry.apk',
      iconKey: 'download',
      download: true
    },
    detailHtml: `
      <p>Dirancang khusus untuk operasional bisnis laundry modern: pencatatan nota kiloan/satuan, status cucian, membership pelanggan, dan pengiriman nota via WhatsApp.</p>
      <table>
        <thead><tr><th>Outlet</th><th>Order Selesai</th><th>Pendapatan</th></tr></thead>
        <tbody>
          <tr><td>Cabang A</td><td>245</td><td>Rp 12.250.000</td></tr>
          <tr><td>Cabang B</td><td>187</td><td>Rp 8.930.000</td></tr>
          <tr><td>Cabang C</td><td>312</td><td>Rp 15.600.000</td></tr>
        </tbody>
      </table>
    `
  },
  {
    id: 'desa',
    title: 'Desa Kebonrejo',
    category: 'web',
    recent: false,
    badges: ['LAYANAN PUBLIK', 'GRATIS'],
    version: 'v3.0.2',
    size: '1.2 MB APK',
    iconKey: 'creditCard',
    iconImage: 'images/icons/icon-web-desa.png',
    summary:
      'Portal desa digital untuk pengajuan surat keterangan online, transparansi realisasi APBDes, dan informasi agenda desa bagi 2.000+ warga.',
    techs: ['Flutter', 'Laravel', 'MySQL', 'REST API'],
    screenshots: [
      'images/screenshots/desa/1.png',
      'images/screenshots/desa/2.png',
      'images/screenshots/desa/3.png'
    ],
    primaryAction: {
      label: 'Unduh APK',
      href: 'apk/Web Desa.apk',
      iconKey: 'download',
      download: true
    },
    detailHtml: `
      <p>Mempercepat pelayanan administrasi warga desa mulai dari pengajuan SKTM, surat domisili usaha, hingga transparansi anggaran desa.</p>
      <table>
        <thead><tr><th>Jenis Surat</th><th>Permohonan</th><th>Diproses</th></tr></thead>
        <tbody>
          <tr><td>SKTM</td><td>45</td><td>43</td></tr>
          <tr><td>Domisili Usaha</td><td>28</td><td>27</td></tr>
          <tr><td>Keterangan Pindah</td><td>19</td><td>19</td></tr>
        </tbody>
      </table>
    `
  },
  {
    id: 'layarretak',
    title: 'Layar Retak',
    category: 'literasi',
    recent: true,
    badges: ['LITERASI', 'NOVEL'],
    version: 'Edisi 1',
    size: '248 Hal • PDF/EPUB',
    iconKey: 'book',
    iconImage: null,
    coverImage: 'images/covers/layar-retak.webp',
    summary:
      'Kewarasan di Ujung Gang — Novel drama sosial tentang empat pemuda yang memilih tetap waras di tengah gempuran judi online, pinjol, dan apatis sosial.',
    techs: ['Novel', 'Drama Sosial', 'Literasi Digital'],
    screenshots: [],
    primaryAction: {
      label: 'Baca Online',
      href: 'novel/layar-retak.html',
      iconKey: 'book',
      external: true
    },
    extraActions: [
      { label: 'Unduh PDF', href: 'novel/layar-retak.pdf', download: true },
      { label: 'Unduh EPUB', href: 'novel/layar-retak.epub', download: true }
    ],
    detailHtml: `
      <p>Sebuah novel yang mengisahkan empat pemuda di Gang Cempaka yang berjuang keluar dari jerat judi online dan pinjaman online ilegal.</p>
      <div class="highlight-box">
        <em>“Apatis itu bukan keren. Apatis itu penyakit. Perlawanan kita adalah dengan kembali jadi manusia yang punya adab dan berhenti dikendalikan layar.”</em>
      </div>
      <table>
        <thead><tr><th>Informasi</th><th>Detail</th></tr></thead>
        <tbody>
          <tr><td>Penulis</td><td>Mas Ansor</td></tr>
          <tr><td>Genre</td><td>Drama Sosial, Literasi Digital</td></tr>
          <tr><td>Jumlah Halaman</td><td>248 Halaman</td></tr>
          <tr><td>Format</td><td>Baca Online (HTML), PDF, dan EPUB</td></tr>
        </tbody>
      </table>
    `
  },
  {
    id: 'kasir-pintar',
    title: 'Kasir Pintar',
    category: 'android',
    recent: false,
    comingSoon: true,
    badges: ['ANDROID', 'COMING SOON'],
    version: 'Roadmap',
    size: 'Dalam Pengembangan',
    iconKey: 'cashRegister',
    iconImage: null,
    coverImage: 'images/covers/kasir-pintar.webp',
    summary:
      'Aplikasi kasir mobile generasi baru dengan manajemen stok multi-varian, diskon dinamis, sinkronisasi offline-first, dan laporan laba realtime.',
    techs: ['React Native', 'Node.js', 'MongoDB'],
    screenshots: [],
    primaryAction: {
      label: 'Minta Notifikasi',
      href: 'https://wa.me/6287859000779?text=Halo%20Mas%20Ansor%2C%20tolong%20kabari%20jika%20aplikasi%20Kasir%20Pintar%20sudah%20rilis.',
      iconKey: 'bell',
      external: true
    },
    detailHtml: `
      <div class="highlight-box"><strong>Status: Coming Soon (Tahap Pengembangan Aktif)</strong></div>
      <p>Kasir Pintar disiapkan untuk toko ritel dan F&amp;B yang membutuhkan transaksi cepat bahkan saat koneksi internet tidak stabil.</p>
      <ul class="feature-list">
        <li><span class="feature-num">1</span><div><strong>Offline-First Sync:</strong> Transaksi tetap berjalan tanpa sinyal dan otomatis sinkron saat online.</div></li>
        <li><span class="feature-num">2</span><div><strong>Diskon &amp; Paket Bundling:</strong> Aturan promo otomatis berdasarkan jam, minimum belanja, atau member.</div></li>
        <li><span class="feature-num">3</span><div><strong>Dukungan Printer Bluetooth:</strong> Cetak struk thermal 58mm/80mm langsung dari Android.</div></li>
      </ul>
    `
  },
  {
    id: 'toko-umkm',
    title: 'TokoUMKM',
    category: 'web',
    recent: false,
    comingSoon: false,
    badges: ['BISNIS', 'BETA'],
    version: 'Beta',
    size: 'Web Platform',
    iconKey: 'store',
    iconImage: null,
    coverImage: 'images/covers/toko-umkm.webp',
    summary:
      'Platform toko online terintegrasi POS untuk UMKM: katalog produk cepat, sinkronisasi stok terpusat, dan checkout langsung ke WhatsApp maupun pembayaran digital.',
    techs: ['Vue.js', 'Firebase', 'Tailwind CSS'],
    screenshots: [],
    primaryAction: {
      label: 'Request Demo',
      href: 'https://wa.me/6287859000779?text=Halo%20Mas%20Ansor%2C%20saya%20ingin%20mencoba%20demo%20Beta%20TokoUMKM.',
      iconKey: 'external',
      external: true
    },
    detailHtml: `
      <div class="highlight-box"><strong>Status: Public Beta — Uji Coba Terbatas untuk Mitra UMKM</strong></div>
      <p>TokoUMKM menyatukan etalase toko online dengan pencatatan stok kasir agar pemilik usaha tidak perlu input data dua kali.</p>
      <ul class="feature-list">
        <li><span class="feature-num">1</span><div><strong>Katalog Instan:</strong> Tautan toko ringan yang mudah dibagikan ke bio Instagram &amp; status WhatsApp.</div></li>
        <li><span class="feature-num">2</span><div><strong>Inventaris Terpusat:</strong> Stok berkurang otomatis baik dari transaksi offline maupun pesanan web.</div></li>
        <li><span class="feature-num">3</span><div><strong>Rekap Pelanggan &amp; Pengiriman:</strong> Riwayat pesanan rapi lengkap dengan ongkos kirim lokal.</div></li>
      </ul>
    `
  }
];
