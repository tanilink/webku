import Link from 'next/link';
import { getDictionary, type Lang } from '@/lib/i18n';

export function SiteFooter({ lang }: { lang: Lang }) {
  const dict = getDictionary(lang);

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link href={`/${lang}`} className="brand">
              <span className="brand-monogram" aria-hidden="true">
                A.
              </span>
              <span>
                Ansor<span className="brand-dot">.</span>studio
              </span>
            </Link>
            <p style={{ marginTop: 12, fontSize: '0.88rem', color: 'var(--forest-muted)', maxWidth: '34ch' }}>
              {dict.tagline}
            </p>
            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              <a
                href="https://github.com/tanilink/webku"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm"
                style={{ background: 'rgba(246,239,226,0.1)', color: 'var(--forest-text)', borderColor: 'rgba(246,239,226,0.2)' }}
              >
                GitHub
              </a>
              <a
                href="https://wa.me/6287859000779?text=Halo%20Mas%20Ansor"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-gold btn-sm"
              >
                WhatsApp
              </a>
            </div>
          </div>

          <div>
            <h3 style={{ fontSize: '1rem', marginBottom: 12 }}>Platform</h3>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <li><Link href={`/${lang}/products`} className="footer-link">{dict.nav.products}</Link></li>
              <li><Link href={`/${lang}/services`} className="footer-link">{dict.nav.services}</Link></li>
              <li><Link href={`/${lang}/ecosystem`} className="footer-link">{dict.nav.ecosystem}</Link></li>
              <li><Link href={`/${lang}/lab`} className="footer-link">{dict.nav.lab}</Link></li>
              <li><Link href={`/${lang}/journal`} className="footer-link">{dict.nav.journal}</Link></li>
            </ul>
          </div>

          <div>
            <h3 style={{ fontSize: '1rem', marginBottom: 12 }}>Studio</h3>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <li><Link href={`/${lang}/about`} className="footer-link">{dict.nav.about}</Link></li>
              <li><Link href={`/${lang}/workflow`} className="footer-link">{dict.nav.workflow}</Link></li>
              <li><Link href={`/${lang}/stack`} className="footer-link">{dict.nav.stack}</Link></li>
              <li><Link href={`/${lang}/contact`} className="footer-link">{dict.nav.contact}</Link></li>
              <li><Link href="/admin" className="footer-link">{dict.nav.admin}</Link></li>
            </ul>
          </div>

          <div>
            <h3 style={{ fontSize: '1rem', marginBottom: 12 }}>{lang === 'id' ? 'Legal & Kontak' : 'Legal & Contact'}</h3>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <li><a href="mailto:hello@ansor.studio" className="footer-link">hello@ansor.studio</a></li>
              <li><span className="footer-link">Kediri, Jawa Timur — Indonesia</span></li>
              <li><Link href={`/${lang}/privacy`} className="footer-link">{lang === 'id' ? 'Kebijakan Privasi' : 'Privacy Policy'}</Link></li>
              <li><Link href={`/${lang}/terms`} className="footer-link">{lang === 'id' ? 'Ketentuan Layanan' : 'Terms of Service'}</Link></li>
            </ul>
          </div>
        </div>

        <div
          style={{
            paddingTop: 20,
            borderTop: '1px solid rgba(246,239,226,0.14)',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: 12,
            fontSize: '0.82rem',
            color: 'var(--forest-muted)',
          }}
        >
          <span>&copy; 2026 Ansor Studio. All rights reserved.</span>
          <span>Ansor Studio 2.0 • Cloudflare Edge Hybrid Platform</span>
        </div>
      </div>
    </footer>
  );
}
