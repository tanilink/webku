'use client';

import React, { useState } from 'react';
import { Send } from 'lucide-react';
import type { Lang } from '@/lib/i18n';

export function InquiryForm({
  lang,
  defaultService = 'Bot WhatsApp Business / PPOB',
}: {
  lang: Lang;
  defaultService?: string;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceType, setServiceType] = useState(defaultService);
  const [budgetTier, setBudgetTier] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string; waUrl?: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch('/api/v1/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          serviceType,
          budgetTier,
          message,
          lang,
          website,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        inquiryId?: number;
        whatsappUrl?: string;
        error?: { message?: string };
      };

      if (!res.ok || !json.ok) {
        setFeedback({
          type: 'err',
          text: json.error?.message || (lang === 'id' ? 'Gagal mengirim permintaan.' : 'Failed to submit inquiry.'),
        });
      } else {
        setFeedback({
          type: 'ok',
          text:
            lang === 'id'
              ? `Permintaan #${json.inquiryId} tersimpan! Anda juga dapat melanjutkan chat langsung via WhatsApp.`
              : `Inquiry #${json.inquiryId} saved! You can also continue directly via WhatsApp.`,
          waUrl: json.whatsappUrl,
        });
        setName('');
        setEmail('');
        setPhone('');
        setMessage('');
      }
    } catch {
      setFeedback({
        type: 'err',
        text: lang === 'id' ? 'Koneksi gagal. Silakan coba lagi.' : 'Network error. Please retry.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'none' }} aria-hidden="true">
        <label htmlFor="inqWebsite">Website</label>
        <input id="inqWebsite" type="text" tabIndex={-1} value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>

      <div className="grid-2" style={{ gap: 12 }}>
        <div>
          <label htmlFor="inqName" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 4 }}>
            {lang === 'id' ? 'Nama / Usaha *' : 'Name / Business *'}
          </label>
          <input
            id="inqName"
            type="text"
            required
            minLength={2}
            className="form-control"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={lang === 'id' ? 'Mis. Warung Maju Jaya' : 'e.g. Acme Store'}
          />
        </div>

        <div>
          <label htmlFor="inqEmail" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 4 }}>
            Email *
          </label>
          <input
            id="inqEmail"
            type="email"
            required
            className="form-control"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@domain.com"
          />
        </div>
      </div>

      <div className="grid-2" style={{ gap: 12 }}>
        <div>
          <label htmlFor="inqPhone" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 4 }}>
            WhatsApp / Phone
          </label>
          <input
            id="inqPhone"
            type="tel"
            className="form-control"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="08xxxxxxxxxx"
          />
        </div>

        <div>
          <label htmlFor="inqService" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 4 }}>
            {lang === 'id' ? 'Jenis Layanan *' : 'Service Type *'}
          </label>
          <select
            id="inqService"
            className="form-control"
            value={serviceType}
            onChange={(e) => setServiceType(e.target.value)}
          >
            <option value="Bot WhatsApp Business / PPOB">WhatsApp Bot Business / PPOB</option>
            <option value="Bot Telegram + AI">Telegram Bot + AI</option>
            <option value="Aplikasi Web / POS UMKM">Web App / SME POS</option>
            <option value="Aplikasi Android (APK)">Android App (APK)</option>
            <option value="Beta Demo / Early Access">Beta Demo / Early Access</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="inqBudget" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 4 }}>
          {lang === 'id' ? 'Estimasi Anggaran (Opsional)' : 'Budget Range (Optional)'}
        </label>
        <input
          id="inqBudget"
          type="text"
          className="form-control"
          value={budgetTier}
          onChange={(e) => setBudgetTier(e.target.value)}
          placeholder={lang === 'id' ? 'Mis. Rp 1jt – 5jt' : 'e.g. IDR 1M – 5M'}
        />
      </div>

      <div>
        <label htmlFor="inqMessage" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 4 }}>
          {lang === 'id' ? 'Kebutuhan Proyek *' : 'Project Details *'}
        </label>
        <textarea
          id="inqMessage"
          required
          minLength={10}
          className="form-control"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={lang === 'id' ? 'Jelaskan fitur atau target jadwal proyek Anda...' : 'Describe your goals and timeline...'}
        />
      </div>

      <button type="submit" disabled={submitting} className="btn btn-gold">
        <Send size={16} />
        {submitting
          ? lang === 'id'
            ? 'Mengirim...'
            : 'Submitting...'
          : lang === 'id'
          ? 'Kirim Permintaan Proyek'
          : 'Submit Project Inquiry'}
      </button>

      {feedback && (
        <div
          role="status"
          aria-live="polite"
          style={{
            padding: 14,
            borderRadius: 'var(--radius-sm)',
            background: feedback.type === 'ok' ? 'var(--accent-soft)' : 'var(--danger-soft)',
            border: `1px solid ${feedback.type === 'ok' ? 'var(--accent-strong)' : 'var(--danger)'}`,
            color: 'var(--text-primary)',
            fontSize: '0.88rem',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <span>{feedback.text}</span>
          {feedback.waUrl && (
            <a href={feedback.waUrl} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-sm" style={{ width: 'fit-content' }}>
              {lang === 'id' ? 'Lanjutkan via WhatsApp' : 'Continue on WhatsApp'}
            </a>
          )}
        </div>
      )}
    </form>
  );
}
