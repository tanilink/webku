import { integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

// ============================================================================
// 1. Security, Auth, RBAC & Audit
// ============================================================================

export const roles = sqliteTable('roles', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(), // 'super_admin' | 'editor' | 'viewer'
  name: text('name').notNull(),
  permissionsJson: text('permissions_json').notNull(),
});

export const adminUsers = sqliteTable('admin_users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').notNull().unique(),
  displayName: text('display_name').notNull(),
  passwordHash: text('password_hash').notNull(),
  roleId: integer('role_id')
    .notNull()
    .references(() => roles.id),
  mfaEnabled: integer('mfa_enabled', { mode: 'boolean' }).notNull().default(false),
  mfaSecretEnc: text('mfa_secret_enc'),
  backupCodesHashJson: text('backup_codes_hash_json'),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  lastLoginAt: text('last_login_at'),
  createdAt: text('created_at').notNull(),
});

export const adminSessions = sqliteTable('admin_sessions', {
  id: text('id').primaryKey(), // SHA-256 hash of raw session token
  userId: integer('user_id')
    .notNull()
    .references(() => adminUsers.id, { onDelete: 'cascade' }),
  mfaVerified: integer('mfa_verified', { mode: 'boolean' }).notNull().default(false),
  ipHash: text('ip_hash').notNull(),
  userAgent: text('user_agent').notNull(),
  expiresAt: text('expires_at').notNull(),
  createdAt: text('created_at').notNull(),
});

export const auditLogs = sqliteTable('audit_logs', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  actorUserId: integer('actor_user_id').references(() => adminUsers.id, { onDelete: 'set null' }),
  action: text('action').notNull(),
  entityType: text('entity_type').notNull(),
  entityId: text('entity_id').notNull(),
  diffJson: text('diff_json'),
  ipHash: text('ip_hash').notNull(),
  createdAt: text('created_at').notNull(),
});

export const rateLimits = sqliteTable('rate_limits', {
  key: text('key').primaryKey(),
  count: integer('count').notNull().default(0),
  resetAt: integer('reset_at').notNull(), // epoch ms
});

// ============================================================================
// 2. Languages, Media & Categories
// ============================================================================

export const languages = sqliteTable('languages', {
  code: text('code').primaryKey(), // 'id' | 'en'
  name: text('name').notNull(),
  isDefault: integer('is_default', { mode: 'boolean' }).notNull().default(false),
  isEnabled: integer('is_enabled', { mode: 'boolean' }).notNull().default(true),
});

export const mediaAssets = sqliteTable('media_assets', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  r2Key: text('r2_key').notNull().unique(),
  publicUrl: text('public_url').notNull(),
  mimeType: text('mime_type').notNull(),
  byteSize: integer('byte_size').notNull(),
  width: integer('width'),
  height: integer('height'),
  altId: text('alt_id').notNull().default(''),
  altEn: text('alt_en').notNull().default(''),
  sha256: text('sha256').notNull(),
  inlineDataBase64: text('inline_data_base64'),
  uploadedBy: integer('uploaded_by').references(() => adminUsers.id, { onDelete: 'set null' }),
  createdAt: text('created_at').notNull(),
});

export const productCategories = sqliteTable('product_categories', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  sortOrder: integer('sort_order').notNull().default(0),
  nameId: text('name_id').notNull(),
  nameEn: text('name_en').notNull(),
  descId: text('desc_id').notNull().default(''),
  descEn: text('desc_en').notNull().default(''),
});

// ============================================================================
// 3. Products & Catalog
// ============================================================================

export const products = sqliteTable('products', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  categoryId: integer('category_id')
    .notNull()
    .references(() => productCategories.id),
  status: text('status').notNull().default('live'), // live | development | maintenance | experimental | discontinued | beta
  workflowState: text('workflow_state').notNull().default('published'), // draft | scheduled | published | archived
  isFeatured: integer('is_featured', { mode: 'boolean' }).notNull().default(false),
  popularityScore: integer('popularity_score').notNull().default(0),
  version: text('version').notNull().default('1.0.0'),
  packageSize: text('package_size').notNull().default(''),
  pricingJson: text('pricing_json'), // nullable optional pricing config
  techStackJson: text('tech_stack_json').notNull().default('[]'),
  downloadUrl: text('download_url'),
  externalUrl: text('external_url'),
  repoUrl: text('repo_url'),
  coverMediaId: integer('cover_media_id').references(() => mediaAssets.id, { onDelete: 'set null' }),
  iconMediaId: integer('icon_media_id').references(() => mediaAssets.id, { onDelete: 'set null' }),
  publishedAt: text('published_at'),
  updatedAt: text('updated_at').notNull(),
});

export const productTranslations = sqliteTable(
  'product_translations',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    productId: integer('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    lang: text('lang').notNull(), // 'id' | 'en'
    title: text('title').notNull(),
    tagline: text('tagline').notNull(),
    overviewMd: text('overview_md').notNull(),
    problemMd: text('problem_md').notNull().default(''),
    featuresJson: text('features_json').notNull().default('[]'),
    benefitsJson: text('benefits_json').notNull().default('[]'),
    workflowMd: text('workflow_md').notNull().default(''),
    architectureMd: text('architecture_md').notNull().default(''),
    caseStudyMd: text('case_study_md').notNull().default(''),
    docsMd: text('docs_md').notNull().default(''),
    changelogMd: text('changelog_md').notNull().default(''),
    faqJson: text('faq_json').notNull().default('[]'),
    seoTitle: text('seo_title').notNull().default(''),
    seoDescription: text('seo_description').notNull().default(''),
  },
  (t) => [uniqueIndex('product_lang_unique').on(t.productId, t.lang)],
);

export const productMedia = sqliteTable('product_media', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  productId: integer('product_id')
    .notNull()
    .references(() => products.id, { onDelete: 'cascade' }),
  mediaId: integer('media_id')
    .notNull()
    .references(() => mediaAssets.id, { onDelete: 'cascade' }),
  kind: text('kind').notNull().default('screenshot'), // cover | icon | screenshot | mockup | video
  sortOrder: integer('sort_order').notNull().default(0),
});

// ============================================================================
// 4. Services
// ============================================================================

export const services = sqliteTable('services', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  categorySlug: text('category_slug').notNull().default('automation'),
  workflowState: text('workflow_state').notNull().default('published'),
  pricingJson: text('pricing_json'),
  isFeatured: integer('is_featured', { mode: 'boolean' }).notNull().default(false),
  sortOrder: integer('sort_order').notNull().default(0),
  updatedAt: text('updated_at').notNull(),
});

export const serviceTranslations = sqliteTable(
  'service_translations',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    serviceId: integer('service_id')
      .notNull()
      .references(() => services.id, { onDelete: 'cascade' }),
    lang: text('lang').notNull(),
    title: text('title').notNull(),
    summary: text('summary').notNull(),
    problemsMd: text('problems_md').notNull().default(''),
    scopeMd: text('scope_md').notNull().default(''),
    deliverablesJson: text('deliverables_json').notNull().default('[]'),
    methodologyMd: text('methodology_md').notNull().default(''),
    processJson: text('process_json').notNull().default('[]'),
    faqJson: text('faq_json').notNull().default('[]'),
    seoTitle: text('seo_title').notNull().default(''),
    seoDescription: text('seo_description').notNull().default(''),
  },
  (t) => [uniqueIndex('service_lang_unique').on(t.serviceId, t.lang)],
);

// ============================================================================
// 5. Journal / Blog & Tags
// ============================================================================

export const authors = sqliteTable('authors', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  roleIdText: text('role_id_text').notNull(),
  roleEnText: text('role_en_text').notNull(),
  bioId: text('bio_id').notNull(),
  bioEn: text('bio_en').notNull(),
  avatarUrl: text('avatar_url'),
});

export const journalArticles = sqliteTable('journal_articles', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  category: text('category').notNull(), // technology | tutorials | engineering | umkm | stories | innovation | updates
  authorId: integer('author_id')
    .notNull()
    .references(() => authors.id),
  coverMediaId: integer('cover_media_id').references(() => mediaAssets.id, { onDelete: 'set null' }),
  audioEnabled: integer('audio_enabled', { mode: 'boolean' }).notNull().default(false),
  pdfUrl: text('pdf_url'),
  epubUrl: text('epub_url'),
  workflowState: text('workflow_state').notNull().default('published'),
  publishedAt: text('published_at'),
  updatedAt: text('updated_at').notNull(),
});

export const journalTranslations = sqliteTable(
  'journal_translations',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    articleId: integer('article_id')
      .notNull()
      .references(() => journalArticles.id, { onDelete: 'cascade' }),
    lang: text('lang').notNull(),
    title: text('title').notNull(),
    excerpt: text('excerpt').notNull(),
    bodyMd: text('body_md').notNull(),
    readingMinutes: integer('reading_minutes').notNull().default(5),
    seoTitle: text('seo_title').notNull().default(''),
    seoDescription: text('seo_description').notNull().default(''),
  },
  (t) => [uniqueIndex('journal_lang_unique').on(t.articleId, t.lang)],
);

export const tags = sqliteTable('tags', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  nameId: text('name_id').notNull(),
  nameEn: text('name_en').notNull(),
});

export const contentTags = sqliteTable('content_tags', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  entityType: text('entity_type').notNull(), // 'product' | 'article'
  entityId: integer('entity_id').notNull(),
  tagId: integer('tag_id')
    .notNull()
    .references(() => tags.id, { onDelete: 'cascade' }),
});

// ============================================================================
// 6. Pages, Navigation, SEO Redirects, Inquiries, Revisions, Schedules
// ============================================================================

export const pages = sqliteTable('pages', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  contentIdJson: text('content_id_json').notNull(),
  contentEnJson: text('content_en_json').notNull(),
  seoJson: text('seo_json').notNull().default('{}'),
  updatedAt: text('updated_at').notNull(),
});

export const navigationMenus = sqliteTable('navigation_menus', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  location: text('location').notNull(), // 'header' | 'footer'
  lang: text('lang').notNull(),
  itemsJson: text('items_json').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const redirects = sqliteTable('redirects', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  sourcePath: text('source_path').notNull().unique(),
  targetPath: text('target_path').notNull(),
  statusCode: integer('status_code').notNull().default(301),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
});

export const inquiries = sqliteTable('inquiries', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull().default(''),
  serviceType: text('service_type').notNull(),
  budgetTier: text('budget_tier').notNull().default(''),
  message: text('message').notNull(),
  lang: text('lang').notNull().default('id'),
  status: text('status').notNull().default('new'), // new | contacted | archived
  ipHash: text('ip_hash').notNull(),
  createdAt: text('created_at').notNull(),
});

export const contentRevisions = sqliteTable('content_revisions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  entityType: text('entity_type').notNull(), // 'product' | 'service' | 'article' | 'page'
  entityId: integer('entity_id').notNull(),
  versionNum: integer('version_num').notNull(),
  snapshotJson: text('snapshot_json').notNull(),
  authorId: integer('author_id').references(() => adminUsers.id, { onDelete: 'set null' }),
  note: text('note').notNull().default(''),
  createdAt: text('created_at').notNull(),
});

export const publishingSchedules = sqliteTable('publishing_schedules', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  entityType: text('entity_type').notNull(),
  entityId: integer('entity_id').notNull(),
  targetState: text('target_state').notNull(), // 'published' | 'archived'
  scheduledFor: text('scheduled_for').notNull(),
  executedAt: text('executed_at'),
  status: text('status').notNull().default('pending'), // pending | done | cancelled
});
