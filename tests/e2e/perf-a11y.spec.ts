import { expect, test } from '@playwright/test';

const EXPECTED_ORIGIN = new URL(process.env.E2E_BASE_URL || 'http://127.0.0.1:3100').origin;
const ROUTES_TO_MEASURE = ['/id', '/id/products', '/en/products/smart-hpp', '/id/ecosystem', '/id/journal/layar-retak', '/id/services', '/id/contact'];

test.describe('Core Web Vitals & Accessibility Telemetry', () => {
  test.beforeAll(async ({ request }) => {
    await Promise.all([
      request.get('/id'),
      request.get('/en/products/smart-hpp'),
    ]);
  });

  for (const route of ROUTES_TO_MEASURE) {
    test(`Performance & A11y audit for ${route}`, async ({ page }, testInfo) => {
      const pageErrors: string[] = [];
      const failedRequests: string[] = [];

      page.on('pageerror', (err) => pageErrors.push(err.message));
      page.on('response', (res) => {
        if (res.url().startsWith(EXPECTED_ORIGIN) && res.status() >= 400) {
          failedRequests.push(`${res.status()} ${res.url()}`);
        }
      });

      await page.addInitScript(() => {
        const win = window as unknown as {
          __lcp?: number;
          __cls?: number;
        };
        win.__lcp = 0;
        win.__cls = 0;

        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const last = entries[entries.length - 1];
          if (last) win.__lcp = last.startTime;
        }).observe({ type: 'largest-contentful-paint', buffered: true });

        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as Array<PerformanceEntry & { value?: number; hadRecentInput?: boolean }>) {
            if (!entry.hadRecentInput && typeof entry.value === 'number') {
              win.__cls = (win.__cls ?? 0) + entry.value;
            }
          }
        }).observe({ type: 'layout-shift', buffered: true });
      });

      await page.goto(route, { waitUntil: 'load' });
      await page.waitForTimeout(300);

      const metrics = await page.evaluate(() => {
        const win = window as unknown as { __lcp?: number; __cls?: number };
        const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
        const h1Count = document.querySelectorAll('h1').length;
        const imagesWithoutAlt = Array.from(document.querySelectorAll('img')).filter((img) => !img.hasAttribute('alt')).length;
        const horizontalOverflow = document.documentElement.scrollWidth > window.innerWidth + 1;
        const hasSkipLink = Boolean(document.querySelector('a[href="#main-content"]'));
        const hasMainLandmark = Boolean(document.querySelector('main#main-content'));
        const htmlLang = document.documentElement.getAttribute('lang');
        const navShell = document.querySelector('.nav-shell');
        const navRight = navShell ? navShell.getBoundingClientRect().right : 0;
        const navOverflow = navRight > window.innerWidth + 1;

        return {
          lcpMs: Math.round(win.__lcp ?? 0),
          cls: Number((win.__cls ?? 0).toFixed(4)),
          ttfbMs: Math.round(nav?.responseStart ?? 0),
          domContentLoadedMs: Math.round(nav?.domContentLoadedEventEnd ?? 0),
          loadMs: Math.round(nav?.loadEventEnd ?? 0),
          h1Count,
          imagesWithoutAlt,
          horizontalOverflow,
          navOverflow,
          hasSkipLink,
          hasMainLandmark,
          htmlLang,
        };
      });

      console.log(`[CWV:${testInfo.project.name}:${route}] ${JSON.stringify(metrics)}`);

      expect(pageErrors).toEqual([]);
      expect(failedRequests).toEqual([]);
      expect(metrics.h1Count).toBe(1);
      expect(metrics.imagesWithoutAlt).toBe(0);
      expect(metrics.horizontalOverflow).toBe(false);
      expect(metrics.navOverflow).toBe(false);
      expect(metrics.hasSkipLink).toBe(true);
      expect(metrics.hasMainLandmark).toBe(true);
      const expectedLang = route.startsWith('/en') ? 'en' : 'id';
      expect(metrics.htmlLang).toBe(expectedLang);
      expect(metrics.lcpMs).toBeLessThanOrEqual(2500);
      expect(metrics.cls).toBeLessThanOrEqual(0.1);
    });
  }

  test('Keyboard navigation and skip-link focus work on homepage', async ({ page }) => {
    await page.goto('/id');
    await page.keyboard.press('Tab');
    const firstFocusedHref = await page.evaluate(() => document.activeElement?.getAttribute('href'));
    expect(firstFocusedHref).toBe('#main-content');
  });
});
