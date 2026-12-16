import { describe, expect, it } from 'vitest';
import {
  buildAiProductJsonTemplate,
  buildAiProductPromptMarkdown,
  EMPTY_PRODUCT_FORM,
  parseAiProductImport,
  type ProductCategoryOption,
} from '@/lib/cms/ai-product-template';

const CATEGORIES: ProductCategoryOption[] = [
  { id: 1, slug: 'business-enterprise', nameId: 'Solusi Bisnis & Enterprise', nameEn: 'Business & Enterprise' },
  { id: 4, slug: 'automation-integration', nameId: 'Otomasi & Integrasi', nameEn: 'Automation & Integration' },
];

describe('AI Product Template & Importer', () => {
  it('builds downloadable JSON template and AI Markdown prompt with real category slugs', () => {
    const jsonRaw = buildAiProductJsonTemplate(CATEGORIES);
    const parsed = JSON.parse(jsonRaw);
    expect(parsed.$schema_version).toBe('ansor-product-v1');
    expect(parsed._allowedCategories).toHaveLength(2);

    const md = buildAiProductPromptMarkdown(CATEGORIES);
    expect(md).toContain('automation-integration');
    expect(md).toContain('```json');
  });

  it('imports Markdown fenced AI output, resolves categorySlug, and preserves already-uploaded media', () => {
    const current = {
      ...EMPTY_PRODUCT_FORM,
      coverUrl: '/api/v1/media/covers/uploaded-cover.webp',
      iconUrl: '/api/v1/media/icons/uploaded-icon.webp',
      screenshots: [{ url: '/api/v1/media/screenshots/screen-1.webp', altId: '', altEn: '' }],
    };

    const aiMarkdownResponse = [
      'Berikut JSON postingan produk Anda:',
      '```json',
      JSON.stringify({
        slug: 'Bot Telegram Kasir!',
        categorySlug: 'automation-integration',
        status: 'live',
        workflowState: 'published',
        version: 'v2.1.0',
        techStack: ['Node.js', 'Grammy', 'D1'],
        pricing: { labelId: 'Gratis / Pro', labelEn: 'Free / Pro' },
        media: {
          coverUrl: '',
          iconUrl: '',
          screenshots: [{ url: '', altId: 'Dashboard Transaksi Telegram', altEn: 'Telegram Transaction Dashboard' }],
        },
        id: {
          title: 'Bot Telegram Kasir',
          tagline: 'Catat transaksi UMKM langsung dari Telegram.',
          overview: '## Ringkasan\nBot kasir praktis.',
          features: ['Input cepat', 'Rekap harian'],
          faq: [{ q: 'Bisa export Excel?', a: 'Bisa.' }],
        },
        en: {
          title: 'Telegram POS Bot',
          tagline: 'Track SME sales directly from Telegram.',
          overview: '## Overview\nFast POS bot.',
        },
      }),
      '```',
    ].join('\n');

    const res = parseAiProductImport(aiMarkdownResponse, CATEGORIES, current);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.form.slug).toBe('bot-telegram-kasir');
    expect(res.form.categoryId).toBe(4);
    expect(res.form.workflowState).toBe('published');
    expect(res.form.techStackCsv).toBe('Node.js, Grammy, D1');
    expect(res.form.coverUrl).toBe('/api/v1/media/covers/uploaded-cover.webp');
    expect(res.form.iconUrl).toBe('/api/v1/media/icons/uploaded-icon.webp');
    expect(res.form.screenshots).toEqual([
      {
        url: '/api/v1/media/screenshots/screen-1.webp',
        altId: 'Dashboard Transaksi Telegram',
        altEn: 'Telegram Transaction Dashboard',
      },
    ]);
    expect(res.form.featuresTextId).toBe('Input cepat\nRekap harian');
    expect(res.form.faqTextId).toBe('Bisa export Excel? | Bisa.');
  });

  it('returns clear error on malformed JSON', () => {
    const res = parseAiProductImport('bukan json valid {', CATEGORIES, EMPTY_PRODUCT_FORM);
    expect(res.ok).toBe(false);
  });
});
