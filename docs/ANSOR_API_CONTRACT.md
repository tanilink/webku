# ANSOR STUDIO 2.0 — API CONTRACT (`/api/v1`)

All endpoints return JSON (`Content-Type: application/json`), validate payloads with **Zod**, enforce server-side auth/RBAC on `/admin/*`, and return consistent error shapes:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "...", "details": {} } }
```

---

## 1. Public Endpoints

| Method | Path | Auth | Rate Limit | Purpose |
| :--- | :--- | :---: | :---: | :--- |
| `GET` | `/api/v1/health` | Public | 60/min | Health & D1 connectivity check for CI/CD smoke tests. |
| `GET` | `/api/v1/search?q=&lang=id&type=all` | Public | 60/min | Global search across published products, services, and journal articles. |
| `POST` | `/api/v1/inquiries` | Public + Origin/Turnstile | 5/min/IP | Validates & stores project/demo inquiries in D1; returns inquiry ref + verified WhatsApp URL. |
| `GET` | `/api/v1/media/[...key]` | Public | CDN cached | Streams public R2 media/APK/PDF/EPUB assets with `nosniff` and proper `Content-Type`. |

---

## 2. Authentication & Session Endpoints

| Method | Path | Auth | Rate Limit | Purpose |
| :--- | :--- | :---: | :---: | :--- |
| `POST` | `/api/v1/auth/login` | Public | 5/15m/IP+email | Verifies email + password; issues short-lived MFA challenge token (never full session if MFA enabled). |
| `POST` | `/api/v1/auth/mfa/verify` | Challenge Token | 5/15m | Verifies TOTP 6-digit code or backup recovery code; issues HTTP-only `Secure` session cookie + logs audit event. |
| `POST` | `/api/v1/auth/mfa/setup` | Authenticated Admin | 10/hr | Generates encrypted TOTP secret & QR URI for MFA enrollment. |
| `POST` | `/api/v1/auth/logout` | Authenticated | 30/min | Revokes session in D1 and clears cookie. |
| `GET` | `/api/v1/auth/me` | Authenticated | 60/min | Returns current user profile, role, and permission set. |

---

## 3. Admin CMS Endpoints (`/api/v1/admin/*`)

All `/api/v1/admin/*` routes require:
1. Valid, non-expired, MFA-verified session cookie in D1.
2. Matching `Origin` / CSRF token validation on state-changing requests (`POST`, `PUT`, `PATCH`, `DELETE`).
3. Role permission check (`super_admin`, `editor`, or `viewer` read-only).

| Resource | Endpoints | Allowed Roles | Notes |
| :--- | :--- | :--- | :--- |
| **Products** | `GET/POST /products`, `GET/PATCH/DELETE /products/[id]` | `viewer` (GET), `editor`/`super_admin` (write) | Manages metadata, status, pricing config, featured flag, translations, and creates revision snapshots. |
| **Categories** | `GET/POST /categories`, `PATCH/DELETE /categories/[id]` | `editor`/`super_admin` | Product & service categories. |
| **Services** | `GET/POST /services`, `GET/PATCH/DELETE /services/[id]` | `editor`/`super_admin` | Service overview, scope, deliverables, pricing, translations. |
| **Journal** | `GET/POST /journal`, `GET/PATCH/DELETE /journal/[id]` | `editor`/`super_admin` | Articles, categories, tags, TOC metadata, author, translations. |
| **Publishing** | `POST /content/[type]/[id]/publish`, `/unpublish`, `/schedule`, `/preview-token` | `editor`/`super_admin` | Workflow transitions + scheduled publish timestamps + signed preview links. |
| **Revisions** | `GET /revisions?entity=&id=`, `POST /revisions/[revId]/rollback` | `editor`/`super_admin` | Lists historical JSON snapshots and restores previous versions safely. |
| **Media Library** | `GET/POST /media`, `DELETE /media/[id]` | `editor`/`super_admin` | Validates magic bytes & size, uploads to R2, tracks references before deletion. |
| **SEO & Redirects** | `GET/PATCH /seo`, `GET/POST/DELETE /redirects` | `editor`/`super_admin` | Manages meta overrides, `noindex` flags, and `301` redirect rules. |
| **Menus & Lang** | `GET/PUT /menus`, `GET/PUT /translations` | `super_admin` / `editor` | Header/mega-menu/footer links & UI dictionary entries. |
| **Inquiries** | `GET /inquiries`, `PATCH /inquiries/[id]` | `viewer` (GET), `editor`/`super_admin` (status) | Triages incoming leads (`new`, `contacted`, `archived`). |
| **Users & Audit** | `GET/POST/PATCH /users`, `GET /audit-logs` | `super_admin` only | RBAC user administration and read-only security audit trail. |
