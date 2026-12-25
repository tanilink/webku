'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, Layers } from 'lucide-react';
import type { JournalPage } from '@/lib/cms/journal-pagination';
import type { TocHeading } from '@/lib/security/sanitize';

export interface JournalReaderLabels {
  tableOfContents: string;
  prevPage: string;
  nextPage: string;
  showAll: string;
  pagedMode: string;
  pageLabel: string;
  ofLabel: string;
  pageNavLabel: string;
}

interface JournalPagedReaderProps {
  toc: TocHeading[];
  pages: JournalPage[];
  fullHtml: string;
  labels: JournalReaderLabels;
}

export function JournalPagedReader({ toc, pages, fullHtml, labels }: JournalPagedReaderProps) {
  const isMultiPage = pages.length > 1;
  const [currentPage, setCurrentPage] = useState(1);
  const [showAll, setShowAll] = useState(false);
  const readerTopRef = useRef<HTMLDivElement>(null);

  const headingToPage = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of pages) {
      for (const id of p.headingIds) {
        map.set(id, p.pageNumber);
      }
    }
    return map;
  }, [pages]);

  useEffect(() => {
    if (!isMultiPage || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const pageParam = params.get('page');
    const hashId = window.location.hash.replace(/^#/, '');

    const frame = requestAnimationFrame(() => {
      if (pageParam === 'all') {
        setShowAll(true);
        return;
      }

      if (hashId && headingToPage.has(hashId)) {
        const targetPage = headingToPage.get(hashId) ?? 1;
        setCurrentPage(targetPage);
        setShowAll(false);
        requestAnimationFrame(() => {
          document.getElementById(hashId)?.scrollIntoView({ behavior: 'auto', block: 'start' });
        });
        return;
      }

      const parsed = Number(pageParam);
      if (Number.isInteger(parsed) && parsed >= 1 && parsed <= pages.length) {
        setCurrentPage(parsed);
        setShowAll(false);
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [headingToPage, isMultiPage, pages.length]);

  function syncUrl(pageNumber: number | 'all', hashId?: string) {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (pageNumber === 'all') {
      url.searchParams.set('page', 'all');
    } else if (pageNumber <= 1) {
      url.searchParams.delete('page');
    } else {
      url.searchParams.set('page', String(pageNumber));
    }
    url.hash = hashId ? `#${hashId}` : '';
    window.history.replaceState(null, '', url.toString());
  }

  function scrollToElement(el: HTMLElement | null) {
    if (!el || typeof window === 'undefined') return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }

  function goToPage(pageNumber: number, targetHash?: string) {
    const clamped = Math.max(1, Math.min(pages.length, pageNumber));
    setShowAll(false);
    setCurrentPage(clamped);
    syncUrl(clamped, targetHash);

    requestAnimationFrame(() => {
      if (targetHash) {
        const headingEl = document.getElementById(targetHash);
        if (headingEl) {
          scrollToElement(headingEl);
          return;
        }
      }
      scrollToElement(readerTopRef.current);
    });
  }

  function toggleViewMode() {
    if (showAll) {
      setShowAll(false);
      syncUrl(currentPage);
      requestAnimationFrame(() => scrollToElement(readerTopRef.current));
    } else {
      setShowAll(true);
      syncUrl('all');
    }
  }

  function handleTocClick(event: React.MouseEvent<HTMLAnchorElement>, headingId: string) {
    if (!isMultiPage || showAll) return;
    const targetPage = headingToPage.get(headingId);
    if (!targetPage) return;
    event.preventDefault();
    goToPage(targetPage, headingId);
  }

  const activePage = pages[currentPage - 1] ?? pages[0];
  const renderedHtml = !isMultiPage || showAll ? fullHtml : activePage.html;

  return (
    <div ref={readerTopRef} className="journal-reader-shell" style={{ scrollMarginTop: 96 }}>
      {toc.length > 0 && (
        <aside className="surface-card" aria-label={labels.tableOfContents}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
              marginBottom: 12,
            }}
          >
            <h2 style={{ fontSize: '1rem', margin: 0 }}>{labels.tableOfContents}</h2>
            {isMultiPage && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                {!showAll && (
                  <span className="badge badge-gold">
                    {labels.pageLabel} {currentPage} {labels.ofLabel} {pages.length}
                  </span>
                )}
                <button
                  type="button"
                  onClick={toggleViewMode}
                  className="btn btn-secondary btn-sm"
                  aria-pressed={showAll}
                >
                  {showAll ? <Layers size={14} /> : <BookOpen size={14} />}
                  {showAll ? labels.pagedMode : labels.showAll}
                </button>
              </div>
            )}
          </div>

          <ul style={{ listStyle: 'none', display: 'flex', flexWrap: 'wrap', gap: '8px 16px' }}>
            {toc.map((h) => {
              const targetPage = headingToPage.get(h.id);
              const isCurrentPageHeading = isMultiPage && !showAll && targetPage === currentPage;
              return (
                <li key={h.id} style={{ fontSize: '0.86rem' }}>
                  <a
                    href={`#${h.id}`}
                    onClick={(e) => handleTocClick(e, h.id)}
                    style={{
                      color: isCurrentPageHeading ? 'var(--text-primary)' : 'var(--accent-strong)',
                      fontWeight: isCurrentPageHeading ? 700 : 600,
                      textDecoration: isCurrentPageHeading ? 'underline' : 'none',
                      textUnderlineOffset: 4,
                    }}
                  >
                    {h.text}
                    {isMultiPage && !showAll && targetPage ? (
                      <span style={{ color: 'var(--text-muted)', fontWeight: 500, fontSize: '0.76rem', marginLeft: 5 }}>
                        (Hal. {targetPage})
                      </span>
                    ) : null}
                  </a>
                </li>
              );
            })}
          </ul>
        </aside>
      )}

      {isMultiPage && !showAll && (
        <div className="surface-card journal-pager-top" aria-label={labels.pageNavLabel}>
          <div className="journal-pager-meta">
            <span className="journal-pager-kicker">
              {labels.pageLabel} {currentPage} {labels.ofLabel} {pages.length}
            </span>
            <strong className="journal-pager-title">{activePage.title}</strong>
          </div>
          <div className="journal-pager-pills" role="navigation" aria-label={labels.pageNavLabel}>
            {pages.map((p) => {
              const active = p.pageNumber === currentPage;
              return (
                <button
                  key={p.pageNumber}
                  type="button"
                  onClick={() => goToPage(p.pageNumber)}
                  className={`journal-page-btn${active ? ' active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                  title={`${labels.pageLabel} ${p.pageNumber}: ${p.title}`}
                >
                  {p.pageNumber}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div
        id="articleBody"
        className="surface-card prose"
        style={{ padding: '28px 32px' }}
        dangerouslySetInnerHTML={{ __html: renderedHtml }}
      />

      {isMultiPage && (
        <nav className="surface-card journal-pager-bottom" aria-label={labels.pageNavLabel}>
          {showAll ? (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', gap: 12, flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                {labels.showAll} ({pages.length} {labels.pageLabel.toLowerCase()})
              </span>
              <button type="button" onClick={toggleViewMode} className="btn btn-secondary btn-sm">
                <Layers size={14} /> {labels.pagedMode}
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage <= 1}
                className="btn btn-secondary btn-sm journal-pager-arrow"
              >
                <ChevronLeft size={15} /> {labels.prevPage}
              </button>

              <div className="journal-pager-pills">
                {pages.map((p) => {
                  const active = p.pageNumber === currentPage;
                  return (
                    <button
                      key={p.pageNumber}
                      type="button"
                      onClick={() => goToPage(p.pageNumber)}
                      className={`journal-page-btn${active ? ' active' : ''}`}
                      aria-current={active ? 'page' : undefined}
                      title={`${labels.pageLabel} ${p.pageNumber}: ${p.title}`}
                    >
                      {p.pageNumber}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage >= pages.length}
                className="btn btn-primary btn-sm journal-pager-arrow"
              >
                {labels.nextPage} <ChevronRight size={15} />
              </button>
            </>
          )}
        </nav>
      )}
    </div>
  );
}
