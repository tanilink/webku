# ANSOR STUDIO 2.0 — SECURITY REPORT (`ANSOR_SECURITY_REPORT.md`)

**Assessment Scope:** Authentication, MFA, RBAC, Session Security, Input Validation, XSS Sanitization, File Upload Validation, Rate Limiting, HTTP Security Headers, Dependency Audit, and Operational Limitations  
**Audit Date:** 2026-12-14

---

## 1. Implemented Security Controls & Verification Status

| Control ID | Security Area | Implementation (`src/`) | Verification Evidence |
| :--- | :--- | :--- | :--- |
| SEC-01 | Password Hashing | Per-user salt + PBKDF2-SHA256 (`100,000` iterations) with timing-safe verification (`src/lib/security/crypto.ts`) | Tested in `tests/unit/security.test.ts` (wrong password rejected, right password verified) |
| SEC-02 | Multi-Factor Authentication (MFA) | RFC 6238 TOTP (6-digit, 30s step) with AES-256-GCM encrypted shared secret at rest + SHA-256 hashed 1-time backup codes (`src/app/api/v1/auth/mfa/{setup,verify}/route.ts`) | Tested in `tests/unit/security.test.ts` & `tests/integration/cms-api.test.ts` (unverified challenge cookie blocked `401` until TOTP verified) |
| SEC-03 | Role-Based Access Control (RBAC) | Server-side enforcement across `super_admin`, `editor`, and `viewer` permissions (`src/lib/security/rbac.ts`, `src/lib/security/auth.ts`) | Tested in `tests/integration/cms-api.test.ts` (`viewer` role receives `403 FORBIDDEN` on write endpoints) |
| SEC-04 | Session & Cookie Security | Opaque random token hashed via SHA-256 in `admin_sessions`, `HttpOnly`, `SameSite=Lax`, `Secure` set dynamically on HTTPS requests (`req.url` / `x-forwarded-proto`), plus `Cache-Control: no-store` on `/admin` & `/api/v1/admin/*` | Verified in `tests/integration/cms-api.test.ts` & Playwright desktop/mobile CMS login |
| SEC-05 | CSRF / Origin Protection | Mutating admin routes check `Origin` / `Referer` against request host (`requireAdmin` in `src/lib/security/auth.ts`) | Implemented and invoked across all `/api/v1/admin/*` write handlers |
| SEC-06 | Rate Limiting & Brute-Force Protection | `rate_limits` SQLite/D1 bucket tracking; failed login limiter (`login-fail`, max `5` per 15 min) only increments on failed passwords and resets via `clearRateLimit` upon valid login; MFA & inquiry forms rate-limited (`src/lib/security/rate-limit.ts`) | Fixed & verified after QA caught legitimate multi-device logins counting toward lockouts |
| SEC-07 | XSS & Content Sanitization | Custom HTML allowlist sanitizer strips `<script>`, `<iframe>`, `on*` inline handlers, and `javascript:`/`vbscript:` URIs (`sanitizeHtml` in `src/lib/security/sanitize.ts`) | Tested in `tests/unit/security.test.ts` (payloads stripped) |
| SEC-08 | File Upload Validation | Validates file extension allowlist, declared MIME type, binary magic-byte header (`PNG`, `JPEG`, `WEBP`, `PDF`, `EPUB`), and max byte limits (`validateUploadBytes` in `src/lib/security/upload.ts`) | Tested in `tests/unit/security.test.ts` (`evil.html` & spoofed `.png` headers rejected) |
| SEC-09 | SQL Injection Protection | Parameterized queries via Drizzle ORM throughout all `src/db/queries.ts` and API handlers | Code audit passed across all DB accessors |
| SEC-10 | Security HTTP Headers | `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy` (`frame-ancestors 'none'`, `object-src 'none'`), `X-Robots-Tag: noindex, nofollow, noarchive` on `/admin` (`src/middleware.ts`) | Present on all matched responses |
| SEC-11 | Audit Logging & Revisions | Append-only `audit_logs` (hashed IP + actor + entity) and `content_revisions` snapshot rollback on products/services/journal (`src/lib/cms/revisions.ts`) | Verified in `tests/integration/cms-api.test.ts` & Playwright E2E |
| SEC-12 | Dependency Vulnerability Audit | Upgraded `zod` from `^3.25.0` to `^4.6.7`, resolving `GHSA-mrhx-c7xc-m3w5` (**High** severity) | `npm audit --audit-level=high` exited `0` (0 high/critical) |

---

## 2. Open Security Observations & Remaining Risks

| Finding | Severity | Description | Mitigation / Status |
| :--- | :--- | :--- | :--- |
| `SEC-WARN-01` | Medium | `npm audit` reports `8 moderate` advisories inside dev/build dependencies only: `esbuild <=0.24.2` (`GHSA-67mh-4wv8-2f99` via `drizzle-kit`) and `terser 5.0.0–5.51.2` (`GHSA-6jpm-p5cq-9q44` via `@opennextjs/cloudflare` -> `@opennextjs/aws`). Neither runs inside the production runtime worker. | Track upstream releases of `drizzle-kit` and `@opennextjs/cloudflare` in CI; do not downgrade with `--audit-level` bypassing `high`. |
| `SEC-WARN-02` | Info | CSP currently retains `script-src 'self' 'unsafe-inline'` for Next.js inline theme/font initialization and hydration scripts. | Acceptable baseline; harden to per-request nonces once Cloudflare Workers middleware overhead is benchmarked. |
| `SEC-WARN-03` | High (Pre-Deploy Gate) | Default development seed password (`AnsorStudio2026!Dev` when `NODE_ENV !== 'production'`) MUST NOT be seeded into staging/production databases without strong `ADMIN_SEED_PASSWORD`, `AUTH_SESSION_SECRET`, and `MFA_ENCRYPTION_KEY` environment secrets. Mandatory TOTP MFA enrollment for production `super_admin` is required immediately on first login. | Enforced operationally via `ANSOR_DEPLOYMENT_GUIDE.md`; `src/db/seed.ts` refuses fallback password in `NODE_ENV=production`. |
| `SEC-BLOCK-01` | Blocked | Cloudflare WAF managed rules, DDoS rate-limit rules, live TLS/HSTS headers, and staging penetration testing cannot be executed until `CLOUDFLARE_API_TOKEN` & `CLOUDFLARE_ACCOUNT_ID` are provided. | Documented as Phase H pre-launch gate. |
