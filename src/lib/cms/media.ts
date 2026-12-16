import { and, eq } from 'drizzle-orm';
import type { DbInstance } from '@/db/client';
import { mediaAssets, productMedia } from '@/db/schema';
import { sha256Hex } from '@/lib/security/crypto';

export interface ScreenshotInput {
  url: string;
  altId?: string;
  altEn?: string;
}

function inferMimeFromUrl(url: string): string {
  const clean = url.split('?')[0].toLowerCase();
  if (clean.endsWith('.webp')) return 'image/webp';
  if (clean.endsWith('.png')) return 'image/png';
  if (clean.endsWith('.jpg') || clean.endsWith('.jpeg')) return 'image/jpeg';
  if (clean.endsWith('.svg')) return 'image/svg+xml';
  if (clean.endsWith('.pdf')) return 'application/pdf';
  return 'application/octet-stream';
}

export function isSafeMediaUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Resolves a cover/icon media ID from either an explicit numeric ID or a safe image URL/path.
 * Returns undefined when no change is requested, or null when explicitly cleared.
 */
export async function resolveOrCreateMediaId(
  db: DbInstance,
  opts: {
    mediaId?: number | null;
    url?: string | null;
    altText?: string;
    altEn?: string;
    userId: number;
  },
): Promise<number | null | undefined> {
  if (opts.mediaId !== undefined) return opts.mediaId;
  if (opts.url === undefined) return undefined;
  const trimmed = (opts.url || '').trim();
  if (!trimmed) return null;
  if (!isSafeMediaUrl(trimmed)) {
    throw new Error('URL media harus diawali / atau https://');
  }

  const existing = await db.select({ id: mediaAssets.id }).from(mediaAssets).where(eq(mediaAssets.publicUrl, trimmed)).get();
  if (existing) {
    if (opts.altText || opts.altEn) {
      await db
        .update(mediaAssets)
        .set({
          ...(opts.altText ? { altId: opts.altText.slice(0, 200) } : {}),
          ...(opts.altEn ? { altEn: opts.altEn.slice(0, 200) } : {}),
        })
        .where(eq(mediaAssets.id, existing.id));
    }
    return existing.id;
  }

  const hash = await sha256Hex(trimmed);
  const inserted = await db
    .insert(mediaAssets)
    .values({
      r2Key: `ref/${hash.slice(0, 24)}`,
      publicUrl: trimmed,
      mimeType: inferMimeFromUrl(trimmed),
      byteSize: 0,
      altId: (opts.altText || 'Product visual').slice(0, 200),
      altEn: (opts.altEn || opts.altText || 'Product visual').slice(0, 200),
      sha256: hash,
      uploadedBy: opts.userId,
      createdAt: new Date().toISOString(),
    })
    .returning({ id: mediaAssets.id });

  return inserted[0]?.id ?? null;
}

export async function syncProductScreenshots(
  db: DbInstance,
  opts: {
    productId: number;
    screenshots?: ScreenshotInput[];
    productTitle: string;
    userId: number;
  },
): Promise<void> {
  if (opts.screenshots === undefined) return;

  const cleaned = opts.screenshots
    .map((s) => ({
      url: (s.url || '').trim(),
      altId: (s.altId || '').trim(),
      altEn: (s.altEn || '').trim(),
    }))
    .filter((s) => s.url.length > 0);

  for (const s of cleaned) {
    if (!isSafeMediaUrl(s.url)) {
      throw new Error('URL screenshot harus diawali / atau https://');
    }
  }

  await db
    .delete(productMedia)
    .where(and(eq(productMedia.productId, opts.productId), eq(productMedia.kind, 'screenshot')));

  for (let i = 0; i < cleaned.length; i++) {
    const item = cleaned[i];
    const mediaId = await resolveOrCreateMediaId(db, {
      url: item.url,
      altText: item.altId || `${opts.productTitle} screenshot ${i + 1}`,
      altEn: item.altEn || item.altId || `${opts.productTitle} screenshot ${i + 1}`,
      userId: opts.userId,
    });
    if (mediaId) {
      await db.insert(productMedia).values({
        productId: opts.productId,
        mediaId,
        kind: 'screenshot',
        sortOrder: i,
      });
    }
  }
}
