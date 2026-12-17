import { describe, expect, it } from 'vitest';
import {
  buildAiJournalJsonTemplate,
  buildAiJournalPromptMarkdown,
  EMPTY_JOURNAL_FORM,
  parseAiJournalImport,
} from '@/lib/cms/ai-journal-template';

describe('AI Journal Template & Importer', () => {
  it('builds downloadable JSON schema and AI Markdown prompt for journal posts', () => {
    const jsonRaw = buildAiJournalJsonTemplate();
    const parsed = JSON.parse(jsonRaw);
    expect(parsed.$schema_version).toBe('ansor-journal-v1');
    expect(parsed._allowedCategories).toHaveLength(7);

    const md = buildAiJournalPromptMarkdown();
    expect(md).toContain('engineering');
    expect(md).toContain('stories');
    expect(md).toContain('```json');
  });

  it('imports Markdown fenced AI journal JSON, normalizes tags, and preserves uploaded cover/attachments', () => {
    const current = {
      ...EMPTY_JOURNAL_FORM,
      coverUrl: '/api/v1/media/covers/journal-cover.webp',
      pdfUrl: '/api/v1/media/apps/guide.pdf',
    };

    const aiResponse = [
      'Berikut JSON postingan jurnal:',
      '```json',
      JSON.stringify({
        $schema_version: 'ansor-journal-v1',
        slug: 'Optimasi Query D1 Di Edge!',
        category: 'engineering',
        workflowState: 'published',
        readingMinutes: 7,
        audioEnabled: true,
        tags: ['Cloudflare D1', 'SQLite', 'cloudflare-d1'],
        media: { coverUrl: '' },
        attachments: { pdfUrl: '', epubUrl: '' },
        id: {
          title: 'Optimasi Query D1 di Edge Worker',
          excerpt: 'Tips menyusun index SQLite untuk Cloudflare D1.',
          bodyMd: '## Masalah N+1\nGunakan batch query.',
          seoTitle: 'Optimasi Query D1 — Ansor.studio',
          seoDescription: 'Panduan optimasi SQLite di Cloudflare D1.',
        },
        en: {
          title: 'Optimizing D1 Queries on the Edge',
          excerpt: 'Indexing tips for Cloudflare D1.',
          bodyMd: '## Avoiding N+1\nUse batched queries.',
          seoTitle: 'D1 Edge Optimization — Ansor.studio',
          seoDescription: 'Practical SQLite indexing guide for D1.',
        },
      }),
      '```',
    ].join('\n');

    const res = parseAiJournalImport(aiResponse, current);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.form.slug).toBe('optimasi-query-d1-di-edge');
    expect(res.form.category).toBe('engineering');
    expect(res.form.workflowState).toBe('published');
    expect(res.form.readingMinutes).toBe(7);
    expect(res.form.tagsCsv).toBe('cloudflare-d1, sqlite');
    expect(res.form.coverUrl).toBe('/api/v1/media/covers/journal-cover.webp');
    expect(res.form.pdfUrl).toBe('/api/v1/media/apps/guide.pdf');
    expect(res.form.titleEn).toBe('Optimizing D1 Queries on the Edge');
  });

  it('supports Markdown frontmatter fallback and rejects malformed input', () => {
    const fmRes = parseAiJournalImport(
      [
        '---',
        'slug: catatan-rilis-v2',
        'category: updates',
        'title: Catatan Rilis Studio v2',
        'tags: rilis, studio',
        '---',
        '## Pembaruan Utama',
        'Kinerja lebih ringan.',
      ].join('\n'),
      EMPTY_JOURNAL_FORM,
    );
    expect(fmRes.ok).toBe(true);
    if (fmRes.ok) {
      expect(fmRes.form.slug).toBe('catatan-rilis-v2');
      expect(fmRes.form.category).toBe('updates');
      expect(fmRes.form.tagsCsv).toBe('rilis, studio');
    }

    const bad = parseAiJournalImport('tidak valid {', EMPTY_JOURNAL_FORM);
    expect(bad.ok).toBe(false);
  });
});
