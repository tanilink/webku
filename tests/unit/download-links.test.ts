import { describe, expect, it } from 'vitest';
import { convertCloudDownloadUrl } from '@/lib/cms/download-links';

describe('Cloud Direct-Download URL Converter (Skema B)', () => {
  it('converts Google Drive /file/d/ID/view and /open?id=ID links to direct download URLs', () => {
    const shareRes = convertCloudDownloadUrl('https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz123/view?usp=sharing');
    expect(shareRes.provider).toBe('google-drive');
    expect(shareRes.converted).toBe(true);
    expect(shareRes.url).toBe('https://drive.usercontent.google.com/download?id=1AbCdEfGhIjKlMnOpQrStUvWxYz123&export=download&confirm=t');

    const openRes = convertCloudDownloadUrl('https://drive.google.com/open?id=1AbCdEfGhIjKlMnOpQrStUvWxYz123');
    expect(openRes.converted).toBe(true);
    expect(openRes.url).toBe('https://drive.usercontent.google.com/download?id=1AbCdEfGhIjKlMnOpQrStUvWxYz123&export=download&confirm=t');

    // Idempotent when already converted
    const secondPass = convertCloudDownloadUrl(shareRes.url);
    expect(secondPass.converted).toBe(false);
    expect(secondPass.url).toBe(shareRes.url);
  });

  it('forces dl=1 on Dropbox share URLs and /raw/ on GitHub blob URLs', () => {
    const dbx = convertCloudDownloadUrl('https://www.dropbox.com/scl/fi/abc123/DrinkCafe.apk?rlkey=xyz999&dl=0');
    expect(dbx.provider).toBe('dropbox');
    expect(dbx.converted).toBe(true);
    expect(dbx.url).toContain('dl=1');
    expect(dbx.url).toContain('rlkey=xyz999');

    const ghBlob = convertCloudDownloadUrl('https://github.com/tanilink/webku/blob/main/public/apk/Markaz%20Laundry.apk');
    expect(ghBlob.provider).toBe('github-raw');
    expect(ghBlob.converted).toBe(true);
    expect(ghBlob.url).toBe('https://github.com/tanilink/webku/raw/main/public/apk/Markaz%20Laundry.apk');
  });

  it('preserves local paths and GitHub Release download URLs cleanly', () => {
    const localRes = convertCloudDownloadUrl('/apk/DrinkCafe.apk');
    expect(localRes.provider).toBe('local');
    expect(localRes.converted).toBe(false);
    expect(localRes.url).toBe('/apk/DrinkCafe.apk');

    const relRes = convertCloudDownloadUrl('https://github.com/tanilink/webku/releases/download/app-binaries/DrinkCafe.apk');
    expect(relRes.provider).toBe('github-release');
    expect(relRes.converted).toBe(false);
  });
});
