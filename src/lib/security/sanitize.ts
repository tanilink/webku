import { marked } from 'marked';

export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 64) || 'section';
}

export function sanitizeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '#';
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (['http:', 'https:', 'mailto:', 'tel:'].includes(parsed.protocol)) {
      return parsed.toString();
    }
  } catch {
    return '#';
  }
  return '#';
}

/**
 * Strips unsafe tags, inline event handlers, and javascript: / data: URLs from HTML.
 */
export function sanitizeHtml(rawHtml: string): string {
  let html = rawHtml;
  // Remove dangerous tags including inner content
  html = html.replace(/<\s*(script|style|iframe|object|embed|form|meta|link|base)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '');
  html = html.replace(/<\s*(script|style|iframe|object|embed|form|meta|link|base)[^>]*\/?\s*>/gi, '');
  // Remove inline event handlers (onclick, onerror, onload, etc.)
  html = html.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  // Neutralize javascript:/vbscript:/data: in href/src
  html = html.replace(/\b(href|src)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi, (_m, attr, dq, sq) => {
    const val = (dq ?? sq ?? '').trim();
    const safe = sanitizeUrl(val);
    return `${attr}="${escapeHtml(safe)}"`;
  });
  return html;
}

export function renderMarkdownWithToc(markdown: string): { html: string; toc: TocHeading[] } {
  const toc: TocHeading[] = [];
  const seenSlugs = new Map<string, number>();

  const rendered = marked.parse(markdown || '', {
    gfm: true,
    breaks: false,
    async: false,
  }) as string;

  const withHeadingIds = rendered.replace(/<h([23])>([\s\S]*?)<\/h\1>/gi, (_m, lvl, inner) => {
    const level = Number(lvl) as 2 | 3;
    const plain = inner.replace(/<[^>]+>/g, '').trim();
    const baseSlug = slugifyHeading(plain);
    const count = seenSlugs.get(baseSlug) ?? 0;
    seenSlugs.set(baseSlug, count + 1);
    const id = count === 0 ? baseSlug : `${baseSlug}-${count}`;
    toc.push({ id, text: plain, level });
    return `<h${level} id="${id}">${inner}</h${level}>`;
  });

  // Add safe target/rel on external links and wrap Markdown tables for mobile horizontal scroll
  const safe = sanitizeHtml(withHeadingIds)
    .replace(/<a\s+href="(https?:\/\/[^"]+)"/gi, '<a href="$1" target="_blank" rel="noopener noreferrer"')
    .replace(/<table>([\s\S]*?)<\/table>/gi, '<div class="prose-table-wrap"><table>$1</table></div>');

  return { html: safe, toc };
}
