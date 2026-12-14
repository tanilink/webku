# ANSOR STUDIO 2.0 — FEATURE INVENTORY

**Baseline Audited:** `https://github.com/tanilink/webku` @ `686941b` (Production) & Local v1.5 Working Tree (`c:\webkuAnsor`)

---

## 1. Existing Feature Inventory

| ID | Feature | Prod (`686941b`) Status | Local v1.5 Status | Target 2.0 Action | Conflict / Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **FT-01** | Hero Identity & Bio ("Mas Ansor — Android & Web Artisan") | Working (CSS indent bug) | Fixed & Redesigned | **Preserve & Enhance** | Migrate to localized `/id` & `/en` Home hero; preserve factual claims (7+ yrs, Kediri). |
| **FT-02** | Studio Stats Display (`18+ Proyek Bot`, `2.5k+ Downloads`, `4.9 Rating`, `7 APK`) | Working (inline spacing bug) | Fixed | **Preserve (Configurable)** | Must remain factually sourced/CMS-configurable; never fabricate live metrics. |
| **FT-03** | Category Filter (`All`, `Android`, `Web`, `Literasi`, `Recent`) | Working (`<span>` onclick) | Upgraded (`<button aria-pressed>`) | **Expand to 7 Categories + Search** | Map to Blueprint Section 6.1 categories on `/[lang]/products`. |
| **FT-04** | Global/Project Search | Absent | Added (`#projectSearch`) | **Upgrade to Global Search** | Search across Products, Services, and Journal articles (`/search` + header search). |
| **FT-05** | 12-Project Portfolio Grid | Partial (`Kasir Pintar` & `TokoUMKM` dead) | All 12 working | **Migrate to Standalone Pages** | **Conflict:** Blueprint 2.6–2.7 forbids popup-only product details. Convert every project into `/[lang]/products/[slug]`. |
| **FT-06** | Project Modal Detail & Tables | Working (broken `fab` icons, empty screenshots) | Fixed (`<dialog>`, WebP covers, PNG icons) | **Migrate to Product Detail Modules** | Preserve rich tables, feature lists, screenshots, and mockups on standalone detail pages. |
| **FT-07** | Direct APK Download (7 APKs) | Broken for `Moeslem Daily Tracker` | All 7 fixed | **Preserve & Host on R2/CDN** | Include file size, version, SHA-256 checksum, and changelog on product detail pages. |
| **FT-08** | Automation Bot Services (`Telegram +AI` & `WhatsApp Business API`) | Working (static cards + WA link) | Upgraded to 3 Package cards | **Migrate to `/[lang]/services` + Detail Pages** | Create standalone service detail pages (`/services/telegram-bot-ai`, `/services/whatsapp-bot-api`, `/services/custom-web-android`). |
| **FT-09** | WhatsApp Inquiry CTA (`wa.me/6287859000779`) | Working (footer link truncated) | Working + Brief Builder | **Preserve & Add Server Inquiry Form** | Keep verified WhatsApp integration + add server-validated Inquiry DB storage & admin panel. |
| **FT-10** | Novel `Layar Retak` Online Reader (`layar-retak.html`) | Working (8 chapters, no audio, viewport bug) | Viewport/links fixed | **Migrate to `/id/journal/layar-retak` + `/en/...`** | Preserve full 8-chapter text, add reading progress, TOC, and PDF/EPUB download links. |
| **FT-11** | Novel Audio Narration (`Layaretak.html`) | Orphaned file (Web Speech API `id-ID`) | Orphaned file | **Preserve & Integrate into Reader** | Merge Web Speech API (`Play`/`Pause`/`Stop`/voice select) into the modern Journal/Literasi reader. |
| **FT-12** | Novel PDF & EPUB Downloads | Broken (`alert` placeholder) | Fixed (real files linked) | **Preserve** | Serve `layar-retak.pdf` & `layar-retak.epub` reliably with download metadata. |
| **FT-13** | Dark / Light Theme Switcher | Absent | Added (`localStorage`) | **Preserve & Unify** | Retain adaptive Warm Editorial Light + Deep Forest Dark across all pages & admin. |
| **FT-14** | FAQ Accordion & Workflow Section | Absent in prod | Added in local v1.5 | **Preserve & Expand** | Promote Workflow to standalone `/[lang]/workflow` page + reusable FAQ module. |
| **FT-15** | Screenshot Lightbox | Absent in prod | Added (`<dialog>`) | **Preserve on Product Detail Pages** | Keep keyboard-accessible lightbox inside standalone product detail galleries. |

---

## 2. Missing Blueprint 2.0 Features (To Be Built in Phases B–H)

1. **Multi-Page Bilingual Architecture (`/id/*` & `/en/*`)** with 10 main sections, mega menu, breadcrumbs, and custom 404.
2. **Technology Ecosystem & Innovation Lab** standalone pages separating experimental prototypes (`Scanner Pro`, `Mas Ansor Mail`, `Ayam SorrI`, R&D) from production solutions.
3. **Journal / Blog Publishing Engine** with 7 categories, TOC, reading progress, code syntax highlighting, author profiles, tags, and social share.
4. **Hybrid CMS & Custom Admin Dashboard** with MFA, RBAC, CRUD for products/services/articles/media/menus/SEO/translations, drafts, preview, scheduling, revision rollback, audit logs, and inquiry management.
5. **Enterprise Security, CI/CD (GitHub Actions), & Automated QA Suite** (unit, integration, E2E).
