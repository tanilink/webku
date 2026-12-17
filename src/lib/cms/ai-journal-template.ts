export const JOURNAL_CATEGORIES = [
  'technology',
  'tutorials',
  'engineering',
  'umkm',
  'stories',
  'innovation',
  'updates',
] as const;

export type JournalCategoryKey = (typeof JOURNAL_CATEGORIES)[number];

export const JOURNAL_CATEGORY_LABELS: Record<JournalCategoryKey, { id: string; en: string }> = {
  technology: { id: 'Teknologi & Pengembangan', en: 'Technology & Development' },
  tutorials: { id: 'Tutorial & Panduan', en: 'Tutorials & Guides' },
  engineering: { id: 'Rekayasa Perangkat Lunak', en: 'Software Engineering' },
  umkm: { id: 'Bisnis Digital & UMKM', en: 'Digital Business & SMEs' },
  stories: { id: 'Kisah Proyek & Literasi', en: 'Project Stories & Fiction' },
  innovation: { id: 'Inovasi & Eksperimen', en: 'Innovation & Experiments' },
  updates: { id: 'Pembaruan Studio', en: 'Studio Updates' },
};

const VALID_WORKFLOW_STATES = ['draft', 'scheduled', 'published', 'archived'] as const;

export interface JournalFormState {
  slug: string;
  category: JournalCategoryKey;
  workflowState: string;
  readingMinutes: number;
  audioEnabled: boolean;
  coverUrl: string;
  pdfUrl: string;
  epubUrl: string;
  tagsCsv: string;
  titleId: string;
  excerptId: string;
  bodyMdId: string;
  seoTitleId: string;
  seoDescId: string;
  titleEn: string;
  excerptEn: string;
  bodyMdEn: string;
  seoTitleEn: string;
  seoDescEn: string;
}

export const EMPTY_JOURNAL_FORM: JournalFormState = {
  slug: '',
  category: 'engineering',
  workflowState: 'draft',
  readingMinutes: 5,
  audioEnabled: true,
  coverUrl: '',
  pdfUrl: '',
  epubUrl: '',
  tagsCsv: '',
  titleId: '',
  excerptId: '',
  bodyMdId: '',
  seoTitleId: '',
  seoDescId: '',
  titleEn: '',
  excerptEn: '',
  bodyMdEn: '',
  seoTitleEn: '',
  seoDescEn: '',
};

export const SAMPLE_JOURNAL_FORM: JournalFormState = {
  slug: 'arsitektur-edge-worker-ansor',
  category: 'engineering',
  workflowState: 'draft',
  readingMinutes: 5,
  audioEnabled: true,
  coverUrl: '',
  pdfUrl: '',
  epubUrl: '',
  tagsCsv: 'cloudflare, nextjs, edge-architecture',
  titleId: 'Membangun Backend Cepat di Edge dengan Cloudflare Workers & D1',
  excerptId:
    'Catatan arsitektur bagaimana Ansor Studio merancang API berlatensi rendah menggunakan Next.js App Router, Drizzle ORM, dan SQLite di edge.',
  bodyMdId: [
    '## Latar Belakang Arsitektur',
    'Kebutuhan aplikasi modern menuntut respons server di bawah 100 ms tanpa biaya infrastruktur server VPS yang terus menyala 24 jam.',
    '',
    '## Pola Implementasi Utama',
    '- Gunakan **Edge Caching** dan query terindeks agar beban pembacaan D1 tetap ringan.',
    '- Pisahkan validasi input memakai `Zod` di API handler sebelum menyentuh database.',
    '- Simpan aset gambar terkompresi `WebP` dengan ukuran optimal untuk LCP cepat.',
    '',
    '```ts',
    'const rows = await db.select().from(journalArticles).limit(10).all();',
    '```',
    '',
    '## Kesimpulan',
    'Dengan arsitektur serverless hybrid, tim kecil tetap bisa merilis platform digital yang aman, hemat biaya, dan mudah dirawat.',
  ].join('\n'),
  seoTitleId: 'Arsitektur Edge Cloudflare Workers & D1 — Jurnal Ansor.studio',
  seoDescId: 'Panduan arsitektur backend cepat dan hemat biaya memakai Cloudflare Workers, Next.js, dan D1.',
  titleEn: 'Building Low-Latency Edge Backends with Cloudflare Workers & D1',
  excerptEn:
    'Architecture notes on how Ansor Studio designs fast APIs using Next.js App Router, Drizzle ORM, and edge SQLite.',
  bodyMdEn: [
    '## Architecture Background',
    'Modern web platforms demand sub-100ms server responsiveness without the overhead of always-on VPS maintenance.',
    '',
    '## Core Implementation Patterns',
    '- Apply indexed queries and lightweight payloads to keep edge execution fast.',
    '- Validate all mutations with `Zod` schemas at the API boundary.',
    '- Optimize cover visuals into compressed `WebP` for strong Core Web Vitals.',
    '',
    '## Conclusion',
    'A hybrid serverless edge stack lets small studios ship reliable, cost-efficient digital platforms.',
  ].join('\n'),
  seoTitleEn: 'Low-Latency Edge Backend with Workers & D1 — Ansor.studio',
  seoDescEn: 'Practical engineering notes on building edge APIs with Next.js, Drizzle ORM, and Cloudflare D1.',
};

export function parseTagsCsv(raw: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(',')) {
    const clean = part
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-\s]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '');
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      out.push(clean);
    }
  }
  return out.slice(0, 12);
}

export function journalFormToAiJson(form: JournalFormState) {
  return {
    $schema_version: 'ansor-journal-v1',
    slug: form.slug || 'contoh-artikel-baru',
    category: form.category || 'engineering',
    workflowState: form.workflowState || 'draft',
    readingMinutes: Number(form.readingMinutes) || 5,
    audioEnabled: Boolean(form.audioEnabled),
    tags: parseTagsCsv(form.tagsCsv),
    media: {
      coverUrl: form.coverUrl || '',
    },
    attachments: {
      pdfUrl: form.pdfUrl || '',
      epubUrl: form.epubUrl || '',
    },
    id: {
      title: form.titleId,
      excerpt: form.excerptId,
      bodyMd: form.bodyMdId,
      seoTitle: form.seoTitleId,
      seoDescription: form.seoDescId,
    },
    en: {
      title: form.titleEn,
      excerpt: form.excerptEn,
      bodyMd: form.bodyMdEn,
      seoTitle: form.seoTitleEn,
      seoDescription: form.seoDescEn,
    },
  };
}

export function buildAiJournalJsonTemplate(): string {
  const sample = journalFormToAiJson(SAMPLE_JOURNAL_FORM);
  return JSON.stringify(
    {
      _instructions:
        'Isi seluruh field sesuai topik artikel/jurnal Anda, biarkan media.coverUrl kosong ("") jika akan di-upload langsung di Panel Admin, lalu simpan dan upload ke Tab Journal Ansor.studio.',
      _allowedCategories: JOURNAL_CATEGORIES.map((c) => `${c} (${JOURNAL_CATEGORY_LABELS[c].id})`),
      _allowedWorkflowStates: VALID_WORKFLOW_STATES,
      ...sample,
    },
    null,
    2,
  );
}

export function buildAiJournalPromptMarkdown(): string {
  const catList = JOURNAL_CATEGORIES.map(
    (c) => `- \`${c}\` — ${JOURNAL_CATEGORY_LABELS[c].id} (${JOURNAL_CATEGORY_LABELS[c].en})`,
  ).join('\n');

  const schemaExample = buildAiJournalJsonTemplate();

  return [
    '# PROMPT AI — GENERATOR POSTINGAN JURNAL ANSOR.STUDIO',
    '',
    'Unggah atau tempel file ini ke AI (ChatGPT / Gemini / Claude), lalu tuliskan topik, catatan kasar, draf tulisan, atau naskah yang ingin Anda terbitkan menjadi artikel Jurnal.',
    '',
    '## Instruksi untuk AI',
    'Anda adalah Technical Editor & Editorial Writer untuk **Ansor.studio**.',
    'Tugas Anda: ubah draf/topik dari pengguna menjadi **1 blok JSON valid** (`ansor-journal-v1`) agar bisa langsung di-upload/import ke CMS Jurnal Ansor.studio.',
    '',
    '### Aturan Output (WAJIB DIPATUHI):',
    '1. Berikan output **HANYA berupa JSON valid** di dalam code block ```json ... ``` (jangan ubah nama key utama).',
    '2. `slug`: huruf kecil semua, hanya `a-z`, `0-9`, dan tanda hubung `-` (contoh: `panduan-deploy-nextjs-cloudflare`).',
    '3. `category`: wajib pilih salah satu slug kategori resmi berikut:',
    catList,
    '4. `workflowState`: gunakan `"draft"` agar admin dapat meninjau & upload cover terlebih dahulu, atau `"published"` jika siap tayang.',
    '5. `readingMinutes`: estimasi waktu baca dalam menit (angka bulat 1..180).',
    '6. `audioEnabled`: isi `true` agar pemutar narasi audio artikel aktif untuk pembaca (atau `false` jika tidak perlu).',
    '7. `tags`: array 2-6 tag lowercase kebab-case (contoh: `["nextjs", "cloudflare", "tutorial"]`).',
    '8. Format `bodyMd` agar otomatis menghasilkan **Daftar Isi (Table of Contents)** yang rapi:',
    '   - Gunakan heading `## Subjudul` untuk setiap bagian utama dan `### Subbagian` untuk rincian.',
    '   - Gunakan bullet `-`, code block berpagar bahasa (mis. ```ts), atau blockquote `>` jika relevan.',
    '   - Jangan ulangi `title` sebagai `# H1` di baris paling awal `bodyMd` karena judul H1 sudah dirender oleh halaman.',
    '9. Isi **kedua bahasa** (`id` Bahasa Indonesia dan `en` English) secara natural, termasuk `seoTitle` (<= 65 karakter) dan `seoDescription` (<= 155 karakter).',
    '10. Bagian `media` & `attachments`:',
    '   - Jika pengguna belum memberi URL gambar Cover (`coverUrl`) atau file `pdfUrl`/`epubUrl`, biarkan `""` (kosong) — admin akan mengunggah file tersebut langsung di Panel Admin.',
    '',
    '---',
    '',
    '## Contoh Skema JSON Target (`ansor-journal-v1`)',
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

function normalizeSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-\s]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);
}

function estimateReadingMinutes(bodyMd: string): number {
  const words = bodyMd.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.min(180, Math.ceil(words / 180)));
}

function resolveCategory(raw: unknown, fallback: JournalCategoryKey): JournalCategoryKey {
  const clean = String(raw ?? '').trim().toLowerCase();
  if (!clean) return fallback;
  const direct = JOURNAL_CATEGORIES.find((c) => c === clean);
  if (direct) return direct;
  const byLabel = JOURNAL_CATEGORIES.find(
    (c) =>
      JOURNAL_CATEGORY_LABELS[c].id.toLowerCase() === clean ||
      JOURNAL_CATEGORY_LABELS[c].en.toLowerCase() === clean,
  );
  return byLabel ?? fallback;
}

function parseMarkdownFrontmatterFallback(rawText: string): Record<string, unknown> | null {
  const clean = rawText.replace(/^\uFEFF/, '').trim();
  const fmMatch = clean.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n([\s\S]*)$/);
  if (!fmMatch) return null;
  const headerLines = fmMatch[1].split(/\r?\n/);
  const body = fmMatch[2].trim();
  const meta: Record<string, string> = {};
  for (const line of headerLines) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const k = line.slice(0, idx).trim();
    const v = line.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
    if (k) meta[k] = v;
  }
  if (!body && !meta.title) return null;
  return {
    slug: meta.slug,
    category: meta.category,
    workflowState: meta.workflowState || meta.status,
    readingMinutes: meta.readingMinutes ? Number(meta.readingMinutes) : undefined,
    audioEnabled: meta.audioEnabled === 'false' ? false : true,
    tags: meta.tags ? meta.tags.replace(/^\[|\]$/g, '').split(',').map((s) => s.trim()) : [],
    media: { coverUrl: meta.coverUrl || '' },
    id: {
      title: meta.title || meta.titleId || '',
      excerpt: meta.excerpt || meta.excerptId || body.split(/\r?\n/).find((l) => l.trim() && !l.startsWith('#')) || '',
      bodyMd: body,
      seoTitle: meta.seoTitle || '',
      seoDescription: meta.seoDescription || '',
    },
  };
}

export function parseAiJournalImport(
  rawText: string,
  existingForm: JournalFormState,
): { ok: true; form: JournalFormState; summary: string } | { ok: false; error: string } {
  const extracted = extractJsonText(rawText);
  let parsed: Record<string, unknown>;

  try {
    const obj = JSON.parse(extracted);
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
      return { ok: false, error: 'Format file AI harus berupa JSON object artikel Jurnal.' };
    }
    parsed = obj as Record<string, unknown>;
  } catch {
    const fm = parseMarkdownFrontmatterFallback(rawText);
    if (!fm) {
      return {
        ok: false,
        error: 'Gagal membaca output AI. Pastikan berisi blok JSON valid (```json ... ```) atau frontmatter Markdown.',
      };
    }
    parsed = fm;
  }

  const idBlock = (parsed.id && typeof parsed.id === 'object' ? parsed.id : {}) as Record<string, unknown>;
  const enBlock = (parsed.en && typeof parsed.en === 'object' ? parsed.en : {}) as Record<string, unknown>;
  const mediaBlock = (parsed.media && typeof parsed.media === 'object' ? parsed.media : {}) as Record<string, unknown>;
  const attachBlock = (
    parsed.attachments && typeof parsed.attachments === 'object' ? parsed.attachments : {}
  ) as Record<string, unknown>;

  const titleId = String(idBlock.title ?? parsed.titleId ?? parsed.title ?? '').trim();
  const rawSlug = String(parsed.slug ?? '').trim() || titleId;
  const slug = normalizeSlug(rawSlug);
  const bodyMdId = String(idBlock.bodyMd ?? idBlock.body ?? parsed.bodyMdId ?? parsed.bodyMd ?? '').trim();
  const excerptId = String(idBlock.excerpt ?? parsed.excerptId ?? parsed.excerpt ?? '').trim();

  if (!slug && !titleId) {
    return {
      ok: false,
      error: 'Output AI belum memiliki field "slug" atau "id.title". Pastikan pakai Prompt/Schema Jurnal Ansor.studio.',
    };
  }
  if (!bodyMdId) {
    return {
      ok: false,
      error: 'Output AI belum memiliki konten "id.bodyMd". Pastikan AI menghasilkan isi artikel Markdown.',
    };
  }

  const category = resolveCategory(parsed.category ?? parsed.categorySlug, existingForm.category);
  const rawState = String(parsed.workflowState ?? existingForm.workflowState).trim().toLowerCase();
  const workflowState = VALID_WORKFLOW_STATES.includes(rawState as (typeof VALID_WORKFLOW_STATES)[number])
    ? rawState
    : existingForm.workflowState;

  const parsedReading = Number(parsed.readingMinutes);
  const readingMinutes =
    Number.isFinite(parsedReading) && parsedReading >= 1 && parsedReading <= 180
      ? Math.round(parsedReading)
      : estimateReadingMinutes(bodyMdId);

  const tagsCsv = Array.isArray(parsed.tags)
    ? parseTagsCsv(parsed.tags.map((t) => String(t || '')).join(', ')).join(', ')
    : parsed.tagsCsv !== undefined
      ? parseTagsCsv(String(parsed.tagsCsv)).join(', ')
      : existingForm.tagsCsv;

  const aiCover = String(mediaBlock.coverUrl ?? parsed.coverUrl ?? '').trim();
  const aiPdf = String(attachBlock.pdfUrl ?? parsed.pdfUrl ?? '').trim();
  const aiEpub = String(attachBlock.epubUrl ?? parsed.epubUrl ?? '').trim();

  const nextForm: JournalFormState = {
    slug: slug || existingForm.slug,
    category,
    workflowState,
    readingMinutes,
    audioEnabled:
      typeof parsed.audioEnabled === 'boolean' ? parsed.audioEnabled : existingForm.audioEnabled,
    coverUrl: aiCover || existingForm.coverUrl,
    pdfUrl: aiPdf || existingForm.pdfUrl,
    epubUrl: aiEpub || existingForm.epubUrl,
    tagsCsv,
    titleId: titleId || existingForm.titleId,
    excerptId:
      excerptId ||
      bodyMdId
        .split(/\r?\n/)
        .map((l) => l.replace(/^#+\s*/, '').trim())
        .find(Boolean)
        ?.slice(0, 220) ||
      existingForm.excerptId,
    bodyMdId,
    seoTitleId: String(idBlock.seoTitle ?? parsed.seoTitleId ?? '').trim(),
    seoDescId: String(idBlock.seoDescription ?? idBlock.seoDesc ?? parsed.seoDescId ?? '').trim(),
    titleEn: String(enBlock.title ?? parsed.titleEn ?? '').trim(),
    excerptEn: String(enBlock.excerpt ?? parsed.excerptEn ?? '').trim(),
    bodyMdEn: String(enBlock.bodyMd ?? enBlock.body ?? parsed.bodyMdEn ?? '').trim(),
    seoTitleEn: String(enBlock.seoTitle ?? parsed.seoTitleEn ?? '').trim(),
    seoDescEn: String(enBlock.seoDescription ?? enBlock.seoDesc ?? parsed.seoDescEn ?? '').trim(),
  };

  const parts = [`"${nextForm.titleId || nextForm.slug}"`];
  parts.push(JOURNAL_CATEGORY_LABELS[nextForm.category].id);
  if (nextForm.coverUrl) parts.push('cover siap');
  const tagCount = parseTagsCsv(nextForm.tagsCsv).length;
  if (tagCount > 0) parts.push(`${tagCount} tag`);

  return {
    ok: true,
    form: nextForm,
    summary: `Template Jurnal AI berhasil di-import (${parts.join(' • ')}). Periksa atau upload cover lalu klik Simpan Artikel!`,
  };
}
