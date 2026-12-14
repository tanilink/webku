import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { getDb, getR2Bucket } from '@/db/client';
import { mediaAssets } from '@/db/schema';

export async function GET(_req: Request, context: { params: Promise<{ key: string[] }> }) {
  const { key } = await context.params;
  const safeKey = key.join('/').replace(/\.\.+/g, '');
  if (!safeKey || safeKey.includes('..')) {
    return NextResponse.json({ error: 'Invalid path' }, { status: 400 });
  }

  const r2 = await getR2Bucket();
  if (r2) {
    const obj = await r2.get(safeKey);
    if (obj) {
      const headers = new Headers();
      headers.set('Content-Type', obj.httpMetadata?.contentType || 'application/octet-stream');
      headers.set('X-Content-Type-Options', 'nosniff');
      headers.set('Cache-Control', 'public, max-age=31536000, immutable');
      return new NextResponse(obj.body, { headers });
    }
  }

  try {
    const fs = await import('fs/promises');
    const path = await import('path');
    const localPath = path.join(process.cwd(), '.wrangler', 'local-r2', safeKey);
    const data = await fs.readFile(localPath);
    const ext = safeKey.split('.').pop()?.toLowerCase();
    const mime =
      ext === 'webp'
        ? 'image/webp'
        : ext === 'png'
        ? 'image/png'
        : ext === 'jpg' || ext === 'jpeg'
        ? 'image/jpeg'
        : ext === 'pdf'
        ? 'application/pdf'
        : ext === 'epub'
        ? 'application/epub+zip'
        : ext === 'apk'
        ? 'application/vnd.android.package-archive'
        : 'application/octet-stream';

    return new NextResponse(data, {
      headers: {
        'Content-Type': mime,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    // Fallback to D1 inline base64 blob when R2 is not enabled
  }

  const db = await getDb();
  const asset = await db
    .select({ mimeType: mediaAssets.mimeType, inlineDataBase64: mediaAssets.inlineDataBase64 })
    .from(mediaAssets)
    .where(eq(mediaAssets.r2Key, safeKey))
    .get();

  if (asset?.inlineDataBase64) {
    const binary = Buffer.from(asset.inlineDataBase64, 'base64');
    return new NextResponse(binary, {
      headers: {
        'Content-Type': asset.mimeType || 'image/webp',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  }

  return new NextResponse('Not Found', { status: 404 });
}
