# ANSOR STUDIO 2.0 — DEPLOYMENT & CI/CD ARCHITECTURE

## 1. Current vs Target Infrastructure

- **Current (`https://ansor.studio`):** DNS hosted at Cloudflare (`zainab.ns.cloudflare.com`, `trey.ns.cloudflare.com`), unproxied `A` records pointing to GitHub Pages (`185.199.108.153`–`111.153`).
- **Target:** Cloudflare Workers + D1 + R2 behind Cloudflare Proxy (Orange Cloud), WAF, DDoS protection, and automated edge caching.

---

## 2. Environments

| Environment | URL | Cloudflare Bindings | Deployment Trigger |
| :--- | :--- | :--- | :--- |
| **Local Dev** | `http://localhost:3000` | Local Wrangler D1 (`miniflare`) + local R2 | Developer machine |
| **Staging** | `https://staging.ansor.studio` (or `*.workers.dev`) | `ansor-db-staging` (D1), `ansor-media-staging` (R2) | Push / merge to `main` (automated) |
| **Production** | `https://ansor.studio` | `ansor-db-prod` (D1), `ansor-media-prod` (R2) | Protected GitHub Environment (`production`) requiring manual approval after staging smoke tests pass |

---

## 3. Required GitHub Secrets (Names Only — Never Committed)

- `CLOUDFLARE_API_TOKEN` (least-privilege Workers Scripts, D1, R2, Zone DNS/Cache Purge)
- `CLOUDFLARE_ACCOUNT_ID`
- `AUTH_SESSION_SECRET` (per environment)
- `MFA_ENCRYPTION_KEY` (per environment)
- `TURNSTILE_SITE_KEY` & `TURNSTILE_SECRET_KEY` (optional/recommended for inquiry & login rate protection)

---

## 4. GitHub Actions CI/CD Pipeline (`.github/workflows/ci-cd.yml`)

1. **Checkout & Install:** `actions/checkout@v4`, `actions/setup-node@v4` (Node 24 LTS), `npm ci`.
2. **Static Quality Gates:** `npm run lint`, `npm run typecheck`.
3. **Automated Tests (Local/D1):**
   - `npm run test:unit` (Vitest)
   - `npm run test:integration` (Vitest against local D1 migrations/seed)
4. **Security & Dependency Checks:** `npm audit --audit-level=high` + secret pattern scan.
5. **Production Build:** OpenNext Cloudflare build (`opennextjs-cloudflare build`).
6. **Staging Deployment:** Run D1 migrations on staging (`wrangler d1 migrations apply --remote`) -> deploy Worker to staging.
7. **Staging E2E Smoke Tests:** Playwright critical journeys against `staging.ansor.studio` (public routes, refresh, language switch, inquiry validation, admin auth/RBAC check).
8. **Production Gate:** GitHub Protected Environment manual approval -> D1 backup export (`wrangler d1 export`) -> apply migrations -> deploy Production Worker -> post-deploy health & SEO smoke checks.

---

## 5. DNS Cutover & Emergency Rollback

- **Cutover:** Replace GitHub Pages `A` records (`185.199.*`) in Cloudflare DNS with Cloudflare Workers Custom Domain (`ansor.studio` + `www.ansor.studio` `301` redirect to apex) with SSL/TLS mode **Full (Strict)**, Always Use HTTPS, and Cloudflare WAF Managed Rules enabled.
- **Rollback:**
  1. Worker rollback: `npx wrangler rollback` to previous deployment ID.
  2. Database rollback: restore D1 snapshot (`wrangler d1 time-travel restore` or pre-deploy SQL export).
  3. Last-resort static fallback: repoint DNS `A` records to GitHub Pages (`v1.0-production-baseline`).
