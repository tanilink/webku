import { describe, expect, it } from 'vitest';
import { formatServicePrice, parseServicePricing } from '@/lib/cms/service-pricing';

describe('Opsi 1 Service Pricing Formatter', () => {
  it('formats starting_from labels cleanly in ID and EN', () => {
    const raw = JSON.stringify({
      model: 'starting_from',
      minIdr: 350000,
      labelId: 'Mulai Rp 350rb',
      labelEn: 'From IDR 350k',
      popular: true,
      relatedProductSlugs: ['bot-whatsapp-ppob', 'markaz-laundry'],
    });
    const meta = parseServicePricing(raw);
    expect(meta?.popular).toBe(true);
    expect(meta?.relatedProductSlugs).toEqual(['bot-whatsapp-ppob', 'markaz-laundry']);
    expect(formatServicePrice(meta, 'id')).toBe('Mulai Rp 350rb');
    expect(formatServicePrice(meta, 'en')).toBe('From IDR 350k');
  });

  it('auto-formats numeric minIdr fallback without explicit label and supports range/custom', () => {
    expect(formatServicePrice({ model: 'starting_from', minIdr: 1500000 }, 'id')).toBe('Mulai Rp 1,5jt');
    expect(formatServicePrice({ model: 'starting_from', minIdr: 250000 }, 'en')).toBe('Starting Rp 250rb');
    expect(formatServicePrice(null, 'id')).toBe('Estimasi Fleksibel');
  });
});
