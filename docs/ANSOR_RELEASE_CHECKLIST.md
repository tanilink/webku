# ANSOR STUDIO 2.0 — STRICT RELEASE GATE CHECKLIST (`ANSOR_RELEASE_CHECKLIST.md`)

**Branch:** `feat/ansor-studio-2.0`  
**Release Classification:** **CONDITIONALLY VERIFIED (Local Build, Full QA & Telemetry Passed; Staging/Production Cutover Blocked Pending Cloudflare Credentials & Provisioned D1/R2 IDs)**

---

## 1. Functionality Gate

| Gate | Status | Evidence |
| :--- | :---: | :--- |
| Multi-page routing (`Home`, `Products`, `Services`, `Ecosystem`, `Lab`, `Journal`, `About`, `Workflow`, `Stack`, `Contact`, `Search`, `Privacy`, `Terms`, `404`) | **PASS** | `next build` routes verified; Playwright desktop & mobile navigation |
| Standalone product URLs (`/id/products/[slug]`, `/en/products/[slug]`), no popup-only detail | **PASS** | All 12 seeded products resolve independently & survive browser refresh |
| Standalone article URLs (`/id/journal/[slug]`), full 8-chapter *Layar Retak* + Audio Reader + PDF/EPUB | **PASS** | `99,206`-char manuscript + `layar-retak.pdf` + `layar-retak.epub` verified in E2E |
| Functional Hybrid CMS (`/admin`) with Draft/Publish, Media Upload, SEO `301`, Revisions & Rollback | **PASS** | Tested in Vitest integration + Playwright E2E |
| Bilingual switcher (`ID` default / `EN`) + Light/Dark theme persistence | **PASS** | Tested in Playwright across `/id/*` & `/en/*` + visual screenshot audit |
| Inquiry form validation & persistence (`/api/v1/inquiries`) | **PASS** | Tested in Playwright contact flow |

## 2. Performance & Accessibility Gate

| Gate | Status | Evidence |
| :--- | :---: | :--- |
| Core Web Vitals Desktop (`1280x800`): `LCP <= 2500 ms`, `CLS <= 0.1` | **PASS** | Measured `236–412 ms` LCP and `0.0003–0.0773` CLS across 6 key routes (`ANSOR_PERFORMANCE_REPORT.md`) |
| Core Web Vitals Mobile (`375x812`): `LCP <= 2500 ms`, `CLS <= 0.1` | **PASS** | Measured `192–408 ms` LCP and `0` CLS across 6 key routes (`ANSOR_PERFORMANCE_REPORT.md`) |
| Accessibility (`<h1>`, skip-link, keyboard Tab, `alt`, `<html lang>`, reduced-motion, mobile nav no overflow) | **PASS** | Verified in `tests/e2e/perf-a11y.spec.ts` & visual browser inspection |
| Production RUM Field P75 (INP & throttled mobile) | **PENDING** | Deferred until Staging/Production deployment |

## 3. SEO & Security Gate

| Gate | Status | Evidence |
| :--- | :---: | :--- |
| Canonical, `hreflang`, Schema.org JSON-LD, dynamic `sitemap.xml`, `robots.txt`, custom `404`, legacy `301`s | **PASS** | Tested in Playwright E2E & build route verification |
| Auth, TOTP MFA, RBAC (`viewer` `403` blocked), XSS sanitization, upload magic-bytes, rate-limit, audit logs | **PASS** | Verified in Vitest (`tests/unit/security.test.ts`, `tests/integration/cms-api.test.ts`) |
| Dependency audit (`npm audit --audit-level=high`) | **PASS** | `0` High / `0` Critical after `zod@^4.6.7` upgrade |
| No committed secrets / `.env` excluded | **PASS** | `.gitignore` verified; `seed.ts` guards production admin password |

## 4. QA & Deployment Gate

| Gate | Status | Evidence |
| :--- | :---: | :--- |
| `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e` | **PASS** | All executed locally on final code |
| OpenNext Cloudflare Workers Bundle (`npx opennextjs-cloudflare build`) | **BLOCKED (Local OS) / READY FOR CI** | Fails on Windows `symlinkSync EPERM` (`better-sqlite3` standalone trace); target CI runner is `ubuntu-latest` (`.github/workflows/ci-cd.yml`) |
| Staging D1 Database Provisioned & Seeded (`b1014fea-271b-41e0-a74d-b25a10e93849`) | **PASS** | Schema migrated & `12` products + *Layar Retak* (`99,206` chars) verified remotely in APAC |
| Production D1 Database Provisioned (`1622c430-4298-4977-bf0c-db123d7b8cf1`) | **READY (UNMIGRATED)** | Database provisioned cleanly; awaits Staging verification before migration & seed |
| Staging Deploy (`staging.ansor.studio`) & Live Smoke Tests | **BLOCKED** | Requires GitHub `CLOUDFLARE_API_TOKEN`/`CLOUDFLARE_ACCOUNT_ID` secrets (and optionally enabling R2 in Cloudflare Dashboard for `MEDIA_BUCKET`) |
| Production Deploy (`ansor.studio`), D1 Backup Restore Drill & Live Health Checks | **BLOCKED** | Blocked behind Staging approval, R2/secrets setup, and DNS cutover from GitHub Pages |
