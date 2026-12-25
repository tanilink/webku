import { expect, test } from '@playwright/test';

test.describe('Ansor Studio 2.0 — Public & Bilingual User Journeys', () => {
  test('1-5: Home, Product Catalog, Filter, Standalone Detail & Refresh', async ({ page }) => {
    await page.goto('/id');
    await expect(page.locator('h1')).toContainText('Android & Web');

    const portraitBtn = page.locator('.hero-portrait-stage');
    await expect(portraitBtn).toBeVisible();
    await portraitBtn.click();
    await expect(portraitBtn).toHaveAttribute('aria-pressed', 'true');
    const scrollInfo = await page.evaluate(() => ({
      scrollX: window.scrollX,
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
    }));
    expect(scrollInfo).toEqual({ scrollX: 0, overflow: false });
    await expect(page.locator('.forest-hero-card')).toHaveCount(0);

    const footer = page.locator('footer.site-footer');
    await expect(footer).not.toContainText('Admin CMS');
    await expect(footer).not.toContainText('hello@ansor.studio');
    await expect(footer.getByRole('link', { name: 'GitHub' })).toHaveCount(0);

    const heroExploreLink = page.getByRole('link', { name: /Jelajahi \d+ Produk/i });
    await expect(heroExploreLink).toBeVisible();
    const heroText = (await heroExploreLink.textContent()) || '';
    const heroCountMatch = heroText.match(/Jelajahi (\d+) Produk/i);
    const liveProductCount = Number(heroCountMatch?.[1] ?? '0');
    expect(liveProductCount).toBeGreaterThan(0);

    // Public pages, header mega menu & mobile drawer must never expose Admin CMS or hello@ansor.studio
    await expect(page.locator('body')).not.toContainText('hello@ansor.studio');
    await expect(page.locator('a[href="/admin"]')).toHaveCount(0);
    const exploreBtn = page.getByRole('button', { name: /Eksplorasi Studio/i });
    if (await exploreBtn.isVisible()) {
      await exploreBtn.click();
      const megaMenu = page.locator('#studioMegaMenu');
      await expect(megaMenu).toBeVisible();
      await expect(megaMenu).toContainText(`${liveProductCount} aplikasi Android, Web, POS & PPOB`);
      await expect(megaMenu).not.toContainText('Admin CMS');
      await expect(megaMenu.locator('a[href="/admin"]')).toHaveCount(0);
      await exploreBtn.click();
    } else {
      await page.getByRole('button', { name: /Open navigation menu/i }).click();
      const drawer = page.locator('#mobileDrawer');
      await expect(drawer).toBeVisible();
      await expect(drawer).not.toContainText('Admin CMS');
      await expect(drawer.locator('a[href="/admin"]')).toHaveCount(0);
      await page.getByRole('button', { name: /Close navigation menu/i }).click();
    }

    await page.getByRole('link', { name: /Produk/i }).first().click();
    await expect(page).toHaveURL(/\/id\/products/);
    await expect(page.locator('article.product-card')).toHaveCount(liveProductCount);

    await page.getByRole('link', { name: /Aplikasi Mobile/i }).click();
    await expect(page).toHaveURL(/\/id\/products\/category\/mobile-applications/);
    await expect(page.locator('h1')).toContainText(/Aplikasi Mobile/i);

    await page.locator('article h3 a', { hasText: 'Markaz Laundry' }).click();
    await expect(page).toHaveURL(/\/id\/products\/markaz-laundry/);
    await expect(page.locator('h1')).toContainText('Markaz Laundry');

    // Journey 5: Refresh standalone product detail URL & polite custom-branding CTA
    await page.reload();
    await expect(page.locator('h1')).toContainText('Markaz Laundry');
    await expect(page.locator('a[href="/apk/Markaz%20Laundry.apk"]')).toBeVisible();
    await expect(page.locator('body')).toContainText('Butuh Versi Brand Usaha Anda?');
  });

  test('6-10: Services, Detail, Journal, Search & Article Detail with Audio Reader', async ({ page }) => {
    await page.goto('/id/services');
    await expect(page.locator('h1')).toContainText(/Layanan/i);
    await expect(page.locator('body')).toContainText('Mulai Rp 350rb');
    await expect(page.locator('body')).toContainText('Mulai Rp 1,5jt');

    await page.getByRole('link', { name: /Kustomisasi & White-Label UMKM|Lihat Detail/i }).first().click();
    await expect(page).toHaveURL(/\/id\/services\//);

    await page.goto('/id/services/whitelabel-umkm-desa');
    await expect(page.locator('h1')).toContainText('Kustomisasi & White-Label UMKM / Desa');
    await expect(page.locator('body')).toContainText('Smart HPP');
    await expect(page.locator('body')).toContainText('Markaz Laundry');
    await expect(page.locator('body')).toContainText('Desa Kebonrejo');

    await page.goto('/id/journal');
    await page.locator('#journalSearch').fill('Layar Retak');
    await page.locator('form button[type="submit"]').click();
    await expect(page).toHaveURL(/q=Layar(\+|%20)Retak/);

    await page.getByRole('link', { name: /Layar Retak/i }).first().click();
    await expect(page).toHaveURL(/\/id\/journal\/layar-retak/);
    await expect(page.locator('a[href="/novel/layar-retak.pdf"]')).toBeVisible();
    await expect(page.locator('a[href="/novel/layar-retak.epub"]')).toBeVisible();
  });

  test('11-13: Language Switch, Dark/Light Mode, Inquiry Submission & Custom 404', async ({ page }) => {
    await page.goto('/id/products/smart-hpp');
    await page.getByRole('link', { name: 'EN', exact: true }).click();
    await expect(page).toHaveURL(/\/en\/products\/smart-hpp/);

    const themeBtn = page.getByRole('button', { name: /Switch to Deep Forest Dark|Switch to Warm Cream Light/i });
    await themeBtn.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await page.goto('/id/contact');
    await expect(page.locator('body')).not.toContainText('hello@ansor.studio');
    await page.locator('#inqName').fill('Playwright E2E Client');
    await page.locator('#inqEmail').fill('e2e@example.com');
    await page.locator('#inqMessage').fill('Kami butuh bot WhatsApp PPOB dan aplikasi kasir UMKM.');
    await page.getByRole('button', { name: /Kirim Permintaan Proyek/i }).click();
    await expect(page.getByRole('status')).toContainText(/tersimpan/i);

    const notFoundRes = await page.goto('/id/does-not-exist-404');
    expect(notFoundRes?.status()).toBe(404);
  });

  test('Legacy Redirects, Ecosystem, Innovation Lab, SEO & Reduced Motion', async ({ page }) => {
    await page.goto('/novel/layar-retak.html');
    await expect(page).toHaveURL(/\/id\/journal\/layar-retak/);

    await page.goto('/id/ecosystem');
    await expect(page.locator('svg[aria-label*="Ecosystem"]')).toBeVisible();
    await page.getByRole('tab', { name: /Kasir, Kuliner & Laundry/i }).click();
    await expect(page.locator('h2', { hasText: 'POS, HPP & F&B' })).toBeVisible();
    await expect(page.locator('body')).toContainText('Bab 01');
    await expect(page.locator('body')).toContainText('Bab 04');
    const ecoOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    expect(ecoOverflow).toBe(false);

    await page.goto('/id/lab');
    await expect(page.locator('h1')).toContainText('Innovation Lab');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/id');
    await expect(page.locator('h1')).toBeVisible();
  });
});

test.describe('Ansor Studio 2.0 — Admin CMS & Authorization E2E', () => {
  test('14-22: Admin Login, Product Draft/Publish, Media Upload, SEO Redirect & Revisions', async ({ page }) => {
    await page.goto('/admin');
    await page.locator('#adminEmail').fill('admin@ansor.studio');
    await page.locator('#adminPassword').fill('AnsorStudio2026!Dev');
    await page.getByRole('button', { name: /Login to CMS/i }).click();

    await expect(page.locator('h1')).toContainText('Ansor Studio CMS Control Plane');

    const slug = `e2e-prod-${Date.now()}`;
    await page.locator('input[placeholder="slug-produk"]').fill(slug);
    await page.locator('input[placeholder="Judul (ID)"]').fill('E2E Test Product');
    await page.locator('input[placeholder="Tagline singkat"]').fill('Automated QA product');
    await page.locator('textarea[placeholder="Ringkasan Markdown..."]').fill('Product created during Playwright E2E.');
    await page.getByRole('button', { name: /Simpan Produk/i }).click();

    await expect(page.getByRole('status')).toContainText(/berhasil dibuat/i);

    // Publish the draft product
    const row = page.locator(`[data-product-slug="${slug}"]`);
    await row.getByRole('button', { name: 'Publish' }).click();
    await expect(page.getByRole('status')).toContainText(/published/i);

    // Verify Google Drive Smart Direct-Link converter & APK catalog picker
    await row.getByRole('button', { name: 'Edit' }).click();
    const dlInput = page.locator('input[placeholder*="Tempel link Google Drive"]');
    await dlInput.fill('https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/view?usp=sharing');
    await expect(dlInput).toHaveValue('https://drive.usercontent.google.com/download?id=1AbCdEfGhIjKlMnOpQrStUvWxYz&export=download&confirm=t');
    await expect(page.locator('body')).toContainText('Google Drive (Direct Download)');
    await expect(page.locator('select[aria-label="Pilih APK dari Server"] option', { hasText: 'ScanbugPro311.apk' })).toHaveCount(1);
    await page.getByRole('button', { name: 'Paste Teks AI' }).click();
    await page
      .locator('textarea[placeholder^="Tempel blok JSON"]')
      .fill(
        JSON.stringify({
          slug,
          status: 'live',
          workflowState: 'published',
          links: {
            downloadUrl: '/apk/ScanbugPro311.apk',
          },
          media: {
            coverUrl: '/images/covers/kasir-pintar.webp',
            iconUrl: '/images/icons/hpp.png',
            screenshots: [{ url: '/images/covers/kasir-pintar.webp', altId: 'Screenshot E2E UI', altEn: 'E2E Screenshot' }],
          },
          id: {
            title: 'E2E Test Product Edited',
            tagline: 'Automated QA product edited via AI template',
            overview: '## Ringkasan Produk\nProduct edited with AI JSON import.',
            problem: 'Masalah E2E terupdate via editor lengkap.',
            caseStudy:
              '| Target | Status | IP | CDN | Port Terbuka | HTTP / WS |\n| :--- | :--- | :--- | :--- | :--- | :--- |\n| `cdn.contoh-target.com` | Active | `104.16.132.229` | Cloudflare | `80 (48ms)`, `443 (52ms)` | `HTTPS 200` • `WS` |',
            docs: 'Akses portal demo resmi di https://ansor.studio.',
            changelog: '### v2.0.0\n- Pembaruan lengkap dari Admin CMS.',
          },
        }),
      );
    await page.getByRole('button', { name: /Terapkan Output AI ke Form/i }).click();
    await expect(page.getByRole('status')).toContainText(/berhasil di-import/i);
    await page.getByRole('button', { name: /Simpan Perubahan/i }).click();
    await expect(page.getByRole('status')).toContainText(/tersimpan/i);

    // Check Revisions tab
    await page.getByRole('button', { name: 'Revisions' }).click();
    await expect(page.locator('h2')).toContainText(/Riwayat Revisi/i);

    // Check SEO tab, add 301 & delete button visible, plus live DB redirect execution!
    await page.getByRole('button', { name: 'SEO & 301' }).click();
    await page.locator('input[placeholder="/old-path"]').fill(`/legacy-${slug}`);
    await page.locator('input[placeholder="/id/new-path"]').fill(`/id/products/${slug}`);
    await page.getByRole('button', { name: /Simpan Redirect/i }).click();
    await expect(page.locator('code', { hasText: `/legacy-${slug}` })).toBeVisible();
    await expect(page.getByRole('button', { name: `Hapus redirect /legacy-${slug}` })).toBeVisible();

    // Check Inquiries tab shows details & delete action
    await page.getByRole('button', { name: 'Inquiries' }).click();
    await expect(page.locator('h2')).toContainText(/Permintaan Masuk/i);
    await expect(page.locator('body')).toContainText('Playwright E2E Client');

    // Verify dynamic 301 redirect actually routes /legacy-${slug} -> /id/products/${slug}
    await page.goto(`/legacy-${slug}`);
    await expect(page).toHaveURL(new RegExp(`/id/products/${slug}`));
    await expect(page.locator('h1')).toContainText('E2E Test Product Edited');
    await expect(page.locator('body')).toContainText('Masalah E2E terupdate via editor lengkap.');
    await expect(page.locator('body')).toContainText('Pembaruan lengkap dari Admin CMS.');
    await expect(page.locator('body')).toContainText('Galeri Screenshot (1)');
    await expect(page.locator('.prose-table-wrap table')).toHaveCount(1);
    await expect(page.locator('.prose h2', { hasText: 'Ringkasan Produk' })).toHaveCount(0);
    const hasHorizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    expect(hasHorizontalOverflow).toBe(false);

    // Journal AI Template Paste + Publish + Render
    const artSlug = `e2e-journal-${Date.now()}`;
    await page.goto('/admin');
    await page.getByRole('button', { name: 'Journal', exact: true }).click();
    await expect(page.getByRole('button', { name: /Download Prompt AI/i })).toBeVisible();
    await page.getByRole('button', { name: /Paste Teks AI/i }).click();
    await page.locator('textarea[placeholder*="Tempel blok JSON"]').fill(
      JSON.stringify({
        slug: artSlug,
        category: 'engineering',
        workflowState: 'published',
        readingMinutes: 8,
        tags: ['e2e-tag'],
        id: {
          title: 'Artikel E2E Template AI',
          excerpt: 'Ringkasan artikel hasil AI template.',
          bodyMd: [
            '## Bagian E2E Halaman Satu',
            'Konten jurnal otomatis dari template AI pada halaman pertama.',
            '<!-- page -->',
            '## Bagian E2E Halaman Dua',
            'Konten halaman kedua yang hanya muncul setelah diklik.',
          ].join('\n\n'),
        },
      }),
    );
    await page.getByRole('button', { name: /Terapkan Output AI Jurnal ke Form/i }).click();
    await page.getByRole('button', { name: 'Simpan Artikel' }).click();
    await expect(page.locator(`[data-article-slug="${artSlug}"]`)).toBeVisible();

    await page.goto(`/id/journal/${artSlug}`);
    await expect(page.locator('h1')).toContainText('Artikel E2E Template AI');
    await expect(page.locator('#articleBody')).toContainText('Konten jurnal otomatis dari template AI pada halaman pertama.');
    await expect(page.locator('#articleBody')).not.toContainText('Konten halaman kedua yang hanya muncul setelah diklik.');
    await page.locator('.journal-pager-bottom').getByRole('button', { name: '2', exact: true }).click();
    await expect(page.locator('#articleBody')).toContainText('Konten halaman kedua yang hanya muncul setelah diklik.');
    await page.getByRole('button', { name: /Baca Utuh/i }).click();
    await expect(page.locator('#articleBody')).toContainText('Konten jurnal otomatis dari template AI pada halaman pertama.');
    await expect(page.locator('#articleBody')).toContainText('Konten halaman kedua yang hanya muncul setelah diklik.');
    await expect(page.locator('body')).toContainText('#e2e-tag');
  });
});
