import { NextResponse } from 'next/server';
import { getDb, getR2Bucket } from '@/db/client';
import { mediaAssets } from '@/db/schema';
import { recordAuditLog, requireAdminApi } from '@/lib/security/auth';
import { sha256Hex } from '@/lib/security/crypto';
import { validateUploadFile } from '@/lib/security/upload';

const CLOUDFLARE_CONTEXT_SYMBOL = Symbol.for('__cloudflare-context__');
const DEFAULT_GH_REPO = 'tanilink/webku';
const DEFAULT_GH_TAG = 'app-binaries';

function formatSizeLabel(filename: string, bytes: number): string {
  const ext = filename.split('.').pop()?.toUpperCase() || 'FILE';
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB ${ext}`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB ${ext}`;
}

async function uploadToGitHubRelease(opts: {
  token: string;
  repo: string;
  tag: string;
  assetName: string;
  mimeType: string;
  arrayBuffer: ArrayBuffer;
}): Promise<string> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${opts.token}`,
    Accept: 'application/vnd.github+json',
    'User-Agent': 'AnsorStudio-CMS/2.0',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  let releaseId: number | null = null;
  const tagRes = await fetch(`https://api.github.com/repos/${opts.repo}/releases/tags/${encodeURIComponent(opts.tag)}`, {
    headers,
  });

  if (tagRes.ok) {
    const rel = (await tagRes.json()) as { id: number };
    releaseId = rel.id;
  } else if (tagRes.status === 404) {
    const createRes = await fetch(`https://api.github.com/repos/${opts.repo}/releases`, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tag_name: opts.tag,
        name: 'Ansor Studio App Binaries',
        body: 'Binary APK & document downloads managed directly through Ansor Studio Admin CMS.',
        draft: false,
        prerelease: false,
      }),
    });
    if (!createRes.ok) {
      const errText = await createRes.text().catch(() => '');
      throw new Error(`Gagal membuat GitHub Release (${createRes.status}): ${errText.slice(0, 140)}`);
    }
    const created = (await createRes.json()) as { id: number };
    releaseId = created.id;
  } else {
    const errText = await tagRes.text().catch(() => '');
    throw new Error(`Gagal mengakses GitHub Releases (${tagRes.status}): ${errText.slice(0, 140)}`);
  }

  const uploadRes = await fetch(
    `https://uploads.github.com/repos/${opts.repo}/releases/${releaseId}/assets?name=${encodeURIComponent(opts.assetName)}`,
    {
      method: 'POST',
      headers: {
        ...headers,
        'Content-Type': opts.mimeType || 'application/octet-stream',
      },
      body: opts.arrayBuffer,
    },
  );

  if (!uploadRes.ok) {
    const errText = await uploadRes.text().catch(() => '');
    throw new Error(`Gagal mengunggah asset ke GitHub Release (${uploadRes.status}): ${errText.slice(0, 160)}`);
  }

  const uploaded = (await uploadRes.json()) as { browser_download_url?: string };
  if (!uploaded.browser_download_url) {
    throw new Error('GitHub Release tidak mengembalikan URL download.');
  }
  return uploaded.browser_download_url;
}

export async function POST(req: Request) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'media:upload');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }

  const r2 = await getR2Bucket();
  const isCloudflareWorker = Boolean((globalThis as Record<symbol, unknown>)[CLOUDFLARE_CONTEXT_SYMBOL]);
  const contentLength = Number(req.headers.get('content-length') || '0');
  const WORKER_SAFE_BINARY_BYTES = 15 * 1024 * 1024;
  if (isCloudflareWorker && !r2 && Number.isFinite(contentLength) && contentLength > WORKER_SAFE_BINARY_BYTES) {
    return NextResponse.json(
      {
        error: {
          code: 'WORKER_PAYLOAD_LIMIT',
          message:
            'Ukuran file melebihi batas aman memori Cloudflare Worker (15 MB) karena R2 belum aktif. Upload APK ke Google Drive lalu tempel link bagikan di kolom URL Download (otomatis terkonversi ke Direct Download).',
        },
      },
      { status: 413 },
    );
  }

  let fileName = '';
  let claimedMime = 'application/octet-stream';
  let arrayBuffer: ArrayBuffer;

  const contentType = req.headers.get('content-type') || '';
  if (contentType.includes('multipart/form-data')) {
    const formData = await req.formData().catch(() => null);
    const file = formData?.get('file');
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: { code: 'VALIDATION_ERROR', message: 'File aplikasi wajib dipilih.' } }, { status: 400 });
    }
    fileName = file.name;
    claimedMime = file.type || claimedMime;
    arrayBuffer = await file.arrayBuffer();
  } else {
    const rawHeaderName = req.headers.get('x-file-name') || '';
    if (!rawHeaderName) {
      return NextResponse.json({ error: { code: 'VALIDATION_ERROR', message: 'Header x-file-name wajib diisi.' } }, { status: 400 });
    }
    fileName = decodeURIComponent(rawHeaderName);
    claimedMime = req.headers.get('x-file-mime') || claimedMime;
    arrayBuffer = await req.arrayBuffer();
  }

  const bytes = new Uint8Array(arrayBuffer);
  if (isCloudflareWorker && !r2 && bytes.byteLength > WORKER_SAFE_BINARY_BYTES) {
    return NextResponse.json(
      {
        error: {
          code: 'WORKER_PAYLOAD_LIMIT',
          message:
            'Ukuran file melebihi batas aman memori Cloudflare Worker (15 MB). Gunakan Google Drive / Dropbox lalu tempel link bagikannya di kolom URL Download.',
        },
      },
      { status: 413 },
    );
  }
  const validation = validateUploadFile(fileName, claimedMime, bytes);
  if (!validation.ok) {
    return NextResponse.json({ error: { code: 'INVALID_FILE', message: validation.error } }, { status: 400 });
  }

  const assetFileName = `${Date.now()}-${validation.safeFilename}`;
  const key = `apps/${assetFileName}`;
  const hash = await sha256Hex(bytes);
  let publicUrl = `/api/v1/media/${key}`;
  let storageBackend = 'local';

  if (r2) {
    await r2.put(key, arrayBuffer, {
      httpMetadata: { contentType: validation.rule.mime },
    });
    storageBackend = 'r2';
  } else if (process.env.GITHUB_ASSETS_TOKEN) {
    try {
      publicUrl = await uploadToGitHubRelease({
        token: process.env.GITHUB_ASSETS_TOKEN,
        repo: process.env.GITHUB_ASSETS_REPO || DEFAULT_GH_REPO,
        tag: process.env.GITHUB_ASSETS_TAG || DEFAULT_GH_TAG,
        assetName: assetFileName,
        mimeType: validation.rule.mime,
        arrayBuffer,
      });
      storageBackend = 'github-release';
    } catch (err) {
      return NextResponse.json(
        { error: { code: 'GITHUB_UPLOAD_FAILED', message: (err as Error).message } },
        { status: 502 },
      );
    }
  } else {
    const isCloudflareWorker = Boolean((globalThis as Record<symbol, unknown>)[CLOUDFLARE_CONTEXT_SYMBOL]);
    if (isCloudflareWorker) {
      return NextResponse.json(
        {
          error: {
            code: 'STORAGE_UNAVAILABLE',
            message:
              'Upload APK langsung di Production membutuhkan Cloudflare R2 atau secret GITHUB_ASSETS_TOKEN pada Worker. Untuk sementara Anda tetap bisa memilih APK di folder /public/apk atau menempelkan link GitHub Release.',
          },
        },
        { status: 503 },
      );
    }
    const fs = await import('fs/promises');
    const path = await import('path');
    const targetPath = path.join(process.cwd(), '.wrangler', 'local-r2', key);
    await fs.mkdir(path.dirname(targetPath), { recursive: true });
    await fs.writeFile(targetPath, bytes);
  }

  const inserted = await db
    .insert(mediaAssets)
    .values({
      r2Key: key,
      publicUrl,
      mimeType: validation.rule.mime,
      byteSize: bytes.byteLength,
      altId: validation.safeFilename,
      altEn: validation.safeFilename,
      sha256: hash,
      uploadedBy: auth.admin.userId,
      createdAt: new Date().toISOString(),
    })
    .returning({
      id: mediaAssets.id,
      r2Key: mediaAssets.r2Key,
      publicUrl: mediaAssets.publicUrl,
      mimeType: mediaAssets.mimeType,
      byteSize: mediaAssets.byteSize,
    });

  await recordAuditLog(db, {
    actorUserId: auth.admin.userId,
    action: 'UPLOAD_APP_BINARY',
    entityType: 'media',
    entityId: inserted[0].id,
    diff: { key, storage: storageBackend, bytes: bytes.byteLength },
    ipHash: auth.ipHash,
  });

  return NextResponse.json(
    {
      ok: true,
      storage: storageBackend,
      sizeLabel: formatSizeLabel(validation.safeFilename, bytes.byteLength),
      media: inserted[0],
    },
    { status: 201 },
  );
}
