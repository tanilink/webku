# ANSOR STUDIO 2.0 — ROLLBACK & RECOVERY GUIDE (`ANSOR_ROLLBACK_GUIDE.md`)

**Baseline Production Tag:** `v1.0-production-baseline` (Commit `686941b` — original static GitHub Pages site)  
**v1.5 Archive Branch:** `archive/v1.5-warm-editorial` (Commit `ac77ed0`)

---

## 1. Rollback Decision Triggers

Execute an immediate rollback if any post-deployment health check fails on `https://ansor.studio` or `https://staging.ansor.studio`:
- `/api/v1/health` returns non-200 or D1 connectivity failure.
- `/id`, `/en`, or `/sitemap.xml` returns HTTP `5xx` or broken rendering.
- Admin login / RBAC enforcement / content publishing regressions appear.
- Core Web Vitals or error rates breach acceptable thresholds in Cloudflare Workers logs.

---

## 2. Emergency Cloudflare Worker Rollback (RTO < 2 Minutes)

Cloudflare Workers keeps immutable deployment versions:

```bash
# List recent Worker deployments for production
npx wrangler deployments list --env production

# Roll back immediately to the last healthy version ID
npx wrangler rollback <VERSION_ID> --env production --message "Rollback due to post-deploy failure"
```

---

## 3. D1 Database Backup & Restore Procedure

`.github/workflows/ci-cd.yml` exports `./d1-pre-deploy-backup.sql` before every production D1 migration.

### Restore from Pre-Deploy SQL Export
```bash
# Always capture the broken state first for forensics
npx wrangler d1 export ansor-studio-db-prod --env production --remote --output=./d1-failed-state.sql

# Restore pre-deploy SQL snapshot
npx wrangler d1 execute ansor-studio-db-prod --env production --remote --file=./d1-pre-deploy-backup.sql
```

### Cloudflare D1 Time Travel (Point-in-Time Recovery)
```bash
# Inspect bookmark before the bad migration timestamp
npx wrangler d1 time-travel info ansor-studio-db-prod --timestamp="2026-12-14T15:00:00Z"

# Restore to specific bookmark
npx wrangler d1 time-travel restore ansor-studio-db-prod --bookmark="<BOOKMARK_ID>"
```

---

## 4. Full Cutback to Legacy Static Baseline (`v1.0-production-baseline`)

If Cloudflare Workers infrastructure experiences an account-level outage during DNS cutover:
1. Restore DNS A-records on Cloudflare DNS (`ansor.studio`) to GitHub Pages (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`).
2. Or restore GitHub `main` / static branch from immutable tag `v1.0-production-baseline` (`git checkout v1.0-production-baseline`).

---

## 5. CMS Content Revision Rollback (No Deploy Needed)

Editorial mistakes inside published Products, Services, or Journal articles do **not** require a code rollback:
1. Log in to `/admin` -> **Revisions** tab.
2. Locate the prior snapshot row by `entity_type`, `entity_id`, and `created_at`.
3. Click **Rollback**, restoring both entity metadata and all `id`/`en` translations (`src/app/api/v1/admin/revisions/route.ts`), logged automatically in `audit_logs`.
