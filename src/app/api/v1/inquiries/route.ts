import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/db/client';
import { inquiries } from '@/db/schema';
import { checkRateLimit, getClientIp, hashIpAddress } from '@/lib/security/rate-limit';

const InquirySchema = z.object({
  name: z.string().trim().min(2, 'Nama minimal 2 karakter').max(100),
  email: z.string().trim().email('Format email tidak valid').max(120),
  phone: z.string().trim().max(30).optional().default(''),
  serviceType: z.string().trim().min(2).max(100),
  budgetTier: z.string().trim().max(60).optional().default(''),
  message: z.string().trim().min(10, 'Pesan minimal 10 karakter').max(2000),
  lang: z.enum(['id', 'en']).optional().default('id'),
  website: z.string().max(0, 'Spam detected').optional(), // Honeypot field
});

export async function POST(req: Request) {
  try {
    const db = await getDb();
    const ipHash = await hashIpAddress(getClientIp(req.headers));
    const limit = await checkRateLimit(db, `inquiry:${ipHash}`, 5, 60_000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: { code: 'RATE_LIMITED', message: 'Terlalu banyak permintaan. Coba lagi sebentar.' } },
        { status: 429 },
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = InquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Input tidak valid',
            details: parsed.error.flatten().fieldErrors,
          },
        },
        { status: 400 },
      );
    }

    const data = parsed.data;
    const now = new Date().toISOString();
    const inserted = await db
      .insert(inquiries)
      .values({
        name: data.name,
        email: data.email,
        phone: data.phone,
        serviceType: data.serviceType,
        budgetTier: data.budgetTier,
        message: data.message,
        lang: data.lang,
        status: 'new',
        ipHash,
        createdAt: now,
      })
      .returning({ id: inquiries.id });

    const waText = encodeURIComponent(
      `Halo Mas Ansor (Ref #${inserted[0].id}),\nNama: ${data.name}\nEmail: ${data.email}\nLayanan: ${data.serviceType}\nPesan: ${data.message}`,
    );

    return NextResponse.json(
      {
        ok: true,
        inquiryId: inserted[0].id,
        whatsappUrl: `https://wa.me/6287859000779?text=${waText}`,
      },
      { status: 201 },
    );
  } catch (err) {
    return NextResponse.json(
      {
        error: {
          code: 'INTERNAL_ERROR',
          message: err instanceof Error ? err.message : 'Failed to save inquiry',
        },
      },
      { status: 500 },
    );
  }
}
