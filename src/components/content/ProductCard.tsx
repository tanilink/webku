import Link from 'next/link';
import { ArrowRight, Download, ExternalLink } from 'lucide-react';
import type { PublicProductSummary } from '@/db/queries';
import { getDictionary, type Lang } from '@/lib/i18n';
import { sanitizeUrl } from '@/lib/security/sanitize';

export function ProductCard({ product, lang }: { product: PublicProductSummary; lang: Lang }) {
  const dict = getDictionary(lang);
  const statusLabel = dict.statusLabels[product.status] ?? product.status;

  return (
    <article className="product-card">
      <Link href={`/${lang}/products/${product.slug}`} className="card-media" aria-label={product.title}>
        {product.coverUrl ? (
          <img
            src={product.coverUrl}
            alt={product.title}
            width={640}
            height={360}
            loading="eager"
            decoding="async"
          />
        ) : null}
        <div className="badge-row">
          <span className="badge badge-gold">{product.categoryName}</span>
          <span className="badge">{statusLabel}</span>
        </div>
      </Link>

      <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {product.iconUrl ? (
            <img
              src={product.iconUrl}
              alt=""
              width={44}
              height={44}
              style={{ borderRadius: 12, objectFit: 'cover', border: '1px solid var(--border-subtle)', flexShrink: 0 }}
              loading="lazy"
            />
          ) : (
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: 'var(--forest)',
                color: 'var(--accent)',
                display: 'grid',
                placeItems: 'center',
                fontWeight: 800,
                flexShrink: 0,
              }}
              aria-hidden="true"
            >
              {product.title.slice(0, 2).toUpperCase()}
            </div>
          )}
          <div style={{ minWidth: 0 }}>
            <h3 style={{ fontSize: '1.1rem' }}>
              <Link href={`/${lang}/products/${product.slug}`}>{product.title}</Link>
            </h3>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              {product.version} {product.packageSize ? `• ${product.packageSize}` : ''}
            </span>
          </div>
        </div>

        <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{product.tagline}</p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 'auto' }}>
          {product.techStack.slice(0, 4).map((tech) => (
            <span key={tech} className="tech-tag">
              {tech}
            </span>
          ))}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            paddingTop: 12,
            borderTop: '1px solid var(--border-subtle)',
          }}
        >
          {product.downloadUrl ? (
            <a
              href={sanitizeUrl(product.downloadUrl)}
              download={!product.downloadUrl.startsWith('http')}
              target={product.downloadUrl.startsWith('http') ? '_blank' : undefined}
              rel={product.downloadUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
              className="btn btn-secondary btn-sm"
            >
              <Download size={14} /> {dict.common.download}
            </a>
          ) : product.externalUrl ? (
            <a
              href={product.externalUrl}
              target={product.externalUrl.startsWith('http') ? '_blank' : undefined}
              rel={product.externalUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
              className="btn btn-secondary btn-sm"
            >
              <ExternalLink size={14} /> {dict.common.visitSite}
            </a>
          ) : (
            <span className="badge badge-soft">{statusLabel}</span>
          )}

          <Link href={`/${lang}/products/${product.slug}`} className="btn btn-forest btn-sm">
            {dict.common.viewDetail} <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}
