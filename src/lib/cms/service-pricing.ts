import type { Lang } from '@/lib/i18n';

export interface ServicePricingMeta {
  model?: 'starting_from' | 'range' | 'custom';
  minIdr?: number;
  maxIdr?: number;
  labelId?: string;
  labelEn?: string;
  popular?: boolean;
  scopeBadgeId?: string;
  scopeBadgeEn?: string;
  relatedProductSlugs?: string[];
}

export function parseServicePricing(
  raw: Record<string, unknown> | ServicePricingMeta | string | null | undefined,
): ServicePricingMeta | null {
  if (!raw) return null;
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw) as ServicePricingMeta;
    } catch {
      return null;
    }
  }
  return raw as ServicePricingMeta;
}

export function formatServicePrice(pricing: Record<string, unknown> | ServicePricingMeta | null | undefined, lang: Lang): string {
  const meta = parseServicePricing(pricing);
  if (!meta) {
    return lang === 'en' ? 'Custom Quote' : 'Estimasi Fleksibel';
  }

  if (lang === 'en' && meta.labelEn) return meta.labelEn;
  if (lang === 'id' && meta.labelId) return meta.labelId;

  if (meta.model === 'starting_from' && typeof meta.minIdr === 'number') {
    const formatted =
      meta.minIdr >= 1_000_000
        ? `Rp ${(meta.minIdr / 1_000_000).toLocaleString('id-ID')}jt`
        : `Rp ${(meta.minIdr / 1000).toLocaleString('id-ID')}rb`;
    return lang === 'en' ? `Starting ${formatted}` : `Mulai ${formatted}`;
  }

  if (typeof meta.minIdr === 'number' && typeof meta.maxIdr === 'number') {
    return `Rp ${(meta.minIdr / 1000).toLocaleString('id-ID')}rb – ${(meta.maxIdr / 1_000_000).toLocaleString('id-ID')}jt`;
  }

  return lang === 'en' ? 'Custom Quote' : 'Estimasi Sesuai Kebutuhan';
}
