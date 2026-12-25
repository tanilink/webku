export type Lang = 'id' | 'en';

export const SUPPORTED_LANGS: readonly Lang[] = ['id', 'en'];
export const DEFAULT_LANG: Lang = 'id';

export function isValidLang(val: string): val is Lang {
  return val === 'id' || val === 'en';
}

export function switchLangPath(pathname: string, targetLang: Lang): string {
  const clean = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const segments = clean.split('/').filter(Boolean);
  if (segments.length > 0 && isValidLang(segments[0])) {
    segments[0] = targetLang;
    return `/${segments.join('/')}`;
  }
  return `/${targetLang}${clean === '/' ? '' : clean}`;
}

export interface Dictionary {
  siteName: string;
  tagline: string;
  nav: {
    home: string;
    products: string;
    services: string;
    ecosystem: string;
    lab: string;
    journal: string;
    about: string;
    workflow: string;
    stack: string;
    contact: string;
    searchPlaceholder: string;
    startProject: string;
    admin: string;
  };
  common: {
    readMore: string;
    viewDetail: string;
    allCategories: string;
    search: string;
    noResults: string;
    backToHome: string;
    download: string;
    visitSite: string;
    fallbackNotice: string;
    sampleDataNotice: string;
    publishedOn: string;
    readingTime: string;
    tableOfContents: string;
    relatedContent: string;
    shareArticle: string;
    prevPage: string;
    nextPage: string;
    showAllPages: string;
    pagedMode: string;
    pageWord: string;
    ofWord: string;
    pageNavAria: string;
  };
  statusLabels: Record<string, string>;
  journalCategories: Record<string, string>;
}

const DICTIONARIES: Record<Lang, Dictionary> = {
  id: {
    siteName: 'Ansor.studio',
    tagline: 'Studio Teknologi Digital — Android, Web & Automasi Bot AI',
    nav: {
      home: 'Beranda',
      products: 'Produk',
      services: 'Layanan',
      ecosystem: 'Ekosistem',
      lab: 'Innovation Lab',
      journal: 'Jurnal',
      about: 'Tentang',
      workflow: 'Alur Kerja',
      stack: 'Tech Stack',
      contact: 'Kontak',
      searchPlaceholder: 'Cari produk, layanan, atau artikel...',
      startProject: 'Mulai Proyek',
      admin: 'Admin CMS',
    },
    common: {
      readMore: 'Baca Selengkapnya',
      viewDetail: 'Lihat Detail',
      allCategories: 'Semua Kategori',
      search: 'Cari',
      noResults: 'Tidak ada hasil yang cocok dengan pencarian Anda.',
      backToHome: 'Kembali ke Beranda',
      download: 'Unduh',
      visitSite: 'Kunjungi Situs',
      fallbackNotice: 'Konten belum tersedia dalam bahasa ini; menampilkan versi Bahasa Indonesia.',
      sampleDataNotice: 'Catatan: Tabel dan angka di bawah adalah contoh data demo ilustrasi fitur.',
      publishedOn: 'Diterbitkan',
      readingTime: 'menit baca',
      tableOfContents: 'Daftar Isi',
      relatedContent: 'Konten Terkait',
      shareArticle: 'Bagikan Artikel',
      prevPage: 'Sebelumnya',
      nextPage: 'Berikutnya',
      showAllPages: 'Baca Utuh',
      pagedMode: 'Mode Halaman',
      pageWord: 'Halaman',
      ofWord: 'dari',
      pageNavAria: 'Navigasi halaman jurnal',
    },
    statusLabels: {
      live: 'Live',
      development: 'Dalam Pengembangan',
      maintenance: 'Pemeliharaan',
      experimental: 'Eksperimental',
      discontinued: 'Dihentikan',
      beta: 'Beta',
    },
    journalCategories: {
      technology: 'Teknologi & Pengembangan',
      tutorials: 'Tutorial & Panduan',
      engineering: 'Rekayasa Perangkat Lunak',
      umkm: 'Bisnis Digital & UMKM',
      stories: 'Kisah Proyek & Literasi',
      innovation: 'Inovasi & Eksperimen',
      updates: 'Pembaruan Studio',
    },
  },
  en: {
    siteName: 'Ansor.studio',
    tagline: 'Digital Technology Studio — Android, Web & AI Bot Automation',
    nav: {
      home: 'Home',
      products: 'Products',
      services: 'Services',
      ecosystem: 'Ecosystem',
      lab: 'Innovation Lab',
      journal: 'Journal',
      about: 'About',
      workflow: 'Workflow',
      stack: 'Tech Stack',
      contact: 'Contact',
      searchPlaceholder: 'Search products, services, or articles...',
      startProject: 'Start a Project',
      admin: 'Admin CMS',
    },
    common: {
      readMore: 'Read More',
      viewDetail: 'View Details',
      allCategories: 'All Categories',
      search: 'Search',
      noResults: 'No matching results found for your query.',
      backToHome: 'Back to Home',
      download: 'Download',
      visitSite: 'Visit Website',
      fallbackNotice: 'Translation for this entry is not yet finalized; showing original Indonesian version.',
      sampleDataNotice: 'Note: Figures below represent sample/demo data illustrating product capabilities.',
      publishedOn: 'Published',
      readingTime: 'min read',
      tableOfContents: 'Table of Contents',
      relatedContent: 'Related Content',
      shareArticle: 'Share Article',
      prevPage: 'Previous',
      nextPage: 'Next',
      showAllPages: 'Full Article',
      pagedMode: 'Paged View',
      pageWord: 'Page',
      ofWord: 'of',
      pageNavAria: 'Journal page navigation',
    },
    statusLabels: {
      live: 'Live',
      development: 'In Development',
      maintenance: 'Maintenance',
      experimental: 'Experimental',
      discontinued: 'Discontinued',
      beta: 'Beta',
    },
    journalCategories: {
      technology: 'Technology & Development',
      tutorials: 'Tutorials & Guides',
      engineering: 'Software Engineering',
      umkm: 'Digital Business & SMEs',
      stories: 'Project Stories & Literacy',
      innovation: 'Innovation & Experiments',
      updates: 'Studio Updates',
    },
  },
};

export function getDictionary(lang: Lang): Dictionary {
  return DICTIONARIES[lang] ?? DICTIONARIES.id;
}

export function formatMetadataTitle(rawTitle: string): string | { absolute: string } {
  return rawTitle.includes('Ansor.studio') ? { absolute: rawTitle } : rawTitle;
}
