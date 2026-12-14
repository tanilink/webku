# ANSOR STUDIO 2.0 — DATABASE DESIGN (CLOUDFLARE D1 / DRIZZLE ORM)

Normalized SQLite schema covering only the entities required by the public platform and Admin CMS.

---

## 1. Entity-Relationship Summary

```
roles (1) <--- (*) admin_users (1) <--- (*) admin_sessions
                       |
                       +--- (*) audit_logs
                       +--- (*) authors (0..1)

product_categories (1) <--- (*) products (1) <--- (*) product_translations
                                   |
                                   +--- (*) product_media ---> media_assets

services (1) <--- (*) service_translations
journal_articles (1) <--- (*) journal_translations
       |
       +--- (*) content_tags ---> tags

pages (1) <--- (*) page_translations
navigation_menus (JSON tree / localized items)
content_revisions (polymorphic entity_type + entity_id + JSON snapshot)
publishing_schedules (polymorphic entity_type + entity_id + publish_at)
seo_metadata (polymorphic or per-translation columns + global defaults)
redirects (source_path -> target_path, status_code)
inquiries (name, email, phone, service_slug, message, status, created_at)
```

---

## 2. Core Tables

### Security, Auth & Governance
- **`roles`**: `id`, `slug` (`super_admin`, `editor`, `viewer`), `permissions_json`
- **`admin_users`**: `id`, `email` (unique), `password_hash`, `role_id`, `mfa_enabled`, `mfa_secret_enc`, `backup_codes_hash_json`, `is_active`, `last_login_at`, `created_at`
- **`admin_sessions`**: `id` (hashed token ID), `user_id`, `mfa_verified` (bool), `ip_hash`, `user_agent`, `expires_at`, `created_at`
- **`audit_logs`**: `id`, `actor_user_id`, `action` (`LOGIN`, `MFA_FAIL`, `CREATE_PRODUCT`, `ROLLBACK`, ...), `entity_type`, `entity_id`, `diff_json`, `ip_hash`, `created_at`

### Content & Multilingual Catalog
- **`languages`**: `code` (`id`, `en`), `name`, `is_default`, `is_enabled`
- **`product_categories`**: `id`, `slug` (unique), `sort_order`, `name_id`, `name_en`, `desc_id`, `desc_en`
- **`products`**: `id`, `slug` (unique), `category_id`, `status` (`live`, `development`, `maintenance`, `experimental`, `discontinued`, `beta`), `workflow_state` (`draft`, `scheduled`, `published`, `archived`), `is_featured`, `popularity_score`, `pricing_json` (nullable/optional), `tech_stack_json`, `download_url`, `external_url`, `repo_url`, `published_at`, `updated_at`
- **`product_translations`**: `id`, `product_id`, `lang`, `title`, `tagline`, `overview_md`, `problem_md`, `features_json`, `benefits_json`, `workflow_md`, `architecture_md`, `case_study_md`, `docs_md`, `changelog_md`, `faq_json`, `seo_title`, `seo_description`, `og_image_id`, `UNIQUE(product_id, lang)`
- **`product_media`**: `id`, `product_id`, `media_id`, `kind` (`cover`, `icon`, `screenshot`, `mockup`, `video`), `sort_order`
- **`services`**: `id`, `slug` (unique), `category_slug`, `workflow_state`, `pricing_json`, `is_featured`, `sort_order`, `updated_at`
- **`service_translations`**: `id`, `service_id`, `lang`, `title`, `summary`, `problems_md`, `scope_md`, `deliverables_json`, `methodology_md`, `process_json`, `faq_json`, `seo_title`, `seo_description`, `UNIQUE(service_id, lang)`
- **`authors`**: `id`, `slug`, `name`, `role_id_text`, `role_en_text`, `bio_id`, `bio_en`, `avatar_media_id`
- **`journal_articles`**: `id`, `slug` (unique), `category` (`technology`, `tutorials`, `engineering`, `umkm`, `stories`, `innovation`, `updates`), `author_id`, `cover_media_id`, `audio_enabled`, `pdf_url`, `epub_url`, `workflow_state`, `published_at`, `updated_at`
- **`journal_translations`**: `id`, `article_id`, `lang`, `title`, `excerpt`, `body_mdx`, `reading_minutes`, `seo_title`, `seo_description`, `UNIQUE(article_id, lang)`
- **`tags`** & **`content_tags`**: `id`, `slug`, `name_id`, `name_en`; polymorphic `(entity_type, entity_id, tag_id)`

### Media, Navigation, SEO, Operations
- **`media_assets`**: `id`, `r2_key` (unique), `mime_type`, `byte_size`, `width`, `height`, `alt_id`, `alt_en`, `sha256`, `uploaded_by`, `created_at`
- **`pages`**: `id`, `slug` (`home`, `about`, `workflow`, `ecosystem`, `lab`, `stack`, `privacy`, `terms`), `content_id_json`, `content_en_json`, `seo_json`, `updated_at`
- **`navigation_menus`**: `id`, `location` (`header_mega`, `footer`), `lang`, `items_json`, `updated_at`
- **`redirects`**: `id`, `source_path` (unique), `target_path`, `status_code` (`301`/`302`), `is_active`
- **`inquiries`**: `id`, `name`, `email`, `phone`, `service_type`, `budget_tier`, `message`, `lang`, `status` (`new`, `contacted`, `archived`), `ip_hash`, `created_at`
- **`content_revisions`**: `id`, `entity_type`, `entity_id`, `version_num`, `snapshot_json`, `author_id`, `note`, `created_at`
- **`publishing_schedules`**: `id`, `entity_type`, `entity_id`, `target_state` (`published`, `archived`), `scheduled_for`, `executed_at`, `status` (`pending`, `done`, `cancelled`)
