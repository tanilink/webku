# ANSOR STUDIO 2.0 — PHASE 0 AUDIT REPORT

**Date:** 2026-12-14  
**Repository:** `https://github.com/tanilink/webku` (`public`, default branch `main`)  
**Production URL:** `https://ansor.studio`  
**Audited Production Commit (`HEAD`):** `686941b` (`Update index.html`)  
**Local Workspace Path:** `c:\webkuAnsor`

---

## 1. Executive Summary

`https://ansor.studio` currently operates as a **single-page static HTML/CSS/JS portfolio** hosted on **GitHub Pages** (`CNAME` = `ansor.studio`, DNS hosted on Cloudflare nameservers `zainab.ns.cloudflare.com` and `trey.ns.cloudflare.com` pointing to GitHub Pages `A` records `185.199.108.153`–`185.199.111.153`).

While the repository contains valuable real assets — **7 Android APKs**, **7 PNG app icons**, **27 app screenshots**, and **novel editions (`HTML`, `PDF`, `EPUB`)** — the live production `index.html` (`HEAD` `686941b`, `70,280` bytes, `1,056` lines) suffers from broken asset wiring, popup-only project details, dead footer links, missing SEO files (`robots.txt`/`sitemap.xml` HTTP `404`), and severe accessibility gaps.

> **Workspace State Note:** Prior to initiating Master Prompt Phase 0, an earlier interactive redesign session created uncommitted local modifications in `c:\webkuAnsor` (`index.html`, `css/styles.css`, `js/projects.js`, `js/app.js`, `images/covers/*.webp`, `robots.txt`, `sitemap.xml`, `novel/layar-retak.html`, and deleted 6 1-byte placeholder files). `origin/main` (`686941b`) and live `https://ansor.studio` remain untouched. This audit evaluates **production (`686941b` / live `https://ansor.studio`)** as the baseline and explicitly notes the uncommitted local v1.5 working tree so nothing is lost or overwritten silently.

---

## 2. Repository & Infrastructure Discovery (Section 3.1)

| Dimension | Production State (`HEAD` `686941b`) | Local Workspace (`c:\webkuAnsor`) |
| :--- | :--- | :--- |
| **GitHub Repo** | `https://github.com/tanilink/webku` (public, `has_pages: true`) | Cloned to `c:\webkuAnsor` (`origin` = `tanilink/webku.git`) |
| **Branch & Commit** | `main` @ `686941b` | `main` @ `686941b` + uncommitted local v1.5 changes |
| **Frontend Framework** | None (monolithic vanilla HTML5 + inline `<style>` + inline `<script>`) | None (modular static HTML5 + `css/styles.css` + `js/projects.js` + `js/app.js`) |
| **Backend Framework** | None | None |
| **Package Manager / Build** | None (`package.json` absent; zero build pipeline) | None (Node `v24.11.0`, npm `11.6.1`, Python `3.12` installed locally) |
| **Existing Routing** | Single route `/` + static `/novel/layar-retak.html` + `/novel/Layaretak.html` + `/apk/*.apk` | Same static files + `robots.txt` + `sitemap.xml` |
| **CSS & Design System** | Inline `<style>` (~394 lines), cosmic dark theme (`#03050A`), Google Fonts (`Inter`, `JetBrains Mono`), Font Awesome `6.0.0-beta3` | External `css/styles.css`, Warm Editorial Craft theme + Dark Forest mode, inline SVGs |
| **Animation Libraries** | CSS `@keyframes floatMorph`, `@keyframes pulse` | CSS transitions + `prefers-reduced-motion` |
| **CMS / Database / Auth** | None (all 12 projects hardcoded in inline JS `if/else` chain) | None (12 projects in `js/projects.js`) |
| **API Integrations** | Outbound `wa.me/6287859000779` links, outbound `garudatel.my.id` | Same + client-side WA brief builder |
| **Environment Variables** | None required or configured | None |
| **Cloudflare Config** | DNS only (`zainab.ns.cloudflare.com`, `trey.ns.cloudflare.com`) -> GitHub Pages `A` records | Not yet proxied / no Workers or D1 deployed |
| **CI/CD & Tests** | None (`.github/workflows/` absent; no unit/integration/E2E tests) | None (manual browser verification only) |

---

## 3. Audit Findings (`F-001` – `F-018`)

### F-001 — Monolithic Single-Page Architecture Without Standalone Product URLs
- **Severity:** Critical
- **Evidence:** All 12 products open via `openProjectModal(projectId)` (`index.html` lines 667–1031 in `HEAD` `686941b`). Zero `/products/[slug]` or `/services/[slug]` routes exist.
- **Affected Files/Routes:** `index.html` (`HEAD` `686941b`), `https://ansor.studio/`
- **Impact:** Violates Blueprint Sections 2.5–2.7 & 5.3; products cannot be indexed individually by search engines, shared via deep links, or refreshed on their own URLs.
- **Recommended Action:** Implement hierarchical SSR/SSG routes (`/id/products/[slug]`, `/en/products/[slug]`, `/id/services/[slug]`, `/id/journal/[slug]`) backed by CMS data.
- **Verification Method:** Direct HTTP GET & browser reload tests on every product, service, and article slug returning HTTP `200`.

### F-002 — Real Repo Assets Disconnected in Production `index.html`
- **Severity:** High
- **Evidence:** In `HEAD` `686941b`, `screenshots = []` is hardcoded for every project (`index.html` lines 733, 776, 800, 823, 846, 870, 892, 915, 938, 967), and `images/icons/*.png` are never referenced, even though 27 screenshots and 7 PNG icons exist in Git. Similarly, `novel/layar-retak.pdf` and `novel/layar-retak.epub` exist in Git, yet `index.html` lines 999–1000 show `alert('PDF akan segera tersedia')` and `alert('EPUB akan segera tersedia')`.
- **Affected Files/Routes:** `index.html` (`HEAD` `686941b`), `images/icons/*`, `images/screenshots/*`, `novel/layar-retak.pdf`, `novel/layar-retak.epub`
- **Impact:** Users cannot preview actual product UIs or download existing novel formats on live `https://ansor.studio`.
- **Recommended Action:** Migrate all verified icons, screenshots, APKs, and novel files into structured media storage / CMS media library and expose real links. (Already fixed in local working tree for v1.5; must be preserved in 2.0.)
- **Verification Method:** Automated Playwright check verifying HTTP `200` and non-zero image/asset rendering for all media and downloads.

### F-003 — Broken APK Download for `Moeslem Daily Tracker`
- **Severity:** High
- **Evidence:** In `HEAD` `686941b`, modal button calls `simulateDownload('${title}')` passing `'Moeslem Daily Tracker'` (`index.html` line 1004), while `simulateDownload` checks `appName.includes("moeslem-daily-tracker")` (line 1046).
- **Affected Files/Routes:** `index.html` lines 1004, 1046 (`HEAD` `686941b`)
- **Impact:** Clicking Download APK inside the modal triggers `alert("File APK belum tersedia untuk Moeslem Daily Tracker")` even though `apk/moeslem-daily-tracker.apk` exists.
- **Recommended Action:** Replace string-matching `simulateDownload` with explicit canonical download URLs stored per product in the database.
- **Verification Method:** E2E test confirming `/apk/moeslem-daily-tracker.apk` URL resolves with HTTP `200`.

### F-004 — Broken Modal Icons (9 of 10 Modals)
- **Severity:** High
- **Evidence:** `index.html` line 1011 (`HEAD` `686941b`) hardcodes `<div class="modal-icon"><i class="fab fa-${icon}"></i></div>` for solid icons (`calculator`, `credit-card`, `tshirt`, `landmark`, `mosque`, `envelope`, `search`, `drumstick-bite`, `book-open`). Live browser inspection confirmed missing-glyph `[X]` boxes on 9 modals.
- **Affected Files/Routes:** `index.html` line 1011 (`HEAD` `686941b`)
- **Impact:** Degraded visual polish and broken UI icons in project modals.
- **Recommended Action:** Replace Font Awesome `6.0.0-beta3` CDN dependency with inline SVG components and verified raster/WebP app icons.
- **Verification Method:** Visual regression & DOM SVG/img verification across all product pages.

### F-005 — Dead Placeholder Links & Non-Functional Project Cards
- **Severity:** High
- **Evidence:** In `HEAD` `686941b`, footer GitHub icon, Instagram icon, `Portfolio`, `hello@ansor.studio`, and `Kediri, Jawa Timur` all use `href="#"` (lines 623–625). Cards `Kasir Pintar` (line 560) and `TokoUMKM` (line 569) have no click handlers or modal entries.
- **Affected Files/Routes:** `index.html` lines 560–575, 623–625 (`HEAD` `686941b`)
- **Impact:** Dead user interactions; visitors cannot contact via `mailto:`, view source repo, or inspect `Kasir Pintar` / `TokoUMKM`.
- **Recommended Action:** Wire real `mailto:`, GitHub URL, and standalone pages `/products/kasir-pintar` & `/products/toko-umkm` with accurate `Development` / `Beta` statuses.
- **Verification Method:** Link checker + E2E crawl asserting zero `href="#"` dead links.

### F-006 — Hero CSS Alignment & Stat Typography Defects
- **Severity:** Medium
- **Evidence:** In `HEAD` `686941b`, `.hero-desc` sets `margin-left: auto; margin-right: auto;` while `.hero-content` switches to `text-align: left` at `min-width: 900px` (lines 106, 111), indenting the paragraph ~50px. `.stat-item` renders inline without gap/column flex (`18+PROYEK BOT`), `.brand` `gap: 8px` splits `Ansor .studio`, and `.wa-bot-btn` retains default link underline.
- **Affected Files/Routes:** `index.html` lines 86, 106, 111, 272–288, 424–426 (`HEAD` `686941b`)
- **Impact:** Unpolished visual presentation on desktop and mobile.
- **Recommended Action:** Adopt structured design tokens and modular CSS layout in Ansor Studio 2.0.
- **Verification Method:** Multi-viewport visual inspection (`375px`, `768px`, `1280px`).

### F-007 — Severe Accessibility Violations in Production
- **Severity:** High
- **Evidence:** In `HEAD` `686941b`: `0` native `<button>` elements on the main page (`<div>`/`<span>` with inline `onclick`), missing `aria-label` on icon links, `<meta name="viewport" ... maximum-scale=1.0>` restricting zoom, no skip link, and modal lacks focus trap / `Escape` handling.
- **Affected Files/Routes:** `index.html` lines 5, 434–575, 623, 630 (`HEAD` `686941b`), `novel/layar-retak.html` line 5, `novel/Layaretak.html` line 5
- **Impact:** Inaccessible to keyboard-only and screen-reader users; fails WCAG 2.1 AA.
- **Recommended Action:** Enforce semantic HTML (`<button>`, `<a>`, `<dialog>`, `<details>`), full keyboard navigation, `aria-*` attributes, and automated axe/Lighthouse checks.
- **Verification Method:** Lighthouse accessibility audit + keyboard-only E2E walkthrough.

### F-008 — Missing Core Technical SEO Files & Metadata
- **Severity:** High
- **Evidence:** Live checks on `https://ansor.studio/robots.txt` and `https://ansor.studio/sitemap.xml` returned HTTP `404`. `HEAD` `686941b` `index.html` lacks `<meta name="description">`, canonical URL, `hreflang`, Open Graph, Twitter Card, and Schema.org JSON-LD. Footer displays `© 2024`.
- **Affected Files/Routes:** `https://ansor.studio/robots.txt`, `https://ansor.studio/sitemap.xml`, `index.html` `<head>` (`HEAD` `686941b`)
- **Impact:** Poor search engine indexing, missing rich snippets, and weak social share cards.
- **Recommended Action:** Implement dynamic `sitemap.xml`, `robots.txt`, per-page canonical + `hreflang` (`id`/`en`), Open Graph, and Schema.org structured data.
- **Verification Method:** Automated SEO crawl and schema validator.

### F-009 — Unannounced Feature Divergence Between `novel/Layaretak.html` and `novel/layar-retak.html`
- **Severity:** Medium
- **Evidence:** `novel/Layaretak.html` (`25,444` bytes) implements a full Web Speech API audio reader (`speechSynthesis`, Play/Pause/Stop, `id-ID` voice selector), whereas `novel/layar-retak.html` (`106,221` bytes) has the full 8-chapter text without audio playback.
- **Affected Files/Routes:** `novel/Layaretak.html`, `novel/layar-retak.html`
- **Impact:** Risk of losing the audio reader capability during migration if only `layar-retak.html` is migrated.
- **Recommended Action:** Preserve the complete 8-chapter manuscript AND port the Web Speech audio reader into the Ansor Studio 2.0 Journal/Literasi reader page, with a `301` redirect from `/novel/Layaretak.html` to `/id/journal/layar-retak`.
- **Verification Method:** E2E test verifying full chapter text + audio player controls + 301 redirect.

### F-010 — Zero CMS, Database, Authentication, or Server Validation
- **Severity:** Critical (for 2.0 Requirements)
- **Evidence:** `HEAD` `686941b` has no database, no admin dashboard, no authentication/MFA/RBAC, and no server-side inquiry handling (only client-side `wa.me` links).
- **Affected Files/Routes:** Entire repository (`HEAD` `686941b`)
- **Impact:** Content updates require raw HTML edits and Git commits; no editorial workflow, revisions, or inquiry tracking.
- **Recommended Action:** Introduce hybrid CMS backed by Cloudflare D1 + Drizzle ORM, custom Admin Dashboard with MFA & RBAC, and server-validated inquiry API.
- **Verification Method:** Integration & security test suite covering auth, RBAC, CRUD, drafts, revisions, and inquiries.

### F-011 — Unoptimized Media & Duplicate/Junk Assets in Repository
- **Severity:** Medium
- **Evidence:** `HEAD` `686941b` contains 6 1-byte dummy files (`x`, `X`, `a`), duplicate image blobs (`images/screenshots/moeslem-daily-tracker/2.jpg` and `3.jpg` share SHA-1 `a54bebbcae2e5d83d0d8cb8867370511bb1c169c`, ~321 KB each), and no WebP/AVIF conversion for existing screenshots.
- **Affected Files/Routes:** `images/screenshots/*`, `novel/a`
- **Impact:** Inflated repository size and slower image loading on mobile networks.
- **Recommended Action:** Deduplicate assets, convert screenshots to WebP/AVIF, and move large binaries (`apk/*.apk`, media) to Cloudflare R2 / object storage with checksums.
- **Verification Method:** Asset manifest check and Core Web Vitals LCP verification.

### F-012 — Missing Security Headers, Rate Limiting, and WAF Proxy
- **Severity:** High
- **Evidence:** `ansor.studio` DNS resolves directly to GitHub Pages `A` records (`185.199.108.153`–`111.153`) without Cloudflare proxy (`orange cloud`), custom CSP, `X-Frame-Options`, or API rate limiting; `index.html` relies on unpinned/beta third-party Font Awesome CDN without SRI (`integrity` attribute).
- **Affected Files/Routes:** DNS / Hosting configuration, `index.html` line 12 (`HEAD` `686941b`)
- **Impact:** No custom security headers, no WAF/rate-limiting capability for future dynamic endpoints/CMS, and third-party CDN supply-chain exposure.
- **Recommended Action:** Proxy `ansor.studio` through Cloudflare Workers/CDN, configure strict CSP/HSTS/security headers, and remove unpinned third-party CDNs.
- **Verification Method:** Security header inspection and automated rate-limit/auth tests.

### F-013 — No Automated Testing or CI/CD Pipeline
- **Severity:** High
- **Evidence:** No `package.json`, no test runner, and no `.github/workflows/` directory exist in `HEAD` `686941b`.
- **Affected Files/Routes:** Repository root
- **Impact:** Regressions (like broken `simulateDownload` and broken `fab` icons) reach production undetected.
- **Recommended Action:** Implement GitHub Actions CI/CD running lint, typecheck, unit, integration, Playwright E2E, dependency audit, staging deploy, and gated production deploy.
- **Verification Method:** Green CI/CD workflow run logs.

### F-014 — Uncommitted Local Working Tree Changes (`c:\webkuAnsor`)
- **Severity:** Info / Operational
- **Evidence:** `git status` shows uncommitted v1.5 Warm Editorial static revamp files (`index.html`, `css/styles.css`, `js/projects.js`, `js/app.js`, `images/covers/*.webp`, `robots.txt`, `sitemap.xml`, modified `novel/layar-retak.html`, deleted dummy files).
- **Affected Files/Routes:** `c:\webkuAnsor` working tree
- **Impact:** Risk of losing verified visual assets (`images/covers/*.webp`) or mixing v1.5 static changes with v2.0 hybrid architecture if not cleanly branched/backed up.
- **Recommended Action:** Preserve v1.5 in a dedicated backup branch/tag (e.g., `backup/v1-production` at `686941b` and `feat/v1.5-static-preview` for local work) before initializing Phase B on a clean `feat/v2-platform` branch.
- **Verification Method:** `git branch -a` and `git tag` verification prior to Phase B coding.

---

## 4. Audit Gate Conclusion

Phase 0 audit is complete. Production (`686941b`) is a static single-page site lacking multi-page routing, CMS, backend, tests, CI/CD, and bilingual architecture. Proceeding to Phase 1 architecture design to define the lowest-complexity, cost-efficient hybrid architecture before writing v2.0 application code.
