export interface ProductScreenshotItem {
  url: string;
  altId: string;
  altEn: string;
}

export interface ProductCategoryOption {
  id: number;
  slug: string;
  nameId: string;
  nameEn?: string;
}

export interface ProductFormState {
  slug: string;
  categoryId: number;
  status: string;
  workflowState: string;
  isFeatured: boolean;
  version: string;
  packageSize: string;
  techStackCsv: string;
  downloadUrl: string;
  externalUrl: string;
  repoUrl: string;
  coverUrl: string;
  iconUrl: string;
  screenshots: ProductScreenshotItem[];
  pricingLabelId: string;
  pricingLabelEn: string;
  titleId: string;
  taglineId: string;
  overviewId: string;
  problemId: string;
  featuresTextId: string;
  benefitsTextId: string;
  workflowId: string;
  architectureId: string;
  caseStudyId: string;
  docsId: string;
  changelogId: string;
  faqTextId: string;
  titleEn: string;
  taglineEn: string;
  overviewEn: string;
  problemEn: string;
  featuresTextEn: string;
  benefitsTextEn: string;
  workflowEn: string;
  architectureEn: string;
  caseStudyEn: string;
  docsEn: string;
  changelogEn: string;
  faqTextEn: string;
  seoTitleId: string;
  seoDescId: string;
  seoTitleEn: string;
  seoDescEn: string;
}

export function parseLines(raw: string): string[] {
  return raw
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function formatJsonArrayLines(rawJson: string | null | undefined): string {
  if (!rawJson) return '';
  try {
    const arr = JSON.parse(rawJson);
    return Array.isArray(arr) ? arr.join('\n') : '';
  } catch {
    return '';
  }
}

export function parseFaqLines(raw: string): { q: string; a: string }[] {
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const idx = line.indexOf('|');
      if (idx === -1) return { q: line, a: '-' };
      return { q: line.slice(0, idx).trim(), a: line.slice(idx + 1).trim() || '-' };
    });
}

export function formatFaqLines(rawJson: string | null | undefined): string {
  if (!rawJson) return '';
  try {
    const arr = JSON.parse(rawJson);
    return Array.isArray(arr) ? arr.map((f: { q?: string; a?: string }) => `${f.q || ''} | ${f.a || ''}`).join('\n') : '';
  } catch {
    return '';
  }
}

export const EMPTY_PRODUCT_FORM: ProductFormState = {
  slug: '',
  categoryId: 1,
  status: 'development',
  workflowState: 'draft',
  isFeatured: false,
  version: 'v1.0.0',
  packageSize: '',
  techStackCsv: '',
  downloadUrl: '',
  externalUrl: '',
  repoUrl: '',
  coverUrl: '',
  iconUrl: '',
  screenshots: [],
  pricingLabelId: '',
  pricingLabelEn: '',
  titleId: '',
  taglineId: '',
  overviewId: '',
  problemId: '',
  featuresTextId: '',
  benefitsTextId: '',
  workflowId: '',
  architectureId: '',
  caseStudyId: '',
  docsId: '',
  changelogId: '',
  faqTextId: '',
  titleEn: '',
  taglineEn: '',
  overviewEn: '',
  problemEn: '',
  featuresTextEn: '',
  benefitsTextEn: '',
  workflowEn: '',
  architectureEn: '',
  caseStudyEn: '',
  docsEn: '',
  changelogEn: '',
  faqTextEn: '',
  seoTitleId: '',
  seoDescId: '',
  seoTitleEn: '',
  seoDescEn: '',
};

export const SAMPLE_PRODUCT_FORM: ProductFormState = {
  slug: 'contoh-aplikasi-kasir',
  categoryId: 1,
  status: 'development',
  workflowState: 'draft',
  isFeatured: false,
  version: 'v1.0.0',
  packageSize: '3.2 MB APK',
  techStackCsv: 'Kotlin, Next.js, Cloudflare D1',
  downloadUrl: '/apk/Smart%20HPP.apk',
  externalUrl: 'https://ansor.studio/id/products',
  repoUrl: '',
  coverUrl: '/images/covers/kasir-pintar.webp',
  iconUrl: '/images/icons/hpp.png',
  screenshots: [
    { url: '/images/covers/kasir-pintar.webp', altId: 'Tampilan Kasir Pintar UMKM', altEn: 'Smart SME POS Dashboard' },
  ],
  pricingLabelId: 'Gratis / Paket Pro',
  pricingLabelEn: 'Free / Pro Plan',
  titleId: 'Contoh: Kasir Pintar UMKM',
  taglineId: 'Aplikasi kasir cepat dengan cetak struk Bluetooth & rekap stok otomatis.',
  overviewId:
    '## Ringkasan Produk\nJelaskan manfaat utama aplikasi Anda secara singkat dan jelas.\n\n## Fitur Unggulan\n- Pencatatan transaksi harian real-time\n- Rekap laporan omzet & stok otomatis',
  problemId: 'Pelaku UMKM kesulitan mencatat transaksi harian dan menghitung stok bahan secara rapi tanpa komputer mahal.',
  featuresTextId: 'Cetak struk thermal Bluetooth\nRekap omzet & laba harian otomatis\nMode offline tanpa koneksi internet',
  benefitsTextId: 'Mempercepat pelayanan kasir hingga 2x lipat\nMengurangi selisih stok dan kas harian',
  workflowId: '1. Input menu -> 2. Kasir tap pesanan -> 3. Cetak struk / simpan PDF -> 4. Cek rekap omzet.',
  architectureId: 'Android Native (Kotlin) dengan penyimpanan SQLite lokal dan sinkronisasi opsional via REST API.',
  caseStudyId: '### Contoh Simulasi Omzet Harian\n| Item | Terjual | Total |\n| :--- | :--- | :--- |\n| Kopi Susu | 40 gelas | Rp 600.000 |',
  docsId: 'Unduh APK atau akses portal resmi melalui tombol di atas, lalu masuk menggunakan akun demo.',
  changelogId: '### v1.0.0\n- Rilis perdana fitur kasir cepat dan cetak struk Bluetooth.',
  faqTextId: 'Apakah bisa dipakai offline? | Ya, seluruh data transaksi tersimpan lokal di perangkat.\nApakah gratis? | Versi dasar gratis untuk UMKM.',
  titleEn: 'Sample: Smart SME POS',
  taglineEn: 'Fast POS application with Bluetooth receipt printing and automated stock recap.',
  overviewEn: '## Product Overview\nClearly describe how this application helps SME owners.',
  problemEn: 'SMEs struggle to track daily transactions and ingredient inventory reliably.',
  featuresTextEn: 'Bluetooth thermal printing\nAutomated daily profit recap\nFull offline support',
  benefitsTextEn: 'Faster checkout flow\nAccurate daily cash closing',
  workflowEn: '1. Add items -> 2. Tap order -> 3. Print receipt -> 4. Review daily summary.',
  architectureEn: 'Native Kotlin client backed by local SQLite and optional REST sync.',
  caseStudyEn: 'Supports fast retail & culinary checkout workflows.',
  docsEn: 'Download the APK or visit the web portal using the CTA buttons above.',
  changelogEn: '### v1.0.0\n- Initial release with fast checkout and receipt printing.',
  faqTextEn: 'Does it work offline? | Yes, all data works offline on device.',
  seoTitleId: 'Contoh Kasir Pintar UMKM — Ansor.studio',
  seoDescId: 'Aplikasi kasir UMKM dengan cetak struk Bluetooth dan rekap laporan otomatis.',
  seoTitleEn: 'Sample Smart SME POS — Ansor.studio',
  seoDescEn: 'Fast POS app for SMEs with Bluetooth printing and automated daily reports.',
};

const VALID_STATUSES = ['live', 'development', 'beta', 'maintenance', 'experimental', 'discontinued'] as const;
const VALID_WORKFLOW_STATES = ['draft', 'published', 'scheduled', 'archived'] as const;

export function productFormToAiJson(form: ProductFormState, categories: ProductCategoryOption[]) {
  const cat = categories.find((c) => c.id === form.categoryId);
  return {
    $schema_version: 'ansor-product-v1',
    slug: form.slug || 'nama-produk-anda',
    categorySlug: cat?.slug || categories[0]?.slug || 'business-enterprise',
    status: form.status || 'live',
    workflowState: form.workflowState || 'draft',
    isFeatured: Boolean(form.isFeatured),
    version: form.version || 'v1.0.0',
    packageSize: form.packageSize || '',
    techStack: form.techStackCsv
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    links: {
      downloadUrl: form.downloadUrl || '',
      externalUrl: form.externalUrl || '',
      repoUrl: form.repoUrl || '',
    },
    pricing: {
      labelId: form.pricingLabelId || '',
      labelEn: form.pricingLabelEn || '',
    },
    media: {
      coverUrl: form.coverUrl || '',
      iconUrl: form.iconUrl || '',
      screenshots: form.screenshots.map((s) => ({
        url: s.url,
        altId: s.altId,
        altEn: s.altEn,
      })),
    },
    id: {
      title: form.titleId,
      tagline: form.taglineId,
      overview: form.overviewId,
      problem: form.problemId,
      features: parseLines(form.featuresTextId),
      benefits: parseLines(form.benefitsTextId),
      workflow: form.workflowId,
      architecture: form.architectureId,
      caseStudy: form.caseStudyId,
      docs: form.docsId,
      changelog: form.changelogId,
      faq: parseFaqLines(form.faqTextId),
      seoTitle: form.seoTitleId,
      seoDescription: form.seoDescId,
    },
    en: {
      title: form.titleEn,
      tagline: form.taglineEn,
      overview: form.overviewEn,
      problem: form.problemEn,
      features: parseLines(form.featuresTextEn),
      benefits: parseLines(form.benefitsTextEn),
      workflow: form.workflowEn,
      architecture: form.architectureEn,
      caseStudy: form.caseStudyEn,
      docs: form.docsEn,
      changelog: form.changelogEn,
      faq: parseFaqLines(form.faqTextEn),
      seoTitle: form.seoTitleEn,
      seoDescription: form.seoDescEn,
    },
  };
}

export function buildAiProductJsonTemplate(categories: ProductCategoryOption[]): string {
  const sample = productFormToAiJson(SAMPLE_PRODUCT_FORM, categories);
  return JSON.stringify(
    {
      _instructions: 'Isi semua field sesuai aplikasi Anda, hapus field _instructions/_allowed* jika mau (opsional), lalu upload JSON ini ke Panel Admin Ansor.studio.',
      _allowedCategories: categories.map((c) => `${c.slug} (${c.nameId})`),
      _allowedStatuses: VALID_STATUSES,
      ...sample,
      media: {
        coverUrl: '',
        iconUrl: '',
        screenshots: [
          { url: '', altId: 'Tampilan Beranda Aplikasi', altEn: 'App Home Screen' },
          { url: '', altId: 'Fitur Utama / Transaksi', altEn: 'Core Transaction View' },
        ],
      },
    },
    null,
    2,
  );
}

export function buildAiProductPromptMarkdown(categories: ProductCategoryOption[]): string {
  const catList = categories.length
    ? categories.map((c) => '- `' + c.slug + '` — ' + c.nameId).join('\n')
    : [
        '- `business-enterprise` — Solusi Bisnis & Enterprise',
        '- `mobile-applications` — Aplikasi Mobile',
        '- `web-applications` — Aplikasi Web & Platform',
        '- `automation-integration` — Otomasi & Integrasi',
      ].join('\n');

  const schemaExample = buildAiProductJsonTemplate(categories);

  return [
    '# PROMPT AI — GENERATOR POSTINGAN PRODUK ANSOR.STUDIO',
    '',
    'Unggah atau tempel file ini ke AI (ChatGPT / Gemini / Claude), lalu tuliskan deskripsi kasar aplikasi Anda atau lampirkan screenshot aplikasi Anda.',
    '',
    '## Instruksi untuk AI',
    'Anda adalah Product Copywriter & Technical Architect untuk **Ansor.studio**.',
    'Tugas Anda: ubah informasi aplikasi dari pengguna menjadi **1 blok JSON valid** (`ansor-product-v1`) agar bisa langsung di-import ke CMS Ansor.studio.',
    '',
    '### Aturan Output (WAJIB DIPATUHI):',
    '1. Berikan output **HANYA berupa JSON valid** di dalam code block ```json ... ``` (jangan ubah nama key).',
    '2. `slug`: huruf kecil semua, hanya `a-z`, `0-9`, dan tanda hubung `-` (contoh: `kasir-pintar-umkm`).',
    '3. `categorySlug` wajib pilih salah satu dari daftar resmi berikut:',
    catList,
    '4. `status` pilih salah satu: `live`, `development`, `beta`, `maintenance`, `experimental`, `discontinued`.',
    '5. `workflowState`: gunakan `"draft"` agar admin bisa meninjau/upload gambar dulu, atau `"published"` jika siap langsung tayang.',
    '6. Format teks khusus agar tampil rapi di desain Ansor.studio:',
    '   - `overview`: JANGAN ulangi heading `## Ringkasan Produk` atau `## Product Overview` di baris pertama karena judul tersebut sudah otomatis ditampilkan oleh layout.',
    '   - `workflow`: tulis sebagai langkah berurutan dipisah panah `->`, contoh: `"1. Pilih produk -> 2. Bayar QRIS -> 3. Sistem proses otomatis -> 4. Kirim struk WA"` (otomatis dirender menjadi kartu langkah bernomor).',
    '   - `docs`: gunakan backtick `...` untuk perintah/kode/nomor demo agar otomatis jadi badge monospace.',
    '   - `caseStudy`: boleh memakai tabel Markdown untuk data simulasi/ilustrasi (usahakan maksimal 3-4 kolom ringkas agar nyaman dibaca di HP; jangan mengarang testimoni atau metrik palsu).',
    '   - `changelog`: gunakan heading `### v1.0.0` dan bullet `-`.',
    '7. Isi **kedua bahasa** (`id` Bahasa Indonesia dan `en` English) secara alami dan profesional, termasuk `seoTitle` (<= 65 karakter) dan `seoDescription` (<= 155 karakter).',
    '8. Bagian `media`:',
    '   - Jika pengguna belum memberi URL gambar Cover/Ikon/Screenshot, biarkan `"url": ""` (kosong) — admin akan mengunggah file gambarnya langsung dari komputer/HP, dan caption `altId`/`altEn` screenshot dari Anda tetap akan dipakai otomatis!',
    '',
    '---',
    '',
    '## Contoh Skema JSON Target (`ansor-product-v1`)',
    '```json',
    schemaExample,
    '```',
    '',
  ].join('\n');
}

function extractJsonText(rawText: string): string {
  const clean = rawText.replace(/^\uFEFF/, '').trim();
  const fencedMatch = clean.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fencedMatch?.[1]) return fencedMatch[1].trim();
  const firstBrace = clean.indexOf('{');
  const lastBrace = clean.lastIndexOf('}');
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    return clean.slice(firstBrace, lastBrace + 1);
  }
  return clean;
}

function toLineString(val: unknown): string {
  if (Array.isArray(val)) return val.map((x) => String(x || '').trim()).filter(Boolean).join('\n');
  if (typeof val === 'string') return val.trim();
  return '';
}

function toFaqLineString(val: unknown): string {
  if (Array.isArray(val)) {
    return val
      .map((item) => {
        if (item && typeof item === 'object') {
          const obj = item as { q?: unknown; question?: unknown; a?: unknown; answer?: unknown };
          const q = String(obj.q ?? obj.question ?? '').trim();
          const a = String(obj.a ?? obj.answer ?? '').trim();
          return q ? `${q} | ${a || '-'}` : '';
        }
        return typeof item === 'string' ? item.trim() : '';
      })
      .filter(Boolean)
      .join('\n');
  }
  if (typeof val === 'string') return val.trim();
  return '';
}

function sanitizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

export function parseAiProductImport(
  rawText: string,
  categories: ProductCategoryOption[],
  existingForm: ProductFormState,
): { ok: true; form: ProductFormState; summary: string } | { ok: false; error: string } {
  const jsonCandidate = extractJsonText(rawText);
  let parsed: Record<string, unknown>;
  try {
    const data = JSON.parse(jsonCandidate);
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return { ok: false, error: 'Format JSON harus berupa objek produk ({ ... }).' };
    }
    parsed = data as Record<string, unknown>;
  } catch {
    return {
      ok: false,
      error: 'Gagal membaca JSON dari file/teks AI. Pastikan AI menghasilkan blok ```json ... ``` yang valid.',
    };
  }

  const idBlock = (parsed.id && typeof parsed.id === 'object' ? parsed.id : {}) as Record<string, unknown>;
  const enBlock = (parsed.en && typeof parsed.en === 'object' ? parsed.en : {}) as Record<string, unknown>;
  const linksBlock = (parsed.links && typeof parsed.links === 'object' ? parsed.links : {}) as Record<string, unknown>;
  const pricingBlock = (parsed.pricing && typeof parsed.pricing === 'object' ? parsed.pricing : {}) as Record<string, unknown>;
  const mediaBlock = (parsed.media && typeof parsed.media === 'object' ? parsed.media : {}) as Record<string, unknown>;

  const titleId = String(idBlock.title ?? parsed.titleId ?? parsed.title ?? '').trim();
  const rawSlug = String(parsed.slug ?? '').trim() || sanitizeSlug(titleId);
  const slug = sanitizeSlug(rawSlug);
  if (!slug && !titleId) {
    return { ok: false, error: 'JSON tidak memiliki field "slug" atau "id.title".' };
  }

  // Resolve category
  let categoryId = existingForm.categoryId || categories[0]?.id || 1;
  const catSlugRaw = String(parsed.categorySlug ?? parsed.category ?? '').trim().toLowerCase();
  if (catSlugRaw && categories.length > 0) {
    const match = categories.find(
      (c) =>
        c.slug.toLowerCase() === catSlugRaw ||
        c.nameId.toLowerCase() === catSlugRaw ||
        (c.nameEn && c.nameEn.toLowerCase() === catSlugRaw),
    );
    if (match) categoryId = match.id;
  } else if (typeof parsed.categoryId === 'number' && categories.some((c) => c.id === parsed.categoryId)) {
    categoryId = parsed.categoryId;
  }

  const rawStatus = String(parsed.status ?? existingForm.status).trim().toLowerCase();
  const status = VALID_STATUSES.includes(rawStatus as (typeof VALID_STATUSES)[number]) ? rawStatus : existingForm.status;

  const rawWorkflowState = String(parsed.workflowState ?? existingForm.workflowState).trim().toLowerCase();
  const workflowState = VALID_WORKFLOW_STATES.includes(rawWorkflowState as (typeof VALID_WORKFLOW_STATES)[number])
    ? rawWorkflowState
    : existingForm.workflowState;

  const techStackCsv = Array.isArray(parsed.techStack)
    ? parsed.techStack.map((t) => String(t || '').trim()).filter(Boolean).join(', ')
    : String(parsed.techStackCsv ?? parsed.techStack ?? existingForm.techStackCsv);

  // Smart Media Merge: preserve already-uploaded images if AI left URLs blank
  const aiCover = String(mediaBlock.coverUrl ?? parsed.coverUrl ?? '').trim();
  const aiIcon = String(mediaBlock.iconUrl ?? parsed.iconUrl ?? '').trim();
  const rawScreenshots = Array.isArray(mediaBlock.screenshots)
    ? mediaBlock.screenshots
    : Array.isArray(parsed.screenshots)
      ? parsed.screenshots
      : [];

  const parsedScreens: ProductScreenshotItem[] = rawScreenshots
    .map((item) => {
      if (typeof item === 'string') {
        return { url: item.trim(), altId: '', altEn: '' };
      }
      if (item && typeof item === 'object') {
        const obj = item as Record<string, unknown>;
        return {
          url: String(obj.url ?? '').trim(),
          altId: String(obj.altId ?? obj.captionId ?? obj.alt ?? '').trim(),
          altEn: String(obj.altEn ?? obj.captionEn ?? obj.alt ?? '').trim(),
        };
      }
      return null;
    })
    .filter((x): x is ProductScreenshotItem => x !== null);

  const screensWithUrls = parsedScreens.filter((s) => s.url.length > 0);
  let finalScreenshots = existingForm.screenshots;
  if (screensWithUrls.length > 0) {
    finalScreenshots = screensWithUrls;
  } else if (existingForm.screenshots.length > 0 && parsedScreens.length > 0) {
    // Merge AI-generated captions into already-uploaded screenshots if captions are missing
    finalScreenshots = existingForm.screenshots.map((existingShot, idx) => ({
      url: existingShot.url,
      altId: existingShot.altId || parsedScreens[idx]?.altId || '',
      altEn: existingShot.altEn || parsedScreens[idx]?.altEn || '',
    }));
  }

  const nextForm: ProductFormState = {
    slug: slug || existingForm.slug,
    categoryId,
    status,
    workflowState,
    isFeatured: typeof parsed.isFeatured === 'boolean' ? parsed.isFeatured : existingForm.isFeatured,
    version: String(parsed.version ?? existingForm.version ?? 'v1.0.0').trim(),
    packageSize: String(parsed.packageSize ?? existingForm.packageSize ?? '').trim(),
    techStackCsv,
    downloadUrl: String(linksBlock.downloadUrl ?? parsed.downloadUrl ?? existingForm.downloadUrl ?? '').trim(),
    externalUrl: String(linksBlock.externalUrl ?? parsed.externalUrl ?? existingForm.externalUrl ?? '').trim(),
    repoUrl: String(linksBlock.repoUrl ?? parsed.repoUrl ?? existingForm.repoUrl ?? '').trim(),
    coverUrl: aiCover || existingForm.coverUrl,
    iconUrl: aiIcon || existingForm.iconUrl,
    screenshots: finalScreenshots,
    pricingLabelId: String(pricingBlock.labelId ?? parsed.pricingLabelId ?? '').trim(),
    pricingLabelEn: String(pricingBlock.labelEn ?? parsed.pricingLabelEn ?? '').trim(),
    titleId: titleId || existingForm.titleId,
    taglineId: String(idBlock.tagline ?? parsed.taglineId ?? '').trim(),
    overviewId: String(idBlock.overview ?? idBlock.overviewMd ?? parsed.overviewId ?? '').trim(),
    problemId: String(idBlock.problem ?? idBlock.problemMd ?? parsed.problemId ?? '').trim(),
    featuresTextId: toLineString(idBlock.features ?? parsed.featuresId ?? parsed.featuresTextId),
    benefitsTextId: toLineString(idBlock.benefits ?? parsed.benefitsId ?? parsed.benefitsTextId),
    workflowId: String(idBlock.workflow ?? idBlock.workflowMd ?? parsed.workflowId ?? '').trim(),
    architectureId: String(idBlock.architecture ?? idBlock.architectureMd ?? parsed.architectureId ?? '').trim(),
    caseStudyId: String(idBlock.caseStudy ?? idBlock.caseStudyMd ?? parsed.caseStudyId ?? '').trim(),
    docsId: String(idBlock.docs ?? idBlock.docsMd ?? parsed.docsId ?? '').trim(),
    changelogId: String(idBlock.changelog ?? idBlock.changelogMd ?? parsed.changelogId ?? '').trim(),
    faqTextId: toFaqLineString(idBlock.faq ?? parsed.faqId ?? parsed.faqTextId),
    titleEn: String(enBlock.title ?? parsed.titleEn ?? '').trim(),
    taglineEn: String(enBlock.tagline ?? parsed.taglineEn ?? '').trim(),
    overviewEn: String(enBlock.overview ?? enBlock.overviewMd ?? parsed.overviewEn ?? '').trim(),
    problemEn: String(enBlock.problem ?? enBlock.problemMd ?? parsed.problemEn ?? '').trim(),
    featuresTextEn: toLineString(enBlock.features ?? parsed.featuresEn ?? parsed.featuresTextEn),
    benefitsTextEn: toLineString(enBlock.benefits ?? parsed.benefitsEn ?? parsed.benefitsTextEn),
    workflowEn: String(enBlock.workflow ?? enBlock.workflowMd ?? parsed.workflowEn ?? '').trim(),
    architectureEn: String(enBlock.architecture ?? enBlock.architectureMd ?? parsed.architectureEn ?? '').trim(),
    caseStudyEn: String(enBlock.caseStudy ?? enBlock.caseStudyMd ?? parsed.caseStudyEn ?? '').trim(),
    docsEn: String(enBlock.docs ?? enBlock.docsMd ?? parsed.docsEn ?? '').trim(),
    changelogEn: String(enBlock.changelog ?? enBlock.changelogMd ?? parsed.changelogEn ?? '').trim(),
    faqTextEn: toFaqLineString(enBlock.faq ?? parsed.faqEn ?? parsed.faqTextEn),
    seoTitleId: String(idBlock.seoTitle ?? parsed.seoTitleId ?? '').trim(),
    seoDescId: String(idBlock.seoDescription ?? idBlock.seoDesc ?? parsed.seoDescId ?? '').trim(),
    seoTitleEn: String(enBlock.seoTitle ?? parsed.seoTitleEn ?? '').trim(),
    seoDescEn: String(enBlock.seoDescription ?? enBlock.seoDesc ?? parsed.seoDescEn ?? '').trim(),
  };

  const parts = [`"${nextForm.titleId || nextForm.slug}"`];
  if (nextForm.coverUrl) parts.push('cover siap');
  if (nextForm.iconUrl) parts.push('ikon siap');
  if (nextForm.screenshots.length > 0) parts.push(`${nextForm.screenshots.length} screenshot`);

  return {
    ok: true,
    form: nextForm,
    summary: `Template AI berhasil di-import (${parts.join(' • ')}). Tinggal periksa atau upload gambar lalu klik Simpan!`,
  };
}
