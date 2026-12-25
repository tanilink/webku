export interface JournalPage {
  index: number;
  pageNumber: number;
  title: string;
  headingIds: string[];
  html: string;
}

export interface SplitJournalOptions {
  minHeadingsForAutoSplit?: number;
  minCharsForAutoSplit?: number;
  maxCharsPerPage?: number;
}

const EXPLICIT_PAGE_BREAK_RE = /<!--\s*page(?:-?break)?\s*-->/gi;

function stripTags(input: string): string {
  return input
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractHeadingIds(fragment: string): string[] {
  const ids: string[] = [];
  const re = /<h[23][^>]*\bid="([^"]+)"[^>]*>/gi;
  let match: RegExpExecArray | null;
  while ((match = re.exec(fragment)) !== null) {
    if (match[1]) ids.push(match[1]);
  }
  return ids;
}

function extractPrimaryTitle(fragment: string, fallback: string): string {
  const h2 = fragment.match(/<h2[^>]*>([\s\S]*?)<\/h2>/i);
  if (h2?.[1]) {
    const clean = stripTags(h2[1]);
    if (clean) return clean;
  }
  const h3 = fragment.match(/<h3[^>]*>([\s\S]*?)<\/h3>/i);
  if (h3?.[1]) {
    const clean = stripTags(h3[1]);
    if (clean) return clean;
  }
  return fallback;
}

/**
 * Splits sanitized Journal HTML into clickable pages:
 * 1) Uses explicit `<!-- page -->` markers when present (> 1 chunk).
 * 2) Otherwise groups `<h2>` sections automatically only for substantial long-form articles,
 *    preserving shorter entries as a single uninterrupted scroll.
 */
export function splitJournalHtmlIntoPages(
  html: string,
  options: SplitJournalOptions = {},
): JournalPage[] {
  const normalized = (html || '').trim();
  if (!normalized) {
    return [
      {
        index: 0,
        pageNumber: 1,
        title: '',
        headingIds: [],
        html: '',
      },
    ];
  }

  // 1) Explicit author page breaks
  if (EXPLICIT_PAGE_BREAK_RE.test(normalized)) {
    EXPLICIT_PAGE_BREAK_RE.lastIndex = 0;
    const rawParts = normalized
      .split(EXPLICIT_PAGE_BREAK_RE)
      .map((part) => part.trim())
      .filter((part) => part.length > 0 && stripTags(part).length > 0);

    if (rawParts.length > 1) {
      return rawParts.map((part, idx) => ({
        index: idx,
        pageNumber: idx + 1,
        title: extractPrimaryTitle(part, `Bagian ${idx + 1}`),
        headingIds: extractHeadingIds(part),
        html: part,
      }));
    }
  }

  // 2) Smart automatic grouping by top-level <h2> boundaries
  const minHeadings = options.minHeadingsForAutoSplit ?? 4;
  const minChars = options.minCharsForAutoSplit ?? 3200;
  const maxCharsPerPage = options.maxCharsPerPage ?? 2800;

  const h2Matches = [...normalized.matchAll(/<h2\b[^>]*>[\s\S]*?<\/h2>/gi)];
  const totalPlainChars = stripTags(normalized).length;

  if (h2Matches.length < minHeadings || totalPlainChars < minChars) {
    return [
      {
        index: 0,
        pageNumber: 1,
        title: extractPrimaryTitle(normalized, ''),
        headingIds: extractHeadingIds(normalized),
        html: normalized,
      },
    ];
  }

  const preamble = normalized.slice(0, h2Matches[0].index ?? 0).trim();
  const sections: { html: string; chars: number; title: string }[] = [];

  for (let i = 0; i < h2Matches.length; i += 1) {
    const start = h2Matches[i].index ?? 0;
    const end = i + 1 < h2Matches.length ? (h2Matches[i + 1].index ?? normalized.length) : normalized.length;
    const rawSection = normalized.slice(start, end).trim();
    const combined = i === 0 && preamble ? `${preamble}\n${rawSection}` : rawSection;
    sections.push({
      html: combined,
      chars: stripTags(combined).length,
      title: extractPrimaryTitle(combined, `Bagian ${i + 1}`),
    });
  }

  // Dynamically adapt target page size slightly so ultra-long pieces don't create 12 tiny pages
  const targetChars = totalPlainChars > maxCharsPerPage * 6 ? Math.ceil(totalPlainChars / 6) : maxCharsPerPage;

  const groups: string[] = [];
  let bucket: string[] = [];
  let bucketChars = 0;

  for (const section of sections) {
    if (
      bucket.length >= 2 &&
      (bucketChars >= Math.max(1600, Math.round(targetChars * 0.65)) || bucketChars + section.chars > targetChars)
    ) {
      groups.push(bucket.join('\n'));
      bucket = [section.html];
      bucketChars = section.chars;
    } else {
      bucket.push(section.html);
      bucketChars += section.chars;
    }
  }

  if (bucket.length > 0) {
    const trailingHtml = bucket.join('\n');
    const trailingChars = stripTags(trailingHtml).length;
    if (groups.length > 0 && trailingChars < 420 && stripTags(groups[groups.length - 1]).length < 4200) {
      groups[groups.length - 1] = `${groups[groups.length - 1]}\n${trailingHtml}`;
    } else {
      groups.push(trailingHtml);
    }
  }

  if (groups.length <= 1) {
    return [
      {
        index: 0,
        pageNumber: 1,
        title: extractPrimaryTitle(normalized, ''),
        headingIds: extractHeadingIds(normalized),
        html: normalized,
      },
    ];
  }

  return groups.map((groupHtml, idx) => ({
    index: idx,
    pageNumber: idx + 1,
    title: extractPrimaryTitle(groupHtml, `Halaman ${idx + 1}`),
    headingIds: extractHeadingIds(groupHtml),
    html: groupHtml,
  }));
}
