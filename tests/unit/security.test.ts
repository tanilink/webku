import { describe, expect, it } from 'vitest';
import {
  decryptSecret,
  encryptSecret,
  generateTotpCode,
  generateTotpSecret,
  hashPassword,
  verifyPassword,
  verifyTotpCode,
} from '@/lib/security/crypto';
import { hasPermission } from '@/lib/security/rbac';
import { renderMarkdownWithToc, sanitizeHtml, sanitizeUrl } from '@/lib/security/sanitize';
import { validateUploadFile } from '@/lib/security/upload';
import { switchLangPath } from '@/lib/i18n';

describe('Security Crypto & MFA', () => {
  it('hashes and verifies PBKDF2 passwords safely', async () => {
    const hash = await hashPassword('StrongPass!2026', 10_000);
    expect(hash.startsWith('pbkdf2$10000$')).toBe(true);
    expect(await verifyPassword('StrongPass!2026', hash)).toBe(true);
    expect(await verifyPassword('WrongPass', hash)).toBe(false);
  });

  it('encrypts/decrypts TOTP secret and verifies RFC 6238 OTP codes', async () => {
    const secret = generateTotpSecret();
    const encrypted = await encryptSecret(secret, 'master-key-123456');
    const decrypted = await decryptSecret(encrypted, 'master-key-123456');
    expect(decrypted).toBe(secret);

    const now = Date.now();
    const validCode = await generateTotpCode(secret, now);
    expect(await verifyTotpCode(secret, validCode, now)).toBe(true);
    expect(await verifyTotpCode(secret, '000000', now)).toBe(false);
  });
});

describe('RBAC Permissions', () => {
  it('enforces least-privilege role restrictions', () => {
    expect(hasPermission('super_admin', 'users:manage')).toBe(true);
    expect(hasPermission('editor', 'content:publish')).toBe(true);
    expect(hasPermission('editor', 'users:manage')).toBe(false);
    expect(hasPermission('viewer', 'content:read')).toBe(true);
    expect(hasPermission('viewer', 'content:write')).toBe(false);
  });
});

describe('XSS Sanitization & Markdown TOC', () => {
  it('strips script tags, event handlers, and javascript: links', () => {
    const dirty = `<p onclick="alert(1)">Hello</p><script>alert(2)</script><a href="javascript:alert(3)">Bad</a>`;
    const clean = sanitizeHtml(dirty);
    expect(clean).not.toContain('<script');
    expect(clean).not.toContain('onclick');
    expect(clean).not.toContain('javascript:');
    expect(sanitizeUrl('javascript:alert(1)')).toBe('#');
    expect(sanitizeUrl('https://ansor.studio/id')).toBe('https://ansor.studio/id');
  });

  it('extracts TOC headings and builds anchor IDs', () => {
    const { html, toc } = renderMarkdownWithToc('## First Section\n\nBody\n\n### Sub Topic\n\nMore');
    expect(toc).toHaveLength(2);
    expect(toc[0]).toEqual({ id: 'first-section', text: 'First Section', level: 2 });
    expect(html).toContain('id="first-section"');
  });
});

describe('Upload Magic-Byte Validation & i18n Routing', () => {
  it('rejects disguised HTML/SVG files and accepts valid PNG magic bytes', () => {
    const fakePng = new TextEncoder().encode('<svg onload=alert(1)>');
    expect(validateUploadFile('evil.png', 'image/png', fakePng).ok).toBe(false);
    expect(validateUploadFile('evil.svg', 'image/svg+xml', fakePng).ok).toBe(false);

    const validPng = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
    const res = validateUploadFile('Icon Test.png', 'image/png', validPng);
    expect(res.ok).toBe(true);
  });

  it('switches bilingual URL prefixes cleanly', () => {
    expect(switchLangPath('/id/products/smart-hpp', 'en')).toBe('/en/products/smart-hpp');
    expect(switchLangPath('/en/journal', 'id')).toBe('/id/journal');
  });
});
