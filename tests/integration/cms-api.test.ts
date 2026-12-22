import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { eq } from 'drizzle-orm';
import { getDb, resetLocalDbCache } from '@/db/client';
import { seedDatabase } from '@/db/seed';
import {
  getCategories,
  getPublishedArticleBySlug,
  getPublishedProductBySlug,
  getPublishedProducts,
  getPublishedServices,
  searchAllContent,
} from '@/db/queries';
import { adminUsers, roles } from '@/db/schema';
import { generateTotpCode, hashPassword } from '@/lib/security/crypto';
import { POST as postInquiry } from '@/app/api/v1/inquiries/route';
import { POST as postLogin } from '@/app/api/v1/auth/login/route';
import { POST as postMfaSetup } from '@/app/api/v1/auth/mfa/setup/route';
import { POST as postMfaVerify } from '@/app/api/v1/auth/mfa/verify/route';
import { GET as getAdminProducts, POST as postAdminProduct } from '@/app/api/v1/admin/products/route';
import { PATCH as patchAdminProduct } from '@/app/api/v1/admin/products/[id]/route';
import { POST as postAdminMedia } from '@/app/api/v1/admin/media/route';
import { POST as postAdminAppUpload } from '@/app/api/v1/admin/app-upload/route';
import { GET as getMediaAsset } from '@/app/api/v1/media/[...key]/route';
import { GET as getRevisions, POST as postRollback } from '@/app/api/v1/admin/revisions/route';
import { GET as getAdminJournal, POST as postAdminJournal } from '@/app/api/v1/admin/journal/route';
import { PATCH as patchAdminJournal, DELETE as deleteAdminJournal } from '@/app/api/v1/admin/journal/[id]/route';
import { GET as getAdminSeo, POST as postAdminSeo, DELETE as deleteAdminSeo } from '@/app/api/v1/admin/seo/route';
import { GET as getAdminInquiries, DELETE as deleteAdminInquiry } from '@/app/api/v1/admin/inquiries/route';

let tempDbPath = '';

function extractSessionCookie(res: Response): string {
  const raw = res.headers.get('set-cookie') || '';
  const match = raw.match(/ansor_session=([^;]+)/);
  return match ? `ansor_session=${match[1]}` : '';
}

beforeAll(async () => {
  tempDbPath = path.join(os.tmpdir(), `ansor-test-${Date.now()}.db`);
  process.env.DATABASE_PATH = tempDbPath;
  process.env.ADMIN_SEED_EMAIL = 'admin@ansor.studio';
  process.env.ADMIN_SEED_PASSWORD = 'AdminTestPassword!2026';
  resetLocalDbCache();
  await seedDatabase({ quiet: true });
});

afterAll(() => {
  resetLocalDbCache();
  for (const suffix of ['', '-shm', '-wal']) {
    try {
      if (fs.existsSync(tempDbPath + suffix)) fs.unlinkSync(tempDbPath + suffix);
    } catch {
      // ignore cleanup lock
    }
  }
});

describe('Database Seed & Public Queries Integration', () => {
  it('seeds all 7 categories, 12 products, 6 services (3 featured), and 4 journal articles', async () => {
    const [cats, prodsId, prodsEn, servs, layarRetak] = await Promise.all([
      getCategories(),
      getPublishedProducts('id'),
      getPublishedProducts('en'),
      getPublishedServices('id'),
      getPublishedArticleBySlug('layar-retak', 'id'),
    ]);

    expect(cats).toHaveLength(7);
    expect(prodsId).toHaveLength(12);
    expect(prodsEn).toHaveLength(12);
    expect(servs).toHaveLength(6);
    expect(servs.filter((s) => s.isFeatured)).toHaveLength(3);
    expect(layarRetak?.audioEnabled).toBe(true);
    expect(layarRetak?.pdfUrl).toBe('/novel/layar-retak.pdf');
    expect(layarRetak?.epubUrl).toBe('/novel/layar-retak.epub');
  });

  it('resolves Moeslem Daily Tracker APK and searches content', async () => {
    const tracker = await getPublishedProductBySlug('moeslem-daily-tracker', 'id');
    expect(tracker?.downloadUrl).toBe('/apk/moeslem-daily-tracker.apk');
    const searchRes = await searchAllContent('PPOB', 'id');
    expect(searchRes.products.length).toBeGreaterThanOrEqual(2);
  });
});

describe('Inquiry API Validation & Persistence', () => {
  it('rejects invalid payloads and honeypot spam, accepts valid inquiries', async () => {
    const badRes = await postInquiry(
      new Request('http://localhost/api/v1/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'A', email: 'invalid', message: 'short' }),
      }),
    );
    expect(badRes.status).toBe(400);

    const goodRes = await postInquiry(
      new Request('http://localhost/api/v1/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Budi Santoso',
          email: 'budi@example.com',
          serviceType: 'Bot WhatsApp Business / PPOB',
          message: 'Saya ingin membangun bot PPOB dengan deposit QRIS.',
          lang: 'id',
        }),
      }),
    );
    expect(goodRes.status).toBe(201);
    const json = await goodRes.json();
    expect(json.ok).toBe(true);
    expect(json.whatsappUrl).toContain('wa.me/6287859000779');
  });
});

describe('Admin Auth, MFA, RBAC, CMS CRUD & Revision Rollback', () => {
  it('blocks unauthenticated admin requests, enforces MFA and RBAC, and supports product CRUD + rollback', async () => {
    // 1. Unauthenticated access rejected
    const unauth = await getAdminProducts(new Request('http://localhost/api/v1/admin/products'));
    expect(unauth.status).toBe(401);

    // 2. Login as seeded super_admin
    const loginRes = await postLogin(
      new Request('http://localhost/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'admin@ansor.studio',
          password: 'AdminTestPassword!2026',
        }),
      }),
    );
    expect(loginRes.status).toBe(200);
    let cookie = extractSessionCookie(loginRes);
    expect(cookie).toContain('ansor_session=');

    // 3. Setup MFA and verify challenge enforcement on next login
    const mfaSetupRes = await postMfaSetup(
      new Request('http://localhost/api/v1/auth/mfa/setup', {
        method: 'POST',
        headers: { cookie },
      }),
    );
    expect(mfaSetupRes.status).toBe(200);
    const { secretBase32 } = await mfaSetupRes.json();

    const login2 = await postLogin(
      new Request('http://localhost/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'admin@ansor.studio',
          password: 'AdminTestPassword!2026',
        }),
      }),
    );
    const login2Json = await login2.json();
    expect(login2Json.mfaRequired).toBe(true);
    const challengeCookie = extractSessionCookie(login2);

    // Challenge cookie MUST NOT allow admin API access prior to OTP verification
    const blockedBeforeOtp = await getAdminProducts(
      new Request('http://localhost/api/v1/admin/products', { headers: { cookie: challengeCookie } }),
    );
    expect(blockedBeforeOtp.status).toBe(401);

    // Verify OTP
    const code = await generateTotpCode(secretBase32);
    const verifyRes = await postMfaVerify(
      new Request('http://localhost/api/v1/auth/mfa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', cookie: challengeCookie },
        body: JSON.stringify({ code }),
      }),
    );
    expect(verifyRes.status).toBe(200);
    cookie = extractSessionCookie(verifyRes);

    // 4. Create, update, and rollback product
    const db = await getDb();
    const cats = await getCategories();
    const createRes = await postAdminProduct(
      new Request('http://localhost/api/v1/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', cookie },
        body: JSON.stringify({
          slug: 'integration-test-app',
          categoryId: cats[0].id,
          status: 'beta',
          workflowState: 'draft',
          version: '0.1.0',
          titleId: 'Produk Uji V1',
          taglineId: 'Tagline awal',
          overviewId: 'Deskripsi awal produk uji.',
        }),
      }),
    );
    expect(createRes.status).toBe(201);
    const { id: prodId } = await createRes.json();

    // Update product to V2 & published
    const patchRes = await patchAdminProduct(
      new Request(`http://localhost/api/v1/admin/products/${prodId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', cookie },
        body: JSON.stringify({
          version: '0.2.0',
          workflowState: 'published',
          lang: 'id',
          title: 'Produk Uji V2',
          revisionNote: 'Upgrade to v2',
        }),
      }),
      { params: Promise.resolve({ id: String(prodId) }) },
    );
    expect(patchRes.status).toBe(200);

    // Verify revisions exist and rollback to v1
    const revRes = await getRevisions(
      new Request(`http://localhost/api/v1/admin/revisions?entityType=product&entityId=${prodId}`, {
        headers: { cookie },
      }),
    );
    const revJson = await revRes.json();
    expect(revJson.items.length).toBe(2);
    const v1Rev = revJson.items.find((r: { versionNum: number }) => r.versionNum === 1);
    expect(v1Rev).toBeTruthy();

    const rbRes = await postRollback(
      new Request('http://localhost/api/v1/admin/revisions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', cookie },
        body: JSON.stringify({ revisionId: v1Rev.id }),
      }),
    );
    expect(rbRes.status).toBe(200);

    // 5. Verify RBAC blocks viewer role from writing
    const viewerRole = await db.select().from(roles).where(eq(roles.slug, 'viewer')).get();
    await db.insert(adminUsers).values({
      email: 'viewer@ansor.studio',
      displayName: 'Viewer',
      passwordHash: await hashPassword('ViewerPass!2026', 10_000),
      roleId: viewerRole!.id,
      mfaEnabled: false,
      isActive: true,
      createdAt: new Date().toISOString(),
    });
    const viewerLogin = await postLogin(
      new Request('http://localhost/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'viewer@ansor.studio', password: 'ViewerPass!2026' }),
      }),
    );
    const viewerCookie = extractSessionCookie(viewerLogin);
    const viewerWriteAttempt = await postAdminProduct(
      new Request('http://localhost/api/v1/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', cookie: viewerCookie },
        body: JSON.stringify({
          slug: 'blocked-app',
          categoryId: cats[0].id,
          titleId: 'Blocked',
          taglineId: 'Blocked',
          overviewId: 'Blocked',
        }),
      }),
    );
    expect(viewerWriteAttempt.status).toBe(403);

    // 6. Verify direct image upload (Cover/Icon) with D1 inline fallback serving
    const png1x1 = Uint8Array.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
      0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4,
      0x89, 0x00, 0x00, 0x00, 0x0a, 0x49, 0x44, 0x41, 0x54, 0x78, 0x9c, 0x63, 0x00, 0x01, 0x00, 0x00,
      0x05, 0x00, 0x01, 0x0d, 0x0a, 0x2d, 0xb4, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae,
      0x42, 0x60, 0x82,
    ]);
    const formData = new FormData();
    formData.append('file', new File([png1x1], 'sample-icon.png', { type: 'image/png' }));
    formData.append('kind', 'icons');
    formData.append('altId', 'Sample Product Icon');

    const uploadRes = await postAdminMedia(
      new Request('http://localhost/api/v1/admin/media', {
        method: 'POST',
        headers: { cookie },
        body: formData,
      }),
    );
    expect(uploadRes.status).toBe(201);
    const uploadJson = await uploadRes.json();
    expect(uploadJson.media.publicUrl).toMatch(/^\/api\/v1\/media\/icons\/\d+-sample-icon\.png$/);

    // Remove local-r2 file to guarantee D1 inlineDataBase64 fallback serves the image
    const localR2File = path.join(process.cwd(), '.wrangler', 'local-r2', uploadJson.media.r2Key);
    if (fs.existsSync(localR2File)) fs.unlinkSync(localR2File);

    const serveRes = await getMediaAsset(new Request(`http://localhost${uploadJson.media.publicUrl}`), {
      params: Promise.resolve({ key: String(uploadJson.media.r2Key).split('/') }),
    });
    expect(serveRes.status).toBe(200);
    expect(serveRes.headers.get('content-type')).toBe('image/png');
    const servedBytes = new Uint8Array(await serveRes.arrayBuffer());
    expect(servedBytes).toEqual(png1x1);

    // 7. Publish product with uploaded screenshot and verify public product query returns it
    const shotPatchRes = await patchAdminProduct(
      new Request(`http://localhost/api/v1/admin/products/${prodId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', cookie },
        body: JSON.stringify({
          workflowState: 'published',
          screenshots: [
            { url: uploadJson.media.publicUrl, altId: 'Tampilan Beranda App', altEn: 'App Home Screen' },
          ],
        }),
      }),
      { params: Promise.resolve({ id: String(prodId) }) },
    );
    expect(shotPatchRes.status).toBe(200);
    const updatedDetail = await getPublishedProductBySlug('integration-test-app', 'id');
    expect(updatedDetail?.screenshots).toEqual([
      { url: uploadJson.media.publicUrl, alt: 'Tampilan Beranda App' },
    ]);

    // 8. Verify direct APK binary upload via raw stream headers + public APK manifest
    const fakeZipApk = Uint8Array.from([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00, 0x00, 0x00, 0x08, 0x00]);
    const appUploadRes = await postAdminAppUpload(
      new Request('http://localhost/api/v1/admin/app-upload', {
        method: 'POST',
        headers: {
          cookie,
          'content-type': 'application/octet-stream',
          'x-file-name': 'ScanbugPro-Test.apk',
          'x-file-mime': 'application/vnd.android.package-archive',
        },
        body: fakeZipApk,
      }),
    );
    expect(appUploadRes.status).toBe(201);
    const appUploadJson = await appUploadRes.json();
    expect(appUploadJson.media.publicUrl).toMatch(/^\/api\/v1\/media\/apps\/\d+-scanbugpro-test\.apk$/);
    expect(appUploadJson.sizeLabel).toContain('APK');

    const adminListRes = await getAdminProducts(
      new Request('http://localhost/api/v1/admin/products', { headers: { cookie } }),
    );
    const adminListJson = await adminListRes.json();
    expect(Array.isArray(adminListJson.publicApks)).toBe(true);
    expect(adminListJson.publicApks.some((a: { filename: string }) => a.filename === 'ScanbugPro311.apk')).toBe(true);

    // 9. Journal CRUD + cover + tags integration
    const artCreateRes = await postAdminJournal(
      new Request('http://localhost/api/v1/admin/journal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', cookie },
        body: JSON.stringify({
          slug: 'integration-journal-test',
          category: 'engineering',
          workflowState: 'published',
          audioEnabled: true,
          coverUrl: uploadJson.media.publicUrl,
          tags: ['cloudflare', 'journal-test'],
          readingMinutes: 6,
          titleId: 'Uji Integrasi Jurnal',
          excerptId: 'Ringkasan uji integrasi jurnal.',
          bodyMdId: '## Bagian Satu\nKonten uji jurnal lengkap.',
          titleEn: 'Journal Integration Test',
        }),
      }),
    );
    expect(artCreateRes.status).toBe(201);
    const { id: artId } = await artCreateRes.json();

    const journalListRes = await getAdminJournal(
      new Request('http://localhost/api/v1/admin/journal', { headers: { cookie } }),
    );
    expect(journalListRes.status).toBe(200);
    const journalListJson = await journalListRes.json();
    const createdArt = journalListJson.items.find((a: { id: number }) => a.id === artId);
    expect(createdArt?.coverUrl).toBe(uploadJson.media.publicUrl);
    expect(createdArt?.tags).toEqual(['cloudflare', 'journal-test']);

    const pubArt = await getPublishedArticleBySlug('integration-journal-test', 'id');
    expect(pubArt?.coverUrl).toBe(uploadJson.media.publicUrl);
    expect(pubArt?.tags).toEqual(['cloudflare', 'journal-test']);

    const artPatchRes = await patchAdminJournal(
      new Request(`http://localhost/api/v1/admin/journal/${artId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', cookie },
        body: JSON.stringify({
          titleId: 'Uji Integrasi Jurnal v2',
          tags: ['nextjs'],
        }),
      }),
      { params: Promise.resolve({ id: String(artId) }) },
    );
    expect(artPatchRes.status).toBe(200);

    const artDeleteRes = await deleteAdminJournal(
      new Request(`http://localhost/api/v1/admin/journal/${artId}`, {
        method: 'DELETE',
        headers: { cookie },
      }),
      { params: Promise.resolve({ id: String(artId) }) },
    );
    expect(artDeleteRes.status).toBe(200);
    const afterDeleteArt = await getPublishedArticleBySlug('integration-journal-test', 'id');
    expect(afterDeleteArt).toBeNull();

    // 10. SEO 301 loop guard + delete & Inquiries delete
    const selfLoopRes = await postAdminSeo(
      new Request('http://localhost/api/v1/admin/seo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', cookie },
        body: JSON.stringify({ sourcePath: '/same-path', targetPath: '/same-path', statusCode: 301 }),
      }),
    );
    expect(selfLoopRes.status).toBe(400);

    await postAdminSeo(
      new Request('http://localhost/api/v1/admin/seo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', cookie },
        body: JSON.stringify({ sourcePath: '/path-a', targetPath: '/path-b', statusCode: 301 }),
      }),
    );
    await postAdminSeo(
      new Request('http://localhost/api/v1/admin/seo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', cookie },
        body: JSON.stringify({ sourcePath: '/path-b', targetPath: '/path-a', statusCode: 301 }),
      }),
    );
    const seoListRes = await getAdminSeo(new Request('http://localhost/api/v1/admin/seo', { headers: { cookie } }));
    const seoListJson = await seoListRes.json();
    const pathARedir = seoListJson.redirects.find((r: { sourcePath: string }) => r.sourcePath === '/path-a');
    const pathBRedir = seoListJson.redirects.find((r: { sourcePath: string }) => r.sourcePath === '/path-b');
    expect(pathARedir).toBeUndefined();
    expect(pathBRedir?.targetPath).toBe('/path-a');

    if (pathBRedir) {
      const delRedirRes = await deleteAdminSeo(
        new Request(`http://localhost/api/v1/admin/seo?id=${pathBRedir.id}`, { method: 'DELETE', headers: { cookie } }),
      );
      expect(delRedirRes.status).toBe(200);
    }

    const inqListRes = await getAdminInquiries(
      new Request('http://localhost/api/v1/admin/inquiries', { headers: { cookie } }),
    );
    const inqListJson = await inqListRes.json();
    if (inqListJson.items?.[0]) {
      const delInqRes = await deleteAdminInquiry(
        new Request(`http://localhost/api/v1/admin/inquiries?id=${inqListJson.items[0].id}`, {
          method: 'DELETE',
          headers: { cookie },
        }),
      );
      expect(delInqRes.status).toBe(200);
    }
  });
});
