import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { adminSessions } from '@/db/schema';
import { resolveSessionFromToken, SESSION_COOKIE_NAME } from '@/lib/security/auth';

export async function POST(req: Request) {
  const db = await getDb();
  const cookieHeader = req.headers.get('cookie') || '';
  const match = cookieHeader
    .split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${SESSION_COOKIE_NAME}=`));
  const rawToken = match ? decodeURIComponent(match.split('=').slice(1).join('=')) : undefined;

  const session = await resolveSessionFromToken(db, rawToken);
  if (session) {
    await db.delete(adminSessions).where(eq(adminSessions.id, session.sessionIdHash));
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  return res;
}
