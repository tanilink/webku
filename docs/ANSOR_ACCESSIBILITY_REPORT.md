# ANSOR STUDIO 2.0 — ACCESSIBILITY REPORT (`ANSOR_ACCESSIBILITY_REPORT.md`)

**Target Standard:** WCAG 2.1 Level AA  
**Verification Method:** Automated Playwright DOM & Keyboard Accessibility Assertions + Visual UI Inspection across Desktop (`1280x800`) and Mobile (`375x812`)

---

## 1. Automated Accessibility Checks Passed (Desktop & Mobile)

Executed in `tests/e2e/perf-a11y.spec.ts` across `/id`, `/id/products`, `/en/products/smart-hpp`, `/id/journal/layar-retak`, `/id/services`, and `/id/contact`:

| Check ID | Criterion | Result (Desktop `1280x800`) | Result (Mobile `375x812`) | Evidence / Implementation |
| :--- | :--- | :--- | :--- | :--- |
| A11Y-01 | Skip-to-main-content link & first-Tab keyboard focus | **PASS** (`href="#main-content"`) | **PASS** (`href="#main-content"`) | `src/app/[lang]/layout.tsx` `.skip-link`, verified by `Keyboard navigation and skip-link focus work on homepage` |
| A11Y-02 | `<main id="main-content">` landmark present on all pages | **PASS** (`6/6` routes) | **PASS** (`6/6` routes) | Verified via Playwright DOM evaluation (`hasMainLandmark: true`) |
| A11Y-03 | Exactly one `<h1>` heading per page | **PASS** (`h1Count === 1` on `6/6` routes) | **PASS** (`h1Count === 1` on `6/6` routes) | Verified via Playwright DOM evaluation |
| A11Y-04 | All `<img>` tags carry `alt` attribute (empty `""` for decorative icons, descriptive for content) | **PASS** (`imagesWithoutAlt === 0` on `6/6` routes) | **PASS** (`imagesWithoutAlt === 0` on `6/6` routes) | Verified across `ProductCard`, `HeroShowcaseClient`, `ScreenshotGallery` |
| A11Y-05 | Correct `<html lang>` declaration matching active locale | **PASS** (`id` on `/id*`, `en` on `/en*`) | **PASS** (`id` on `/id*`, `en` on `/en*`) | SSR header `x-ansor-lang` (`src/middleware.ts` -> `src/app/layout.tsx`) + SPA sync (`HtmlLangSync.tsx`) |
| A11Y-06 | `prefers-reduced-motion` support | **PASS** | **PASS** | Global CSS `@media (prefers-reduced-motion: reduce)` in `src/app/globals.css`, verified with `page.emulateMedia({ reducedMotion: 'reduce' })` |
| A11Y-07 | Zero horizontal overflow & zero navbar clipping | **PASS** (`horizontalOverflow: false`, `navOverflow: false`) | **PASS** (`horizontalOverflow: false`, `navOverflow: false`) | Remediated mobile navbar geometry (`< 640px`) after initial visual audit caught off-screen hamburger icon |
| A11Y-08 | Accessible SVG diagrams & form labels | **PASS** | **PASS** | Ecosystem diagram carries `aria-label`; inquiry/admin inputs bind `<label htmlFor=...>` & `role="status"`/`role="alert"` |

---

## 2. Remediations Applied During QA

1. **Dynamic `<html lang>` Synchronization (`htmlLang` fix):**
   - *Initial Finding:* Telemetry on `/en/products/smart-hpp` initially reported `<html lang="id">` because `src/app/layout.tsx` hardcoded `"id"`.
   - *Fix:* `src/middleware.ts` now injects `x-ansor-lang` per route, `src/app/layout.tsx` reads `headers()` for SSR HTML `lang`, and `src/components/layout/HtmlLangSync.tsx` updates `document.documentElement.lang` during client-side language switches.
2. **Mobile Navbar Overflow (`375x812`) & Touch Targets:**
   - *Initial Finding:* Visual QA caught the mobile hamburger button pushed past `375px` (`x: 377..417`).
   - *Fix:* Compacted `< 640px` `.container` horizontal padding (`14px`), `.brand`, `.lang-switch`, and `.icon-btn` spacing in `src/app/globals.css`. Visual re-verification confirmed all header controls fit inside `340px < 360px` inner width with clean spacing.

---

## 3. Remaining Accessibility Follow-ups

- **Automated Axe-Core Full Contrast Scan:** While color contrast tokens (`#162C24` on `#F5EFE3`, `#F6EFE2` on `#162C24`) adhere to `>= 7:1` AAA/AA ratios in the design system (`docs/ANSOR_DESIGN_SYSTEM.md`), an automated `axe-core` scan is recommended inside CI before final public promotion.
- **Audio Narration Controls Screen Reader Announcement:** Web Speech API voice availability depends on OS/browser TTS voices; fallback text notices should also be surfaced cleanly if `speechSynthesis` is unsupported on headless/kiosk browsers.
