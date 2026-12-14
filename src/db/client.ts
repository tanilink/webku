import { drizzle as drizzleD1, type AnyD1Database } from 'drizzle-orm/d1';
import * as schema from './schema';

export type DbInstance = ReturnType<typeof drizzleD1<typeof schema>>;

export interface R2ObjectLike {
  body: ReadableStream<Uint8Array>;
  httpMetadata?: { contentType?: string };
}

export interface R2BucketLike {
  get(key: string): Promise<R2ObjectLike | null>;
  put(key: string, value: ArrayBuffer | Uint8Array | string, options?: { httpMetadata?: { contentType?: string } }): Promise<unknown>;
  delete(key: string): Promise<void>;
}

let cachedLocalDb: DbInstance | null = null;

const CLOUDFLARE_CONTEXT_SYMBOL = Symbol.for('__cloudflare-context__');

async function getActiveCloudflareEnv(): Promise<{ DB?: AnyD1Database; MEDIA_BUCKET?: R2BucketLike } | null> {
  const hasGlobalContext = Boolean((globalThis as Record<symbol, unknown>)[CLOUDFLARE_CONTEXT_SYMBOL]);
  if (!hasGlobalContext && process.env.USE_WRANGLER_PROXY !== '1') {
    return null;
  }
  try {
    const { getCloudflareContext } = await import('@opennextjs/cloudflare');
    const ctx = await getCloudflareContext({ async: true });
    return ctx.env as { DB?: AnyD1Database; MEDIA_BUCKET?: R2BucketLike };
  } catch {
    return null;
  }
}

/**
 * Resolves the active Drizzle database instance:
 * - In Cloudflare Workers (via @opennextjs/cloudflare), binds to `env.DB` (D1).
 * - In local Node.js (next dev, next start, vitest, tsx scripts), binds to local SQLite file via better-sqlite3.
 */
export async function getDb(): Promise<DbInstance> {
  const cfEnv = await getActiveCloudflareEnv();
  if (cfEnv?.DB) {
    return drizzleD1(cfEnv.DB, { schema });
  }

  if (cachedLocalDb) return cachedLocalDb;

  const { createRequire } = await import('node:module');
  const path = await import('node:path');
  const nodeRequire = createRequire(path.join(process.cwd(), 'package.json'));
  const sqliteModName = ['better', 'sqlite3'].join('-');
  const drizzleSqliteModName = ['drizzle-orm', sqliteModName].join('/');

  const Database = nodeRequire(sqliteModName) as typeof import('better-sqlite3');
  const { drizzle: drizzleSqlite } = nodeRequire(drizzleSqliteModName) as typeof import('drizzle-orm/better-sqlite3');

  const dbPath = process.env.DATABASE_PATH || 'ansor-dev.db';
  const sqlite = new Database(dbPath);
  sqlite.pragma('journal_mode = WAL');
  sqlite.pragma('foreign_keys = ON');
  cachedLocalDb = drizzleSqlite(sqlite, { schema }) as unknown as DbInstance;
  return cachedLocalDb;
}

export function resetLocalDbCache(): void {
  cachedLocalDb = null;
}

export async function getR2Bucket(): Promise<R2BucketLike | null> {
  const cfEnv = await getActiveCloudflareEnv();
  return cfEnv?.MEDIA_BUCKET ?? null;
}
