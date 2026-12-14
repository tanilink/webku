import { NextResponse } from 'next/server';
import { desc } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { auditLogs } from '@/db/schema';
import { requireAdminApi } from '@/lib/security/auth';

export async function GET(req: Request) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'audit:read');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'AUTH_ERROR', message: auth.error } }, { status: auth.status });
  }
  const items = await db.select().from(auditLogs).orderBy(desc(auditLogs.id)).limit(100).all();
  return NextResponse.json({ items });
}
