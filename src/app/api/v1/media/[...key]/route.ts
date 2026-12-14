import { NextResponse } from 'next/server';
import { getR2Bucket } from '@/db/client';

export async function GET(_req: Request, context: { params: Promise<{ key: string[] }> }) {
  const { key } = await context.params;
  const safeKey = key.join('/').replace(/\.\.+/g, '');
  if (!safeKey || safeKey.includes('..')) {
    return NextResponse.json({ error: 'Invalid path' }, { status: 400 });
  }

  const r2 = await getR2Bucket();
  if (r2) {
    const obj = await r2.get(safeKey);
    if (!obj) return new NextResponse('Not Found', { status: 404 });
    const headers = new Headers();
    headers.set('Content-Type', obj.httpMetadata?.contentType || 'application/octet-stream');
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('Cache-Control', 'public, max-age=31536000, immutable');
    return new NextResponse(obj.body, { headers });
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
    return new NextResponse('Not Found', { status: 404 });
  }
}
