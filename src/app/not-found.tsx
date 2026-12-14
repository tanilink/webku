import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="container" style={{ padding: '80px 24px', textAlign: 'center', maxWidth: 640 }}>
      <div className="surface-card" style={{ padding: 40 }}>
        <span className="badge badge-gold" style={{ marginBottom: 14 }}>
          404 • NOT FOUND
        </span>
        <h1 style={{ fontSize: '2.2rem', marginBottom: 12 }}>Halaman Tidak Ditemukan</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>
          Maaf, rute yang Anda tuju tidak tersedia atau telah dipindahkan. / Sorry, the requested route could not be found.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/id" className="btn btn-forest">
            Beranda (ID)
          </Link>
          <Link href="/en" className="btn btn-secondary">
            Home (EN)
          </Link>
        </div>
      </div>
    </main>
  );
}
