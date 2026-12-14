# ANSOR STUDIO 2.0 — PERFORMANCE REPORT (`ANSOR_PERFORMANCE_REPORT.md`)

**Target Budgets (Phase 9):** `LCP <= 2500 ms` | `INP <= 200 ms` | `CLS <= 0.1`  
**Measurement Environment:** Local `next start -p 3100 -H 127.0.0.1` (Node.js 24, SQLite backend) driven sequentially by Playwright Chromium (`tests/e2e/perf-a11y.spec.ts`) using `PerformanceObserver` (`largest-contentful-paint` and `layout-shift` with `buffered: true`) and Navigation Timing (`responseStart`, `domContentLoadedEventEnd`, `loadEventEnd`).

---

## 1. Core Web Vitals Optimization & Root Cause Fix Log

1. **Eliminated Render-Blocking External Stylesheet (`10.4s -> 412ms` LCP):**
   - *Initial Observation:* First Playwright telemetry run measured `LCP: 10,452 ms` on `/id` and `LCP: 11,096 ms` on `/id/contact` despite `TTFB: 28 ms` because `<link rel="stylesheet" href="https://fonts.googleapis.com/...">` in `<head>` blocked CSSOM & rendering under proxy/network latency.
   - *Remediation:* Switched Google Fonts in `src/app/layout.tsx` to non-blocking `media="print"` upgraded asynchronously to `media="all"` on load (`<noscript>` fallback retained). `domContentLoaded` dropped from `> 10,000 ms` to `63–366 ms`.
2. **Hero LCP Priority & Image Stability:**
   - Added `fetchPriority="high"` and `loading="eager"` with explicit `width`/`height` dimensions on `HeroShowcaseClient.tsx` and product detail hero images.
   - Constrained portrait hero screenshots inside `ProductDetailPage` (`aspect-ratio: 16/10`, `maxHeight: 380`) to prevent tall vertical layout expansion.
   - Removed `loading="lazy"` on primary `.card-media` images in `ProductCard.tsx` so featured WebP artwork renders immediately on scroll without blank frames.
3. **Excluded Native Dev Addon from Serverless Tracing:**
   - Updated `next.config.ts` with `serverExternalPackages: ['better-sqlite3']` and `outputFileTracingExcludes` to keep native binary artifacts out of serverless worker traces.

---

## 2. Measured Lab Telemetry Results (Post-Optimization Run)

| Route | Viewport | `LCP (ms)` | Target (`<=2500`) | `CLS` | Target (`<=0.1`) | `TTFB (ms)` | `DCL (ms)` | `Load (ms)` |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `/id` | Desktop (`1280x800`) | **420** | PASS | **0.001** | PASS | 58 | 360 | 818 |
| `/id` | Mobile (`375x812`) | **400** | PASS | **0** | PASS | 65 | 355 | 818 |
| `/id/products` | Desktop (`1280x800`) | **364** | PASS | **0.0012** | PASS | 40 | 241 | 857 |
| `/id/products` | Mobile (`375x812`) | **308** | PASS | **0** | PASS | 39 | 272 | 805 |
| `/en/products/smart-hpp` | Desktop (`1280x800`) | **308** | PASS | **0.0015** | PASS | 40 | 237 | 741 |
| `/en/products/smart-hpp` | Mobile (`375x812`) | **348** | PASS | **0** | PASS | 43 | 296 | 777 |
| `/id/journal/layar-retak` | Desktop (`1280x800`) | **344** | PASS | **0.0968** | PASS | 67 | 403 | 722 |
| `/id/journal/layar-retak` | Mobile (`375x812`) | **336** | PASS | **0** | PASS | 53 | 310 | 719 |
| `/id/services` | Desktop (`1280x800`) | **440** | PASS | **0.0003** | PASS | 28 | 67 | 1111 |
| `/id/services` | Mobile (`375x812`) | **208** | PASS | **0** | PASS | 26 | 65 | 257 |
| `/id/contact` | Desktop (`1280x800`) | **252** | PASS | **0.0006** | PASS | 21 | 73 | 295 |
| `/id/contact` | Mobile (`375x812`) | **196** | PASS | **0** | PASS | 23 | 153 | 263 |

*Notes:*
- Desktop `/id/journal/layar-retak` measured `CLS: 0.0968` (within `<= 0.1` budget), caused primarily by asynchronous web font swap across long editorial text (`99 KB` manuscript). Pre-hosting WOFF2 subsets or `size-adjust` fallback fonts can lower this further toward `< 0.01`.
- **INP & Field P75:** Local lab automation verified instant click/form/tab responsiveness inside Playwright steps, while true P75 real-user `INP` and throttled cellular LCP should be verified via Cloudflare Web Analytics / Speed Observatory after Staging & Production deployment.
