# ANSOR STUDIO 2.0 — ROUTE INVENTORY & URL MIGRATION MAP

## 1. Existing Production Routes (`https://ansor.studio` @ `686941b`)

| Current Path | HTTP Status (Live) | Content Type | Notes / Issues |
| :--- | :---: | :--- | :--- |
| `/` | `200` | `text/html` | Single-page portfolio; all 12 products open in JS modal only. |
| `/novel/layar-retak.html` | `200` | `text/html` | Full 8-chapter novel reader; back link hardcoded to `https://ansor.studio`. |
| `/novel/Layaretak.html` | `200` (in repo) | `text/html` | Older 3-chapter draft with Web Speech API audio reader; unlinked from `/`. |
| `/novel/layar-retak.pdf` | `200` (in repo) | `application/pdf` | Unlinked in prod `index.html` (`alert` bug). |
| `/novel/layar-retak.epub` | `200` (in repo) | `application/epub+zip` | Unlinked in prod `index.html` (`alert` bug). |
| `/apk/Smart%20HPP.apk` | `200` | Android APK | Working APK download. |
| `/apk/ayamsorri.apk` | `200` | Android APK | Working APK download. |
| `/apk/scannerpro.apk` | `200` | Android APK | Working APK download. |
| `/apk/MSMAIL.apk` | `200` | Android APK | Working APK download. |
| `/apk/moeslem-daily-tracker.apk` | `200` (in repo) | Android APK | Broken trigger in prod modal due to case-sensitive JS bug. |
| `/apk/Markaz%20Laundry.apk` | `200` (in repo) | Android APK | Working APK download. |
| `/apk/Web%20Desa.apk` | `200` (in repo) | Android APK | Working APK download. |
| `/robots.txt` | `404` | — | Missing in prod (`686941b`); added in local v1.5. |
| `/sitemap.xml` | `404` | — | Missing in prod (`686941b`); added in local v1.5. |
| `/404` (unknown routes) | GitHub Pages default 404 | `text/html` | No branded/bilingual custom 404 page. |

---

## 2. Target Ansor Studio 2.0 Hierarchical Routes

Default language `/` redirects (`307`/`302` or canonical `/id` entry) to `/id` (Indonesian default), with full `/en` mirror:

### Core Navigation Routes (`/id/*` and `/en/*`)
- `/id` & `/en` — Home
- `/id/products` & `/en/products` — Product Catalog (all 7 categories + status filters)
- `/id/products/category/[categorySlug]` & `/en/products/category/[categorySlug]` — Category view
- `/id/products/[slug]` & `/en/products/[slug]` — Standalone Product Detail Page (12 initial products)
- `/id/services` & `/en/services` — Services Overview
- `/id/services/[slug]` & `/en/services/[slug]` — Service Detail Page
- `/id/ecosystem` & `/en/ecosystem` — Technology Ecosystem
- `/id/lab` & `/en/lab` — Innovation Lab
- `/id/journal` & `/en/journal` — Journal / Blog Index
- `/id/journal/[slug]` & `/en/journal/[slug]` — Article / Literasi Detail Page
- `/id/about` & `/en/about` — About Studio
- `/id/workflow` & `/en/workflow` — Our Workflow
- `/id/stack` & `/en/stack` — Technology Stack
- `/id/contact` & `/en/contact` — Contact & Inquiry

### System, SEO & Admin Routes
- `/id/search` & `/en/search` — Global Search Results
- `/id/privacy` & `/en/privacy` — Privacy Policy
- `/id/terms` & `/en/terms` — Terms & Software Licensing Notice
- `/admin` (`noindex`, MFA + RBAC protected) — Custom CMS & Admin Dashboard
- `/api/v1/*` — Backend REST API endpoints
- `/sitemap.xml` & `/robots.txt` — Dynamic SEO endpoints
- Custom 404 (`not-found`) for unknown paths

---

## 3. Legacy-to-2.0 Redirect Map (`301` Permanent)

| Legacy Route | Target 2.0 Route | Redirect Code |
| :--- | :--- | :---: |
| `/index.html` | `/id` | `301` |
| `/novel/layar-retak.html` | `/id/journal/layar-retak` | `301` |
| `/novel/Layaretak.html` | `/id/journal/layar-retak` | `301` |
| `/novel/layar-retak.pdf` | `/downloads/layar-retak.pdf` (or preserved `/novel/layar-retak.pdf`) | Preserve / `301` |
| `/novel/layar-retak.epub` | `/downloads/layar-retak.epub` (or preserved `/novel/layar-retak.epub`) | Preserve / `301` |
| `/apk/*` | Preserved or `301` to R2/download route | Preserve / `301` |
