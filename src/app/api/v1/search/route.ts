import { NextResponse } from 'next/server';
import { searchAllContent } from '@/db/queries';
import { isValidLang } from '@/lib/i18n';
import { getDb } from '@/db/client';
import { checkRateLimit, getClientIp, hashIpAddress } from '@/lib/security/rate-limit';

export async function GET(req: Request) {
  const db = await getDb();
  const ipHash = await hashIpAddress(getClientIp(req.headers));
  const limit = await checkRateLimit(db, `search:${ipHash}`, 60, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: { code: 'RATE_LIMITED', message: 'Too many search requests' } },
      { status: 429 },
    );
  }

  const { searchParams } = new URL(req.url);
  const q = (searchParams.get('q') || '').slice(0, 100);
  const rawLang = searchParams.get('lang') || 'id';
  const lang = isValidLang(rawLang) ? rawLang : 'id';

  const results = await searchAllContent(q, lang);
  return NextResponse.json({ query: q, lang, results });
}
