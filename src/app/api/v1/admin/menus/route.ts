import { NextResponse } from 'next/server';
import { z } from 'zod';
import { and, eq } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { languages, navigationMenus } from '@/db/schema';
import { recordAuditLog, requireAdminApi } from '@/lib/security/auth';

const MenuUpdateSchema = z.object({
  location: z.enum(['header', 'footer']),
  lang: z.enum(['id', 'en']),
  items: z.array(
    z.object({
      label: z.string().trim().min(1).max(60),
      href: z.string().trim().min(1).max(200),
    }),
  ),
});

export async function GET(req: Request) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'content:read');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }
  const menus = await db.select().from(navigationMenus).all();
  const langs = await db.select().from(languages).all();
  return NextResponse.json({ menus, languages: langs });
}

export async function PUT(req: Request) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'content:write');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }
  const body = await req.json().catch(() => null);
  const parsed = MenuUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: { code: 'VALIDATION_ERROR', details: parsed.error.flatten() } }, { status: 400 });
  }
  const { location, lang, items } = parsed.data;
  const now = new Date().toISOString();
  const existing = await db
    .select()
    .from(navigationMenus)
    .where(and(eq(navigationMenus.location, location), eq(navigationMenus.lang, lang)))
    .get();

  if (existing) {
    await db
      .update(navigationMenus)
      .set({ itemsJson: JSON.stringify(items), updatedAt: now })
      .where(eq(navigationMenus.id, existing.id));
  } else {
    await db.insert(navigationMenus).values({
      location,
      lang,
      itemsJson: JSON.stringify(items),
      updatedAt: now,
    });
  }

  await recordAuditLog(db, {
    actorUserId: auth.admin.userId,
    action: 'UPDATE_MENU',
    entityType: 'menu',
    entityId: `${location}:${lang}`,
    ipHash: auth.ipHash,
  });

  return NextResponse.json({ ok: true });
}
