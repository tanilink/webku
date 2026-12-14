import { NextResponse } from 'next/server';
import { desc, eq } from 'drizzle-orm';
import { getDb, getR2Bucket } from '@/db/client';
import { mediaAssets } from '@/db/schema';
import { recordAuditLog, requireAdminApi } from '@/lib/security/auth';
import { sha256Hex } from '@/lib/security/crypto';
import { validateUploadFile } from '@/lib/security/upload';

const D1_MAX_INLINE_IMAGE_BYTES = 700 * 1024;
const CLOUDFLARE_CONTEXT_SYMBOL = Symbol.for('__cloudflare-context__');

export async function GET(req: Request) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'content:read');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }
  const items = await db
    .select({
      id: mediaAssets.id,
      r2Key: mediaAssets.r2Key,
      publicUrl: mediaAssets.publicUrl,
      mimeType: mediaAssets.mimeType,
      byteSize: mediaAssets.byteSize,
      width: mediaAssets.width,
      height: mediaAssets.height,
      altId: mediaAssets.altId,
      altEn: mediaAssets.altEn,
      sha256: mediaAssets.sha256,
      uploadedBy: mediaAssets.uploadedBy,
      createdAt: mediaAssets.createdAt,
    })
    .from(mediaAssets)
    .orderBy(desc(mediaAssets.id))
    .all();
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'media:upload');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }

  const formData = await req.formData().catch(() => null);
  const file = formData?.get('file');
  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: { code: 'VALIDATION_ERROR', message: 'Missing file field' } }, { status: 400 });
  }

  const arrayBuffer = await file.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);
  const validation = validateUploadFile(file.name, file.type, bytes);

  if (!validation.ok) {
    return NextResponse.json({ error: { code: 'INVALID_FILE', message: validation.error } }, { status: 400 });
  }

  const altId = String(formData?.get('altId') || validation.safeFilename).slice(0, 200);
  const altEn = String(formData?.get('altEn') || altId).slice(0, 200);
  const kind = String(formData?.get('kind') || 'uploads').replace(/[^a-z0-9_-]/gi, '').slice(0, 24) || 'uploads';
  const key = `${kind}/${Date.now()}-${validation.safeFilename}`;
  const publicUrl = `/api/v1/media/${key}`;
  const hash = await sha256Hex(bytes);

  let inlineDataBase64: string | null = null;
  const r2 = await getR2Bucket();
  if (r2) {
    await r2.put(key, arrayBuffer, {
      httpMetadata: { contentType: validation.rule.mime },
    });
  } else {
    let wroteLocal = false;
    const isCloudflareWorker = Boolean((globalThis as Record<symbol, unknown>)[CLOUDFLARE_CONTEXT_SYMBOL]);
    if (!isCloudflareWorker) {
      try {
        const fs = await import('fs/promises');
        const path = await import('path');
        const targetPath = path.join(process.cwd(), '.wrangler', 'local-r2', key);
        await fs.mkdir(path.dirname(targetPath), { recursive: true });
        await fs.writeFile(targetPath, bytes);
        wroteLocal = true;
      } catch {
        wroteLocal = false;
      }
    }

    if (validation.rule.mime.startsWith('image/') && bytes.byteLength <= D1_MAX_INLINE_IMAGE_BYTES) {
      inlineDataBase64 = Buffer.from(bytes).toString('base64');
    } else if (!wroteLocal) {
      return NextResponse.json(
        {
          error: {
            code: 'PAYLOAD_TOO_LARGE',
            message:
              'Tanpa Cloudflare R2, hanya file gambar maksimal 700 KB yang dapat disimpan langsung ke D1.',
          },
        },
        { status: 413 },
      );
    }
  }

  const inserted = await db
    .insert(mediaAssets)
    .values({
      r2Key: key,
      publicUrl,
      mimeType: validation.rule.mime,
      byteSize: bytes.byteLength,
      altId,
      altEn,
      sha256: hash,
      inlineDataBase64,
      uploadedBy: auth.admin.userId,
      createdAt: new Date().toISOString(),
    })
    .returning({
      id: mediaAssets.id,
      r2Key: mediaAssets.r2Key,
      publicUrl: mediaAssets.publicUrl,
      mimeType: mediaAssets.mimeType,
      byteSize: mediaAssets.byteSize,
      altId: mediaAssets.altId,
      altEn: mediaAssets.altEn,
      createdAt: mediaAssets.createdAt,
    });

  await recordAuditLog(db, {
    actorUserId: auth.admin.userId,
    action: 'UPLOAD_MEDIA',
    entityType: 'media',
    entityId: inserted[0].id,
    diff: { key, kind, mime: validation.rule.mime, bytes: bytes.byteLength, storage: r2 ? 'r2' : 'd1-inline' },
    ipHash: auth.ipHash,
  });

  return NextResponse.json({ ok: true, media: inserted[0] }, { status: 201 });
}

export async function DELETE(req: Request) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'media:delete');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get('id'));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: { code: 'BAD_ID', message: 'Invalid media id' } }, { status: 400 });
  }

  const asset = await db.select().from(mediaAssets).where(eq(mediaAssets.id, id)).get();
  if (!asset) return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Not found' } }, { status: 404 });

  const r2 = await getR2Bucket();
  if (r2) {
    await r2.delete(asset.r2Key);
  }
  await db.delete(mediaAssets).where(eq(mediaAssets.id, id));
  await recordAuditLog(db, {
    actorUserId: auth.admin.userId,
    action: 'DELETE_MEDIA',
    entityType: 'media',
    entityId: id,
    ipHash: auth.ipHash,
  });

  return NextResponse.json({ ok: true });
}
