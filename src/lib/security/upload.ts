/**
 * Strict server-side file upload validator using magic-byte signatures, extension
 * allowlists, and size limits (prevents MIME spoofing and SVG/HTML XSS uploads).
 */

export interface UploadRule {
  mime: string;
  extensions: readonly string[];
  maxBytes: number;
  matchesMagic: (bytes: Uint8Array) => boolean;
}

const MB = 1024 * 1024;

function startsWithBytes(buf: Uint8Array, sig: number[], offset = 0): boolean {
  if (buf.length < offset + sig.length) return false;
  return sig.every((b, idx) => buf[offset + idx] === b);
}

export const ALLOWED_UPLOAD_RULES: readonly UploadRule[] = [
  {
    mime: 'image/webp',
    extensions: ['.webp'],
    maxBytes: 5 * MB,
    matchesMagic: (b) =>
      startsWithBytes(b, [0x52, 0x49, 0x46, 0x46], 0) &&
      startsWithBytes(b, [0x57, 0x45, 0x42, 0x50], 8),
  },
  {
    mime: 'image/png',
    extensions: ['.png'],
    maxBytes: 5 * MB,
    matchesMagic: (b) => startsWithBytes(b, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  },
  {
    mime: 'image/jpeg',
    extensions: ['.jpg', '.jpeg'],
    maxBytes: 5 * MB,
    matchesMagic: (b) => startsWithBytes(b, [0xff, 0xd8, 0xff]),
  },
  {
    mime: 'application/pdf',
    extensions: ['.pdf'],
    maxBytes: 25 * MB,
    matchesMagic: (b) => startsWithBytes(b, [0x25, 0x50, 0x44, 0x46, 0x2d]), // %PDF-
  },
  {
    mime: 'application/epub+zip',
    extensions: ['.epub'],
    maxBytes: 25 * MB,
    matchesMagic: (b) => startsWithBytes(b, [0x50, 0x4b, 0x03, 0x04]), // ZIP container
  },
  {
    mime: 'application/vnd.android.package-archive',
    extensions: ['.apk'],
    maxBytes: 100 * MB,
    matchesMagic: (b) => startsWithBytes(b, [0x50, 0x4b, 0x03, 0x04]), // ZIP container
  },
];

export type UploadValidationResult =
  | { ok: true; rule: UploadRule; safeFilename: string }
  | { ok: false; error: string };

export function sanitizeFilename(rawName: string): string {
  const base = rawName.split(/[/\\]/).pop() ?? 'file';
  return base.toLowerCase().replace(/[^a-z0-9._-]/g, '-').replace(/-+/g, '-');
}

export function validateUploadFile(
  filename: string,
  claimedMime: string,
  bytes: Uint8Array,
): UploadValidationResult {
  const safeFilename = sanitizeFilename(filename);
  const dotIdx = safeFilename.lastIndexOf('.');
  const ext = dotIdx >= 0 ? safeFilename.slice(dotIdx) : '';

  if (!ext || ext === '.svg' || ext === '.html' || ext === '.htm' || ext === '.js') {
    return { ok: false, error: `Disallowed file extension: ${ext || '(none)'}` };
  }

  const matchedRule = ALLOWED_UPLOAD_RULES.find((r) => r.extensions.includes(ext));
  if (!matchedRule) {
    return { ok: false, error: `Unsupported file type: ${ext}` };
  }

  if (bytes.byteLength === 0 || bytes.byteLength > matchedRule.maxBytes) {
    return {
      ok: false,
      error: `File size ${bytes.byteLength} bytes outside allowed range (1..${matchedRule.maxBytes})`,
    };
  }

  if (!matchedRule.matchesMagic(bytes)) {
    return { ok: false, error: `File signature does not match ${ext} (${claimedMime})` };
  }

  return { ok: true, rule: matchedRule, safeFilename };
}
