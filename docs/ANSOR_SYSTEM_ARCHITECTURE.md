# ANSOR STUDIO 2.0 — SYSTEM ARCHITECTURE

## 1. Architectural Overview

Ansor Studio 2.0 uses a **unified hybrid full-stack edge architecture** built on **Next.js (App Router, TypeScript)** deployed to **Cloudflare Workers** (via `@opennextjs/cloudflare`), paired with **Cloudflare D1** (SQLite + Drizzle ORM) for relational CMS/content data and **Cloudflare R2** for media, screenshots, ebooks, and Android APK distribution.

This provides true multi-page SSR/ISR SEO routes, custom REST API endpoints, server-enforced Admin CMS with MFA & RBAC, and zero-egress media delivery at minimal cost (fitting cleanly within Cloudflare Free / Workers Paid `$5/mo` bounds).

---

## 2. High-Level System Diagram

```
                        [ End Users / Search Crawlers / Admins ]
                                           |
                               HTTPS + TLS + HTTP/3
                                           v
                    [ Cloudflare Edge: DNS + WAF + DDoS + CDN Cache ]
                                           |
              +----------------------------+----------------------------+
              |                                                         |
              v                                                         v
 [ Next.js on Cloudflare Workers ]                           [ Cloudflare R2 Bucket ]
   |-- Middleware (i18n /id, /en, 301s, Security Headers)      |-- /covers/*.webp
   |-- Public SSR/ISR Pages (10 main + detail pages)           |-- /screenshots/*
   |-- SEO Endpoints (/sitemap.xml, /robots.txt)               |-- /apk/*.apk
   |-- Custom Admin CMS (/admin/*, noindex)                    |-- /ebooks/*.pdf|epub
   |-- API Route Handlers (/api/v1/*)
              |
              +--> [ Drizzle ORM ] --> [ Cloudflare D1 (SQLite) ]
              |                          |-- CMS Content & Translations
              |                          |-- Revisions & Schedules
              |                          |-- Admin Users, MFA, Sessions, Audit Logs
              |                          |-- Inquiries & Redirects
              |
              +--> [ Outbound Integrations ]
                   |-- WhatsApp Deep-Link / Business API (verified config)
                   |-- Error/Uptime Monitoring & Analytics Webhook
```

---

## 3. Core Subsystems

1. **Public Web Presentation Layer (`/id/*`, `/en/*`)**
   - Server-rendered React Server Components (RSC) reading published records directly from D1 (with edge caching / ISR tags invalidated when CMS publishes).
   - Standalone canonical URLs for every product, service, category, journal article, ecosystem item, and lab experiment.
2. **Bilingual & Routing Engine**
   - `id` (default) and `en` path prefixes, automatic `hreflang` alternates, language switcher mapping via translation group IDs, and DB-managed `301` redirects.
3. **Hybrid CMS & Admin Control Plane (`/admin/*` + `/api/v1/admin/*`)**
   - Protected by HTTP-only signed session cookies, Web Crypto password hashing, TOTP MFA verification, CSRF Origin checks, and server-side RBAC (`super_admin`, `editor`, `viewer`).
   - Supports draft/preview tokens, scheduled publishing, content revision snapshots with one-click rollback, SEO metadata editing, navigation menu management, media uploads to R2, and inquiry triage.
4. **Media & Binary Delivery Pipeline**
   - CMS uploads validated by magic bytes, MIME allowlist, and byte limits, stored in R2, and served with immutable cache headers (`Cache-Control: public, max-age=31536000, immutable`) and `X-Content-Type-Options: nosniff`.
5. **Observability, Security & QA Layer**
   - Immutable `audit_logs` on every admin mutation, structured JSON error logging, automated unit/integration/E2E tests, and GitHub Actions CI/CD.
