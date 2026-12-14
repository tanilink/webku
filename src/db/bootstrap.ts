import type { DbInstance } from './client';

/**
 * Ensures all SQLite/D1 schema tables exist when running locally or in integration tests.
 * Production D1 uses the same DDL statements via Drizzle migrations (`drizzle/`).
 */
export const SCHEMA_DDL_STATEMENTS: readonly string[] = [
  `CREATE TABLE IF NOT EXISTS roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    permissions_json TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS admin_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    display_name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role_id INTEGER NOT NULL REFERENCES roles(id),
    mfa_enabled INTEGER NOT NULL DEFAULT 0,
    mfa_secret_enc TEXT,
    backup_codes_hash_json TEXT,
    is_active INTEGER NOT NULL DEFAULT 1,
    last_login_at TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS admin_sessions (
    id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
    mfa_verified INTEGER NOT NULL DEFAULT 0,
    ip_hash TEXT NOT NULL,
    user_agent TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    actor_user_id INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    diff_json TEXT,
    ip_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS rate_limits (
    key TEXT PRIMARY KEY,
    count INTEGER NOT NULL DEFAULT 0,
    reset_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS languages (
    code TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    is_default INTEGER NOT NULL DEFAULT 0,
    is_enabled INTEGER NOT NULL DEFAULT 1
  )`,
  `CREATE TABLE IF NOT EXISTS media_assets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    r2_key TEXT NOT NULL UNIQUE,
    public_url TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    byte_size INTEGER NOT NULL,
    width INTEGER,
    height INTEGER,
    alt_id TEXT NOT NULL DEFAULT '',
    alt_en TEXT NOT NULL DEFAULT '',
    sha256 TEXT NOT NULL,
    inline_data_base64 TEXT,
    uploaded_by INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS product_categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    name_id TEXT NOT NULL,
    name_en TEXT NOT NULL,
    desc_id TEXT NOT NULL DEFAULT '',
    desc_en TEXT NOT NULL DEFAULT ''
  )`,
  `CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    category_id INTEGER NOT NULL REFERENCES product_categories(id),
    status TEXT NOT NULL DEFAULT 'live',
    workflow_state TEXT NOT NULL DEFAULT 'published',
    is_featured INTEGER NOT NULL DEFAULT 0,
    popularity_score INTEGER NOT NULL DEFAULT 0,
    version TEXT NOT NULL DEFAULT '1.0.0',
    package_size TEXT NOT NULL DEFAULT '',
    pricing_json TEXT,
    tech_stack_json TEXT NOT NULL DEFAULT '[]',
    download_url TEXT,
    external_url TEXT,
    repo_url TEXT,
    cover_media_id INTEGER REFERENCES media_assets(id) ON DELETE SET NULL,
    icon_media_id INTEGER REFERENCES media_assets(id) ON DELETE SET NULL,
    published_at TEXT,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS product_translations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    lang TEXT NOT NULL,
    title TEXT NOT NULL,
    tagline TEXT NOT NULL,
    overview_md TEXT NOT NULL,
    problem_md TEXT NOT NULL DEFAULT '',
    features_json TEXT NOT NULL DEFAULT '[]',
    benefits_json TEXT NOT NULL DEFAULT '[]',
    workflow_md TEXT NOT NULL DEFAULT '',
    architecture_md TEXT NOT NULL DEFAULT '',
    case_study_md TEXT NOT NULL DEFAULT '',
    docs_md TEXT NOT NULL DEFAULT '',
    changelog_md TEXT NOT NULL DEFAULT '',
    faq_json TEXT NOT NULL DEFAULT '[]',
    seo_title TEXT NOT NULL DEFAULT '',
    seo_description TEXT NOT NULL DEFAULT ''
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS product_lang_unique ON product_translations(product_id, lang)`,
  `CREATE TABLE IF NOT EXISTS product_media (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    media_id INTEGER NOT NULL REFERENCES media_assets(id) ON DELETE CASCADE,
    kind TEXT NOT NULL DEFAULT 'screenshot',
    sort_order INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    category_slug TEXT NOT NULL DEFAULT 'automation',
    workflow_state TEXT NOT NULL DEFAULT 'published',
    pricing_json TEXT,
    is_featured INTEGER NOT NULL DEFAULT 0,
    sort_order INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS service_translations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    service_id INTEGER NOT NULL REFERENCES services(id) ON DELETE CASCADE,
    lang TEXT NOT NULL,
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    problems_md TEXT NOT NULL DEFAULT '',
    scope_md TEXT NOT NULL DEFAULT '',
    deliverables_json TEXT NOT NULL DEFAULT '[]',
    methodology_md TEXT NOT NULL DEFAULT '',
    process_json TEXT NOT NULL DEFAULT '[]',
    faq_json TEXT NOT NULL DEFAULT '[]',
    seo_title TEXT NOT NULL DEFAULT '',
    seo_description TEXT NOT NULL DEFAULT ''
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS service_lang_unique ON service_translations(service_id, lang)`,
  `CREATE TABLE IF NOT EXISTS authors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    role_id_text TEXT NOT NULL,
    role_en_text TEXT NOT NULL,
    bio_id TEXT NOT NULL,
    bio_en TEXT NOT NULL,
    avatar_url TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS journal_articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL,
    author_id INTEGER NOT NULL REFERENCES authors(id),
    cover_media_id INTEGER REFERENCES media_assets(id) ON DELETE SET NULL,
    audio_enabled INTEGER NOT NULL DEFAULT 0,
    pdf_url TEXT,
    epub_url TEXT,
    workflow_state TEXT NOT NULL DEFAULT 'published',
    published_at TEXT,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS journal_translations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    article_id INTEGER NOT NULL REFERENCES journal_articles(id) ON DELETE CASCADE,
    lang TEXT NOT NULL,
    title TEXT NOT NULL,
    excerpt TEXT NOT NULL,
    body_md TEXT NOT NULL,
    reading_minutes INTEGER NOT NULL DEFAULT 5,
    seo_title TEXT NOT NULL DEFAULT '',
    seo_description TEXT NOT NULL DEFAULT ''
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS journal_lang_unique ON journal_translations(article_id, lang)`,
  `CREATE TABLE IF NOT EXISTS tags (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    name_id TEXT NOT NULL,
    name_en TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS content_tags (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    entity_type TEXT NOT NULL,
    entity_id INTEGER NOT NULL,
    tag_id INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS pages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    content_id_json TEXT NOT NULL,
    content_en_json TEXT NOT NULL,
    seo_json TEXT NOT NULL DEFAULT '{}',
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS navigation_menus (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    location TEXT NOT NULL,
    lang TEXT NOT NULL,
    items_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS redirects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    source_path TEXT NOT NULL UNIQUE,
    target_path TEXT NOT NULL,
    status_code INTEGER NOT NULL DEFAULT 301,
    is_active INTEGER NOT NULL DEFAULT 1
  )`,
  `CREATE TABLE IF NOT EXISTS inquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    service_type TEXT NOT NULL,
    budget_tier TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    lang TEXT NOT NULL DEFAULT 'id',
    status TEXT NOT NULL DEFAULT 'new',
    ip_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS content_revisions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    entity_type TEXT NOT NULL,
    entity_id INTEGER NOT NULL,
    version_num INTEGER NOT NULL,
    snapshot_json TEXT NOT NULL,
    author_id INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
    note TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS publishing_schedules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    entity_type TEXT NOT NULL,
    entity_id INTEGER NOT NULL,
    target_state TEXT NOT NULL,
    scheduled_for TEXT NOT NULL,
    executed_at TEXT,
    status TEXT NOT NULL DEFAULT 'pending'
  )`,
];

export async function ensureSchema(db: DbInstance): Promise<void> {
  const { sql } = await import('drizzle-orm');
  for (const stmt of SCHEMA_DDL_STATEMENTS) {
    await db.run(sql.raw(stmt));
  }
  // Idempotent additive column upgrade for pre-existing local SQLite/D1 databases
  try {
    await db.run(sql.raw('ALTER TABLE media_assets ADD COLUMN inline_data_base64 TEXT'));
  } catch {
    // Column already exists
  }
}
