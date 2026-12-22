'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowUp, Download, ExternalLink, FileJson, Image as ImageIcon, Link2, LogOut, ShieldCheck, Sparkles, Trash2, Upload } from 'lucide-react';
import { convertCloudDownloadUrl } from '@/lib/cms/download-links';
import { formatServicePrice } from '@/lib/cms/service-pricing';
import {
  buildAiProductJsonTemplate,
  buildAiProductPromptMarkdown,
  EMPTY_PRODUCT_FORM,
  formatFaqLines,
  formatJsonArrayLines,
  parseAiProductImport,
  parseFaqLines,
  parseLines,
  productFormToAiJson,
  SAMPLE_PRODUCT_FORM,
  type ProductFormState,
} from '@/lib/cms/ai-product-template';
import {
  buildAiJournalJsonTemplate,
  buildAiJournalPromptMarkdown,
  EMPTY_JOURNAL_FORM,
  JOURNAL_CATEGORIES,
  JOURNAL_CATEGORY_LABELS,
  journalFormToAiJson,
  parseAiJournalImport,
  parseTagsCsv,
  SAMPLE_JOURNAL_FORM,
  type JournalFormState,
} from '@/lib/cms/ai-journal-template';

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

async function prepareProductImageFile(file: File, kind: 'cover' | 'icon' | 'screenshot'): Promise<File> {
  if (typeof window === 'undefined' || !file.type.startsWith('image/')) return file;
  const maxW = kind === 'icon' ? 256 : kind === 'cover' ? 1200 : 1280;
  const maxH = kind === 'icon' ? 256 : kind === 'cover' ? 750 : 960;
  const quality = kind === 'icon' ? 0.9 : 0.85;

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
  const [publicApks, setPublicApks] = useState<{ filename: string; url: string; sizeBytes: number; sizeLabel: string }[]>([]);
  const [servicesData, setServicesData] = useState<any[]>([]);
  const [journalData, setJournalData] = useState<any[]>([]);
  const [mediaData, setMediaData] = useState<any[]>([]);
  const [revisionsData, setRevisionsData] = useState<any[]>([]);
  const [redirectsData, setRedirectsData] = useState<any[]>([]);
  const [inquiriesData, setInquiriesData] = useState<any[]>([]);
  const [auditData, setAuditData] = useState<any[]>([]);
  const [mfaSetupInfo, setMfaSetupInfo] = useState<{ secretBase32: string; otpauthUri: string; backupCodes: string[] } | null>(null);

  // Product create / edit form
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [newProd, setNewProd] = useState<ProductFormState>(SAMPLE_PRODUCT_FORM);
  const [uploadingImageKind, setUploadingImageKind] = useState<'cover' | 'icon' | 'screenshot' | null>(null);
  const [uploadingAppBinary, setUploadingAppBinary] = useState(false);
  const [showAiPaste, setShowAiPaste] = useState(false);
  const [aiPasteText, setAiPasteText] = useState('');

  // Journal create / edit form
  const [editingArticleId, setEditingArticleId] = useState<number | null>(null);
  const [newArt, setNewArt] = useState<JournalFormState>(SAMPLE_JOURNAL_FORM);
  const [uploadingJournalAsset, setUploadingJournalAsset] = useState<'cover' | 'pdf' | 'epub' | null>(null);
  const [showJournalAiPaste, setShowJournalAiPaste] = useState(false);
  const [journalAiPasteText, setJournalAiPasteText] = useState('');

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
          setPublicApks(json.publicApks || []);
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
        if (res.ok) {
          const json = await res.json();
          setJournalData(json.items || []);
          if (json.media) setMediaOptions(json.media);
        }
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
          screenshots: newProd.screenshots.filter((s) => s.url.trim().length > 0),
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
        screenshots: newProd.screenshots.filter((s) => s.url.trim().length > 0),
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
      screenshots: Array.isArray(p.screenshots)
        ? p.screenshots.map((s: { url?: string; altId?: string; altEn?: string }) => ({
            url: s.url || '',
            altId: s.altId || '',
            altEn: s.altEn || '',
          }))
        : [],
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

  async function uploadImageAsset(
    kind: 'cover' | 'icon' | 'screenshot',
    rawFile: File,
    suffixLabel?: string,
    customTitles?: { id?: string; en?: string },
  ) {
    const processed = await prepareProductImageFile(rawFile, kind);
    const formData = new FormData();
    formData.append('file', processed);
    formData.append('kind', kind === 'cover' ? 'covers' : kind === 'icon' ? 'icons' : 'screenshots');
    const baseAlt = customTitles?.id || newProd.titleId || newProd.slug || 'produk';
    const enAlt = customTitles?.en || newProd.titleEn || baseAlt;
    formData.append('altId', suffixLabel ? `${baseAlt} - ${suffixLabel}` : `${baseAlt} (${kind})`);
    formData.append('altEn', suffixLabel ? `${enAlt} - ${suffixLabel}` : `${enAlt} (${kind})`);

    const res = await fetch('/api/v1/admin/media', { method: 'POST', body: formData });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.media?.publicUrl) {
      throw new Error(json?.error?.message || `Gagal upload ${kind}.`);
    }
    const uploadedUrl = String(json.media.publicUrl);
    setMediaOptions((prev) => [{ id: json.media.id, publicUrl: uploadedUrl, altId: json.media.altId || '' }, ...prev]);
    return {
      url: uploadedUrl,
      altId: String(json.media.altId || ''),
      altEn: String(json.media.altEn || json.media.altId || ''),
      kb: Math.round((json.media.byteSize || processed.size) / 1024),
    };
  }

  async function uploadBinaryToAppEndpoint(file: File, fallbackMime: string) {
    const res = await fetch('/api/v1/admin/app-upload', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        'X-File-Name': encodeURIComponent(file.name),
        'X-File-Mime': file.type || fallbackMime,
      },
      body: file,
    });
    const rawBody = await res.text();
    let json: any = null;
    try {
      json = JSON.parse(rawBody);
    } catch {
      json = null;
    }
    if (!res.ok || !json?.media?.publicUrl) {
      const fallbackMsg = `Gagal mengunggah (HTTP ${res.status}). Untuk APK > 15 MB, upload ke Google Drive lalu tempel link bagikan di kolom URL Download.`;
      throw new Error(json?.error?.message || fallbackMsg);
    }
    const uploadedUrl = String(json.media.publicUrl);
    const sizeLabel = String(json.sizeLabel || '');
    setMediaOptions((prev) => [{ id: json.media.id, publicUrl: uploadedUrl, altId: file.name }, ...prev]);
    return {
      url: uploadedUrl,
      sizeLabel,
      storage: String(json.storage || 'server'),
    };
  }

  async function handleDirectAppBinaryUpload(file: File) {
    setUploadingAppBinary(true);
    setStatusMsg(`Mengunggah file aplikasi "${file.name}"...`);
    try {
      const uploaded = await uploadBinaryToAppEndpoint(file, 'application/octet-stream');
      setNewProd((prev) => ({
        ...prev,
        downloadUrl: uploaded.url,
        packageSize: uploaded.sizeLabel || prev.packageSize,
      }));
      setStatusMsg(
        `File "${file.name}" (${uploaded.sizeLabel}) berhasil diunggah via ${uploaded.storage}! Link download & ukuran otomatis terisi. Klik Simpan agar tayang.`,
      );
    } catch (err) {
      setStatusMsg((err as Error).message || 'Terjadi kesalahan saat mengunggah file aplikasi.');
    } finally {
      setUploadingAppBinary(false);
    }
  }

  function handleProductDownloadUrlInput(rawValue: string, showMessage = false) {
    const conv = convertCloudDownloadUrl(rawValue);
    setNewProd((prev) => ({ ...prev, downloadUrl: conv.url }));
    if (conv.converted) {
      setStatusMsg(`Link ${conv.label} otomatis dikonversi ke Direct Download!${conv.hint ? ` ${conv.hint}` : ''}`);
    } else if (showMessage && conv.url) {
      setStatusMsg(`Provider terdeteksi: ${conv.label}.${conv.hint ? ` ${conv.hint}` : ''}`);
    }
  }

  async function handleDirectProductImageUpload(kind: 'cover' | 'icon', rawFile: File) {
    setUploadingImageKind(kind);
    setStatusMsg(kind === 'cover' ? 'Mengompres & mengunggah Cover Visual...' : 'Mengompres & mengunggah Ikon Produk...');
    try {
      const uploaded = await uploadImageAsset(kind, rawFile);
      setNewProd((prev) => (kind === 'cover' ? { ...prev, coverUrl: uploaded.url } : { ...prev, iconUrl: uploaded.url }));
      setStatusMsg(`${kind === 'cover' ? 'Cover Visual' : 'Ikon Produk'} berhasil diunggah (${uploaded.kb} KB). Jangan lupa klik Simpan.`);
    } catch (err) {
      setStatusMsg((err as Error).message || `Terjadi kesalahan saat mengunggah ${kind}.`);
    } finally {
      setUploadingImageKind(null);
    }
  }

  async function handleScreenshotFilesUpload(files: FileList) {
    const fileArr = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (!fileArr.length) return;
    setUploadingImageKind('screenshot');
    const added: { url: string; altId: string; altEn: string }[] = [];
    try {
      for (let i = 0; i < fileArr.length; i++) {
        setStatusMsg(`Mengompres & mengunggah screenshot ${i + 1}/${fileArr.length}...`);
        const cleanLabel = fileArr[i].name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
        const uploaded = await uploadImageAsset('screenshot', fileArr[i], cleanLabel || `Screenshot ${newProd.screenshots.length + i + 1}`);
        added.push({ url: uploaded.url, altId: uploaded.altId, altEn: uploaded.altEn });
      }
      setNewProd((prev) => ({ ...prev, screenshots: [...prev.screenshots, ...added] }));
      setStatusMsg(`${added.length} screenshot aplikasi berhasil diunggah & ditambahkan ke galeri. Klik Simpan agar tersimpan.`);
    } catch (err) {
      if (added.length > 0) {
        setNewProd((prev) => ({ ...prev, screenshots: [...prev.screenshots, ...added] }));
      }
      setStatusMsg((err as Error).message || 'Sebagian screenshot gagal diunggah.');
    } finally {
      setUploadingImageKind(null);
    }
  }

  function handleMoveScreenshot(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= newProd.screenshots.length) return;
    setNewProd((prev) => {
      const copy = [...prev.screenshots];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return { ...prev, screenshots: copy };
    });
  }

  function triggerTextDownload(filename: string, content: string, mimeType: string) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function handleApplyAiImportText(rawText: string) {
    const result = parseAiProductImport(rawText, categoriesData, newProd);
    if (!result.ok) {
      setStatusMsg(result.error);
      return;
    }
    setNewProd(result.form);
    setShowAiPaste(false);
    setAiPasteText('');
    setStatusMsg(result.summary);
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

  function handleStartEditArticle(a: any) {
    const idT = a.translations?.id || {};
    const enT = a.translations?.en || {};
    setEditingArticleId(a.id);
    setNewArt({
      slug: a.slug || '',
      category: JOURNAL_CATEGORIES.includes(a.category) ? a.category : 'engineering',
      workflowState: a.workflowState || 'draft',
      readingMinutes: Number(idT.readingMinutes || 5),
      audioEnabled: Boolean(a.audioEnabled),
      coverUrl: a.coverUrl || '',
      pdfUrl: a.pdfUrl || '',
      epubUrl: a.epubUrl || '',
      tagsCsv: Array.isArray(a.tags) ? a.tags.join(', ') : '',
      titleId: idT.title || '',
      excerptId: idT.excerpt || '',
      bodyMdId: idT.bodyMd || '',
      seoTitleId: idT.seoTitle || '',
      seoDescId: idT.seoDescription || '',
      titleEn: enT.title || '',
      excerptEn: enT.excerpt || '',
      bodyMdEn: enT.bodyMd || '',
      seoTitleEn: enT.seoTitle || '',
      seoDescEn: enT.seoDescription || '',
    });
    setStatusMsg(`Mode Edit Jurnal aktif untuk "${idT.title || a.slug}".`);
  }

  function handleCancelEditArticle() {
    setEditingArticleId(null);
    setNewArt({ ...SAMPLE_JOURNAL_FORM });
    setStatusMsg('Mode tambah artikel jurnal baru aktif dengan contoh template.');
  }

  async function handleDirectJournalCoverUpload(rawFile: File) {
    setUploadingJournalAsset('cover');
    setStatusMsg('Mengompres & mengunggah Cover Artikel Jurnal...');
    try {
      const uploaded = await uploadImageAsset('cover', rawFile, 'journal cover', {
        id: newArt.titleId || newArt.slug || 'jurnal',
        en: newArt.titleEn || newArt.titleId || newArt.slug || 'journal',
      });
      setNewArt((prev) => ({ ...prev, coverUrl: uploaded.url }));
      setStatusMsg(`Cover artikel berhasil diunggah (${uploaded.kb} KB). Jangan lupa klik Simpan.`);
    } catch (err) {
      setStatusMsg((err as Error).message || 'Gagal mengunggah cover artikel.');
    } finally {
      setUploadingJournalAsset(null);
    }
  }

  async function handleDirectJournalDocUpload(kind: 'pdf' | 'epub', file: File) {
    setUploadingJournalAsset(kind);
    setStatusMsg(`Mengunggah lampiran ${kind.toUpperCase()} "${file.name}"...`);
    try {
      const uploaded = await uploadBinaryToAppEndpoint(
        file,
        kind === 'pdf' ? 'application/pdf' : 'application/epub+zip',
      );
      setNewArt((prev) => (kind === 'pdf' ? { ...prev, pdfUrl: uploaded.url } : { ...prev, epubUrl: uploaded.url }));
      setStatusMsg(`Lampiran "${file.name}" (${uploaded.sizeLabel}) berhasil diunggah. Klik Simpan Artikel.`);
    } catch (err) {
      setStatusMsg((err as Error).message || `Gagal mengunggah file ${kind.toUpperCase()}.`);
    } finally {
      setUploadingJournalAsset(null);
    }
  }

  function handleJournalDocUrlInput(kind: 'pdf' | 'epub', rawValue: string, showMessage = false) {
    const conv = convertCloudDownloadUrl(rawValue);
    setNewArt((prev) => (kind === 'pdf' ? { ...prev, pdfUrl: conv.url } : { ...prev, epubUrl: conv.url }));
    if (conv.converted) {
      setStatusMsg(`Link ${kind.toUpperCase()} (${conv.label}) otomatis dikonversi ke Direct Download!`);
    } else if (showMessage && conv.url) {
      setStatusMsg(`Provider ${kind.toUpperCase()}: ${conv.label}.`);
    }
  }

  function handleApplyJournalAiImport(rawText: string) {
    const result = parseAiJournalImport(rawText, newArt);
    if (!result.ok) {
      setStatusMsg(result.error);
      return;
    }
    setNewArt(result.form);
    setShowJournalAiPaste(false);
    setJournalAiPasteText('');
    setStatusMsg(result.summary);
  }

  async function handleDeleteArticle(a: any) {
    if (typeof window !== 'undefined' && !window.confirm(`Hapus artikel "${a.translations?.id?.title || a.slug}" secara permanen?`)) {
      return;
    }
    const res = await fetch(`/api/v1/admin/journal/${a.id}`, { method: 'DELETE' });
    if (res.ok) {
      if (editingArticleId === a.id) {
        setEditingArticleId(null);
        setNewArt({ ...SAMPLE_JOURNAL_FORM });
      }
      setStatusMsg(`Artikel "${a.slug}" dihapus.`);
      loadTabData('journal');
    } else {
      const json = await res.json().catch(() => null);
      setStatusMsg(json?.error?.message || 'Gagal menghapus artikel');
    }
  }

  async function handleToggleArticlePublish(a: any) {
    const nextState = a.workflowState === 'published' ? 'draft' : 'published';
    const res = await fetch(`/api/v1/admin/journal/${a.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ workflowState: nextState, revisionNote: `Changed state to ${nextState}` }),
    });
    if (res.ok) {
      setStatusMsg(`Status artikel ${a.slug} diubah ke ${nextState}.`);
      loadTabData('journal');
    }
  }

  async function handleCreateArticle(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      slug: newArt.slug.trim(),
      category: newArt.category,
      workflowState: newArt.workflowState,
      readingMinutes: Number(newArt.readingMinutes) || 5,
      audioEnabled: Boolean(newArt.audioEnabled),
      coverUrl: newArt.coverUrl.trim() || null,
      pdfUrl: newArt.pdfUrl.trim() || null,
      epubUrl: newArt.epubUrl.trim() || null,
      tags: parseTagsCsv(newArt.tagsCsv),
      titleId: newArt.titleId.trim(),
      excerptId: newArt.excerptId.trim(),
      bodyMdId: newArt.bodyMdId.trim(),
      seoTitleId: newArt.seoTitleId.trim() || undefined,
      seoDescId: newArt.seoDescId.trim() || undefined,
      titleEn: newArt.titleEn.trim() || undefined,
      excerptEn: newArt.excerptEn.trim() || undefined,
      bodyMdEn: newArt.bodyMdEn.trim() || undefined,
      seoTitleEn: newArt.seoTitleEn.trim() || undefined,
      seoDescEn: newArt.seoDescEn.trim() || undefined,
    };

    const res = editingArticleId !== null
      ? await fetch(`/api/v1/admin/journal/${editingArticleId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, revisionNote: `Edited ${newArt.slug} via Admin CMS` }),
        })
      : await fetch('/api/v1/admin/journal', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

    const json = await res.json();
    if (!res.ok) {
      setStatusMsg(json.error?.message || 'Gagal menyimpan artikel');
      return;
    }
    setStatusMsg(editingArticleId !== null ? `Perubahan artikel "${newArt.slug}" berhasil disimpan.` : `Artikel "${newArt.slug}" berhasil disimpan.`);
    setEditingArticleId(null);
    setNewArt({ ...EMPTY_JOURNAL_FORM });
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
    const json = await res.json().catch(() => null);
    if (res.ok) {
      setStatusMsg(`Redirect "${newRedir.sourcePath}" -> "${newRedir.targetPath}" disimpan.`);
      setNewRedir({ sourcePath: '', targetPath: '' });
      loadTabData('seo');
    } else {
      setStatusMsg(json?.error?.message || 'Gagal menyimpan redirect 301.');
    }
  }

  async function handleDeleteRedirect(rd: any) {
    if (typeof window !== 'undefined' && !window.confirm(`Hapus aturan redirect "${rd.sourcePath}" -> "${rd.targetPath}"?`)) {
      return;
    }
    const res = await fetch(`/api/v1/admin/seo?id=${rd.id}`, { method: 'DELETE' });
    if (res.ok) {
      setStatusMsg(`Redirect "${rd.sourcePath}" dihapus.`);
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

  async function handleDeleteInquiry(inq: any) {
    if (typeof window !== 'undefined' && !window.confirm(`Hapus permintaan masuk dari "${inq.name}"?`)) {
      return;
    }
    const res = await fetch(`/api/v1/admin/inquiries?id=${inq.id}`, { method: 'DELETE' });
    if (res.ok) {
      setStatusMsg(`Permintaan dari "${inq.name}" dihapus.`);
      loadTabData('inquiries');
    }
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

            {/* AI Template Download & Import Bar */}
            <div
              style={{
                background: 'linear-gradient(135deg, var(--accent-soft) 0%, var(--bg-surface-2) 100%)',
                border: '1px solid var(--accent-border)',
                borderRadius: 10,
                padding: 12,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: '0.84rem' }}>
                <Sparkles size={15} color="var(--accent-strong)" />
                Alur Cepat Postingan dengan AI (Download Template &rarr; Upload Hasil AI)
              </div>
              <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                1) Download <strong>Prompt AI (.md)</strong> atau <strong>Schema JSON</strong> &rarr; 2) Kirim ke AI bersama catatan/foto aplikasi Anda &rarr; 3) Upload file JSON/MD hasil AI ke sini (otomatis mengisi seluruh kolom, Cover/Ikon &amp; Screenshot yang sudah di-upload tidak hilang).
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                <button
                  type="button"
                  onClick={() => triggerTextDownload('ansor-product-ai-prompt.md', buildAiProductPromptMarkdown(categoriesData), 'text/markdown;charset=utf-8')}
                  className="btn btn-secondary btn-sm"
                >
                  <Download size={13} /> Download Prompt AI (.md)
                </button>
                <button
                  type="button"
                  onClick={() => triggerTextDownload('ansor-product-schema.json', buildAiProductJsonTemplate(categoriesData), 'application/json;charset=utf-8')}
                  className="btn btn-secondary btn-sm"
                >
                  <FileJson size={13} /> Download Schema (.json)
                </button>
                <label className="btn btn-gold btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={13} /> Upload Hasil AI (.json / .md)
                  <input
                    type="file"
                    accept=".json,.md,.txt,application/json,text/markdown,text/plain"
                    hidden
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      e.currentTarget.value = '';
                      if (!f) return;
                      const txt = await f.text();
                      handleApplyAiImportText(txt);
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setShowAiPaste((v) => !v)}
                  className="btn btn-secondary btn-sm"
                >
                  {showAiPaste ? 'Tutup Paste' : 'Paste Teks AI'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerTextDownload(
                      `${newProd.slug || 'produk'}-export.json`,
                      JSON.stringify(productFormToAiJson(newProd, categoriesData), null, 2),
                      'application/json;charset=utf-8',
                    )
                  }
                  className="btn btn-secondary btn-sm"
                >
                  Export JSON
                </button>
              </div>
              {showAiPaste && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
                  <textarea
                    className="form-control"
                    rows={4}
                    placeholder="Tempel blok JSON / output Markdown dari AI di sini..."
                    value={aiPasteText}
                    onChange={(e) => setAiPasteText(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => handleApplyAiImportText(aiPasteText)}
                    className="btn btn-forest btn-sm"
                    style={{ alignSelf: 'flex-start' }}
                  >
                    Terapkan Output AI ke Form
                  </button>
                </div>
              )}
            </div>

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

            {/* Direct Cloud Download Link Converter & APK Selector */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 12, background: 'var(--bg-surface-2)', borderRadius: 10, border: '1px solid var(--accent-border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Link2 size={14} color="var(--accent-strong)" />
                  Link Download APK (Google Drive / Dropbox / GitHub / Upload &lt; 15 MB)
                </span>
                <label className="btn btn-secondary btn-sm" style={{ cursor: uploadingAppBinary ? 'wait' : 'pointer' }}>
                  <Upload size={14} /> {uploadingAppBinary ? 'Mengunggah...' : 'Upload Langsung (< 15 MB)'}
                  <input
                    type="file"
                    accept=".apk,.pdf,.epub,application/vnd.android.package-archive,application/pdf,application/epub+zip"
                    hidden
                    disabled={uploadingAppBinary}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.currentTarget.value = '';
                      if (f) void handleDirectAppBinaryUpload(f);
                    }}
                  />
                </label>
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                <strong>Cara Termudah (Google Drive — Gratis &amp; Tanpa Batas Ukuran):</strong> Upload APK ke Google Drive &rarr; klik <em>Bagikan (Siapa saja yang memiliki link)</em> &rarr; tempel link di kolom di bawah, otomatis jadi link <strong>Direct Download</strong> untuk pembaca!
              </p>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                <input
                  className="form-control"
                  style={{ flex: 1, minWidth: 220 }}
                  placeholder="Tempel link Google Drive / Dropbox / GitHub / URL APK..."
                  value={newProd.downloadUrl}
                  onChange={(e) => handleProductDownloadUrlInput(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => handleProductDownloadUrlInput(newProd.downloadUrl, true)}
                  className="btn btn-gold btn-sm"
                >
                  Konversi Link
                </button>
                {newProd.downloadUrl && (
                  <a
                    href={newProd.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-forest btn-sm"
                  >
                    <ExternalLink size={13} /> Tes Link
                  </a>
                )}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.73rem', color: 'var(--accent-strong)', fontWeight: 600 }}>
                  Status: {convertCloudDownloadUrl(newProd.downloadUrl).label}
                </span>
                <select
                  className="form-control"
                  aria-label="Pilih APK dari Server"
                  style={{ width: 'auto', minWidth: 210, fontSize: '0.78rem' }}
                  value={publicApks.some((a) => a.url === newProd.downloadUrl) ? newProd.downloadUrl : ''}
                  onChange={(e) => {
                    const url = e.target.value;
                    if (!url) return;
                    const match = publicApks.find((a) => a.url === url);
                    setNewProd((prev) => ({
                      ...prev,
                      downloadUrl: url,
                      packageSize: match?.sizeLabel || prev.packageSize,
                    }));
                  }}
                >
                  <option value="">-- Atau pilih APK di /public/apk --</option>
                  {publicApks.map((apk) => (
                    <option key={apk.url} value={apk.url}>
                      {apk.filename} ({apk.sizeLabel})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <input className="form-control" placeholder="URL Situs / Demo (opsional)" value={newProd.externalUrl} onChange={(e) => setNewProd({ ...newProd, externalUrl: e.target.value })} />
              <input className="form-control" placeholder="URL Repository GitHub (opsional)" value={newProd.repoUrl} onChange={(e) => setNewProd({ ...newProd, repoUrl: e.target.value })} />
            </div>
            <input className="form-control" placeholder="Label Harga (misal: Gratis / Rp 299rb)" value={newProd.pricingLabelId} onChange={(e) => setNewProd({ ...newProd, pricingLabelId: e.target.value })} />

            <details style={{ background: 'var(--bg-surface-2)', padding: 12, borderRadius: 10 }} open={editingProductId !== null || newProd.screenshots.length > 0}>
              <summary style={{ cursor: 'pointer', fontWeight: 700, fontSize: '0.85rem' }}>
                Cover Visual, Ikon &amp; Galeri Screenshot Aplikasi ({newProd.screenshots.length})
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

                {/* Galeri Screenshot Aplikasi Schema */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 10, background: 'var(--bg-surface)', borderRadius: 8, border: '1px solid var(--border-subtle)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>Galeri Screenshot Aplikasi ({newProd.screenshots.length})</span>
                    <label className="btn btn-gold btn-sm" style={{ cursor: uploadingImageKind === 'screenshot' ? 'wait' : 'pointer' }}>
                      <Upload size={14} /> {uploadingImageKind === 'screenshot' ? 'Mengunggah...' : 'Upload Screenshot (Bisa Banyak)'}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        multiple
                        hidden
                        disabled={uploadingImageKind !== null}
                        onChange={(e) => {
                          const fl = e.target.files;
                          if (fl && fl.length > 0) void handleScreenshotFilesUpload(fl);
                          e.currentTarget.value = '';
                        }}
                      />
                    </label>
                  </div>

                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <select
                      className="form-control"
                      aria-label="Tambah Screenshot dari Media"
                      value=""
                      onChange={(e) => {
                        const url = e.target.value;
                        if (!url) return;
                        const mediaMatch = mediaOptions.find((m) => m.publicUrl === url);
                        setNewProd((prev) => ({
                          ...prev,
                          screenshots: [
                            ...prev.screenshots,
                            { url, altId: mediaMatch?.altId || `${prev.titleId || 'Produk'} screenshot`, altEn: '' },
                          ],
                        }));
                      }}
                      style={{ flex: 1, minWidth: 180 }}
                    >
                      <option value="">+ Tambah Screenshot dari Media Library...</option>
                      {mediaOptions.map((m) => <option key={m.id} value={m.publicUrl}>{m.publicUrl}</option>)}
                    </select>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() =>
                        setNewProd((prev) => ({
                          ...prev,
                          screenshots: [...prev.screenshots, { url: '', altId: '', altEn: '' }],
                        }))
                      }
                    >
                      + Tambah URL Manual
                    </button>
                  </div>

                  {newProd.screenshots.length === 0 ? (
                    <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      Belum ada screenshot. Klik <strong>Upload Screenshot (Bisa Banyak)</strong> untuk langsung memilih 1 atau beberapa gambar tampilan aplikasi.
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {newProd.screenshots.map((shot, idx) => (
                        <div
                          key={`${shot.url}-${idx}`}
                          style={{
                            display: 'flex',
                            gap: 8,
                            alignItems: 'center',
                            padding: 8,
                            background: 'var(--bg-surface-2)',
                            borderRadius: 8,
                            border: '1px solid var(--border-subtle)',
                          }}
                        >
                          {shot.url ? (
                            <img
                              src={shot.url}
                              alt={shot.altId || `Screenshot ${idx + 1}`}
                              width={64}
                              height={48}
                              style={{ width: 64, height: 48, objectFit: 'cover', borderRadius: 6, flexShrink: 0, background: '#0d1814' }}
                            />
                          ) : (
                            <div style={{ width: 64, height: 48, borderRadius: 6, border: '1px dashed var(--border-strong)', display: 'grid', placeItems: 'center', flexShrink: 0, color: 'var(--text-muted)' }}>
                              <ImageIcon size={16} />
                            </div>
                          )}
                          <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr', gap: 4 }}>
                            <input
                              className="form-control"
                              placeholder="URL Screenshot (/api/v1/media/... atau /images/...)"
                              value={shot.url}
                              onChange={(e) =>
                                setNewProd((prev) => ({
                                  ...prev,
                                  screenshots: prev.screenshots.map((s, i) => (i === idx ? { ...s, url: e.target.value } : s)),
                                }))
                              }
                            />
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
                              <input
                                className="form-control"
                                placeholder="Caption (ID)"
                                value={shot.altId}
                                onChange={(e) =>
                                  setNewProd((prev) => ({
                                    ...prev,
                                    screenshots: prev.screenshots.map((s, i) => (i === idx ? { ...s, altId: e.target.value } : s)),
                                  }))
                                }
                              />
                              <input
                                className="form-control"
                                placeholder="Caption (EN)"
                                value={shot.altEn}
                                onChange={(e) =>
                                  setNewProd((prev) => ({
                                    ...prev,
                                    screenshots: prev.screenshots.map((s, i) => (i === idx ? { ...s, altEn: e.target.value } : s)),
                                  }))
                                }
                              />
                            </div>
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            <button type="button" onClick={() => handleMoveScreenshot(idx, -1)} disabled={idx === 0} className="icon-btn" style={{ width: 28, height: 28 }} aria-label="Geser screenshot ke atas">
                              <ArrowUp size={13} />
                            </button>
                            <button type="button" onClick={() => handleMoveScreenshot(idx, 1)} disabled={idx === newProd.screenshots.length - 1} className="icon-btn" style={{ width: 28, height: 28 }} aria-label="Geser screenshot ke bawah">
                              <ArrowDown size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setNewProd((prev) => ({
                                  ...prev,
                                  screenshots: prev.screenshots.filter((_, i) => i !== idx),
                                }))
                              }
                              className="icon-btn"
                              style={{ width: 28, height: 28, color: 'var(--danger)' }}
                              aria-label="Hapus screenshot"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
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

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.86rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={newProd.isFeatured} onChange={(e) => setNewProd({ ...newProd, isFeatured: e.target.checked })} />
                Tampilkan sebagai Produk Unggulan (Featured) di Beranda
              </label>
              <select
                className="form-control"
                aria-label="Status Publikasi Produk"
                value={newProd.workflowState}
                onChange={(e) => setNewProd({ ...newProd, workflowState: e.target.value })}
                style={{ width: 'auto', minWidth: 150 }}
              >
                <option value="draft">Simpan sebagai Draft</option>
                <option value="published">Langsung Publish</option>
                <option value="archived">Arsip (Archived)</option>
              </select>
            </div>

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
          <h2 style={{ fontSize: '1.2rem' }}>Layanan Studio ({servicesData.length})</h2>
          {servicesData.map((s) => (
            <div
              key={s.id}
              style={{
                padding: 12,
                borderRadius: 10,
                background: 'var(--bg-surface-2)',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <div>
                <strong>{s.translations?.id?.title || s.slug}</strong>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  /{s.slug} &bull; {formatServicePrice(s.pricingJson, 'id')} &bull; {s.workflowState}
                </div>
              </div>
              {s.workflowState === 'published' && (
                <Link href={`/id/services/${s.slug}`} target="_blank" className="btn btn-secondary btn-sm">
                  Lihat Halaman
                </Link>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'journal' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h2 style={{ fontSize: '1.2rem' }}>Artikel Jurnal ({journalData.length})</h2>
            {journalData.map((a) => (
              <div
                key={a.id}
                data-article-slug={a.slug}
                style={{
                  padding: 12,
                  borderRadius: 10,
                  background: editingArticleId === a.id ? 'var(--accent-soft)' : 'var(--bg-surface-2)',
                  border: editingArticleId === a.id ? '1px solid var(--accent-strong)' : '1px solid transparent',
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <div style={{ minWidth: 0, flex: '1 1 200px' }}>
                  <strong>{a.translations?.id?.title || a.slug}</strong>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    /{a.slug} &bull; {JOURNAL_CATEGORY_LABELS[a.category as keyof typeof JOURNAL_CATEGORY_LABELS]?.id || a.category} &bull;{' '}
                    <strong>{a.workflowState}</strong>
                  </div>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  <button type="button" onClick={() => handleStartEditArticle(a)} className="btn btn-gold btn-sm">
                    Edit
                  </button>
                  <button type="button" onClick={() => handleToggleArticlePublish(a)} className="btn btn-secondary btn-sm">
                    {a.workflowState === 'published' ? 'Set Draft' : 'Publish'}
                  </button>
                  {a.workflowState === 'published' && (
                    <Link href={`/id/journal/${a.slug}`} target="_blank" className="btn btn-secondary btn-sm">
                      Lihat
                    </Link>
                  )}
                  <button type="button" onClick={() => handleDeleteArticle(a)} className="btn btn-danger btn-sm">
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleCreateArticle} className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <h2 style={{ fontSize: '1.2rem' }}>
                {editingArticleId !== null ? `Edit Artikel: ${newArt.titleId || newArt.slug}` : 'Tulis / Posting Artikel Jurnal'}
              </h2>
              <div style={{ display: 'flex', gap: 6 }}>
                {editingArticleId !== null ? (
                  <button type="button" onClick={handleCancelEditArticle} className="btn btn-secondary btn-sm">
                    Batal Edit
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setNewArt({ ...SAMPLE_JOURNAL_FORM })}
                      className="btn btn-secondary btn-sm"
                    >
                      Isi Contoh
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewArt({ ...EMPTY_JOURNAL_FORM })}
                      className="btn btn-secondary btn-sm"
                    >
                      Kosongkan
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* AI Journal Template Download & Import Bar */}
            <div
              style={{
                background: 'linear-gradient(135deg, var(--accent-soft) 0%, var(--bg-surface-2) 100%)',
                border: '1px solid var(--accent-border)',
                borderRadius: 10,
                padding: 12,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: '0.84rem' }}>
                <Sparkles size={15} color="var(--accent-strong)" />
                Alur Cepat Postingan Jurnal dengan AI (Download Template &rarr; Upload Hasil AI)
              </div>
              <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                1) Download <strong>Prompt AI (.md)</strong> atau <strong>Schema JSON</strong> &rarr; 2) Kirim ke AI bersama ide/draf tulisan Anda &rarr; 3) Upload file JSON/MD hasil AI ke sini (otomatis mengisi artikel ID/EN, tag &amp; SEO).
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                <button
                  type="button"
                  onClick={() => triggerTextDownload('ansor-journal-ai-prompt.md', buildAiJournalPromptMarkdown(), 'text/markdown;charset=utf-8')}
                  className="btn btn-secondary btn-sm"
                >
                  <Download size={13} /> Download Prompt AI (.md)
                </button>
                <button
                  type="button"
                  onClick={() => triggerTextDownload('ansor-journal-schema.json', buildAiJournalJsonTemplate(), 'application/json;charset=utf-8')}
                  className="btn btn-secondary btn-sm"
                >
                  <FileJson size={13} /> Download Schema (.json)
                </button>
                <label className="btn btn-gold btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={13} /> Upload Hasil AI (.json / .md)
                  <input
                    type="file"
                    accept=".json,.md,.txt,application/json,text/markdown,text/plain"
                    hidden
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      e.currentTarget.value = '';
                      if (!f) return;
                      const txt = await f.text();
                      handleApplyJournalAiImport(txt);
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setShowJournalAiPaste((v) => !v)}
                  className="btn btn-secondary btn-sm"
                >
                  {showJournalAiPaste ? 'Tutup Paste' : 'Paste Teks AI'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerTextDownload(
                      `${newArt.slug || 'artikel'}-export.json`,
                      JSON.stringify(journalFormToAiJson(newArt), null, 2),
                      'application/json;charset=utf-8',
                    )
                  }
                  className="btn btn-secondary btn-sm"
                >
                  Export JSON
                </button>
              </div>
              {showJournalAiPaste && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
                  <textarea
                    className="form-control"
                    rows={4}
                    placeholder="Tempel blok JSON / output Markdown AI di sini..."
                    value={journalAiPasteText}
                    onChange={(e) => setJournalAiPasteText(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => handleApplyJournalAiImport(journalAiPasteText)}
                    className="btn btn-forest btn-sm"
                    style={{ alignSelf: 'flex-start' }}
                  >
                    Terapkan Output AI Jurnal ke Form
                  </button>
                </div>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.76rem', fontWeight: 700 }}>
                Slug URL Artikel
                <input
                  className="form-control"
                  placeholder="slug-artikel"
                  required
                  value={newArt.slug}
                  onChange={(e) => setNewArt({ ...newArt, slug: e.target.value })}
                />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.76rem', fontWeight: 700 }}>
                Kategori Jurnal
                <select
                  className="form-control"
                  value={newArt.category}
                  onChange={(e) => setNewArt({ ...newArt, category: e.target.value as JournalFormState['category'] })}
                >
                  {JOURNAL_CATEGORIES.map((k) => (
                    <option key={k} value={k}>
                      {JOURNAL_CATEGORY_LABELS[k].id}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: 8 }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.76rem', fontWeight: 700 }}>
                Tags (pisah koma)
                <input
                  className="form-control"
                  placeholder="cloudflare, nextjs, tutorial"
                  value={newArt.tagsCsv}
                  onChange={(e) => setNewArt({ ...newArt, tagsCsv: e.target.value })}
                />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.76rem', fontWeight: 700 }}>
                Menit Baca
                <input
                  type="number"
                  min={1}
                  max={180}
                  className="form-control"
                  value={newArt.readingMinutes}
                  onChange={(e) => setNewArt({ ...newArt, readingMinutes: Number(e.target.value) || 5 })}
                />
              </label>
            </div>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.76rem', fontWeight: 700 }}>
              Judul Artikel (ID)
              <input
                className="form-control"
                placeholder="Judul Artikel"
                required
                value={newArt.titleId}
                onChange={(e) => setNewArt({ ...newArt, titleId: e.target.value })}
              />
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.76rem', fontWeight: 700 }}>
              Ringkasan / Excerpt (ID)
              <textarea
                className="form-control"
                rows={2}
                placeholder="Ringkasan singkat artikel..."
                required
                value={newArt.excerptId}
                onChange={(e) => setNewArt({ ...newArt, excerptId: e.target.value })}
              />
            </label>

            {/* Cover Visual Artikel */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 10, background: 'var(--bg-surface)', borderRadius: 8, border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>Cover Artikel (16:9 / Banner)</span>
                <label className="btn btn-forest btn-sm" style={{ cursor: uploadingJournalAsset === 'cover' ? 'wait' : 'pointer' }}>
                  <Upload size={14} /> {uploadingJournalAsset === 'cover' ? 'Mengunggah...' : 'Upload Cover Artikel'}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    hidden
                    disabled={uploadingJournalAsset !== null}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.currentTarget.value = '';
                      if (f) void handleDirectJournalCoverUpload(f);
                    }}
                  />
                </label>
              </div>
              {newArt.coverUrl && (
                <img
                  src={newArt.coverUrl}
                  alt="Preview Cover Artikel"
                  style={{ width: '100%', maxHeight: 160, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border-subtle)' }}
                />
              )}
              <select
                className="form-control"
                aria-label="Pilih Cover Artikel dari Media"
                value={mediaOptions.some((m) => m.publicUrl === newArt.coverUrl) ? newArt.coverUrl : ''}
                onChange={(e) => setNewArt({ ...newArt, coverUrl: e.target.value })}
              >
                <option value="">-- Pilih Cover dari Media Library --</option>
                {mediaOptions.map((m) => (
                  <option key={m.id} value={m.publicUrl}>
                    {m.publicUrl}
                  </option>
                ))}
              </select>
              <input
                className="form-control"
                placeholder="Atau tempel URL Cover (/images/... atau /api/v1/media/...)"
                value={newArt.coverUrl}
                onChange={(e) => setNewArt({ ...newArt, coverUrl: e.target.value })}
              />
            </div>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.76rem', fontWeight: 700 }}>
              Isi Artikel Markdown (ID)
              <textarea
                className="form-control"
                rows={8}
                placeholder="Gunakan ## Subjudul untuk membuat Daftar Isi otomatis..."
                required
                value={newArt.bodyMdId}
                onChange={(e) => setNewArt({ ...newArt, bodyMdId: e.target.value })}
              />
            </label>

            <details style={{ background: 'var(--bg-surface-2)', padding: 10, borderRadius: 8 }}>
              <summary style={{ cursor: 'pointer', fontWeight: 700, fontSize: '0.85rem' }}>
                Lampiran PDF / EPUB &amp; Narasi Audio (Opsional)
              </summary>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  <input
                    className="form-control"
                    style={{ flex: 1, minWidth: 200 }}
                    placeholder="URL File PDF (Google Drive / Dropbox / /api/v1/media/...)"
                    value={newArt.pdfUrl}
                    onChange={(e) => handleJournalDocUrlInput('pdf', e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => handleJournalDocUrlInput('pdf', newArt.pdfUrl, true)}
                    className="btn btn-gold btn-sm"
                  >
                    Konversi Link
                  </button>
                  <label className="btn btn-secondary btn-sm" style={{ cursor: uploadingJournalAsset === 'pdf' ? 'wait' : 'pointer' }}>
                    <Upload size={13} /> {uploadingJournalAsset === 'pdf' ? 'Mengunggah...' : 'Upload PDF'}
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      hidden
                      disabled={uploadingJournalAsset !== null}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        e.currentTarget.value = '';
                        if (f) void handleDirectJournalDocUpload('pdf', f);
                      }}
                    />
                  </label>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  <input
                    className="form-control"
                    style={{ flex: 1, minWidth: 200 }}
                    placeholder="URL File EPUB (Google Drive / Dropbox / /api/v1/media/...)"
                    value={newArt.epubUrl}
                    onChange={(e) => handleJournalDocUrlInput('epub', e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => handleJournalDocUrlInput('epub', newArt.epubUrl, true)}
                    className="btn btn-gold btn-sm"
                  >
                    Konversi Link
                  </button>
                  <label className="btn btn-secondary btn-sm" style={{ cursor: uploadingJournalAsset === 'epub' ? 'wait' : 'pointer' }}>
                    <Upload size={13} /> {uploadingJournalAsset === 'epub' ? 'Mengunggah...' : 'Upload EPUB'}
                    <input
                      type="file"
                      accept=".epub,application/epub+zip"
                      hidden
                      disabled={uploadingJournalAsset !== null}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        e.currentTarget.value = '';
                        if (f) void handleDirectJournalDocUpload('epub', f);
                      }}
                    />
                  </label>
                </div>
              </div>
            </details>

            <details style={{ background: 'var(--bg-surface-2)', padding: 10, borderRadius: 8 }}>
              <summary style={{ cursor: 'pointer', fontWeight: 700, fontSize: '0.85rem' }}>
                Terjemahan English &amp; Metadata SEO (Opsional)
              </summary>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
                <input
                  className="form-control"
                  placeholder="Title (EN)"
                  value={newArt.titleEn}
                  onChange={(e) => setNewArt({ ...newArt, titleEn: e.target.value })}
                />
                <textarea
                  className="form-control"
                  rows={2}
                  placeholder="Excerpt (EN)"
                  value={newArt.excerptEn}
                  onChange={(e) => setNewArt({ ...newArt, excerptEn: e.target.value })}
                />
                <textarea
                  className="form-control"
                  rows={5}
                  placeholder="Article Body Markdown (EN)..."
                  value={newArt.bodyMdEn}
                  onChange={(e) => setNewArt({ ...newArt, bodyMdEn: e.target.value })}
                />
                <input
                  className="form-control"
                  placeholder="SEO Title (ID)"
                  value={newArt.seoTitleId}
                  onChange={(e) => setNewArt({ ...newArt, seoTitleId: e.target.value })}
                />
                <input
                  className="form-control"
                  placeholder="SEO Description (ID)"
                  value={newArt.seoDescId}
                  onChange={(e) => setNewArt({ ...newArt, seoDescId: e.target.value })}
                />
                <input
                  className="form-control"
                  placeholder="SEO Title (EN)"
                  value={newArt.seoTitleEn}
                  onChange={(e) => setNewArt({ ...newArt, seoTitleEn: e.target.value })}
                />
                <input
                  className="form-control"
                  placeholder="SEO Description (EN)"
                  value={newArt.seoDescEn}
                  onChange={(e) => setNewArt({ ...newArt, seoDescEn: e.target.value })}
                />
              </div>
            </details>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.86rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={newArt.audioEnabled}
                  onChange={(e) => setNewArt({ ...newArt, audioEnabled: e.target.checked })}
                />
                Aktifkan Narasi Audio
              </label>
              <select
                className="form-control"
                aria-label="Status Publikasi Artikel"
                value={newArt.workflowState}
                onChange={(e) => setNewArt({ ...newArt, workflowState: e.target.value })}
                style={{ width: 'auto', minWidth: 160 }}
              >
                <option value="draft">Simpan sebagai Draft</option>
                <option value="published">Langsung Publish</option>
                <option value="archived">Arsip (Archived)</option>
              </select>
            </div>

            <button type="submit" className="btn btn-gold btn-sm">
              {editingArticleId !== null ? 'Simpan Perubahan Artikel' : 'Simpan Artikel'}
            </button>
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
            <h2 style={{ fontSize: '1.2rem' }}>Active 301 Redirects ({redirectsData.length})</h2>
            {redirectsData.map((rd) => (
              <div
                key={rd.id}
                style={{
                  padding: '8px 10px',
                  background: 'var(--bg-surface-2)',
                  borderRadius: 8,
                  fontSize: '0.84rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                  <code>{rd.sourcePath}</code> &rarr; <code>{rd.targetPath}</code> ({rd.statusCode})
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteRedirect(rd)}
                  className="btn btn-danger btn-sm"
                  aria-label={`Hapus redirect ${rd.sourcePath}`}
                >
                  <Trash2 size={13} /> Hapus
                </button>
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
          {inquiriesData.length === 0 && (
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>Belum ada permintaan masuk.</p>
          )}
          {inquiriesData.map((inq) => {
            const waDigits = String(inq.phone || '').replace(/[^0-9]/g, '');
            const waNumber = waDigits.startsWith('0') ? `62${waDigits.slice(1)}` : waDigits;
            return (
              <div
                key={inq.id}
                data-inquiry-id={inq.id}
                style={{
                  padding: 12,
                  borderRadius: 10,
                  background: 'var(--bg-surface-2)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <div style={{ flex: '1 1 280px', minWidth: 0 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px 10px' }}>
                    <strong>{inq.name}</strong>
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>({inq.email})</span>
                    {waNumber && (
                      <a
                        href={`https://wa.me/${waNumber}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="tech-tag"
                      >
                        WA: {inq.phone}
                      </a>
                    )}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--accent-strong)', fontWeight: 600, marginTop: 4 }}>
                    {inq.serviceType}
                    {inq.budgetTier ? ` • Budget: ${inq.budgetTier}` : ''}
                    {inq.createdAt ? ` • ${String(inq.createdAt).slice(0, 10)}` : ''}
                  </div>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-primary)', marginTop: 6, whiteSpace: 'pre-wrap' }}>{inq.message}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <select className="form-control" style={{ width: 'auto' }} value={inq.status} onChange={(e) => handleUpdateInquiry(inq.id, e.target.value)}>
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="archived">Archived</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => handleDeleteInquiry(inq)}
                    className="btn btn-danger btn-sm"
                    aria-label={`Hapus permintaan ${inq.name}`}
                  >
                    <Trash2 size={13} /> Hapus
                  </button>
                </div>
              </div>
            );
          })}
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
