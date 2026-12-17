'use client';

import React, { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { getDictionary, switchLangPath, type Lang } from '@/lib/i18n';

function subscribeTheme(cb: () => void) {
  window.addEventListener('ansor-theme-change', cb);
  return () => window.removeEventListener('ansor-theme-change', cb);
}

function getThemeSnapshot(): 'light' | 'dark' {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

export function SiteHeader({ lang, productCount }: { lang: Lang; productCount?: number }) {
  const dict = getDictionary(lang);
  const pathname = usePathname() || `/${lang}`;
  const router = useRouter();

  const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, () => 'light');
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [lastPath, setLastPath] = useState(pathname);

  if (lastPath !== pathname) {
    setLastPath(pathname);
    if (megaOpen) setMegaOpen(false);
    if (mobileOpen) setMobileOpen(false);
  }

  function toggleTheme() {
    const next = theme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('ansor-theme', next);
    } catch {
      // Ignore storage error
    }
    window.dispatchEvent(new Event('ansor-theme-change'));
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setSearchOpen(false);
    router.push(`/${lang}/search?q=${encodeURIComponent(trimmed)}`);
  }

  const idHref = switchLangPath(pathname, 'id');
  const enHref = switchLangPath(pathname, 'en');

  return (
    <header className="site-header">
      <div className="container">
        <div className="nav-shell">
          <Link href={`/${lang}`} className="brand" aria-label="Ansor.studio home">
            <span className="brand-monogram" aria-hidden="true">
              A.
            </span>
            <span>
              Ansor<span className="brand-dot">.</span>studio
            </span>
          </Link>

          <nav className="desktop-nav" aria-label={lang === 'id' ? 'Navigasi utama' : 'Main navigation'}>
            <button
              type="button"
              className="nav-item-btn"
              aria-expanded={megaOpen}
              aria-controls="studioMegaMenu"
              onClick={() => setMegaOpen((v) => !v)}
            >
              <span>{lang === 'id' ? 'Eksplorasi Studio' : 'Explore Studio'}</span>
              <ChevronDown size={15} />
            </button>
            <Link href={`/${lang}/products`} className="nav-item-btn">
              {dict.nav.products}
            </Link>
            <Link href={`/${lang}/services`} className="nav-item-btn">
              {dict.nav.services}
            </Link>
            <Link href={`/${lang}/ecosystem`} className="nav-item-btn">
              {dict.nav.ecosystem}
            </Link>
            <Link href={`/${lang}/lab`} className="nav-item-btn">
              {dict.nav.lab}
            </Link>
            <Link href={`/${lang}/journal`} className="nav-item-btn">
              {dict.nav.journal}
            </Link>
          </nav>

          <div className="nav-actions">
            <div className="lang-switch" role="group" aria-label={lang === 'id' ? 'Pilih bahasa' : 'Select language'}>
              <Link href={idHref} className={lang === 'id' ? 'active' : ''} hrefLang="id">
                ID
              </Link>
              <Link href={enHref} className={lang === 'en' ? 'active' : ''} hrefLang="en">
                EN
              </Link>
            </div>

            <button
              type="button"
              className="icon-btn"
              aria-label={dict.common.search}
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen((v) => !v)}
            >
              <Search size={17} />
            </button>

            <button
              type="button"
              className="icon-btn"
              aria-label={theme === 'dark' ? 'Switch to Warm Cream Light' : 'Switch to Deep Forest Dark'}
              aria-pressed={theme === 'dark'}
              onClick={toggleTheme}
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <Link href={`/${lang}/contact`} className="btn btn-forest btn-sm nav-cta">
              {dict.nav.startProject}
            </Link>

            <button
              type="button"
              className="icon-btn menu-toggle"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobileDrawer"
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>

          {megaOpen && (
            <div className="mega-panel" id="studioMegaMenu" role="region" aria-label="Studio Mega Menu">
              <div className="mega-col">
                <h4>{dict.nav.products} &amp; R&amp;D</h4>
                <Link href={`/${lang}/products`} className="mega-link">
                  <strong>{dict.nav.products}</strong>
                  <span>
                    {typeof productCount === 'number'
                      ? lang === 'id'
                        ? `${productCount} aplikasi Android, Web, POS & PPOB`
                        : `${productCount} Android, Web, POS & PPOB apps`
                      : lang === 'id'
                        ? 'Aplikasi Android, Web, POS & PPOB'
                        : 'Android, Web, POS & PPOB apps'}
                  </span>
                </Link>
                <Link href={`/${lang}/ecosystem`} className="mega-link">
                  <strong>{dict.nav.ecosystem}</strong>
                  <span>{lang === 'id' ? 'Peta relasi produk & integrasi API' : 'Product integrations & API relationships'}</span>
                </Link>
                <Link href={`/${lang}/lab`} className="mega-link">
                  <strong>{dict.nav.lab}</strong>
                  <span>{lang === 'id' ? 'Prototipe & eksperimen teknologi' : 'Experimental prototypes & R&D'}</span>
                </Link>
              </div>
              <div className="mega-col">
                <h4>{dict.nav.services} &amp; Studio</h4>
                <Link href={`/${lang}/services`} className="mega-link">
                  <strong>{dict.nav.services}</strong>
                  <span>{lang === 'id' ? 'Bot WhatsApp/Telegram AI & Aplikasi Custom' : 'WhatsApp/Telegram AI Bots & Custom Apps'}</span>
                </Link>
                <Link href={`/${lang}/workflow`} className="mega-link">
                  <strong>{dict.nav.workflow}</strong>
                  <span>{lang === 'id' ? '6 tahap engineering dari Discovery ke Rilis' : '6-stage delivery process'}</span>
                </Link>
                <Link href={`/${lang}/stack`} className="mega-link">
                  <strong>{dict.nav.stack}</strong>
                  <span>{lang === 'id' ? 'Kotlin, Flutter, Next.js, Laravel, Cloudflare' : 'Kotlin, Flutter, Next.js, Laravel, Cloudflare'}</span>
                </Link>
              </div>
              <div className="mega-col">
                <h4>Editorial &amp; Platform</h4>
                <Link href={`/${lang}/journal`} className="mega-link">
                  <strong>{dict.nav.journal}</strong>
                  <span>{lang === 'id' ? 'Artikel teknik & novel Layar Retak' : 'Engineering notes & Layar Retak novel'}</span>
                </Link>
                <Link href={`/${lang}/about`} className="mega-link">
                  <strong>{dict.nav.about}</strong>
                  <span>{lang === 'id' ? 'Profil Mas Ansor — Kediri, Jawa Timur' : 'About Mas Ansor — Kediri, East Java'}</span>
                </Link>
                <Link href={`/${lang}/contact`} className="mega-link">
                  <strong>{dict.nav.contact}</strong>
                  <span>{lang === 'id' ? 'Konsultasi proyek & WhatsApp Studio' : 'Project inquiry & Studio WhatsApp'}</span>
                </Link>
              </div>
            </div>
          )}
        </div>

        {searchOpen && (
          <form
            onSubmit={handleSearchSubmit}
            className="surface-card"
            style={{ marginTop: 10, padding: 12, display: 'flex', gap: 10 }}
          >
            <label htmlFor="globalSearchInput" className="sr-only">
              {dict.nav.searchPlaceholder}
            </label>
            <input
              id="globalSearchInput"
              type="search"
              className="form-control"
              placeholder={dict.nav.searchPlaceholder}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
            />
            <button type="submit" className="btn btn-gold btn-sm">
              {dict.common.search}
            </button>
          </form>
        )}

        {mobileOpen && (
          <nav className="mobile-drawer" id="mobileDrawer" aria-label="Mobile navigation">
            <Link href={`/${lang}`}>{dict.nav.home}</Link>
            <Link href={`/${lang}/products`}>{dict.nav.products}</Link>
            <Link href={`/${lang}/services`}>{dict.nav.services}</Link>
            <Link href={`/${lang}/ecosystem`}>{dict.nav.ecosystem}</Link>
            <Link href={`/${lang}/lab`}>{dict.nav.lab}</Link>
            <Link href={`/${lang}/journal`}>{dict.nav.journal}</Link>
            <Link href={`/${lang}/about`}>{dict.nav.about}</Link>
            <Link href={`/${lang}/workflow`}>{dict.nav.workflow}</Link>
            <Link href={`/${lang}/stack`}>{dict.nav.stack}</Link>
            <Link href={`/${lang}/contact`}>{dict.nav.contact}</Link>
          </nav>
        )}
      </div>
    </header>
  );
}
