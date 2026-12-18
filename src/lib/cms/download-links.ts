export type CloudProvider =
  | 'google-drive'
  | 'dropbox'
  | 'github-raw'
  | 'github-release'
  | 'onedrive'
  | 'local'
  | 'external'
  | 'none';

export interface ConvertedDownloadLink {
  url: string;
  provider: CloudProvider;
  label: string;
  converted: boolean;
  hint?: string;
}

/**
 * Converts share/preview links from Google Drive, Dropbox, GitHub blob, or OneDrive
 * into direct-download URLs suitable for one-click APK/PDF/EPUB buttons.
 * Idempotent: calling it on an already-converted URL returns it unchanged with converted=false.
 */
export function convertCloudDownloadUrl(rawInput: string): ConvertedDownloadLink {
  const trimmed = (rawInput || '').trim();
  if (!trimmed) {
    return { url: '', provider: 'none', label: 'Belum ada link', converted: false };
  }

  if (trimmed.startsWith('/')) {
    return { url: trimmed, provider: 'local', label: 'File Lokal / Server (/public)', converted: false };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { url: trimmed, provider: 'external', label: 'URL belum valid (awali https:// atau /)', converted: false };
  }

  const host = parsed.hostname.toLowerCase();

  // 1. Google Drive -> drive.usercontent.google.com/download?id=...&export=download&confirm=t
  if (host === 'drive.google.com' || host === 'drive.usercontent.google.com') {
    let fileId = parsed.searchParams.get('id') || '';
    if (!fileId) {
      const pathMatch = parsed.pathname.match(/\/(?:file\/d|d|uc)\/([a-zA-Z0-9_-]{10,})/);
      if (pathMatch?.[1]) fileId = pathMatch[1];
    }
    if (fileId && /^[a-zA-Z0-9_-]{10,}$/.test(fileId)) {
      const directUrl = `https://drive.usercontent.google.com/download?id=${encodeURIComponent(fileId)}&export=download&confirm=t`;
      return {
        url: directUrl,
        provider: 'google-drive',
        label: 'Google Drive (Direct Download)',
        converted: directUrl !== trimmed,
        hint: 'Pastikan akses file di Google Drive diatur ke "Siapa saja yang memiliki link / Anyone with the link".',
      };
    }
    return {
      url: trimmed,
      provider: 'google-drive',
      label: 'Google Drive (ID file belum terbaca)',
      converted: false,
      hint: 'Salin link file Google Drive seperti https://drive.google.com/file/d/FILE_ID/view',
    };
  }

  // 2. Dropbox -> force dl=1
  if (host.endsWith('dropbox.com') || host === 'dl.dropboxusercontent.com') {
    const nextUrl = new URL(parsed.toString());
    if (host.endsWith('dropbox.com')) {
      nextUrl.searchParams.set('dl', '1');
    }
    const directUrl = nextUrl.toString();
    return {
      url: directUrl,
      provider: 'dropbox',
      label: 'Dropbox (Direct Download)',
      converted: directUrl !== trimmed,
    };
  }

  // 3. GitHub blob -> raw download
  if (host === 'github.com') {
    if (parsed.pathname.includes('/releases/download/')) {
      return {
        url: trimmed,
        provider: 'github-release',
        label: 'GitHub Releases CDN',
        converted: false,
      };
    }
    if (parsed.pathname.includes('/blob/')) {
      const nextUrl = new URL(parsed.toString());
      nextUrl.pathname = parsed.pathname.replace('/blob/', '/raw/');
      const directUrl = nextUrl.toString();
      return {
        url: directUrl,
        provider: 'github-raw',
        label: 'GitHub Raw Download',
        converted: directUrl !== trimmed,
      };
    }
  }

  // 4. OneDrive -> download=1
  if (host === 'onedrive.live.com' || host === '1drv.ms') {
    if (host === 'onedrive.live.com') {
      const nextUrl = new URL(parsed.toString());
      nextUrl.searchParams.set('download', '1');
      const directUrl = nextUrl.toString();
      return {
        url: directUrl,
        provider: 'onedrive',
        label: 'OneDrive Direct Download',
        converted: directUrl !== trimmed,
      };
    }
    return {
      url: trimmed,
      provider: 'onedrive',
      label: 'OneDrive Shortlink',
      converted: false,
    };
  }

  return {
    url: trimmed,
    provider: 'external',
    label: 'Link Download Eksternal',
    converted: false,
  };
}
