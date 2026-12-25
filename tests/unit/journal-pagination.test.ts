import { describe, expect, it } from 'vitest';
import { EMPTY_JOURNAL_FORM, parseAiJournalImport } from '../../src/lib/cms/ai-journal-template';
import { splitJournalHtmlIntoPages } from '../../src/lib/cms/journal-pagination';
import { renderMarkdownWithToc } from '../../src/lib/security/sanitize';

describe('splitJournalHtmlIntoPages', () => {
  it('keeps short articles on a single page without pagination noise', () => {
    const md = [
      '## Pendahuluan',
      'Paragraf pembuka singkat untuk artikel rilis produk.',
      '## Penutup',
      'Paragraf penutup singkat.',
    ].join('\n\n');

    const { html } = renderMarkdownWithToc(md);
    const pages = splitJournalHtmlIntoPages(html);

    expect(pages).toHaveLength(1);
    expect(pages[0]?.pageNumber).toBe(1);
    expect(pages[0]?.headingIds).toContain('pendahuluan');
    expect(pages[0]?.headingIds).toContain('penutup');
  });

  it('splits at explicit <!-- page --> markers and indexes heading IDs per page', () => {
    const md = [
      '## Bagian Satu',
      'Konten halaman satu.',
      '<!-- page -->',
      '## Bagian Dua',
      '### Sub Bagian Dua',
      'Konten halaman dua.',
      '<!-- page -->',
      '## Bagian Tiga',
      'Konten halaman tiga.',
    ].join('\n\n');

    const { html } = renderMarkdownWithToc(md);
    const pages = splitJournalHtmlIntoPages(html);

    expect(pages).toHaveLength(3);
    expect(pages[0]?.pageNumber).toBe(1);
    expect(pages[0]?.title).toBe('Bagian Satu');
    expect(pages[0]?.headingIds).toEqual(['bagian-satu']);

    expect(pages[1]?.pageNumber).toBe(2);
    expect(pages[1]?.title).toBe('Bagian Dua');
    expect(pages[1]?.headingIds).toEqual(['bagian-dua', 'sub-bagian-dua']);

    expect(pages[2]?.pageNumber).toBe(3);
    expect(pages[2]?.title).toBe('Bagian Tiga');
    expect(pages[2]?.headingIds).toEqual(['bagian-tiga']);
  });

  it('automatically paginates long multi-section articles without explicit markers', () => {
    const filler = 'Kalimat analisis ekonomi rakyat dan produktivitas UMKM nasional. '.repeat(26);
    const md = [
      '## Bab 1: Paradoks',
      filler,
      '## Bab 2: Pembiayaan',
      filler,
      '## Bab 3: Struktur Pasar',
      filler,
      '## Bab 4: Kebijakan Publik',
      filler,
      '## Bab 5: Solusi Ekosistem',
      filler,
    ].join('\n\n');

    const { html } = renderMarkdownWithToc(md);
    const pages = splitJournalHtmlIntoPages(html);

    expect(pages.length).toBeGreaterThanOrEqual(2);
    const allIndexedIds = pages.flatMap((p) => p.headingIds);
    expect(allIndexedIds).toContain('bab-1-paradoks');
    expect(allIndexedIds).toContain('bab-5-solusi-ekosistem');
  });

  it('parses bilingual 4-page ansor-journal-v1 payload cleanly from both raw JSON and fenced Markdown', () => {
    const samplePayload = {
      $schema_version: 'ansor-journal-v1',
      slug: 'umkm-indonesia-besar-dalam-jumlah-kecil-dalam-kekuatan-ekonomi',
      category: 'umkm',
      workflowState: 'draft',
      readingMinutes: 14,
      audioEnabled: true,
      tags: ['umkm-indonesia', 'ekonomi-rakyat'],
      id: {
        title: 'UMKM Indonesia: Besar dalam Jumlah, Kecil dalam Kekuatan Ekonomi?',
        excerpt: 'Ringkasan investigasi UMKM Indonesia.',
        bodyMd: [
          '## 1. Paradoks',
          'Isi halaman 1.',
          '<!-- page -->',
          '## 2. Pembiayaan',
          'Isi halaman 2.',
          '<!-- page -->',
          '## 3. Rantai Nilai',
          'Isi halaman 3.',
          '<!-- page -->',
          '## 4. Solusi Ansor.studio',
          'Isi halaman 4.',
        ].join('\n\n'),
      },
      en: {
        title: 'Indonesian MSMEs: Large in Number, Small in Economic Power?',
        excerpt: 'Investigative summary.',
        bodyMd: [
          '## 1. Paradox',
          'Page 1 content.',
          '<!-- page -->',
          '## 2. Finance',
          'Page 2 content.',
          '<!-- page -->',
          '## 3. Value Chain',
          'Page 3 content.',
          '<!-- page -->',
          '## 4. Ansor.studio Role',
          'Page 4 content.',
        ].join('\n\n'),
      },
    };

    const jsonRaw = JSON.stringify(samplePayload);
    const mdRaw = `# Draf Jurnal\n\n\`\`\`json\n${jsonRaw}\n\`\`\`\n`;

    const parsedJson = parseAiJournalImport(jsonRaw, EMPTY_JOURNAL_FORM);
    const parsedMd = parseAiJournalImport(mdRaw, EMPTY_JOURNAL_FORM);

    expect(parsedJson.ok).toBe(true);
    expect(parsedMd.ok).toBe(true);
    if (!parsedJson.ok || !parsedMd.ok) return;

    expect(parsedJson.form.slug).toBe('umkm-indonesia-besar-dalam-jumlah-kecil-dalam-kekuatan-ekonomi');
    expect(parsedMd.form.slug).toBe(parsedJson.form.slug);
    expect(parsedJson.form.titleId).toBe(parsedMd.form.titleId);

    expect(splitJournalHtmlIntoPages(renderMarkdownWithToc(parsedJson.form.bodyMdId).html)).toHaveLength(4);
    expect(splitJournalHtmlIntoPages(renderMarkdownWithToc(parsedJson.form.bodyMdEn).html)).toHaveLength(4);
  });
});
