# ANSOR STUDIO 2.0 — DEPLOYMENT GUIDE (`ANSOR_DEPLOYMENT_GUIDE.md`)

**Target Platform:** Cloudflare Workers (`@opennextjs/cloudflare` + Wrangler 4) + Cloudflare D1 + Cloudflare R2 + GitHub Actions (`ubuntu-latest`)  
**Repository:** `https://github.com/tanilink/webku`  
**Production Domain:** `https://ansor.studio` (Baseline backup tag: `v1.0-production-baseline`)

---

## 1. Current Readiness & Blockers Before Cutover

Before pushing to `main` for automated Staging & Production deployment via `.github/workflows/ci-cd.yml`, complete these one-time external provisioning steps (currently **BLOCKED** pending Cloudflare credentials):

1. **Provision Cloudflare D1 Databases & R2 Buckets:**
   - **Completed (D1 APAC):**
     - `ansor-studio-db-staging`: `b1014fea-271b-41e0-a74d-b25a10e93849` (schema `0000_fearless_newton_destine.sql` applied & `165` initial content rows seeded; *Layar Retak* `99,206`-char body verified using chunked `<= 30 KB` statements to respect D1's `SQLITE_TOOBIG` limit).
     - `ansor-studio-db-prod`: `1622c430-4298-4977-bf0c-db123d7b8cf1` (created cleanly; awaiting Staging approval before migration).
   - **Pending Manual Action (Cloudflare R2):**
     - `npx wrangler r2 bucket list` returns `Please enable R2 through the Cloudflare Dashboard. [code: 10042]`.
     - `r2_buckets` in `wrangler.jsonc` is commented out so Worker deploys succeed without R2 until enabled; after enabling R2 in Cloudflare Dashboard, create `ansor-studio-media-staging` & `ansor-studio-media-prod` and uncomment `r2_buckets` in `wrangler.jsonc`.
2. **`wrangler.jsonc` Binding IDs:** Already populated with the real Staging & Production D1 UUIDs above.
3. **Configure GitHub Environments & Repository Secrets:**
   - Create GitHub Environments: `staging` and `production` (require manual reviewer approval on `production`).
   - Add Secrets: `CLOUDFLARE_API_TOKEN` (Workers, D1, R2, Zones edit permissions) and `CLOUDFLARE_ACCOUNT_ID` (`182a8743760e97556dc7379db6523a4e`).
4. **Configure Cloudflare Worker Runtime Secrets (per environment):**
   ```bash
   npx wrangler secret put AUTH_SESSION_SECRET --env staging
   npx wrangler secret put MFA_ENCRYPTION_KEY --env staging
   npx wrangler secret put AUTH_SESSION_SECRET --env production
   npx wrangler secret put MFA_ENCRYPTION_KEY --env production
   ```
   Generate strong 32-byte hex/base64 values (`openssl rand -hex 32`). **Never commit secret values or dev defaults.**
5. **Cloudflare Dashboard WAF & Routing:**
   - Configure custom domains `staging.ansor.studio` (Staging Worker) and `ansor.studio` + `www.ansor.studio` (Production Worker) after removing legacy GitHub Pages A-records (`185.199.108.153`–`111.153`).
   - Enable Cloudflare WAF Managed Ruleset, Bot Fight Mode / Turnstile where appropriate, Strict SSL/TLS, and HSTS (`max-age=31536000; includeSubDomains`).

---

## 2. Database Schema Migration & Initial Content Seeding

Schema migrations live in `drizzle/` (`drizzle/0000_fearless_newton_destine.sql` covers all 24 tables).

### Apply Migrations Remotely
```bash
# Staging
npx wrangler d1 migrations apply ansor-studio-db-staging --env staging --remote

# Production (always export backup first!)
npx wrangler d1 export ansor-studio-db-prod --env production --remote --output=./d1-pre-deploy-backup.sql
npx wrangler d1 migrations apply ansor-studio-db-prod --env production --remote
```

### Seed Initial Catalog, Journal (*Layar Retak*), Services & Super Admin
For remote D1 seeding:
1. Run `npm run db:seed` locally against a clean staging SQLite export with **production secrets**:
   ```bash
   NODE_ENV=production ADMIN_SEED_EMAIL="mas@ansor.studio" ADMIN_SEED_PASSWORD="<strong-unique-password>" npx tsx src/db/seed.ts
   ```
2. Dump/import the seeded dataset (`products`, `product_categories`, `services`, `journal_articles`, translations, `navigation_menus`, `redirects`) into D1 via `wrangler d1 execute --remote --file=...`, or trigger the admin bootstrap workflow.
3. Log in immediately at `https://ansor.studio/admin`, open the **Security / MFA** panel, scan the TOTP QR/URI into an authenticator app, verify OTP, and store backup codes offline.

---

## 3. Automated CI/CD Pipeline (`.github/workflows/ci-cd.yml`)

Triggered on pushes to `main` (full pipeline) or `feat/ansor-studio-2.0` / PRs to `main` (`quality-and-build` only):

1. **`quality-and-build` (`ubuntu-latest`, Node 24):** `npm ci` -> `npm run lint` -> `npm run typecheck` -> `npm run test:unit` -> `npm run test:integration` -> `npm audit --audit-level=high` -> `npm run build` -> `npx opennextjs-cloudflare build` -> upload `.open-next` artifact.
2. **`deploy-staging` (`main` push):** Downloads `.open-next` artifact -> applies D1 migrations (`--env staging --remote`) -> deploys Worker (`npx wrangler deploy --env staging`) -> runs full Playwright E2E suite against `https://staging.ansor.studio`.
3. **`deploy-production` (`main` push, protected `production` environment):** Exports pre-deploy D1 backup -> applies D1 migrations (`--env production --remote`) -> deploys Worker (`npx wrangler deploy --env production`) -> verifies HTTP 200 on `/api/v1/health`, `/id`, `/en`, and `/sitemap.xml`.

---

## 4. Platform Note (Windows Local vs Linux CI)

- Local Windows development (`npm run dev`, `npm run build`, `npm start`, `npm test`, `npm run test:e2e`) uses Node.js + `better-sqlite3` (`ansor-dev.db`) and `.wrangler/local-r2`, automatically bypassed in `src/db/client.ts` unless active Cloudflare Workers context is detected.
- OpenNext Workers packaging (`npx opennextjs-cloudflare build`) requires Linux / WSL (`ubuntu-latest` in CI) because Windows blocks unprivileged `symlinkSync` during standalone module tracing.
