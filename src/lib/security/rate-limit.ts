import { eq } from 'drizzle-orm';
import type { DbInstance } from '@/db/client';
import { rateLimits } from '@/db/schema';
import { sha256Hex } from './crypto';

export async function hashIpAddress(ip: string): Promise<string> {
  const salt = process.env.AUTH_SESSION_SECRET || 'ansor-dev-ip-salt';
  return sha256Hex(`${salt}:${ip || 'unknown'}`);
}

export function getClientIp(headers: Headers): string {
  return (
    headers.get('cf-connecting-ip') ||
    headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    headers.get('x-real-ip') ||
    '127.0.0.1'
  );
}

export async function checkRateLimit(
  db: DbInstance,
  bucketKey: string,
  maxRequests: number,
  windowMs: number,
): Promise<{ allowed: boolean; remaining: number; resetAt: number }> {
  const now = Date.now();
  const existing = await db.select().from(rateLimits).where(eq(rateLimits.key, bucketKey)).get();

  if (!existing || existing.resetAt <= now) {
    const resetAt = now + windowMs;
    await db
      .insert(rateLimits)
      .values({ key: bucketKey, count: 1, resetAt })
      .onConflictDoUpdate({
        target: rateLimits.key,
        set: { count: 1, resetAt },
      });
    return { allowed: true, remaining: Math.max(0, maxRequests - 1), resetAt };
  }

  if (existing.count >= maxRequests) {
    return { allowed: false, remaining: 0, resetAt: existing.resetAt };
  }

  const nextCount = existing.count + 1;
  await db
    .update(rateLimits)
    .set({ count: nextCount })
    .where(eq(rateLimits.key, bucketKey));

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - nextCount),
    resetAt: existing.resetAt,
  };
}

export async function isRateLimitBlocked(
  db: DbInstance,
  bucketKey: string,
  maxRequests: number,
): Promise<boolean> {
  const existing = await db.select().from(rateLimits).where(eq(rateLimits.key, bucketKey)).get();
  if (!existing || existing.resetAt <= Date.now()) {
    return false;
  }
  return existing.count >= maxRequests;
}

export async function clearRateLimit(db: DbInstance, bucketKey: string): Promise<void> {
  await db.delete(rateLimits).where(eq(rateLimits.key, bucketKey));
}
