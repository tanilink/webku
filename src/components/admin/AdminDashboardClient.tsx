'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { LogOut, ShieldCheck, Upload } from 'lucide-react';

interface AdminUserInfo {
  id: number;
  email: string;
  displayName: string;
  role: string;
  mfaEnabled?: boolean;
}

type TabKey =
  | 'products'
  | 'categories'
  | 'services'
  | 'journal'
  | 'media'
  | 'revisions'
  | 'seo'
  | 'inquiries'
  | 'security';

export function AdminDashboardClient({
  initialUser,
  initialMfaPending,
}: {
  initialUser: AdminUserInfo | null;
  initialMfaPending: boolean;
}) {
  const [user, setUser] = useState<AdminUserInfo | null>(initialUser);
  const [mfaPending, setMfaPending] = useState(initialMfaPending);

  // Login & MFA states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [authError, setAuthError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  // Active tab & fetched datasets
  const [tab, setTab] = useState<TabKey>('products');
  const [productsData, setProductsData] = useState<any[]>([]);
  const [categoriesData, setCategoriesData] = useState<any[]>([]);
  const [servicesData, setServicesData] = useState<any[]>([]);
  const [journalData, setJournalData] = useState<any[]>([]);
  const [mediaData, setMediaData] = useState<any[]>([]);
  const [revisionsData, setRevisionsData] = useState<any[]>([]);
  const [redirectsData, setRedirectsData] = useState<any[]>([]);
  const [inquiriesData, setInquiriesData] = useState<any[]>([]);
  const [auditData, setAuditData] = useState<any[]>([]);
  const [mfaSetupInfo, setMfaSetupInfo] = useState<{ secretBase32: string; otpauthUri: string; backupCodes: string[] } | null>(null);

  // New Product form
  const [newProd, setNewProd] = useState({
    slug: '',
    categoryId: 1,
    status: 'development',
    workflowState: 'draft',
    version: '1.0.0',
    titleId: '',
    taglineId: '',
    overviewId: '',
  });

  // New Article form
  const [newArt, setNewArt] = useState({
    slug: '',
    category: 'engineering',
    workflowState: 'draft',
    titleId: '',
    excerptId: '',
    bodyMdId: '',
  });

  // New Redirect form
  const [newRedir, setNewRedir] = useState({ sourcePath: '', targetPath: '' });

  const loadTabData = useCallback(async (activeTab: TabKey) => {
    try {
      if (activeTab === 'products') {
        const res = await fetch('/api/v1/admin/products');
        if (res.ok) {
          const json = await res.json();
          setProductsData(json.items || []);
          setCategoriesData(json.categories || []);
          if (json.categories?.[0]) setNewProd((p) => ({ ...p, categoryId: json.categories[0].id }));
        }
      } else if (activeTab === 'categories') {
        const res = await fetch('/api/v1/admin/categories');
        if (res.ok) setCategoriesData((await res.json()).items || []);
      } else if (activeTab === 'services') {
        const res = await fetch('/api/v1/admin/services');
        if (res.ok) setServicesData((await res.json()).items || []);
      } else if (activeTab === 'journal') {
        const res = await fetch('/api/v1/admin/journal');
        if (res.ok) setJournalData((await res.json()).items || []);
      } else if (activeTab === 'media') {
        const res = await fetch('/api/v1/admin/media');
        if (res.ok) setMediaData((await res.json()).items || []);
      } else if (activeTab === 'revisions') {
        const res = await fetch('/api/v1/admin/revisions');
        if (res.ok) setRevisionsData((await res.json()).items || []);
      } else if (activeTab === 'seo') {
        const res = await fetch('/api/v1/admin/seo');
        if (res.ok) setRedirectsData((await res.json()).redirects || []);
      } else if (activeTab === 'inquiries') {
        const res = await fetch('/api/v1/admin/inquiries');
        if (res.ok) setInquiriesData((await res.json()).items || []);
      } else if (activeTab === 'security') {
        const res = await fetch('/api/v1/admin/audit-logs');
        if (res.ok) setAuditData((await res.json()).items || []);
      }
    } catch {
      setStatusMsg('Gagal memuat data tab.');
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    const timer = setTimeout(() => {
      void loadTabData(tab);
    }, 0);
    return () => clearTimeout(timer);
  }, [user, tab, loadTabData]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    const res = await fetch('/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const json = await res.json();
    if (!res.ok) {
      setAuthError(json.error?.message || 'Login failed');
      return;
    }
    if (json.mfaRequired) {
      setMfaPending(true);
    } else {
      setUser(json.user);
      setMfaPending(false);
    }
  }

  async function handleVerifyMfa(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    const res = await fetch('/api/v1/auth/mfa/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: otpCode }),
    });
    const json = await res.json();
    if (!res.ok) {
      setAuthError(json.error?.message || 'OTP invalid');
      return;
    }
    setUser(json.user);
    setMfaPending(false);
  }

  async function handleLogout() {
    await fetch('/api/v1/auth/logout', { method: 'POST' });
    setUser(null);
    setMfaPending(false);
  }

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/v1/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newProd),
    });
    const json = await res.json();
    if (!res.ok) {
      setStatusMsg(json.error?.message || 'Gagal menambah produk');
      return;
    }
    setStatusMsg('Produk berhasil dibuat.');
    setNewProd({ ...newProd, slug: '', titleId: '', taglineId: '', overviewId: '' });
    loadTabData('products');
  }

  async function handleToggleProductPublish(p: any) {
    const nextState = p.workflowState === 'published' ? 'draft' : 'published';
    const res = await fetch(`/api/v1/admin/products/${p.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ workflowState: nextState, revisionNote: `Changed state to ${nextState}` }),
    });
    if (res.ok) {
      setStatusMsg(`Status ${p.slug} diubah ke ${nextState}.`);
      loadTabData('products');
    }
  }

  async function handleCreateArticle(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/v1/admin/journal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newArt),
    });
    const json = await res.json();
    if (!res.ok) {
      setStatusMsg(json.error?.message || 'Gagal menyimpan artikel');
      return;
    }
    setStatusMsg('Artikel berhasil disimpan.');
    setNewArt({ ...newArt, slug: '', titleId: '', excerptId: '', bodyMdId: '' });
    loadTabData('journal');
  }

  async function handleUploadMedia(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const res = await fetch('/api/v1/admin/media', { method: 'POST', body: fd });
    const json = await res.json();
    if (!res.ok) {
      setStatusMsg(json.error?.message || 'Upload gagal');
      return;
    }
    setStatusMsg(`Upload sukses: ${json.media.publicUrl}`);
    form.reset();
    loadTabData('media');
  }

  async function handleRollback(revisionId: number) {
    const res = await fetch('/api/v1/admin/revisions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ revisionId }),
    });
    if (res.ok) {
      setStatusMsg(`Rollback ke revisi #${revisionId} berhasil.`);
      loadTabData('revisions');
    }
  }

  async function handleAddRedirect(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/v1/admin/seo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...newRedir, statusCode: 301 }),
    });
    if (res.ok) {
      setNewRedir({ sourcePath: '', targetPath: '' });
      loadTabData('seo');
    }
  }

  async function handleUpdateInquiry(id: number, status: string) {
    const res = await fetch('/api/v1/admin/inquiries', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) loadTabData('inquiries');
  }

  async function handleSetupMfa() {
    const res = await fetch('/api/v1/auth/mfa/setup', { method: 'POST' });
    const json = await res.json();
    if (res.ok) {
      setMfaSetupInfo(json);
      setStatusMsg('MFA diaktifkan. Simpan kode recovery di tempat aman.');
    }
  }

  // ---- Render Auth Screen ----
  if (!user) {
    return (
      <main className="container" style={{ maxWidth: 460, padding: '64px 18px' }}>
        <div className="surface-card" style={{ padding: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <ShieldCheck size={24} color="var(--accent-strong)" />
            <h1 style={{ fontSize: '1.5rem' }}>Ansor Studio CMS</h1>
          </div>

          {!mfaPending ? (
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label htmlFor="adminEmail" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 4 }}>
                  Email Admin
                </label>
                <input
                  id="adminEmail"
                  type="email"
                  required
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@ansor.studio"
                />
              </div>
              <div>
                <label htmlFor="adminPassword" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 4 }}>
                  Password
                </label>
                <input
                  id="adminPassword"
                  type="password"
                  required
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              {authError && <p style={{ color: 'var(--danger)', fontSize: '0.86rem' }}>{authError}</p>}
              <button type="submit" className="btn btn-forest">
                Login to CMS
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyMfa} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                Masukkan 6 digit kode TOTP Authenticator atau kode backup recovery Anda.
              </p>
              <label htmlFor="mfaOtp" className="sr-only">
                Kode MFA
              </label>
              <input
                id="mfaOtp"
                type="text"
                required
                className="form-control"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="123456"
              />
              {authError && <p style={{ color: 'var(--danger)', fontSize: '0.86rem' }}>{authError}</p>}
              <button type="submit" className="btn btn-gold">
                Verify MFA
              </button>
            </form>
          )}

          <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border-subtle)', fontSize: '0.82rem' }}>
            <Link href="/id" style={{ color: 'var(--accent-strong)', fontWeight: 600 }}>
              &larr; Kembali ke Situs Publik
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // ---- Render Authenticated Admin Dashboard ----
  const tabs: { key: TabKey; label: string }[] = [
    { key: 'products', label: 'Products' },
    { key: 'categories', label: 'Categories' },
    { key: 'services', label: 'Services' },
    { key: 'journal', label: 'Journal' },
    { key: 'media', label: 'Media' },
    { key: 'revisions', label: 'Revisions' },
    { key: 'seo', label: 'SEO & 301' },
    { key: 'inquiries', label: 'Inquiries' },
    { key: 'security', label: 'Security & Audit' },
  ];

  return (
    <main className="container" style={{ padding: '28px 18px 64px' }}>
      <div className="forest-panel" style={{ marginBottom: 20, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 14 }}>
        <div>
          <span className="badge badge-gold" style={{ marginBottom: 6 }}>ROLE: {user.role.toUpperCase()}</span>
          <h1 style={{ fontSize: '1.6rem' }}>Ansor Studio CMS Control Plane</h1>
          <p style={{ fontSize: '0.84rem', color: 'var(--forest-muted)' }}>{user.displayName} ({user.email})</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link href="/id" className="btn btn-secondary btn-sm">Lihat Situs</Link>
          <button type="button" onClick={handleLogout} className="btn btn-gold btn-sm">
            <LogOut size={14} /> Logout
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`btn btn-sm ${tab === t.key ? 'btn-forest' : 'btn-secondary'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {statusMsg && (
        <div role="status" className="surface-card" style={{ marginBottom: 16, padding: 12, background: 'var(--accent-soft)', borderColor: 'var(--accent-strong)' }}>
          {statusMsg}
        </div>
      )}

      {tab === 'products' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h2 style={{ fontSize: '1.2rem' }}>Daftar Produk ({productsData.length})</h2>
            {productsData.map((p) => (
              <div key={p.id} style={{ padding: 12, borderRadius: 10, background: 'var(--bg-surface-2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <div>
                  <strong>{p.translations?.id?.title || p.slug}</strong>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    /{p.slug} &bull; {p.status} &bull; <strong>{p.workflowState}</strong>
                  </div>
                </div>
                <button type="button" onClick={() => handleToggleProductPublish(p)} className="btn btn-secondary btn-sm">
                  {p.workflowState === 'published' ? 'Set Draft' : 'Publish'}
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleCreateProduct} className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h2 style={{ fontSize: '1.2rem' }}>Tambah Produk Baru</h2>
            <input className="form-control" placeholder="slug-produk" required value={newProd.slug} onChange={(e) => setNewProd({ ...newProd, slug: e.target.value })} />
            <input className="form-control" placeholder="Judul (ID)" required value={newProd.titleId} onChange={(e) => setNewProd({ ...newProd, titleId: e.target.value })} />
            <input className="form-control" placeholder="Tagline singkat" required value={newProd.taglineId} onChange={(e) => setNewProd({ ...newProd, taglineId: e.target.value })} />
            <select className="form-control" value={newProd.categoryId} onChange={(e) => setNewProd({ ...newProd, categoryId: Number(e.target.value) })}>
              {categoriesData.map((c) => <option key={c.id} value={c.id}>{c.nameId}</option>)}
            </select>
            <textarea className="form-control" placeholder="Ringkasan Markdown..." required value={newProd.overviewId} onChange={(e) => setNewProd({ ...newProd, overviewId: e.target.value })} />
            <button type="submit" className="btn btn-gold btn-sm">Simpan Produk</button>
          </form>
        </div>
      )}

      {tab === 'categories' && (
        <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 style={{ fontSize: '1.2rem' }}>Kategori Produk ({categoriesData.length})</h2>
          {categoriesData.map((c) => (
            <div key={c.id} style={{ padding: 10, borderRadius: 8, background: 'var(--bg-surface-2)' }}>
              <strong>{c.nameId}</strong> / {c.nameEn} <code>({c.slug})</code>
            </div>
          ))}
        </div>
      )}

      {tab === 'services' && (
        <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 style={{ fontSize: '1.2rem' }}>Layanan ({servicesData.length})</h2>
          {servicesData.map((s) => (
            <div key={s.id} style={{ padding: 12, borderRadius: 8, background: 'var(--bg-surface-2)' }}>
              <strong>{s.translations?.id?.title || s.slug}</strong> — {s.workflowState}
            </div>
          ))}
        </div>
      )}

      {tab === 'journal' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h2 style={{ fontSize: '1.2rem' }}>Artikel Jurnal ({journalData.length})</h2>
            {journalData.map((a) => (
              <div key={a.id} style={{ padding: 12, borderRadius: 8, background: 'var(--bg-surface-2)' }}>
                <strong>{a.translations?.id?.title || a.slug}</strong>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{a.category} &bull; {a.workflowState}</div>
              </div>
            ))}
          </div>

          <form onSubmit={handleCreateArticle} className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h2 style={{ fontSize: '1.2rem' }}>Tulis / Update Artikel</h2>
            <input className="form-control" placeholder="slug-artikel" required value={newArt.slug} onChange={(e) => setNewArt({ ...newArt, slug: e.target.value })} />
            <input className="form-control" placeholder="Judul Artikel" required value={newArt.titleId} onChange={(e) => setNewArt({ ...newArt, titleId: e.target.value })} />
            <input className="form-control" placeholder="Ringkasan (Excerpt)" required value={newArt.excerptId} onChange={(e) => setNewArt({ ...newArt, excerptId: e.target.value })} />
            <select className="form-control" value={newArt.workflowState} onChange={(e) => setNewArt({ ...newArt, workflowState: e.target.value })}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
            <textarea className="form-control" placeholder="Isi Markdown..." required value={newArt.bodyMdId} onChange={(e) => setNewArt({ ...newArt, bodyMdId: e.target.value })} />
            <button type="submit" className="btn btn-gold btn-sm">Simpan Artikel</button>
          </form>
        </div>
      )}

      {tab === 'media' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <form onSubmit={handleUploadMedia} className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h2 style={{ fontSize: '1.2rem' }}>Upload Media (Tervalidasi Magic Bytes)</h2>
            <input type="file" name="file" required className="form-control" />
            <input type="text" name="altId" placeholder="Alt text (ID)" className="form-control" />
            <button type="submit" className="btn btn-forest btn-sm"><Upload size={14} /> Upload</button>
          </form>
          <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <h2 style={{ fontSize: '1.2rem' }}>Media Library ({mediaData.length})</h2>
            {mediaData.slice(0, 15).map((m) => (
              <div key={m.id} style={{ fontSize: '0.8rem', padding: 8, background: 'var(--bg-surface-2)', borderRadius: 8 }}>
                <code>{m.publicUrl}</code> ({m.mimeType})
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'revisions' && (
        <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 style={{ fontSize: '1.2rem' }}>Riwayat Revisi &amp; Rollback</h2>
          {revisionsData.map((r) => (
            <div key={r.id} style={{ padding: 10, borderRadius: 8, background: 'var(--bg-surface-2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong>{r.entityType} #{r.entityId}</strong> (v{r.versionNum}) — {r.note || 'Snapshot'}
              </div>
              {r.entityType === 'product' && (
                <button type="button" onClick={() => handleRollback(r.id)} className="btn btn-secondary btn-sm">
                  Rollback
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'seo' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <h2 style={{ fontSize: '1.2rem' }}>Active 301 Redirects</h2>
            {redirectsData.map((rd) => (
              <div key={rd.id} style={{ padding: 8, background: 'var(--bg-surface-2)', borderRadius: 8, fontSize: '0.84rem' }}>
                <code>{rd.sourcePath}</code> &rarr; <code>{rd.targetPath}</code> ({rd.statusCode})
              </div>
            ))}
          </div>
          <form onSubmit={handleAddRedirect} className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h2 style={{ fontSize: '1.2rem' }}>Tambah Redirect 301</h2>
            <input className="form-control" placeholder="/old-path" required value={newRedir.sourcePath} onChange={(e) => setNewRedir({ ...newRedir, sourcePath: e.target.value })} />
            <input className="form-control" placeholder="/id/new-path" required value={newRedir.targetPath} onChange={(e) => setNewRedir({ ...newRedir, targetPath: e.target.value })} />
            <button type="submit" className="btn btn-gold btn-sm">Simpan Redirect</button>
          </form>
        </div>
      )}

      {tab === 'inquiries' && (
        <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 style={{ fontSize: '1.2rem' }}>Permintaan Masuk ({inquiriesData.length})</h2>
          {inquiriesData.map((inq) => (
            <div key={inq.id} style={{ padding: 12, borderRadius: 10, background: 'var(--bg-surface-2)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <strong>{inq.name}</strong> ({inq.email}) &bull; {inq.serviceType}
                <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>{inq.message}</p>
              </div>
              <select className="form-control" style={{ width: 'auto' }} value={inq.status} onChange={(e) => handleUpdateInquiry(inq.id, e.target.value)}>
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          ))}
        </div>
      )}

      {tab === 'security' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 style={{ fontSize: '1.2rem' }}>Multi-Factor Authentication (TOTP)</h2>
            <button type="button" onClick={handleSetupMfa} className="btn btn-forest btn-sm" style={{ width: 'fit-content' }}>
              Enable / Rotate TOTP MFA
            </button>
            {mfaSetupInfo && (
              <div style={{ padding: 12, borderRadius: 8, background: 'var(--bg-surface-2)', fontSize: '0.82rem' }}>
                <div><strong>Secret:</strong> <code>{mfaSetupInfo.secretBase32}</code></div>
                <div style={{ marginTop: 6 }}><strong>Backup Codes:</strong> <code>{mfaSetupInfo.backupCodes.join(', ')}</code></div>
              </div>
            )}
          </div>

          <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <h2 style={{ fontSize: '1.2rem' }}>Recent Audit Logs</h2>
            {auditData.slice(0, 15).map((log) => (
              <div key={log.id} style={{ fontSize: '0.8rem', padding: 8, background: 'var(--bg-surface-2)', borderRadius: 6 }}>
                <strong>{log.action}</strong> ({log.entityType}:{log.entityId}) — {log.createdAt}
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
