# ANSOR STUDIO 2.0 — TEST EXECUTION RESULTS (`ANSOR_TEST_RESULTS.md`)

**Execution Timestamp:** 2026-12-14T15:35:59Z (`22:34+07:00` local)  
**Branch:** `feat/ansor-studio-2.0` (based on `ac77ed0` + local working-tree implementation)  
**Environment:** Windows host, Node.js `v24.11.0`, Next.js `16.5.1` (Turbopack), Vitest `5.1.2`, Playwright `1.66.0` (Chromium channel `chrome`, `workers: 1`)

---

## 1. Automated Command Chain Summary

All local quality, security, unit, integration, build, and end-to-end checks passed with zero failures in the final chained verification run (`Command exited with code 0`, total duration `1m58s`):

| Check | Command | Result | Details |
| :--- | :--- | :---: | :--- |
| ESLint 9 Static Analysis | `npm run lint` (`eslint .`) | **PASS** | `0` errors, `0` warnings (global ignores configured for build outputs `.next/`, `.open-next/`, `.wrangler/`, `playwright-report/`, `test-results/`) |
| TypeScript Type Check | `npm run typecheck` (`tsc --noEmit`) | **PASS** | `0` errors |
| Unit & Integration Tests | `npm test` (`vitest run`) | **PASS (`11/11`)** | `tests/unit/security.test.ts`: `7 passed`; `tests/integration/cms-api.test.ts`: `4 passed` (`2.35s` total) |
| Dependency Security Audit | `npm audit --audit-level=high` | **PASS** | `0` High / `0` Critical advisories (`8 moderate` build/dev-only toolchains: `esbuild` via `drizzle-kit`, `terser` via `@opennextjs/cloudflare`) |
| Production Web Build | `npm run build` (`next build`) | **PASS** | Compiled in `4.4s`; TypeScript `4.8s`; static worker generation `23/23` (`298ms`); all public, admin, API, `robots.txt`, and `sitemap.xml` routes built |
| Playwright E2E + CWV/A11y | `npx.cmd playwright test --reporter=list` | **PASS (`24/24`)** | `12` specs × `2` viewports (`desktop-chromium` `1280x800`, `mobile-chromium` `375x812`) passed in `1.0m` with zero failed assertions |

---

## 2. Visual Verification Results (`browser` Subagent)

Visual verification on `http://127.0.0.1:3100` (`next start`) verified after remediation fixes:
- Desktop Light/Dark theme switch (`data-theme="light"` Warm Cream <-> `data-theme="dark"` Deep Forest Dark) verified cleanly across `/id`.
- Mobile `375x812` navbar overflow/clipping defect verified resolved (`navOverflow: false`, brand + `ID|EN` + search + theme + hamburger toggle fit cleanly inside `360px` inner container width; drawer opens without clipping).
- Desktop `/en/products/smart-hpp` hero alignment & duplicate `<title>` suffix (`Smart HPP — Ansor.studio`) verified resolved; English footer heading `Legal & Contact` confirmed.
- `.webp` cover art for `Bot WhatsApp PPOB`, `GarudaTel PPOB`, and `Layar Retak` verified visible inside `16:9` product cards (`12` products active after cleaning test rows from `ansor-dev.db`).

---

## 3. Unexecuted / Blocked Verifications

| Check | Status | Reason |
| :--- | :---: | :--- |
| `npx.cmd opennextjs-cloudflare build` | **FAILED ON WINDOWS OS / READY FOR LINUX CI** | Next.js build phase succeeds (`0` errors); OpenNext bundling fails in `@opennextjs/aws` `copyTracedFiles.js` with `EPERM: operation not permitted, symlink` on Windows. Supported target is `ubuntu-latest` in `.github/workflows/ci-cd.yml`. |
| `npx.cmd wrangler types` / Miniflare `workerd` preview | **BLOCKED LOCALLY** | Local `workerd` exits with Windows runtime access violation (`0xc0000005` — outdated VC++ Redistributable). |
| Staging Deploy (`staging.ansor.studio`) & Live Smoke Tests | **BLOCKED** | Requires `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, and provisioned Staging D1/R2 IDs in `wrangler.jsonc`. |
| Production Deploy (`ansor.studio`) & Pre-Deploy D1 Backup/Restore Drill | **BLOCKED** | Blocked behind Staging smoke verification and Cloudflare credentials. |
