# ANSOR STUDIO 2.0 — TEST PLAN (`ANSOR_TEST_PLAN.md`)

**Status:** Approved & Executed (Local Verification Complete; Staging/Production Blocked on Cloudflare Credentials)  
**Test Frameworks:** Vitest v5.1.2 (Unit & Integration) + Playwright v1.66.0 (E2E, Cross-Viewport, Core Web Vitals & A11y Telemetry) + TypeScript (`tsc --noEmit`) + ESLint 9 (`eslint .`)

---

## 1. Test Scope & Strategy

| Layer | Target Scope | Tooling | Location |
| :--- | :--- | :--- | :--- |
| Static Analysis & Types | Strict TS compilation, React 19 ESLint hooks rules, Next.js Core Web Vitals rules | `tsc --noEmit`, `eslint .` | Project-wide (`src/`, `tests/`) |
| Unit Tests | Cryptographic primitives (PBKDF2-SHA256, RFC 6238 TOTP MFA, AES-256-GCM), RBAC matrix, upload magic-bytes validation, HTML/Markdown XSS sanitization & TOC generation | Vitest (`environment: 'node'`) | `tests/unit/security.test.ts` |
| Integration Tests | Admin CMS API handlers (`/api/v1/auth/login`, `/api/v1/admin/products`, `/api/v1/admin/revisions`, `/api/v1/auth/mfa/*`), SQLite/Drizzle persistence, authorization blocks (`401`/`403`), revision creation & rollback | Vitest + isolated `os.tmpdir()` SQLite DB | `tests/integration/cms-api.test.ts` |
| End-to-End (Public Journeys 1–13) | Homepage, Product catalog & category filtering, standalone product URL refresh & APK download, Services list & detail, Journal search & *Layar Retak* online/PDF/EPUB + Audio reader, ID/EN language switcher, Light/Dark theme toggle, Contact inquiry submission, Custom `404`, Legacy `301` redirects, Ecosystem SVG diagram, Innovation Lab, `prefers-reduced-motion` | Playwright (Desktop `1280x800` & Mobile `375x812`) | `tests/e2e/ansor-studio.spec.ts` |
| End-to-End (Admin CMS Journeys 14–22) | Admin login, draft product creation, draft publish workflow, Revisions history tab, SEO `301` redirect creation, standalone URL verification of newly published product | Playwright (Desktop & Mobile) | `tests/e2e/ansor-studio.spec.ts` |
| Core Web Vitals & A11y Telemetry | `LCP` (`<= 2500 ms`), `CLS` (`<= 0.1`), `TTFB`, `domContentLoaded`, `load`, zero console `pageerror`, zero local HTTP `>= 400`, single `<h1>`, `alt` attributes, horizontal/navbar overflow, skip-link focus, `<html lang>` | Playwright Chromium `PerformanceObserver` | `tests/e2e/perf-a11y.spec.ts` |
| Visual & Manual QA | Light/Dark visual fidelity, mobile `375x812` floating navbar geometry, cover artwork rendering, desktop product hero alignment | Live Chromium `browser` subagent | `http://127.0.0.1:3100` |
| Dependency Security | High/Critical CVE check across production and dev packages | `npm audit --audit-level=high` | `package-lock.json` |

---

## 2. Release Acceptance Criteria

1. `npm run lint` exits `0` with zero errors/warnings.
2. `npm run typecheck` exits `0`.
3. `npm test` (`test/unit` + `test/integration`) passes `100%` of cases.
4. `npm run build` produces a clean Next.js App Router production build (`0` route build failures).
5. `npm run test:e2e` passes `100%` across `desktop-chromium` (`1280x800`) and `mobile-chromium` (`375x812`) with `LCP <= 2500 ms` and `CLS <= 0.1`.
6. `npm audit --audit-level=high` reports `0` high or critical vulnerabilities.
7. Staging smoke tests (`https://staging.ansor.studio`) and production post-deploy health checks (`https://ansor.studio`) pass after Cloudflare credentials & bindings are provisioned.

---

## 3. Known Environmental Constraints & Exclusions

- **Local Cloudflare `workerd` Binary Crash on Windows:** `workerd` terminates with Windows access violation `0xc0000005` on the current development host due to outdated Microsoft Visual C++ Redistributable runtime libraries. Local integration & E2E suites validate against `better-sqlite3` via `src/db/client.ts` while Cloudflare D1/R2 runtime paths await Staging CI execution on `ubuntu-latest`.
- **OpenNext Windows Symlink Restriction:** `@opennextjs/cloudflare build` invokes Node `symlinkSync` on Windows, which fails without elevated Developer Mode privileges. Full OpenNext bundle artifact generation is configured in `.github/workflows/ci-cd.yml` (`runs-on: ubuntu-latest`).
- **Multi-browser Matrix:** Automated Chromium desktop + mobile EMulation ran locally; WebKit (Safari) and Firefox visual verification remain recommended during staging QA.
