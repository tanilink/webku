# ANSOR STUDIO 2.0 — MIGRATION & EXECUTION PLAN

## 1. Non-Destructive Backup & Safety Protocol (Phase 16 Compliance)

Before writing any Ansor Studio 2.0 application code (Phase B):
1. **Preserve Production Baseline (`686941b`):** Tag commit `686941b` locally as `v1.0-production-baseline`.
2. **Preserve Local v1.5 Editorial Assets & Work:** Commit or stash current local v1.5 Warm Editorial changes (`index.html`, `css/styles.css`, `js/*`, `images/covers/*.webp`) on a dedicated branch `archive/v1.5-warm-editorial` so all 5 generated WebP covers and design tokens remain safely accessible.
3. **Create Clean Working Branch:** Branch `feat/ansor-studio-2.0` from `main` (or `archive/v1.5-warm-editorial`) for controlled Phase B–H development.
4. **Asset Integrity Check:** Record file counts & SHA-256 checksums of all 7 APKs, 7 PNG icons, 27 screenshots, 5 WebP covers, and 2 novel ebooks (`PDF`, `EPUB`) prior to moving them into `public/` or Cloudflare R2.
5. **No Premature Production Push:** Keep `origin/main` (`https://ansor.studio`) untouched until staging passes the Strict Release Gate (Section 22) and the user approves production cutover.

---

## 2. Content & Route Migration Mapping

- **12 Products:** Seeded into D1 `products` + `product_translations` (`id` + `en`) preserving all verified descriptions, tech stacks, APK/external links, and demo tables (explicitly labeled as Sample Data).
- **3 Services:** Seeded into `services` + `service_translations` (`Telegram Bot + AI`, `WhatsApp Bot Business API`, `Custom Web & Android Solutions`).
- **Editorial / Journal:** *Layar Retak* migrated from `novel/layar-retak.html` (8 full chapters) + Web Speech audio engine from `novel/Layaretak.html` into `/id/journal/layar-retak` (and `/en/journal/layar-retak` with translation/summary fallback).
- **Legacy Redirects (`301`):**
  - `/index.html` -> `/id`
  - `/novel/layar-retak.html` -> `/id/journal/layar-retak`
  - `/novel/Layaretak.html` -> `/id/journal/layar-retak`
  - Preserve `/apk/*` and `/novel/layar-retak.pdf|epub` (or redirect `301` to canonical R2/static download paths).

---

## 3. Controlled Phased Rollout (Phases A–H)

| Phase | Scope | Exit Gate |
| :--- | :--- | :--- |
| **Phase A (Current)** | Phase 0 Audit + Phase 1 Architecture & DB Design Docs | All 12 Phase 0–1 Markdown deliverables complete & reviewed. |
| **Phase B** | Backup branches, Next.js (OpenNext Cloudflare) scaffold, Drizzle + D1 schema, Auth/MFA/RBAC core, Design System tokens | `npm run typecheck`, `lint`, and DB migrations pass locally. |
| **Phase C** | 10 main public pages (`/id/*`, `/en/*`), header mega menu, footer, search, custom 404, theme & language switchers | All public routes render HTTP `200` with zero broken links. |
| **Phase D** | Dynamic Products catalog & 12 standalone detail pages, Services, Ecosystem, Lab, Journal (+ *Layar Retak* audio reader), SEO (`sitemap.xml`, `robots.txt`, `hreflang`, JSON-LD) | Standalone URLs survive direct access & refresh; SEO validator passes. |
| **Phase E** | Functional CMS & `/admin` Dashboard (CRUD for products, categories, services, journal, media, SEO, menus, translations, drafts, preview, schedules, revisions/rollback, inquiries, audit logs) | Integration tests pass for all CMS operations & RBAC enforcement. |
| **Phase F** | Motion system (adaptive CSS/lightweight WebGL with `prefers-reduced-motion` fallback), refreshed logo, interactive diagrams | Mobile & desktop CWV targets verified (`LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`). |
| **Phase G** | Comprehensive QA (Vitest unit/integration + Playwright 22 E2E journeys + axe a11y + security tests) & test reports | Zero failing mandatory tests; zero critical/high security findings. |
| **Phase H** | GitHub Actions CI/CD, Cloudflare Staging deploy + smoke tests, DNS/SSL cutover, Production deploy + health check + Rollback guide | All Release Gates (Section 22) green & verified on production URL. |

---

## 4. Rollback Procedure Summary

- **If Staging Fails:** Halt promotion; inspect GitHub Actions & Wrangler logs; fix on feature branch.
- **If Production Cutover Fails:**
  1. Immediately revert Cloudflare Worker deployment via `wrangler rollback` (or Cloudflare Dashboard deployment history).
  2. Roll back D1 database schema only via pre-tested down-migration or restore automatic D1 Time Travel / pre-release snapshot.
  3. Emergency DNS fallback: repoint Cloudflare DNS `A` records back to GitHub Pages (`185.199.108.153`–`111.153`) serving `v1.0-production-baseline` (`686941b`).
