'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import type { Lang } from '@/lib/i18n';

export interface ShowcaseSlide {
  slug: string;
  title: string;
  tagline: string;
  version: string;
  category: string;
  imageUrl: string;
  iconUrl: string | null;
}

export function HeroShowcaseClient({ slides, lang }: { slides: ShowcaseSlide[]; lang: Lang }) {
  const [idx, setIdx] = useState(0);
  const current = slides[idx] || slides[0];
  if (!current) return null;

  return (
    <aside className="forest-hero-card" aria-label={lang === 'id' ? 'Sorotan produk unggulan' : 'Featured product showcase'}>
      <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.74rem',
            fontWeight: 600,
            padding: '4px 11px',
            borderRadius: 'var(--radius-full)',
            background: 'rgba(246, 239, 226, 0.14)',
            border: '1px solid rgba(246, 239, 226, 0.22)',
          }}
        >
          {current.version} &bull; {current.category}
        </span>

        <div style={{ display: 'flex', gap: 6 }} role="group" aria-label="Select featured product">
          {slides.map((s, i) => (
            <button
              key={s.slug}
              type="button"
              aria-label={s.title}
              aria-pressed={i === idx}
              onClick={() => setIdx(i)}
              style={{
                width: i === idx ? 36 : 24,
                height: 8,
                borderRadius: 'var(--radius-full)',
                background: i === idx ? 'var(--accent)' : 'rgba(246, 239, 226, 0.35)',
                transition: 'all 0.2s',
              }}
            />
          ))}
        </div>
      </div>

      <div
        style={{
          position: 'relative',
          zIndex: 1,
          borderRadius: 'var(--radius-md)',
          border: '2px solid rgba(246, 239, 226, 0.22)',
          background: '#0d1814',
          aspectRatio: '16 / 10',
          overflow: 'hidden',
        }}
      >
        <img
          src={current.imageUrl}
          alt={current.title}
          width={800}
          height={500}
          fetchPriority={idx === 0 ? 'high' : 'auto'}
          loading="eager"
          decoding="async"
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center' }}
        />
      </div>

      <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          {current.iconUrl && (
            <img
              src={current.iconUrl}
              alt=""
              width={40}
              height={40}
              style={{ borderRadius: 10, objectFit: 'cover', flexShrink: 0 }}
            />
          )}
          <div style={{ minWidth: 0 }}>
            <h2 style={{ fontSize: '1rem', color: 'var(--forest-text)' }}>{current.title}</h2>
            <p style={{ fontSize: '0.78rem', color: 'var(--forest-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {current.tagline}
            </p>
          </div>
        </div>
        <Link href={`/${lang}/products/${current.slug}`} className="btn btn-gold btn-sm">
          {lang === 'id' ? 'Detail' : 'Explore'}
        </Link>
      </div>
    </aside>
  );
}
