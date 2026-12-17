'use client';

import React, { useEffect, useState } from 'react';
import type { Lang } from '@/lib/i18n';

export function HeroPortraitInteractive({ lang }: { lang: Lang }) {
  const [hovered, setHovered] = useState(false);
  const [pinnedWave, setPinnedWave] = useState(false);
  const [pulseCount, setPulseCount] = useState(0);

  const isActive = hovered || pinnedWave;

  useEffect(() => {
    if (!pinnedWave) return;
    const timer = setTimeout(() => setPinnedWave(false), 3600);
    return () => clearTimeout(timer);
  }, [pinnedWave, pulseCount]);

  function handleClick() {
    setPinnedWave((prev) => !prev);
    setPulseCount((c) => c + 1);
  }

  return (
    <div className="hero-portrait-wrap">
      <button
        type="button"
        onClick={handleClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        aria-pressed={isActive}
        aria-label={
          lang === 'id'
            ? 'Ilustrasi Mas Ansor — arahkan kursor atau klik untuk menyapa'
            : 'Mas Ansor illustration — hover or click to wave'
        }
        className={`hero-portrait-stage${isActive ? ' is-active' : ''}`}
      >
        <span className="hero-portrait-halo" aria-hidden="true" />
        <span className="hero-portrait-ring" aria-hidden="true" />

        <svg className="hero-portrait-leaf" viewBox="0 0 120 140" fill="none" aria-hidden="true">
          <path
            d="M95 132C78 96 76 58 98 18M94 92C72 88 55 72 48 52C68 55 83 68 94 92ZM90 62C104 48 112 32 110 14C96 26 88 42 90 62ZM96 112C112 104 118 88 115 70C101 81 94 95 96 112Z"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.28"
          />
        </svg>

        <svg className="hero-portrait-sparks" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M18 44L8 28" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <path d="M32 36L28 14" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <path d="M46 42L56 26" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        </svg>

        <span className="hero-portrait-figure">
          <img
            src="/images/mas-ansor-idle.webp"
            alt={lang === 'id' ? 'Ilustrasi Mas Ansor — Founder Ansor Studio' : 'Mas Ansor — Founder of Ansor Studio'}
            width={720}
            height={720}
            fetchPriority="high"
            loading="eager"
            decoding="async"
            className={`hero-portrait-img hero-portrait-idle${isActive ? ' is-hidden' : ''}`}
          />
          <img
            src="/images/mas-ansor-wave.webp"
            alt=""
            width={720}
            height={720}
            loading="eager"
            decoding="async"
            aria-hidden="true"
            className={`hero-portrait-img hero-portrait-wave${isActive ? ' is-shown' : ''}`}
          />
        </span>

        <span className="hero-portrait-greeting" aria-hidden="true">
          {isActive
            ? lang === 'id'
              ? 'Halo! Siap bantu proyek Anda'
              : 'Hi! Ready to build together'
            : lang === 'id'
              ? 'Klik / arahkan kursor'
              : 'Hover or tap me'}
        </span>
      </button>
    </div>
  );
}
