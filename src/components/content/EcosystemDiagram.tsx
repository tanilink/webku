'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import type { Lang } from '@/lib/i18n';

interface EcoNode {
  id: string;
  label: string;
  group: 'product' | 'infra' | 'community';
  x: number;
  y: number;
  href?: string;
  descId: string;
  descEn: string;
}

const NODES: EcoNode[] = [
  { id: 'garudatel', label: 'GarudaTel PPOB', group: 'product', x: 160, y: 80, href: '/products/garudatel-ppob', descId: 'Portal web transaksi PPOB & deposit QRIS.', descEn: 'Web PPOB & QRIS deposit portal.' },
  { id: 'wabot', label: 'Bot WA PPOB', group: 'product', x: 420, y: 80, href: '/products/bot-whatsapp-ppob', descId: 'Bot transaksi otomatis 24/7 berbagi Main Wallet dengan GarudaTel.', descEn: '24/7 WhatsApp bot sharing Main Wallet with GarudaTel.' },
  { id: 'digiflazz', label: 'Digiflazz / Midtrans', group: 'infra', x: 290, y: 190, descId: 'Lapisan gateway pembayaran & fulfillment multi-provider.', descEn: 'Multi-provider fulfillment & payment gateway layer.' },
  { id: 'smarthpp', label: 'Smart HPP', group: 'product', x: 120, y: 290, href: '/products/smart-hpp', descId: 'Kasir POS & kalkulator HPP modal porsi UMKM.', descEn: 'SME POS & per-portion COGS calculator.' },
  { id: 'tokoumkm', label: 'TokoUMKM (Beta)', group: 'product', x: 290, y: 310, href: '/products/toko-umkm', descId: 'Etalase web terhubung stok POS & WhatsApp checkout.', descEn: 'Web storefront synced with POS stock & WhatsApp checkout.' },
  { id: 'markaz', label: 'Markaz Laundry', group: 'product', x: 460, y: 290, href: '/products/markaz-laundry', descId: 'Operasional laundry multi-outlet dengan notifikasi WA otomatis.', descEn: 'Multi-branch laundry ops with automated WhatsApp alerts.' },
  { id: 'layarretak', label: 'Layar Retak', group: 'community', x: 160, y: 410, href: '/journal/layar-retak', descId: 'Novel literasi digital yang mengisahkan lahirnya Moeslem Daily Tracker.', descEn: 'Digital literacy novel featuring Moeslem Daily Tracker.' },
  { id: 'tracker', label: 'Moeslem Daily Tracker', group: 'community', x: 420, y: 410, href: '/products/moeslem-daily-tracker', descId: 'Pelacak ibadah harian terintegrasi pengingat WhatsApp.', descEn: 'Daily habit & worship tracker with WhatsApp reminders.' },
];

const EDGES: [string, string][] = [
  ['garudatel', 'wabot'],
  ['garudatel', 'digiflazz'],
  ['wabot', 'digiflazz'],
  ['wabot', 'markaz'],
  ['smarthpp', 'tokoumkm'],
  ['tokoumkm', 'markaz'],
  ['layarretak', 'tracker'],
  ['wabot', 'tracker'],
];

export function EcosystemDiagram({ lang }: { lang: Lang }) {
  const [selectedId, setSelectedId] = useState<string>('wabot');
  const active = NODES.find((n) => n.id === selectedId) ?? NODES[0];
  const nodeMap = new Map(NODES.map((n) => [n.id, n]));

  return (
    <div className="grid-2" style={{ alignItems: 'center' }}>
      <div className="forest-panel" style={{ padding: 20 }}>
        <svg viewBox="0 0 580 480" role="img" aria-label="Ansor Studio Technology Ecosystem Diagram" style={{ width: '100%', height: 'auto' }}>
          {EDGES.map(([fromId, toId]) => {
            const a = nodeMap.get(fromId);
            const b = nodeMap.get(toId);
            if (!a || !b) return null;
            const highlighted = fromId === selectedId || toId === selectedId;
            return (
              <line
                key={`${fromId}-${toId}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={highlighted ? '#E4A83B' : 'rgba(246,239,226,0.22)'}
                strokeWidth={highlighted ? 3 : 1.5}
                strokeDasharray={highlighted ? undefined : '5 5'}
              />
            );
          })}
          {NODES.map((n) => {
            const isSel = n.id === selectedId;
            return (
              <g
                key={n.id}
                onClick={() => setSelectedId(n.id)}
                style={{ cursor: 'pointer' }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedId(n.id);
                  }
                }}
              >
                <rect
                  x={n.x - 78}
                  y={n.y - 24}
                  width={156}
                  height={48}
                  rx={14}
                  fill={isSel ? '#E4A83B' : '#1E3A30'}
                  stroke={isSel ? '#FFFDF8' : 'rgba(228,168,59,0.5)'}
                  strokeWidth={2}
                />
                <text
                  x={n.x}
                  y={n.y + 5}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="700"
                  fill={isSel ? '#162C24' : '#F6EFE2'}
                >
                  {n.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="surface-card" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <span className="badge badge-gold" style={{ width: 'fit-content' }}>
          {active.group.toUpperCase()} NODE
        </span>
        <h2 style={{ fontSize: '1.6rem' }}>{active.label}</h2>
        <p style={{ color: 'var(--text-muted)' }}>{lang === 'en' ? active.descEn : active.descId}</p>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
          {lang === 'id'
            ? 'Klik simpul pada diagram untuk menelusuri keterkaitan API, dompet terpusat, dan integrasi WhatsApp antar produk.'
            : 'Select any node in the diagram to inspect API links, shared Main Wallet architecture, and WhatsApp integrations.'}
        </p>
        {active.href && (
          <Link href={`/${lang}${active.href}`} className="btn btn-forest" style={{ width: 'fit-content' }}>
            {lang === 'id' ? 'Buka Halaman Produk' : 'Open Product Page'} &rarr;
          </Link>
        )}
      </div>
    </div>
  );
}
