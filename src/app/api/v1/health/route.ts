import { NextResponse } from 'next/server';
import { sql } from 'drizzle-orm';
import { getDb } from '@/db/client';

export async function GET() {
  try {
    const db = await getDb();
    await db.run(sql`SELECT 1`);
    return NextResponse.json({
      status: 'ok',
      service: 'ansor-studio-2',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        status: 'error',
        message: err instanceof Error ? err.message : 'Database check failed',
      },
      { status: 500 },
    );
  }
}
