'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Image as ImageIcon, LogOut, ShieldCheck, Upload } from 'lucide-react';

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

async function prepareProductImageFile(file: File, kind: 'cover' | 'icon'): Promise<File> {
  if (typeof window === 'undefined' || !file.type.startsWith('image/')) return file;
  const maxW = kind === 'cover' ? 1200 : 256;
  const maxH = kind === 'cover' ? 750 : 256;
  const quality = kind === 'cover' ? 0.86 : 0.9;

  try {
    const objectUrl = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = objectUrl;
      });
      if (img.width <= maxW && img.height <= maxH && file.size <= 220 * 1024 && (file.type === 'image/webp' || file.type === 'image/png')) {
        return file;
      }
      const scale = Math.min(1, maxW / img.width, maxH / img.height);
      const targetW = Math.max(1, Math.round(img.width * scale));
      const targetH = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return file;
      ctx.drawImage(img, 0, 0, targetW, targetH);

      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', quality));
      if (!blob || blob.size === 0) return file;
      const baseName = file.name.replace(/\.[^.]+$/, '') || kind;
      return new File([blob], `${baseName}.webp`, { type: 'image/webp' });
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  } catch {
    return file;
  }
}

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
  const [mediaOptions, setMediaOptions] = useState<{ id: number; publicUrl: string; altId: string }[]>([]);
  const [servicesData, setServicesData] = useState<any[]>([]);
  const [journalData, setJournalData] = useState<any[]>([]);
  const [mediaData, setMediaData] = useState<any[]>([]);
  const [revisionsData, setRevisionsData] = useState<any[]>([]);
  const [redirectsData, setRedirectsData] = useState<any[]>([]);
  const [inquiriesData, setInquiriesData] = useState<any[]>([]);
  const [auditData, setAuditData] = useState<any[]>([]);
  const [mfaSetupInfo, setMfaSetupInfo] = useState<{ secretBase32: string; otpauthUri: string; backupCodes: string[] } | null>(null);

function parseLines(raw: string): string[] {
  return raw
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
}

function formatJsonArrayLines(rawJson: string | null | undefined): string {
  if (!rawJson) return '';
  try {
    const arr = JSON.parse(rawJson);
    return Array.isArray(arr) ? arr.join('\n') : '';
  } catch {
    return '';
  }
}

function parseFaqLines(raw: string): { q: string; a: string }[] {
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const idx = line.indexOf('|');
      if (idx === -1) return { q: line, a: '-' };
      return { q: line.slice(0, idx).trim(), a: line.slice(idx + 1).trim() || '-' };
    });
}

function formatFaqLines(rawJson: string | null | undefined): string {
  if (!rawJson) return '';
  try {
    const arr = JSON.parse(rawJson);
    return Array.isArray(arr) ? arr.map((f: { q?: string; a?: string }) => `${f.q || ''} | ${f.a || ''}`).join('\n') : '';
  } catch {
    return '';
  }
}

const EMPTY_PRODUCT_FORM = {
  slug: '',
  categoryId: 1,
  status: 'development',
  workflowState: 'draft',
  isFeatured: false,
  version: '1.0.0',
  packageSize: '',
  techStackCsv: '',
  downloadUrl: '',
  externalUrl: '',
  repoUrl: '',
  coverUrl: '',
  iconUrl: '',
  pricingLabelId: '',
  pricingLabelEn: '',
  titleId: '',
  taglineId: '',
  overviewId: '',
  problemId: '',
  featuresTextId: '',
  benefitsTextId: '',
  workflowId: '',
  architectureId: '',
  caseStudyId: '',
  docsId: '',
  changelogId: '',
  faqTextId: '',
  titleEn: '',
  taglineEn: '',
  overviewEn: '',
  problemEn: '',
  featuresTextEn: '',
  benefitsTextEn: '',
  workflowEn: '',
  architectureEn: '',
  caseStudyEn: '',
  docsEn: '',
  changelogEn: '',
  faqTextEn: '',
  seoTitleId: '',
  seoDescId: '',
  seoTitleEn: '',
  seoDescEn: '',
};

const SAMPLE_PRODUCT_FORM = {
  slug: 'contoh-aplikasi-kasir',
  categoryId: 1,
  status: 'development',
  workflowState: 'draft',
  isFeatured: false,
  version: 'v1.0.0',
  packageSize: '3.2 MB APK',
  techStackCsv: 'Kotlin, Next.js, Cloudflare D1',
  downloadUrl: '/apk/Smart%20HPP.apk',
  externalUrl: 'https://ansor.studio/id/products',
  repoUrl: '',
  coverUrl: '/images/covers/kasir-pintar.webp',
  iconUrl: '/images/icons/hpp.png',
  pricingLabelId: 'Gratis / Paket Pro',
  pricingLabelEn: 'Free / Pro Plan',
  titleId: 'Contoh: Kasir Pintar UMKM',
  taglineId: 'Aplikasi kasir cepat dengan cetak struk Bluetooth & rekap stok otomatis.',
  overviewId:
    '## Ringkasan Produk\nJelaskan manfaat utama aplikasi Anda secara singkat dan jelas.\n\n## Fitur Unggulan\n- Pencatatan transaksi harian real-time\n- Rekap laporan omzet & stok otomatis',
  problemId: 'Pelaku UMKM kesulitan mencatat transaksi harian dan menghitung stok bahan secara rapi tanpa komputer mahal.',
  featuresTextId: 'Cetak struk thermal Bluetooth\nRekap omzet & laba harian otomatis\nMode offline tanpa koneksi internet',
  benefitsTextId: 'Mempercepat pelayanan kasir hingga 2x lipat\nMengurangi selisih stok dan kas harian',
  workflowId: '1. Input menu -> 2. Kasir tap pesanan -> 3. Cetak struk / simpan PDF -> 4. Cek rekap omzet.',
  architectureId: 'Android Native (Kotlin) dengan penyimpanan SQLite lokal dan sinkronisasi opsional via REST API.',
  caseStudyId: '### Contoh Simulasi Omzet Harian\n| Item | Terjual | Total |\n| :--- | :--- | :--- |\n| Kopi Susu | 40 gelas | Rp 600.000 |',
  docsId: 'Unduh APK atau akses portal resmi melalui tombol di atas, lalu masuk menggunakan akun demo.',
  changelogId: '### v1.0.0\n- Rilis perdana fitur kasir cepat dan cetak struk Bluetooth.',
  faqTextId: 'Apakah bisa dipakai offline? | Ya, seluruh data transaksi tersimpan lokal di perangkat.\nApakah gratis? | Versi dasar gratis untuk UMKM.',
  titleEn: 'Sample: Smart SME POS',
  taglineEn: 'Fast POS application with Bluetooth receipt printing and automated stock recap.',
  overviewEn: '## Product Overview\nClearly describe how this application helps SME owners.',
  problemEn: 'SMEs struggle to track daily transactions and ingredient inventory reliably.',
  featuresTextEn: 'Bluetooth thermal printing\nAutomated daily profit recap\nFull offline support',
  benefitsTextEn: 'Faster checkout flow\nAccurate daily cash closing',
  workflowEn: '1. Add items -> 2. Tap order -> 3. Print receipt -> 4. Review daily summary.',
  architectureEn: 'Native Kotlin client backed by local SQLite and optional REST sync.',
  caseStudyEn: 'Supports fast retail & culinary checkout workflows.',
  docsEn: 'Download the APK or visit the web portal using the CTA buttons above.',
  changelogEn: '### v1.0.0\n- Initial release with fast checkout and receipt printing.',
  faqTextEn: 'Does it work offline? | Yes, all data works offline on device.',
  seoTitleId: 'Contoh Kasir Pintar UMKM — Ansor.studio',
  seoDescId: 'Aplikasi kasir UMKM dengan cetak struk Bluetooth dan rekap laporan otomatis.',
  seoTitleEn: 'Sample Smart SME POS — Ansor.studio',
  seoDescEn: 'Fast POS app for SMEs with Bluetooth printing and automated daily reports.',
};

  // Product create / edit form
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [newProd, setNewProd] = useState(SAMPLE_PRODUCT_FORM);
  const [uploadingImageKind, setUploadingImageKind] = useState<'cover' | 'icon' | null>(null);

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
          setMediaOptions(json.media || []);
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
    const techStack = newProd.techStackCsv
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const featuresId = parseLines(newProd.featuresTextId);
    const benefitsId = parseLines(newProd.benefitsTextId);
    const faqId = parseFaqLines(newProd.faqTextId);
    const featuresEn = parseLines(newProd.featuresTextEn);
    const benefitsEn = parseLines(newProd.benefitsTextEn);
    const faqEn = parseFaqLines(newProd.faqTextEn);

    if (editingProductId !== null) {
      const res = await fetch(`/api/v1/admin/products/${editingProductId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: newProd.slug.trim(),
          categoryId: newProd.categoryId,
          status: newProd.status,
          workflowState: newProd.workflowState,
          isFeatured: newProd.isFeatured,
          version: newProd.version,
          packageSize: newProd.packageSize,
          pricingLabelId: newProd.pricingLabelId.trim() || null,
          pricingLabelEn: newProd.pricingLabelEn.trim() || null,
          techStack,
          downloadUrl: newProd.downloadUrl.trim() || null,
          externalUrl: newProd.externalUrl.trim() || null,
          repoUrl: newProd.repoUrl.trim() || null,
          coverUrl: newProd.coverUrl.trim() || null,
          iconUrl: newProd.iconUrl.trim() || null,
          translations: {
            id: {
              title: newProd.titleId,
              tagline: newProd.taglineId,
              overviewMd: newProd.overviewId,
              problemMd: newProd.problemId,
              features: featuresId,
              benefits: benefitsId,
              workflowMd: newProd.workflowId,
              architectureMd: newProd.architectureId,
              caseStudyMd: newProd.caseStudyId,
              docsMd: newProd.docsId,
              changelogMd: newProd.changelogId,
              faq: faqId,
              seoTitle: newProd.seoTitleId || undefined,
              seoDescription: newProd.seoDescId || undefined,
            },
            ...(newProd.titleEn.trim()
              ? {
                  en: {
                    title: newProd.titleEn,
                    tagline: newProd.taglineEn || newProd.taglineId,
                    overviewMd: newProd.overviewEn || newProd.overviewId,
                    problemMd: newProd.problemEn,
                    features: featuresEn.length ? featuresEn : undefined,
                    benefits: benefitsEn.length ? benefitsEn : undefined,
                    workflowMd: newProd.workflowEn,
                    architectureMd: newProd.architectureEn,
                    caseStudyMd: newProd.caseStudyEn,
                    docsMd: newProd.docsEn,
                    changelogMd: newProd.changelogEn,
                    faq: faqEn.length ? faqEn : undefined,
                    seoTitle: newProd.seoTitleEn || undefined,
                    seoDescription: newProd.seoDescEn || undefined,
                  },
                }
              : {}),
          },
          revisionNote: `Edited ${newProd.slug} via Admin CMS`,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setStatusMsg(json.error?.message || 'Gagal memperbarui produk');
        return;
      }
      setStatusMsg(`Perubahan produk "${newProd.titleId}" tersimpan (Revisi v${json.versionNum}).`);
      setEditingProductId(null);
      setNewProd({ ...SAMPLE_PRODUCT_FORM, categoryId: categoriesData[0]?.id ?? 1 });
      loadTabData('products');
      return;
    }

    const res = await fetch('/api/v1/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slug: newProd.slug.trim(),
        categoryId: newProd.categoryId,
        status: newProd.status,
        workflowState: newProd.workflowState,
        isFeatured: newProd.isFeatured,
        version: newProd.version,
        packageSize: newProd.packageSize,
        pricingLabelId: newProd.pricingLabelId || undefined,
        pricingLabelEn: newProd.pricingLabelEn || undefined,
        techStack,
        downloadUrl: newProd.downloadUrl.trim() || null,
        externalUrl: newProd.externalUrl.trim() || null,
        repoUrl: newProd.repoUrl.trim() || null,
        coverUrl: newProd.coverUrl.trim() || null,
        iconUrl: newProd.iconUrl.trim() || null,
        titleId: newProd.titleId,
        taglineId: newProd.taglineId,
        overviewId: newProd.overviewId,
        problemId: newProd.problemId || undefined,
        featuresId: featuresId.length ? featuresId : undefined,
        benefitsId: benefitsId.length ? benefitsId : undefined,
        workflowId: newProd.workflowId || undefined,
        architectureId: newProd.architectureId || undefined,
        caseStudyId: newProd.caseStudyId || undefined,
        docsId: newProd.docsId || undefined,
        changelogId: newProd.changelogId || undefined,
        faqId: faqId.length ? faqId : undefined,
        titleEn: newProd.titleEn || undefined,
        taglineEn: newProd.taglineEn || undefined,
        overviewEn: newProd.overviewEn || undefined,
        problemEn: newProd.problemEn || undefined,
        featuresEn: featuresEn.length ? featuresEn : undefined,
        benefitsEn: benefitsEn.length ? benefitsEn : undefined,
        workflowEn: newProd.workflowEn || undefined,
        architectureEn: newProd.architectureEn || undefined,
        caseStudyEn: newProd.caseStudyEn || undefined,
        docsEn: newProd.docsEn || undefined,
        changelogEn: newProd.changelogEn || undefined,
        faqEn: faqEn.length ? faqEn : undefined,
        seoTitleId: newProd.seoTitleId || undefined,
        seoDescId: newProd.seoDescId || undefined,
        seoTitleEn: newProd.seoTitleEn || undefined,
        seoDescEn: newProd.seoDescEn || undefined,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setStatusMsg(json.error?.message || 'Gagal menambah produk');
      return;
    }
    setStatusMsg('Produk berhasil dibuat.');
    setNewProd({ ...EMPTY_PRODUCT_FORM, categoryId: categoriesData[0]?.id ?? 1 });
    loadTabData('products');
  }

  function handleStartEditProduct(p: any) {
    setEditingProductId(p.id);
    const idT = p.translations?.id || {};
    const enT = p.translations?.en || {};
    setNewProd({
      slug: p.slug || '',
      categoryId: p.categoryId || 1,
      status: p.status || 'development',
      workflowState: p.workflowState || 'draft',
      isFeatured: Boolean(p.isFeatured),
      version: p.version || '1.0.0',
      packageSize: p.packageSize || '',
      techStackCsv: Array.isArray(p.techStack) ? p.techStack.join(', ') : '',
      downloadUrl: p.downloadUrl || '',
      externalUrl: p.externalUrl || '',
      repoUrl: p.repoUrl || '',
      coverUrl: p.coverUrl || '',
      iconUrl: p.iconUrl || '',
      pricingLabelId: p.pricing?.labelId || '',
      pricingLabelEn: p.pricing?.labelEn || '',
      titleId: idT.title || '',
      taglineId: idT.tagline || '',
      overviewId: idT.overviewMd || '',
      problemId: idT.problemMd || '',
      featuresTextId: formatJsonArrayLines(idT.featuresJson),
      benefitsTextId: formatJsonArrayLines(idT.benefitsJson),
      workflowId: idT.workflowMd || '',
      architectureId: idT.architectureMd || '',
      caseStudyId: idT.caseStudyMd || '',
      docsId: idT.docsMd || '',
      changelogId: idT.changelogMd || '',
      faqTextId: formatFaqLines(idT.faqJson),
      titleEn: enT.title || '',
      taglineEn: enT.tagline || '',
      overviewEn: enT.overviewMd || '',
      problemEn: enT.problemMd || '',
      featuresTextEn: formatJsonArrayLines(enT.featuresJson),
      benefitsTextEn: formatJsonArrayLines(enT.benefitsJson),
      workflowEn: enT.workflowMd || '',
      architectureEn: enT.architectureMd || '',
      caseStudyEn: enT.caseStudyMd || '',
      docsEn: enT.docsMd || '',
      changelogEn: enT.changelogMd || '',
      faqTextEn: formatFaqLines(enT.faqJson),
      seoTitleId: idT.seoTitle || '',
      seoDescId: idT.seoDescription || '',
      seoTitleEn: enT.seoTitle || '',
      seoDescEn: enT.seoDescription || '',
    });
    setStatusMsg(`Mode Edit aktif untuk "${idT.title || p.slug}".`);
  }

  function handleCancelEditProduct() {
    setEditingProductId(null);
    setNewProd({ ...SAMPLE_PRODUCT_FORM, categoryId: categoriesData[0]?.id ?? 1 });
    setStatusMsg('Mode tambah produk baru aktif dengan contoh template.');
  }

  async function handleDirectProductImageUpload(kind: 'cover' | 'icon', rawFile: File) {
    setUploadingImageKind(kind);
    setStatusMsg(kind === 'cover' ? 'Mengompres & mengunggah Cover Visual...' : 'Mengompres & mengunggah Ikon Produk...');
    try {
      const processed = await prepareProductImageFile(rawFile, kind);
      const formData = new FormData();
      formData.append('file', processed);
      formData.append('kind', kind === 'cover' ? 'covers' : 'icons');
      formData.append('altId', `${newProd.titleId || newProd.slug || 'produk'} (${kind})`);
      formData.append('altEn', `${newProd.titleEn || newProd.slug || 'product'} (${kind})`);

      const res = await fetch('/api/v1/admin/media', { method: 'POST', body: formData });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.media?.publicUrl) {
        setStatusMsg(json?.error?.message || `Gagal upload ${kind}.`);
        return;
      }

      const uploadedUrl = String(json.media.publicUrl);
      setNewProd((prev) => (kind === 'cover' ? { ...prev, coverUrl: uploadedUrl } : { ...prev, iconUrl: uploadedUrl }));
      setMediaOptions((prev) => [{ id: json.media.id, publicUrl: uploadedUrl, altId: json.media.altId || '' }, ...prev]);
      setStatusMsg(`${kind === 'cover' ? 'Cover Visual' : 'Ikon Produk'} berhasil diunggah (${Math.round((json.media.byteSize || processed.size) / 1024)} KB). Jangan lupa klik Simpan.`);
    } catch {
      setStatusMsg(`Terjadi kesalahan saat mengunggah ${kind}.`);
    } finally {
      setUploadingImageKind(null);
    }
  }

  async function handleDeleteProduct(p: any) {
    if (typeof window !== 'undefined' && !window.confirm(`Hapus produk "${p.translations?.id?.title || p.slug}" secara permanen?`)) {
      return;
    }
    const res = await fetch(`/api/v1/admin/products/${p.id}`, { method: 'DELETE' });
    if (res.ok) {
      if (editingProductId === p.id) {
        setEditingProductId(null);
        setNewProd({ ...SAMPLE_PRODUCT_FORM, categoryId: categoriesData[0]?.id ?? 1 });
      }
      setStatusMsg(`Produk "${p.slug}" dihapus.`);
      loadTabData('products');
    } else {
      const json = await res.json().catch(() => null);
      setStatusMsg(json?.error?.message || 'Gagal menghapus produk');
    }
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
              <div
                key={p.id}
                data-product-slug={p.slug}
                style={{
                  padding: 12,
                  borderRadius: 10,
                  background: editingProductId === p.id ? 'var(--accent-soft)' : 'var(--bg-surface-2)',
                  border: editingProductId === p.id ? '1px solid var(--accent-strong)' : '1px solid transparent',
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <div style={{ minWidth: 0, flex: '1 1 200px' }}>
                  <strong>{p.translations?.id?.title || p.slug}</strong>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    /{p.slug} &bull; {p.status} &bull; <strong>{p.workflowState}</strong>
                    {p.version ? ` • ${p.version}` : ''}
                  </div>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  <button type="button" onClick={() => handleStartEditProduct(p)} className="btn btn-gold btn-sm">
                    Edit
                  </button>
                  <button type="button" onClick={() => handleToggleProductPublish(p)} className="btn btn-secondary btn-sm">
                    {p.workflowState === 'published' ? 'Set Draft' : 'Publish'}
                  </button>
                  {p.workflowState === 'published' && (
                    <Link href={`/id/products/${p.slug}`} target="_blank" className="btn btn-secondary btn-sm">
                      Lihat
                    </Link>
                  )}
                  <button type="button" onClick={() => handleDeleteProduct(p)} className="btn btn-danger btn-sm">
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleCreateProduct} className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <h2 style={{ fontSize: '1.2rem' }}>
                {editingProductId !== null ? `Edit Produk: ${newProd.titleId || newProd.slug}` : 'Tambah Produk Baru'}
              </h2>
              <div style={{ display: 'flex', gap: 6 }}>
                {editingProductId !== null ? (
                  <button type="button" onClick={handleCancelEditProduct} className="btn btn-secondary btn-sm">
                    Batal Edit
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setNewProd({ ...SAMPLE_PRODUCT_FORM, categoryId: categoriesData[0]?.id ?? 1 })}
                      className="btn btn-secondary btn-sm"
                    >
                      Isi Contoh
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewProd({ ...EMPTY_PRODUCT_FORM, categoryId: categoriesData[0]?.id ?? 1 })}
                      className="btn btn-secondary btn-sm"
                    >
                      Kosongkan
                    </button>
                  </>
                )}
              </div>
            </div>

            {editingProductId === null && (
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', background: 'var(--bg-surface-2)', padding: '8px 10px', borderRadius: 8 }}>
                <strong>Panduan Cepat:</strong> Kolom sudah diisi contoh format. Ubah <code>slug</code> (huruf kecil &amp; tanda <code>-</code>), judul, deskripsi Markdown, lalu klik <strong>Simpan Produk</strong>.
              </p>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.76rem', fontWeight: 700 }}>
                Slug URL {editingProductId !== null ? '(ubah = auto 301)' : ''}
                <input
                  className="form-control"
                  placeholder="slug-produk"
                  required
                  value={newProd.slug}
                  onChange={(e) => setNewProd({ ...newProd, slug: e.target.value })}
                />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.76rem', fontWeight: 700 }}>
                Kategori
                <select className="form-control" value={newProd.categoryId} onChange={(e) => setNewProd({ ...newProd, categoryId: Number(e.target.value) })}>
                  {categoriesData.map((c) => <option key={c.id} value={c.id}>{c.nameId}</option>)}
                </select>
              </label>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
              <select className="form-control" aria-label="Status Produk" value={newProd.status} onChange={(e) => setNewProd({ ...newProd, status: e.target.value })}>
                <option value="live">live</option>
                <option value="development">development</option>
                <option value="beta">beta</option>
                <option value="maintenance">maintenance</option>
                <option value="experimental">experimental</option>
                <option value="discontinued">discontinued</option>
              </select>
              <input className="form-control" placeholder="Versi (v1.0.0)" value={newProd.version} onChange={(e) => setNewProd({ ...newProd, version: e.target.value })} />
              <input className="form-control" placeholder="Ukuran (2.4 MB APK)" value={newProd.packageSize} onChange={(e) => setNewProd({ ...newProd, packageSize: e.target.value })} />
            </div>

            <input className="form-control" placeholder="Judul (ID)" required value={newProd.titleId} onChange={(e) => setNewProd({ ...newProd, titleId: e.target.value })} />
            <input className="form-control" placeholder="Tagline singkat" required value={newProd.taglineId} onChange={(e) => setNewProd({ ...newProd, taglineId: e.target.value })} />
            <textarea className="form-control" rows={4} placeholder="Ringkasan Markdown..." required value={newProd.overviewId} onChange={(e) => setNewProd({ ...newProd, overviewId: e.target.value })} />

            <input className="form-control" placeholder="Tech stack (pisahkan koma: Kotlin, Next.js)" value={newProd.techStackCsv} onChange={(e) => setNewProd({ ...newProd, techStackCsv: e.target.value })} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <input className="form-control" placeholder="URL Download APK/PDF (opsional)" value={newProd.downloadUrl} onChange={(e) => setNewProd({ ...newProd, downloadUrl: e.target.value })} />
              <input className="form-control" placeholder="URL Situs / Demo (opsional)" value={newProd.externalUrl} onChange={(e) => setNewProd({ ...newProd, externalUrl: e.target.value })} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <input className="form-control" placeholder="URL Repository GitHub (opsional)" value={newProd.repoUrl} onChange={(e) => setNewProd({ ...newProd, repoUrl: e.target.value })} />
              <input className="form-control" placeholder="Label Harga (misal: Gratis / Rp 299rb)" value={newProd.pricingLabelId} onChange={(e) => setNewProd({ ...newProd, pricingLabelId: e.target.value })} />
            </div>

            <details style={{ background: 'var(--bg-surface-2)', padding: 12, borderRadius: 10 }} open={editingProductId !== null}>
              <summary style={{ cursor: 'pointer', fontWeight: 700, fontSize: '0.85rem' }}>
                Cover Visual &amp; Ikon Produk (Upload Langsung / Pilih Media)
              </summary>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 12 }}>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Rekomendasi Cover: 16:10 (1200×750 px) • Ikon: 1:1 (256×256 px). Format JPG/PNG/WebP otomatis dikompres &amp; disimpan ke D1/R2.
                </p>

                {/* Cover Visual Schema */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 10, background: 'var(--bg-surface)', borderRadius: 8, border: '1px solid var(--border-subtle)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>Cover Visual (16:10)</span>
                    <label className="btn btn-secondary btn-sm" style={{ cursor: uploadingImageKind === 'cover' ? 'wait' : 'pointer' }}>
                      <Upload size={14} /> {uploadingImageKind === 'cover' ? 'Mengunggah...' : 'Upload Cover'}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        hidden
                        disabled={uploadingImageKind !== null}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          e.currentTarget.value = '';
                          if (f) void handleDirectProductImageUpload('cover', f);
                        }}
                      />
                    </label>
                  </div>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    {newProd.coverUrl ? (
                      <img
                        src={newProd.coverUrl}
                        alt="Preview Cover"
                        width={96}
                        height={60}
                        style={{ width: 96, height: 60, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border-subtle)', flexShrink: 0, background: '#0d1814' }}
                      />
                    ) : (
                      <div style={{ width: 96, height: 60, borderRadius: 8, border: '1px dashed var(--border-strong)', display: 'grid', placeItems: 'center', flexShrink: 0, color: 'var(--text-muted)' }}>
                        <ImageIcon size={20} />
                      </div>
                    )}
                    <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr', gap: 6 }}>
                      <select
                        className="form-control"
                        aria-label="Pilih Cover dari Media"
                        value={mediaOptions.some((m) => m.publicUrl === newProd.coverUrl) ? newProd.coverUrl : ''}
                        onChange={(e) => setNewProd({ ...newProd, coverUrl: e.target.value })}
                      >
                        <option value="">-- Pilih Cover dari Media --</option>
                        {mediaOptions.map((m) => <option key={m.id} value={m.publicUrl}>{m.publicUrl}</option>)}
                      </select>
                      <input className="form-control" placeholder="Path Cover (/images/covers/... atau /api/v1/media/...)" value={newProd.coverUrl} onChange={(e) => setNewProd({ ...newProd, coverUrl: e.target.value })} />
                    </div>
                  </div>
                </div>

                {/* Ikon Produk Schema */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 10, background: 'var(--bg-surface)', borderRadius: 8, border: '1px solid var(--border-subtle)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>Ikon Produk (1:1 Persegi)</span>
                    <label className="btn btn-secondary btn-sm" style={{ cursor: uploadingImageKind === 'icon' ? 'wait' : 'pointer' }}>
                      <Upload size={14} /> {uploadingImageKind === 'icon' ? 'Mengunggah...' : 'Upload Ikon'}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        hidden
                        disabled={uploadingImageKind !== null}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          e.currentTarget.value = '';
                          if (f) void handleDirectProductImageUpload('icon', f);
                        }}
                      />
                    </label>
                  </div>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    {newProd.iconUrl ? (
                      <img
                        src={newProd.iconUrl}
                        alt="Preview Ikon"
                        width={56}
                        height={56}
                        style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 12, border: '1px solid var(--border-subtle)', flexShrink: 0, background: '#0d1814' }}
                      />
                    ) : (
                      <div style={{ width: 56, height: 56, borderRadius: 12, border: '1px dashed var(--border-strong)', display: 'grid', placeItems: 'center', flexShrink: 0, color: 'var(--text-muted)' }}>
                        <ImageIcon size={18} />
                      </div>
                    )}
                    <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr', gap: 6 }}>
                      <select
                        className="form-control"
                        aria-label="Pilih Ikon dari Media"
                        value={mediaOptions.some((m) => m.publicUrl === newProd.iconUrl) ? newProd.iconUrl : ''}
                        onChange={(e) => setNewProd({ ...newProd, iconUrl: e.target.value })}
                      >
                        <option value="">-- Pilih Ikon dari Media --</option>
                        {mediaOptions.map((m) => <option key={m.id} value={m.publicUrl}>{m.publicUrl}</option>)}
                      </select>
                      <input className="form-control" placeholder="Path Ikon (/images/icons/... atau /api/v1/media/...)" value={newProd.iconUrl} onChange={(e) => setNewProd({ ...newProd, iconUrl: e.target.value })} />
                    </div>
                  </div>
                </div>
              </div>
            </details>

            <details style={{ background: 'var(--bg-surface-2)', padding: 10, borderRadius: 8 }} open={editingProductId !== null}>
              <summary style={{ cursor: 'pointer', fontWeight: 700, fontSize: '0.85rem' }}>
                Konten Detail Halaman (Masalah, Fitur, Alur, Arsitektur, Panduan, Changelog, FAQ)
              </summary>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
                <textarea className="form-control" rows={2} placeholder="Masalah yang Diselesaikan..." value={newProd.problemId} onChange={(e) => setNewProd({ ...newProd, problemId: e.target.value })} />
                <textarea className="form-control" rows={3} placeholder="Fitur Utama (1 fitur per baris)..." value={newProd.featuresTextId} onChange={(e) => setNewProd({ ...newProd, featuresTextId: e.target.value })} />
                <textarea className="form-control" rows={2} placeholder="Manfaat Utama (1 manfaat per baris)..." value={newProd.benefitsTextId} onChange={(e) => setNewProd({ ...newProd, benefitsTextId: e.target.value })} />
                <textarea className="form-control" rows={2} placeholder="Alur Kerja / Workflow..." value={newProd.workflowId} onChange={(e) => setNewProd({ ...newProd, workflowId: e.target.value })} />
                <textarea className="form-control" rows={2} placeholder="Arsitektur Teknis..." value={newProd.architectureId} onChange={(e) => setNewProd({ ...newProd, architectureId: e.target.value })} />
                <textarea className="form-control" rows={3} placeholder="Simulasi / Studi Kasus (Markdown)..." value={newProd.caseStudyId} onChange={(e) => setNewProd({ ...newProd, caseStudyId: e.target.value })} />
                <textarea className="form-control" rows={2} placeholder="Panduan Akses & Penggunaan (docsMd)..." value={newProd.docsId} onChange={(e) => setNewProd({ ...newProd, docsId: e.target.value })} />
                <textarea className="form-control" rows={3} placeholder="Changelog Markdown (misal: ### v2.3.7\n- Perbaikan...)..." value={newProd.changelogId} onChange={(e) => setNewProd({ ...newProd, changelogId: e.target.value })} />
                <textarea className="form-control" rows={3} placeholder="FAQ (1 per baris: Pertanyaan | Jawaban)..." value={newProd.faqTextId} onChange={(e) => setNewProd({ ...newProd, faqTextId: e.target.value })} />
              </div>
            </details>

            <details style={{ background: 'var(--bg-surface-2)', padding: 10, borderRadius: 8 }}>
              <summary style={{ cursor: 'pointer', fontWeight: 700, fontSize: '0.85rem' }}>Terjemahan English &amp; SEO (Opsional)</summary>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
                <input className="form-control" placeholder="Title (EN)" value={newProd.titleEn} onChange={(e) => setNewProd({ ...newProd, titleEn: e.target.value })} />
                <input className="form-control" placeholder="Tagline (EN)" value={newProd.taglineEn} onChange={(e) => setNewProd({ ...newProd, taglineEn: e.target.value })} />
                <textarea className="form-control" rows={3} placeholder="Overview Markdown (EN)..." value={newProd.overviewEn} onChange={(e) => setNewProd({ ...newProd, overviewEn: e.target.value })} />
                <textarea className="form-control" rows={2} placeholder="Problem Solved (EN)..." value={newProd.problemEn} onChange={(e) => setNewProd({ ...newProd, problemEn: e.target.value })} />
                <textarea className="form-control" rows={2} placeholder="Key Features (EN, 1 per line)..." value={newProd.featuresTextEn} onChange={(e) => setNewProd({ ...newProd, featuresTextEn: e.target.value })} />
                <textarea className="form-control" rows={2} placeholder="Benefits (EN, 1 per line)..." value={newProd.benefitsTextEn} onChange={(e) => setNewProd({ ...newProd, benefitsTextEn: e.target.value })} />
                <textarea className="form-control" rows={2} placeholder="Workflow (EN)..." value={newProd.workflowEn} onChange={(e) => setNewProd({ ...newProd, workflowEn: e.target.value })} />
                <textarea className="form-control" rows={2} placeholder="Architecture (EN)..." value={newProd.architectureEn} onChange={(e) => setNewProd({ ...newProd, architectureEn: e.target.value })} />
                <textarea className="form-control" rows={2} placeholder="Case Study / Simulation (EN)..." value={newProd.caseStudyEn} onChange={(e) => setNewProd({ ...newProd, caseStudyEn: e.target.value })} />
                <textarea className="form-control" rows={2} placeholder="Docs & Access Guide (EN)..." value={newProd.docsEn} onChange={(e) => setNewProd({ ...newProd, docsEn: e.target.value })} />
                <textarea className="form-control" rows={2} placeholder="Changelog (EN)..." value={newProd.changelogEn} onChange={(e) => setNewProd({ ...newProd, changelogEn: e.target.value })} />
                <textarea className="form-control" rows={2} placeholder="FAQ (EN, 1 per line: Question | Answer)..." value={newProd.faqTextEn} onChange={(e) => setNewProd({ ...newProd, faqTextEn: e.target.value })} />
                <input className="form-control" placeholder="Price Label (EN)" value={newProd.pricingLabelEn} onChange={(e) => setNewProd({ ...newProd, pricingLabelEn: e.target.value })} />
                <input className="form-control" placeholder="SEO Title (ID)" value={newProd.seoTitleId} onChange={(e) => setNewProd({ ...newProd, seoTitleId: e.target.value })} />
                <input className="form-control" placeholder="SEO Description (ID)" value={newProd.seoDescId} onChange={(e) => setNewProd({ ...newProd, seoDescId: e.target.value })} />
                <input className="form-control" placeholder="SEO Title (EN)" value={newProd.seoTitleEn} onChange={(e) => setNewProd({ ...newProd, seoTitleEn: e.target.value })} />
                <input className="form-control" placeholder="SEO Description (EN)" value={newProd.seoDescEn} onChange={(e) => setNewProd({ ...newProd, seoDescEn: e.target.value })} />
              </div>
            </details>

            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.86rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={newProd.isFeatured} onChange={(e) => setNewProd({ ...newProd, isFeatured: e.target.checked })} />
              Tampilkan sebagai Produk Unggulan (Featured) di Beranda
            </label>

            <button type="submit" className="btn btn-gold btn-sm">
              {editingProductId !== null ? 'Simpan Perubahan' : 'Simpan Produk'}
            </button>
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
