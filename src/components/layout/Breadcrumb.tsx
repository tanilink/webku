import Link from 'next/link';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav className="breadcrumb" aria-label="Breadcrumb">
      {items.map((item, idx) => (
        <span key={`${item.label}-${idx}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          {idx > 0 && <span aria-hidden="true">/</span>}
          {item.href ? (
            <Link href={item.href}>{item.label}</Link>
          ) : (
            <span aria-current="page" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
              {item.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}
