'use client';

import React, { useEffect, useRef, useState } from 'react';

export function ScreenshotGallery({
  images,
}: {
  images: { url: string; alt: string }[];
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg || 'closedBy' in HTMLDialogElement.prototype) return;
    let outside = false;
    const isOut = (e: PointerEvent) => {
      const r = dlg.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onDown = (e: PointerEvent) => {
      outside = isOut(e);
    };
    const onUp = (e: PointerEvent) => {
      if (outside && isOut(e)) dlg.close();
      outside = false;
    };
    dlg.addEventListener('pointerdown', onDown);
    dlg.addEventListener('pointerup', onUp);
    return () => {
      dlg.removeEventListener('pointerdown', onDown);
      dlg.removeEventListener('pointerup', onUp);
    };
  }, []);

  if (!images.length) return null;

  function openAt(idx: number) {
    setActiveIdx(idx);
    if (dialogRef.current && !dialogRef.current.open) {
      dialogRef.current.showModal();
    }
  }

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12 }}>
        {images.map((img, idx) => (
          <button
            key={`${img.url}-${idx}`}
            type="button"
            onClick={() => openAt(idx)}
            aria-label={`Open ${img.alt}`}
            style={{
              borderRadius: 'var(--radius-md)',
              overflow: 'hidden',
              border: '1px solid var(--border-subtle)',
              aspectRatio: '9 / 14',
              background: 'var(--forest)',
            }}
          >
            <img
              src={img.url}
              alt={img.alt}
              width={200}
              height={320}
              loading="lazy"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </button>
        ))}
      </div>

      <dialog ref={dialogRef} className="lightbox-dialog" closedby="any" aria-label="Screenshot viewer">
        {images[activeIdx] && (
          <img
            src={images[activeIdx].url}
            alt={images[activeIdx].alt}
            style={{ maxHeight: '72vh', maxWidth: '100%', borderRadius: 12, objectFit: 'contain' }}
          />
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setActiveIdx((i) => (i - 1 + images.length) % images.length)}
          >
            Prev
          </button>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
            {activeIdx + 1} / {images.length}
          </span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setActiveIdx((i) => (i + 1) % images.length)}
          >
            Next
          </button>
          <button type="button" className="btn btn-gold btn-sm" onClick={() => dialogRef.current?.close()}>
            Close
          </button>
        </div>
      </dialog>
    </div>
  );
}
