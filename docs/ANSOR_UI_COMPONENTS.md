# ANSOR STUDIO 2.0 — UI COMPONENTS SPECIFICATION

## 1. Global Layout & Navigation Components
- **`SiteHeader`**: Sticky editorial pill navbar with `A.` monogram, top-level links, animated **MegaMenu** (Products, Services, Ecosystem/Lab, Studio), Global Search trigger, Indonesian/English **LanguageSwitcher**, Dark/Light **ThemeToggle**, and responsive **MobileDrawer**.
- **`Breadcrumb`**: Hierarchical semantic `<nav aria-label="Breadcrumb">` on all nested pages (`/id/products/[slug]`, `/id/services/[slug]`, `/id/journal/[slug]`).
- **`SiteFooter`**: 4-column Deep Forest footer with brand summary, verified GitHub/WhatsApp/Email links, quick navigation, services, and legal links.

## 2. Content & Catalog Components
- **`ProductCard`**: Links directly to `/[lang]/products/[slug]` (no popup-only detail!), displaying 16:9 WebP/screenshot media, PNG/SVG app icon, category + status badge (`Live`, `Beta`, `Development`, `Experimental`, `Maintenance`, `Discontinued`), tech tags, and optional quick download link.
- **`ProductDetailView`**: Modular detail page layout composing Overview, Problem Solved, Features, Benefits, Screenshot Gallery + Lightbox, Workflow/Architecture, Tech Stack, Case Study/Demo tables (with explicit Sample Data markers when applicable), Changelog, FAQ (`<details>`), and verified Download/Access bar.
- **`ServiceCard` & `PackageTier`**: Service overview cards and structured pricing packages (`Most Popular` gold badge, configurable pricing).
- **`WorkflowTimeline`**: Numbered `01`–`06` responsive step progression.
- **`ArticleReader`**: Journal article layout with automatic **Table of Contents**, **ReadingProgressBar**, syntax-highlighted code blocks, author profile, social share buttons, related articles, and optional **Web Speech API AudioNarrationBar** (preserved from `Layaretak.html` for *Layar Retak*).

## 3. Interactive & Motion Primitives
- **`MotionReveal` & `MagneticCTA`**: IntersectionObserver reveal + pointer magnetic hover, automatically disabled on touch/reduced-motion devices.
- **`EcosystemNetworkCanvas`**: Lightweight adaptive SVG/Canvas node visualization for `/ecosystem` and `/lab` with static SVG fallback.
- **`InquiryForm`**: Server-validated form (Zod + origin/Turnstile protection) + instant WhatsApp brief link.
- **`Toast` & `SkeletonCard`**: Accessible `role="status"` notifications and loading skeletons.

## 4. Admin CMS Components (`/admin`)
- **`AdminShell`**: Sidebar navigation, RBAC role indicator, MFA session badge, logout.
- **`ContentEditor`**: Bilingual (`id`/`en`) tabbed editor with Markdown/MDX preview, SEO fields, status/schedule controls, and Revision History diff/rollback drawer.
- **`MediaManager`**: Drag-and-drop validated uploader to R2 + alt-text editor.
