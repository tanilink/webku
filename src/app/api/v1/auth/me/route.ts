import { NextResponse } from 'next/server';
import { getDb } from '@/db/client';
import { requireAdminApi } from '@/lib/security/auth';

export async function GET(req: Request) {
  const db = await getDb();
  const auth = await requireAdminApi(db, req, 'content:read');
  if (!auth.ok) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: auth.error } }, { status: auth.status });
  }
  return NextResponse.json({ ok: true, user: auth.admin });
}
