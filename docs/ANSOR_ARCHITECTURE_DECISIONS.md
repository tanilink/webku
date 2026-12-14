# ANSOR STUDIO 2.0 — ARCHITECTURE DECISION RECORDS (ADR)

## ADR-001: Frontend & Full-Stack Framework Selection
- **Decision:** Migrate from monolithic static HTML to **Next.js (App Router, TypeScript)** running on **Cloudflare Workers** (`@opennextjs/cloudflare`).
- **Alternatives Considered:**
  1. *Preserve Static HTML/JS:* Lowest initial complexity, but cannot support a genuine server-enforced CMS, MFA, RBAC, dynamic drafts/previews, SQLite database, or scalable bilingual routing without bolting on an entirely separate backend app.
  2. *React + Vite SPA + Separate Express Backend:* Requires hosting two separate services; SPAs weaken initial SSR/SEO crawlability and hurt mobile LCP unless SSR is added.
  3. *Astro + Separate Headless CMS (Directus/Strapi):* Requires provisioning an external VPS/container (`$10–25+/mo`) for the headless CMS + Postgres.
- **Trade-offs:** Next.js on OpenNext/Cloudflare requires careful Workers edge-runtime compatibility (using Web Crypto APIs instead of Node-only native bindings like `bcrypt` or `sharp` at runtime), in exchange for a single repository, true SSR SEO, standalone URLs, and near-zero infrastructure cost.

## ADR-002: Database & ORM Selection
- **Decision:** **Cloudflare D1 (SQLite)** with **Drizzle ORM**.
- **Alternatives Considered:** External managed PostgreSQL (Supabase/Neon), MongoDB Atlas.
- **Trade-offs:** D1 runs natively inside Cloudflare's network with zero TCP connection pooling headaches on serverless Workers and generous free limits; Drizzle gives strict TypeScript schemas and SQL migrations without heavy ORM runtime overhead.

## ADR-003: Media & APK Binary Storage
- **Decision:** **Cloudflare R2** object storage (with local `public/` fallback for core static brand assets).
- **Alternatives Considered:** Storing APKs/media inside Git repository; AWS S3; Cloudinary.
- **Trade-offs:** Keeping 8.4+ MB of APKs and future CMS media inside Git bloats clone times and blocks dynamic CMS uploads. R2 charges zero egress fees and integrates directly with Workers bindings.

## ADR-004: Authentication, MFA & RBAC Design
- **Decision:** Custom minimal, audited session auth on Workers using **Web Crypto PBKDF2/scrypt + HMAC-SHA256 HTTP-only cookies + RFC 6238 TOTP MFA** (`otpauth` / Web Crypto) + RBAC middleware.
- **Alternatives Considered:** External SaaS auth (Clerk/Auth0), heavy Node-only auth adapters.
- **Trade-offs:** Zero per-MAU vendor lock-in and full control over MFA enforcement, session invalidation, RBAC permissions, and immutable audit logging inside D1. Requires thorough automated security testing in Phase G.

## ADR-005: Bilingual Routing & Fallback Strategy
- **Decision:** Path-prefixed routes (`/id/*`, `/en/*`) with `id` default and DB translation mapping (`translation_group_id`).
- **Alternatives Considered:** Subdomains (`en.ansor.studio`), query params (`?lang=en`), cookie-only switching.
- **Trade-offs:** Path prefixes produce clean canonical URLs, accurate `hreflang` links, and zero cross-domain cookie friction. Untranslated entries gracefully fall back to `id` with an explicit notice and `noindex` or canonical handling to avoid thin/broken pages.

## ADR-006: Visual Identity & Adaptive Motion
- **Decision:** Adopt the **Warm Editorial Craft** hybrid identity (Warm Cream `#F5EFE3`, Deep Botanical Forest `#162C24`, Honey Gold `#E4A83B` + Deep Forest Dark Mode) paired with CSS-first motion and capability-gated lightweight canvas/SVG ambient visuals.
- **Alternatives Considered:** Heavy Three.js full-screen 3D scene on every page.
- **Trade-offs:** Heavy WebGL destroys mobile LCP (`> 2.5s`) and battery life. CSS scroll/reveal animations + selective lightweight canvas/SVG visuals with `prefers-reduced-motion` guard keep `LCP <= 2.5s` and `INP <= 200ms`.
