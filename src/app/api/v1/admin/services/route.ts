import { NextResponse } from 'next/server';
import { z } from 'zod';
import { desc, eq } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { services, serviceTranslations } from '@/db/schema';
import { recordAuditLog, requireAdminApi } from '@/lib/security/auth';
import { createServiceSnapshot, saveRevisionSnapshot } from '@/lib/cms/revisions';
import { revalidatePublicContent } from '@/lib/cms/revalidate';

const ServiceSchema = z.object({
  id: z.number().int().positive().optional(),
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/),
  categorySlug: z.string().trim().default('automation'),
  workflowState: z.enum(['draft', 'scheduled', 'published', 'archived']).default('published'),
  titleId: z.string().trim().min(2).max(120),
  summaryId: z.string().trim().min(2).max(400),
  titleEn: z.string().trim().optional(),
  summaryEn: z.string().trim().optional(),
  deliverablesId: z.array(z.string()).default([]),
  deliverablesEn: z.array(z.string()).default([]),
  pricingJson: z.string().nullable().optional(),
});

export async function GET(req: Request) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'content:read');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }
  const rows = await db.select().from(services).orderBy(desc(services.updatedAt)).all();
  const trans = await db.select().from(serviceTranslations).all();
  const items = rows.map((s) => ({
    ...s,
    translations: {
      id: trans.find((t) => t.serviceId === s.id && t.lang === 'id') ?? null,
      en: trans.find((t) => t.serviceId === s.id && t.lang === 'en') ?? null,
    },
  }));
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'content:write');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }
  const body = await req.json().catch(() => null);
  const parsed = ServiceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: { code: 'VALIDATION_ERROR', details: parsed.error.flatten() } }, { status: 400 });
  }
  const d = parsed.data;
  const now = new Date().toISOString();

  await db
    .insert(services)
    .values({
      slug: d.slug,
      categorySlug: d.categorySlug,
      workflowState: d.workflowState,
      pricingJson: d.pricingJson ?? null,
      isFeatured: true,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: services.slug,
      set: { workflowState: d.workflowState, pricingJson: d.pricingJson ?? null, updatedAt: now },
    });

  const row = await db.select().from(services).where(eq(services.slug, d.slug)).get();
  if (!row) return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Failed' } }, { status: 500 });

  for (const [lang, title, summary, deliverables] of [
    ['id', d.titleId, d.summaryId, d.deliverablesId] as const,
    ['en', d.titleEn || d.titleId, d.summaryEn || d.summaryId, d.deliverablesEn.length ? d.deliverablesEn : d.deliverablesId] as const,
  ]) {
    await db
      .insert(serviceTranslations)
      .values({
        serviceId: row.id,
        lang,
        title,
        summary,
        deliverablesJson: JSON.stringify(deliverables),
        seoTitle: `${title} — Ansor.studio`,
        seoDescription: summary,
      })
      .onConflictDoUpdate({
        target: [serviceTranslations.serviceId, serviceTranslations.lang],
        set: { title, summary, deliverablesJson: JSON.stringify(deliverables) },
      });
  }

  const snap = await createServiceSnapshot(db, row.id);
  await saveRevisionSnapshot(db, { entityType: 'service', entityId: row.id, snapshot: snap, authorId: auth.admin.userId, note: 'Saved via Admin CMS' });
  await recordAuditLog(db, { actorUserId: auth.admin.userId, action: 'UPSERT_SERVICE', entityType: 'service', entityId: row.id, ipHash: auth.ipHash });

  revalidatePublicContent();
  return NextResponse.json({ ok: true, id: row.id }, { status: 201 });
}
