import { eq } from 'drizzle-orm';
import { getDb } from './client';
import { ensureSchema } from './bootstrap';
import {
  adminUsers,
  authors,
  contentRevisions,
  contentTags,
  journalArticles,
  journalTranslations,
  languages,
  mediaAssets,
  navigationMenus,
  pages,
  productCategories,
  productMedia,
  products,
  productTranslations,
  redirects,
  roles,
  services,
  serviceTranslations,
  tags,
} from './schema';
import { SEED_CATEGORIES, SEED_JOURNAL_ARTICLES, SEED_PRODUCTS, SEED_SERVICES } from './seed-data';
import { hashPassword, sha256Hex } from '../lib/security/crypto';
import { ROLE_PERMISSIONS } from '../lib/security/rbac';

export async function seedDatabase(options?: { quiet?: boolean }): Promise<void> {
  const db = await getDb();
  await ensureSchema(db);
  const now = new Date().toISOString();

  // 1. Languages
  for (const lang of [
    { code: 'id', name: 'Bahasa Indonesia', isDefault: true, isEnabled: true },
    { code: 'en', name: 'English', isDefault: false, isEnabled: true },
  ]) {
    await db
      .insert(languages)
      .values(lang)
      .onConflictDoUpdate({
        target: languages.code,
        set: { name: lang.name, isDefault: lang.isDefault, isEnabled: lang.isEnabled },
      });
  }

  // 2. Roles
  const roleEntries = [
    { slug: 'super_admin', name: 'Super Admin', permissionsJson: JSON.stringify(ROLE_PERMISSIONS.super_admin) },
    { slug: 'editor', name: 'Content Editor', permissionsJson: JSON.stringify(ROLE_PERMISSIONS.editor) },
    { slug: 'viewer', name: 'Read-Only Viewer', permissionsJson: JSON.stringify(ROLE_PERMISSIONS.viewer) },
  ];
  for (const r of roleEntries) {
    await db
      .insert(roles)
      .values(r)
      .onConflictDoUpdate({
        target: roles.slug,
        set: { name: r.name, permissionsJson: r.permissionsJson },
      });
  }

  const superAdminRole = await db.select().from(roles).where(eq(roles.slug, 'super_admin')).get();
  if (!superAdminRole) throw new Error('Failed to resolve super_admin role');

  // 3. Seed initial admin user only when configured or in non-production dev/test
  const seedEmail = process.env.ADMIN_SEED_EMAIL || (process.env.NODE_ENV !== 'production' ? 'admin@ansor.studio' : '');
  const seedPassword =
    process.env.ADMIN_SEED_PASSWORD || (process.env.NODE_ENV !== 'production' ? 'AnsorStudio2026!Dev' : '');

  if (seedEmail && seedPassword) {
    const existingAdmin = await db.select().from(adminUsers).where(eq(adminUsers.email, seedEmail)).get();
    if (!existingAdmin) {
      const passwordHash = await hashPassword(seedPassword);
      await db.insert(adminUsers).values({
        email: seedEmail,
        displayName: 'Mas Ansor (Admin)',
        passwordHash,
        roleId: superAdminRole.id,
        mfaEnabled: false,
        isActive: true,
        createdAt: now,
      });
    }
  }

  // 4. Categories
  const categoryMap = new Map<string, number>();
  for (const cat of SEED_CATEGORIES) {
    await db
      .insert(productCategories)
      .values(cat)
      .onConflictDoUpdate({
        target: productCategories.slug,
        set: {
          sortOrder: cat.sortOrder,
          nameId: cat.nameId,
          nameEn: cat.nameEn,
          descId: cat.descId,
          descEn: cat.descEn,
        },
      });
    const row = await db.select().from(productCategories).where(eq(productCategories.slug, cat.slug)).get();
    if (row) categoryMap.set(cat.slug, row.id);
  }

  // Helper to register media asset idempotently
  async function upsertMedia(url: string, altText: string): Promise<number> {
    const cleanKey = url.replace(/^\//, '');
    const ext = cleanKey.split('.').pop()?.toLowerCase() ?? 'png';
    const mime =
      ext === 'webp'
        ? 'image/webp'
        : ext === 'jpg' || ext === 'jpeg'
        ? 'image/jpeg'
        : ext === 'pdf'
        ? 'application/pdf'
        : ext === 'epub'
        ? 'application/epub+zip'
        : 'image/png';
    const existing = await db.select().from(mediaAssets).where(eq(mediaAssets.r2Key, cleanKey)).get();
    if (existing) return existing.id;

    const hash = await sha256Hex(cleanKey);
    const inserted = await db
      .insert(mediaAssets)
      .values({
        r2Key: cleanKey,
        publicUrl: url,
        mimeType: mime,
        byteSize: 1024,
        altId: altText,
        altEn: altText,
        sha256: hash,
        createdAt: now,
      })
      .returning({ id: mediaAssets.id });
    return inserted[0].id;
  }

  // 5. Products & Translations
  for (const p of SEED_PRODUCTS) {
    const categoryId = categoryMap.get(p.categorySlug);
    if (!categoryId) continue;

    const coverMediaId = await upsertMedia(p.coverUrl, p.id.title);
    const iconMediaId = p.iconUrl ? await upsertMedia(p.iconUrl, `${p.id.title} icon`) : null;

    await db
      .insert(products)
      .values({
        slug: p.slug,
        categoryId,
        status: p.status,
        workflowState: 'published',
        isFeatured: p.isFeatured,
        popularityScore: p.popularityScore,
        version: p.version,
        packageSize: p.packageSize,
        pricingJson: p.pricingJson,
        techStackJson: JSON.stringify(p.techStack),
        downloadUrl: p.downloadUrl,
        externalUrl: p.externalUrl,
        repoUrl: p.repoUrl,
        coverMediaId,
        iconMediaId,
        publishedAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: products.slug,
        set: {
          categoryId,
          status: p.status,
          isFeatured: p.isFeatured,
          popularityScore: p.popularityScore,
          version: p.version,
          packageSize: p.packageSize,
          pricingJson: p.pricingJson,
          techStackJson: JSON.stringify(p.techStack),
          downloadUrl: p.downloadUrl,
          externalUrl: p.externalUrl,
          coverMediaId,
          iconMediaId,
          updatedAt: now,
        },
      });

    const productRow = await db.select().from(products).where(eq(products.slug, p.slug)).get();
    if (!productRow) continue;

    for (const lang of ['id', 'en'] as const) {
      const t = p[lang];
      await db
        .insert(productTranslations)
        .values({
          productId: productRow.id,
          lang,
          title: t.title,
          tagline: t.tagline,
          overviewMd: t.overviewMd,
          problemMd: t.problemMd,
          featuresJson: JSON.stringify(t.features),
          benefitsJson: JSON.stringify(t.benefits),
          workflowMd: t.workflowMd,
          architectureMd: t.architectureMd,
          caseStudyMd: t.caseStudyMd,
          docsMd: t.docsMd,
          changelogMd: t.changelogMd,
          faqJson: JSON.stringify(t.faq),
          seoTitle: `${t.title} — Ansor.studio`,
          seoDescription: t.tagline,
        })
        .onConflictDoUpdate({
          target: [productTranslations.productId, productTranslations.lang],
          set: {
            title: t.title,
            tagline: t.tagline,
            overviewMd: t.overviewMd,
            problemMd: t.problemMd,
            featuresJson: JSON.stringify(t.features),
            benefitsJson: JSON.stringify(t.benefits),
            workflowMd: t.workflowMd,
            architectureMd: t.architectureMd,
            caseStudyMd: t.caseStudyMd,
            docsMd: t.docsMd,
            changelogMd: t.changelogMd,
            faqJson: JSON.stringify(t.faq),
            seoTitle: `${t.title} — Ansor.studio`,
            seoDescription: t.tagline,
          },
        });
    }

    // Seed screenshots gallery idempotently
    const existingMedia = await db
      .select()
      .from(productMedia)
      .where(eq(productMedia.productId, productRow.id))
      .all();
    if (existingMedia.length === 0) {
      for (let i = 0; i < p.screenshots.length; i++) {
        const mediaId = await upsertMedia(p.screenshots[i], `${p.id.title} screenshot ${i + 1}`);
        await db.insert(productMedia).values({
          productId: productRow.id,
          mediaId,
          kind: 'screenshot',
          sortOrder: i,
        });
      }
    }

    // Seed initial revision snapshot if none exists
    const existingRev = await db
      .select()
      .from(contentRevisions)
      .where(eq(contentRevisions.entityId, productRow.id))
      .all();
    if (!existingRev.some((r) => r.entityType === 'product')) {
      await db.insert(contentRevisions).values({
        entityType: 'product',
        entityId: productRow.id,
        versionNum: 1,
        snapshotJson: JSON.stringify({ slug: p.slug, version: p.version, id: p.id, en: p.en }),
        note: 'Initial migration from v1 repository',
        createdAt: now,
      });
    }
  }

  // 6. Services
  for (const s of SEED_SERVICES) {
    await db
      .insert(services)
      .values({
        slug: s.slug,
        categorySlug: s.categorySlug,
        workflowState: 'published',
        pricingJson: s.pricingJson,
        isFeatured: s.isFeatured,
        sortOrder: s.sortOrder,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: services.slug,
        set: {
          categorySlug: s.categorySlug,
          pricingJson: s.pricingJson,
          isFeatured: s.isFeatured,
          sortOrder: s.sortOrder,
          updatedAt: now,
        },
      });
    const serviceRow = await db.select().from(services).where(eq(services.slug, s.slug)).get();
    if (!serviceRow) continue;

    for (const lang of ['id', 'en'] as const) {
      const t = s[lang];
      await db
        .insert(serviceTranslations)
        .values({
          serviceId: serviceRow.id,
          lang,
          title: t.title,
          summary: t.summary,
          problemsMd: t.problemsMd,
          scopeMd: t.scopeMd,
          deliverablesJson: JSON.stringify(t.deliverables),
          methodologyMd: t.methodologyMd,
          processJson: JSON.stringify(t.process),
          faqJson: JSON.stringify(t.faq),
          seoTitle: `${t.title} — Ansor.studio`,
          seoDescription: t.summary,
        })
        .onConflictDoUpdate({
          target: [serviceTranslations.serviceId, serviceTranslations.lang],
          set: {
            title: t.title,
            summary: t.summary,
            problemsMd: t.problemsMd,
            scopeMd: t.scopeMd,
            deliverablesJson: JSON.stringify(t.deliverables),
            methodologyMd: t.methodologyMd,
            processJson: JSON.stringify(t.process),
            faqJson: JSON.stringify(t.faq),
            seoTitle: `${t.title} — Ansor.studio`,
            seoDescription: t.summary,
          },
        });
    }
  }

  // 7. Author & Journal Articles
  await db
    .insert(authors)
    .values({
      slug: 'mas-ansor',
      name: 'Mas Ansor',
      roleIdText: 'Android, Web & Automation Bot Artisan',
      roleEnText: 'Android, Web & Automation Bot Artisan',
      bioId: 'Pengembang perangkat lunak independen dari Kediri, Jawa Timur dengan 7+ tahun pengalaman membangun aplikasi UMKM, PPOB, dan otomasi bot.',
      bioEn: 'Independent software artisan from Kediri, East Java with 7+ years building SME POS apps, PPOB platforms, and AI automation bots.',
    })
    .onConflictDoNothing();

  const authorRow = await db.select().from(authors).where(eq(authors.slug, 'mas-ansor')).get();
  if (authorRow) {
    for (const art of SEED_JOURNAL_ARTICLES) {
      const coverMediaId = await upsertMedia(art.coverUrl, art.id.title);
      await db
        .insert(journalArticles)
        .values({
          slug: art.slug,
          category: art.category,
          authorId: authorRow.id,
          coverMediaId,
          audioEnabled: art.audioEnabled,
          pdfUrl: art.pdfUrl,
          epubUrl: art.epubUrl,
          workflowState: 'published',
          publishedAt: now,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: journalArticles.slug,
          set: {
            category: art.category,
            coverMediaId,
            audioEnabled: art.audioEnabled,
            pdfUrl: art.pdfUrl,
            epubUrl: art.epubUrl,
            updatedAt: now,
          },
        });

      const artRow = await db.select().from(journalArticles).where(eq(journalArticles.slug, art.slug)).get();
      if (!artRow) continue;

      for (const lang of ['id', 'en'] as const) {
        const t = art[lang];
        await db
          .insert(journalTranslations)
          .values({
            articleId: artRow.id,
            lang,
            title: t.title,
            excerpt: t.excerpt,
            bodyMd: t.bodyMd,
            readingMinutes: t.readingMinutes,
            seoTitle: `${t.title} — Jurnal Ansor.studio`,
            seoDescription: t.excerpt,
          })
          .onConflictDoUpdate({
            target: [journalTranslations.articleId, journalTranslations.lang],
            set: {
              title: t.title,
              excerpt: t.excerpt,
              bodyMd: t.bodyMd,
              readingMinutes: t.readingMinutes,
              seoTitle: `${t.title} — Jurnal Ansor.studio`,
              seoDescription: t.excerpt,
            },
          });
      }

      // Tags
      for (const tagSlug of art.tags) {
        await db
          .insert(tags)
          .values({ slug: tagSlug, nameId: tagSlug, nameEn: tagSlug })
          .onConflictDoNothing();
        const tagRow = await db.select().from(tags).where(eq(tags.slug, tagSlug)).get();
        if (tagRow) {
          const existingLinks = await db
            .select()
            .from(contentTags)
            .where(eq(contentTags.entityId, artRow.id))
            .all();
          if (!existingLinks.some((l) => l.entityType === 'article' && l.tagId === tagRow.id)) {
            await db.insert(contentTags).values({
              entityType: 'article',
              entityId: artRow.id,
              tagId: tagRow.id,
            });
          }
        }
      }
    }
  }

  // 8. Pages & Navigation Menus
  await db
    .insert(pages)
    .values({
      slug: 'home',
      contentIdJson: JSON.stringify({
        heroTitle: 'Android & Web Artisan.',
        heroScript: '— Merangkai Kode Menjadi Produk Nyata',
        heroBio:
          'Pengembang aplikasi Android, platform web UMKM, sistem PPOB, dan otomasi Bot WhatsApp/Telegram berbasis AI dari Kediri, Jawa Timur.',
      }),
      contentEnJson: JSON.stringify({
        heroTitle: 'Android & Web Artisan.',
        heroScript: '— Crafting Code Into Real Digital Products',
        heroBio:
          'Building Android apps, SME POS platforms, PPOB systems, and AI-powered WhatsApp/Telegram automation from Kediri, East Java.',
      }),
      seoJson: JSON.stringify({ titleId: 'Ansor.studio — Studio Teknologi Digital', titleEn: 'Ansor.studio — Digital Technology Studio' }),
      updatedAt: now,
    })
    .onConflictDoNothing();

  for (const menu of [
    {
      location: 'header',
      lang: 'id',
      itemsJson: JSON.stringify([
        { label: 'Produk', href: '/id/products' },
        { label: 'Layanan', href: '/id/services' },
        { label: 'Ekosistem', href: '/id/ecosystem' },
        { label: 'Innovation Lab', href: '/id/lab' },
        { label: 'Jurnal', href: '/id/journal' },
      ]),
    },
    {
      location: 'header',
      lang: 'en',
      itemsJson: JSON.stringify([
        { label: 'Products', href: '/en/products' },
        { label: 'Services', href: '/en/services' },
        { label: 'Ecosystem', href: '/en/ecosystem' },
        { label: 'Innovation Lab', href: '/en/lab' },
        { label: 'Journal', href: '/en/journal' },
      ]),
    },
  ]) {
    const existingMenus = await db
      .select()
      .from(navigationMenus)
      .where(eq(navigationMenus.location, menu.location))
      .all();
    if (!existingMenus.some((m) => m.lang === menu.lang)) {
      await db.insert(navigationMenus).values({ ...menu, updatedAt: now });
    }
  }

  // 9. Legacy Redirects
  for (const redir of [
    { sourcePath: '/index.html', targetPath: '/id', statusCode: 301, isActive: true },
    { sourcePath: '/novel/layar-retak.html', targetPath: '/id/journal/layar-retak', statusCode: 301, isActive: true },
    { sourcePath: '/novel/Layaretak.html', targetPath: '/id/journal/layar-retak', statusCode: 301, isActive: true },
  ]) {
    await db.insert(redirects).values(redir).onConflictDoNothing();
  }

  if (!options?.quiet) {
    console.log('Seed completed: categories, 12 products, 3 services, 4 journal articles (with Layar Retak), menus, redirects.');
  }
}

if (typeof require !== 'undefined' && require.main === module) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
