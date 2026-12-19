-- Opsi 1: Studio Services anchored to real Ansor Studio free showcase products
INSERT INTO services (slug, category_slug, workflow_state, pricing_json, is_featured, sort_order, updated_at)
VALUES (
  'whatsapp-bot-business-api',
  'automation',
  'published',
  '{"model":"starting_from","minIdr":350000,"labelId":"Mulai Rp 350rb","labelEn":"From IDR 350k","popular":true,"scopeBadgeId":"Setup Bot & Integrasi AI","scopeBadgeEn":"Bot Setup & AI Integration","relatedProductSlugs":["bot-whatsapp-ppob","markaz-laundry","moeslem-daily-tracker"]}',
  1,
  1,
  datetime('now')
)
ON CONFLICT(slug) DO UPDATE SET
  category_slug = excluded.category_slug,
  workflow_state = 'published',
  pricing_json = excluded.pricing_json,
  is_featured = 1,
  sort_order = 1,
  updated_at = excluded.updated_at;
--> statement-breakpoint
INSERT INTO services (slug, category_slug, workflow_state, pricing_json, is_featured, sort_order, updated_at)
VALUES (
  'integrasi-ppob-qris-otomasi',
  'integration',
  'published',
  '{"model":"starting_from","minIdr":750000,"labelId":"Mulai Rp 750rb","labelEn":"From IDR 750k","popular":true,"scopeBadgeId":"Pembayaran & Transaksi 24/7","scopeBadgeEn":"Payments & 24/7 Automation","relatedProductSlugs":["garudatel-ppob","bot-whatsapp-ppob","toko-umkm"]}',
  1,
  2,
  datetime('now')
)
ON CONFLICT(slug) DO UPDATE SET
  category_slug = excluded.category_slug,
  workflow_state = 'published',
  pricing_json = excluded.pricing_json,
  is_featured = 1,
  sort_order = 2,
  updated_at = excluded.updated_at;
--> statement-breakpoint
INSERT INTO services (slug, category_slug, workflow_state, pricing_json, is_featured, sort_order, updated_at)
VALUES (
  'whitelabel-umkm-desa',
  'whitelabel',
  'published',
  '{"model":"starting_from","minIdr":1500000,"labelId":"Mulai Rp 1,5jt","labelEn":"From IDR 1.5M","popular":false,"scopeBadgeId":"Branding & Server Pribadi","scopeBadgeEn":"White-Label & Private Server","relatedProductSlugs":["smart-hpp","markaz-laundry","desa-kebonrejo"]}',
  1,
  3,
  datetime('now')
)
ON CONFLICT(slug) DO UPDATE SET
  category_slug = excluded.category_slug,
  workflow_state = 'published',
  pricing_json = excluded.pricing_json,
  is_featured = 1,
  sort_order = 3,
  updated_at = excluded.updated_at;
--> statement-breakpoint
INSERT INTO services (slug, category_slug, workflow_state, pricing_json, is_featured, sort_order, updated_at)
VALUES (
  'telegram-bot-ai',
  'automation',
  'published',
  '{"model":"starting_from","minIdr":300000,"labelId":"Mulai Rp 300rb","labelEn":"From IDR 300k","popular":false,"scopeBadgeId":"Bot Operasional & Laporan","scopeBadgeEn":"Ops Bot & Real-Time Alerts","relatedProductSlugs":["bot-whatsapp-ppob","scanner-pro","mas-ansor-mail"]}',
  0,
  4,
  datetime('now')
)
ON CONFLICT(slug) DO UPDATE SET
  category_slug = excluded.category_slug,
  workflow_state = 'published',
  pricing_json = excluded.pricing_json,
  is_featured = 0,
  sort_order = 4,
  updated_at = excluded.updated_at;
--> statement-breakpoint
INSERT INTO services (slug, category_slug, workflow_state, pricing_json, is_featured, sort_order, updated_at)
VALUES (
  'custom-web-android-umkm',
  'engineering',
  'published',
  '{"model":"starting_from","minIdr":4500000,"labelId":"Mulai Rp 4,5jt","labelEn":"From IDR 4.5M","popular":false,"scopeBadgeId":"Bangun Sistem Custom","scopeBadgeEn":"Custom Full-Stack Build","relatedProductSlugs":["kasir-pintar","toko-umkm","garudatel-ppob"]}',
  0,
  5,
  datetime('now')
)
ON CONFLICT(slug) DO UPDATE SET
  category_slug = excluded.category_slug,
  workflow_state = 'published',
  pricing_json = excluded.pricing_json,
  is_featured = 0,
  sort_order = 5,
  updated_at = excluded.updated_at;
--> statement-breakpoint
INSERT INTO services (slug, category_slug, workflow_state, pricing_json, is_featured, sort_order, updated_at)
VALUES (
  'audit-server-mail-maintenance',
  'maintenance',
  'published',
  '{"model":"starting_from","minIdr":250000,"labelId":"Mulai Rp 250rb","labelEn":"From IDR 250k","popular":false,"scopeBadgeId":"Audit, Server & Perawatan","scopeBadgeEn":"Audit, Server & Care","relatedProductSlugs":["mas-ansor-mail","scanner-pro","ayam-sorri"]}',
  0,
  6,
  datetime('now')
)
ON CONFLICT(slug) DO UPDATE SET
  category_slug = excluded.category_slug,
  workflow_state = 'published',
  pricing_json = excluded.pricing_json,
  is_featured = 0,
  sort_order = 6,
  updated_at = excluded.updated_at;
--> statement-breakpoint
-- Translations ID
INSERT INTO service_translations (service_id, lang, title, summary, problems_md, scope_md, deliverables_json, methodology_md, process_json, faq_json, seo_title, seo_description)
SELECT id, 'id',
  'Setup Bot WhatsApp Business & AI',
  'Jasa instalasi alur auto-reply, asisten AI berbasis knowledge usaha, notifikasi order, dan broadcast terjadwal langsung di nomor WhatsApp bisnis Anda.',
  'Pelanggan menuntut respon instan 24 jam, sementara membalas pesan secara manual membuat admin kewalahan dan pencatatan pesanan rawan terlewat.',
  'Perancangan alur percakapan interaktif, integrasi AI/LLM (opsional), koneksi webhook database/Google Sheets, notifikasi admin one-reply, serta deployment ke server pribadi Anda.',
  '["Bot WhatsApp 24/7 berjalan di nomor & server milik klien","Integrasi AI/FAQ produk atau notifikasi status order otomatis","Gatekeeper anti-spam & kontrol admin ringkas","Panduan pengoperasian & serah terima konfigurasi"]',
  'Pengembangan iteratif berbasis Node.js dengan webhook terverifikasi, antrean pesan stabil, dan uji coba skenario nyata sebelum live.',
  '["Mapping Alur Chat","Setup Bot & AI Prompt","Uji Skenario & Notifikasi","Go-Live & Panduan Admin"]',
  '[{"q":"Apakah tarif mulai Rp 350rb itu sudah termasuk aplikasinya?","a":"Produk publik Ansor Studio tetap gratis untuk dicoba. Tarif jasa mulai Rp 350rb adalah biaya setup alur bot khusus, konfigurasi AI, dan pemasangan di nomor/server Anda."},{"q":"Apakah bisa memakai nomor WhatsApp Business resmi?","a":"Ya, mendukung integrasi API resmi WhatsApp Business maupun gateway hemat biaya sesuai kebutuhan skala usaha."}]',
  'Setup Bot WhatsApp Business & AI — Ansor.studio',
  'Jasa instalasi alur auto-reply, asisten AI berbasis knowledge usaha, dan notifikasi order WhatsApp.'
FROM services WHERE slug = 'whatsapp-bot-business-api'
ON CONFLICT(service_id, lang) DO UPDATE SET
  title = excluded.title, summary = excluded.summary, problems_md = excluded.problems_md, scope_md = excluded.scope_md,
  deliverables_json = excluded.deliverables_json, methodology_md = excluded.methodology_md, process_json = excluded.process_json,
  faq_json = excluded.faq_json, seo_title = excluded.seo_title, seo_description = excluded.seo_description;
--> statement-breakpoint
INSERT INTO service_translations (service_id, lang, title, summary, problems_md, scope_md, deliverables_json, methodology_md, process_json, faq_json, seo_title, seo_description)
SELECT id, 'en',
  'WhatsApp Business & AI Bot Setup',
  'Tailored auto-reply flows, AI customer support trained on your catalog, automated order alerts, and scheduled notifications on your own WhatsApp number.',
  'Customers expect instant 24/7 responses while manual chat handling causes delays and missed order records.',
  'Interactive conversation flow design, optional AI/LLM assistant, database or spreadsheet webhook sync, one-reply admin alerts, and private server deployment.',
  '["24/7 WhatsApp bot deployed on client-owned number & server","AI FAQ assistant or automated order status notifications","Anti-spam gatekeeper & concise admin controls","Operations handbook & configuration handover"]',
  'Iterative Node.js engineering with verified webhooks, reliable message queues, and end-to-end scenario testing.',
  '["Chat Flow Mapping","Bot & AI Setup","Scenario Testing","Go-Live & Handover"]',
  '[{"q":"Why is there a fee when your showcase apps are free?","a":"Public showcase apps remain free to try. Service fees starting at IDR 350k cover dedicated setup, AI prompt tuning, and deployment on your private WhatsApp & server."},{"q":"Does it support official WhatsApp Business API?","a":"Yes, both official Cloud API and cost-efficient gateway setups are supported."}]',
  'WhatsApp Business & AI Bot Setup — Ansor.studio',
  'Tailored auto-reply flows, AI customer support, and automated WhatsApp alerts.'
FROM services WHERE slug = 'whatsapp-bot-business-api'
ON CONFLICT(service_id, lang) DO UPDATE SET
  title = excluded.title, summary = excluded.summary, problems_md = excluded.problems_md, scope_md = excluded.scope_md,
  deliverables_json = excluded.deliverables_json, methodology_md = excluded.methodology_md, process_json = excluded.process_json,
  faq_json = excluded.faq_json, seo_title = excluded.seo_title, seo_description = excluded.seo_description;
--> statement-breakpoint
INSERT INTO service_translations (service_id, lang, title, summary, problems_md, scope_md, deliverables_json, methodology_md, process_json, faq_json, seo_title, seo_description)
SELECT id, 'id',
  'Integrasi PPOB, QRIS & Otomasi API',
  'Jasa pemasangan mesin transaksi digital 24/7, deposit QRIS dinamis otomatis, webhook auto-refund akurat, dan koneksi API provider PPOB milik mitra.',
  'Pemilik usaha PPOB dan toko digital sering kerepotan mengecek mutasi transfer manual, menangani transaksi pending tengah malam, atau mencocokkan saldo API.',
  'Konfigurasi koneksi API supplier (Digiflazz/lainnya), integrasi callback pembayaran QRIS/Midtrans ke dompet utama, mesin Watcher auto-refund, serta pengujian transaksi.',
  '["Koneksi penuh ke akun API supplier & payment gateway milik klien","Sistem deposit QRIS dinamis & pencatatan saldo otomatis","Mesin Watcher auto-refund & notifikasi error realtime","Dokumentasi teknis webhook & pemulihan transaksi"]',
  'Arsitektur transaksi idempoten untuk mencegah saldo ganda, dilengkapi logging audit serta simulasi kegagalan jaringan.',
  '["Audit API & Rekening Mitra","Integrasi Callback & QRIS","Simulasi Sukses & Auto-Refund","Aktivasi Produksi"]',
  '[{"q":"Apakah API & akun pembayaran memakai atas nama bisnis saya?","a":"Ya, seluruh kredensial supplier PPOB dan payment gateway QRIS menggunakan akun resmi milik Anda sendiri."}]',
  'Integrasi PPOB, QRIS & Otomasi API — Ansor.studio',
  'Jasa instalasi mesin transaksi digital 24/7, deposit QRIS dinamis, dan webhook auto-refund.'
FROM services WHERE slug = 'integrasi-ppob-qris-otomasi'
ON CONFLICT(service_id, lang) DO UPDATE SET
  title = excluded.title, summary = excluded.summary, problems_md = excluded.problems_md, scope_md = excluded.scope_md,
  deliverables_json = excluded.deliverables_json, methodology_md = excluded.methodology_md, process_json = excluded.process_json,
  faq_json = excluded.faq_json, seo_title = excluded.seo_title, seo_description = excluded.seo_description;
--> statement-breakpoint
INSERT INTO service_translations (service_id, lang, title, summary, problems_md, scope_md, deliverables_json, methodology_md, process_json, faq_json, seo_title, seo_description)
SELECT id, 'en',
  'PPOB, QRIS & API Automation Integration',
  'Dedicated setup of 24/7 digital fulfillment engines, automated dynamic QRIS deposits, auto-refund watchers, and supplier API integrations on your merchant accounts.',
  'Digital goods sellers struggle with manual bank mutation checks, midnight failed transactions, and disconnected supplier balances.',
  'Supplier API wiring, QRIS/Midtrans callback ledger integration, automated refund watchers, and end-to-end transaction verification.',
  '["Direct connection to your own supplier & payment gateway accounts","Dynamic QRIS deposit workflow & automated wallet ledger","Real-time auto-refund watcher & alert logging","Webhook & recovery technical guide"]',
  'Idempotent ledger design preventing double credits, verified with failure-recovery simulations.',
  '["API & Merchant Audit","Callback & QRIS Wiring","Refund Simulation QA","Production Activation"]',
  '[{"q":"Are all APIs and payment accounts registered under my business?","a":"Yes, all supplier credentials and QRIS payment accounts belong strictly to you."}]',
  'PPOB, QRIS & API Automation Integration — Ansor.studio',
  'Dedicated setup of 24/7 digital fulfillment, dynamic QRIS deposits, and auto-refund watchers.'
FROM services WHERE slug = 'integrasi-ppob-qris-otomasi'
ON CONFLICT(service_id, lang) DO UPDATE SET
  title = excluded.title, summary = excluded.summary, problems_md = excluded.problems_md, scope_md = excluded.scope_md,
  deliverables_json = excluded.deliverables_json, methodology_md = excluded.methodology_md, process_json = excluded.process_json,
  faq_json = excluded.faq_json, seo_title = excluded.seo_title, seo_description = excluded.seo_description;
--> statement-breakpoint
INSERT INTO service_translations (service_id, lang, title, summary, problems_md, scope_md, deliverables_json, methodology_md, process_json, faq_json, seo_title, seo_description)
SELECT id, 'id',
  'Kustomisasi & White-Label UMKM / Desa',
  'Semua aplikasi publik kami tetap gratis dicoba; layanan ini membantu bisnis, laundry, atau desa memiliki versi berlogo sendiri di domain & database pribadi.',
  'Banyak UMKM dan lembaga menyukai aplikasi gratis kami, tetapi membutuhkan identitas logo usaha sendiri, privasi database terpisah, serta penyesuaian alur cetak/laporan.',
  'Re-branding logo, nama APK/web, domain custom, setup database terisolasi, penyesuaian struktur struk/surat, input data awal, serta pendampingan tim admin.',
  '["Aplikasi Web / Android berlogo & domain milik usaha/desa Anda","Database & penyimpanan cloud privat (terpisah dari server publik)","Penyesuaian format struk, surat warga, atau laporan Excel","Sesi training online & panduan penggunaan untuk staf"]',
  'Mengadaptasi modul inti teruji (Smart HPP, Markaz Laundry, Desa Kebonrejo, TokoUMKM) agar klien hemat biaya riset namun tetap memperoleh sistem eksklusif.',
  '["Pilih Basis Aplikasi & Kebutuhan","Re-branding & Setup Server Pribadi","Migrasi Data & Penyesuaian Format","Pelatihan Staf & Serah Terima"]',
  '[{"q":"Apa bedanya dengan aplikasi gratis yang bisa di-download di halaman Produk?","a":"Versi publik memakai branding & konfigurasi standar secara gratis. Paket White-Label ini memberikan nama brand/logo usaha Anda sendiri, domain & database pribadi, serta penyesuaian alur kerja."}]',
  'Kustomisasi & White-Label UMKM / Desa — Ansor.studio',
  'Branding logo usaha sendiri, domain & database pribadi berbasis sistem UMKM & Desa teruji.'
FROM services WHERE slug = 'whitelabel-umkm-desa'
ON CONFLICT(service_id, lang) DO UPDATE SET
  title = excluded.title, summary = excluded.summary, problems_md = excluded.problems_md, scope_md = excluded.scope_md,
  deliverables_json = excluded.deliverables_json, methodology_md = excluded.methodology_md, process_json = excluded.process_json,
  faq_json = excluded.faq_json, seo_title = excluded.seo_title, seo_description = excluded.seo_description;
--> statement-breakpoint
INSERT INTO service_translations (service_id, lang, title, summary, problems_md, scope_md, deliverables_json, methodology_md, process_json, faq_json, seo_title, seo_description)
SELECT id, 'en',
  'SME & Village White-Label Customization',
  'Our public showcase apps remain free to try; this service equips your store, laundry, or civic organization with your own brand, private domain, and isolated database.',
  'Growing SMEs and local institutions love our free tools but require custom branding, isolated data privacy, and tailored receipt or administrative formats.',
  'Custom logo and APK/web re-branding, private domain & database setup, tailored report/receipt templates, initial data import, and staff onboarding.',
  '["Web or Android app carrying your own logo & custom domain","Isolated private database & cloud storage","Tailored thermal receipt, civic letter, or spreadsheet exports","Live admin onboarding session & documentation"]',
  'Built atop battle-tested engines (Smart HPP, Markaz Laundry, Desa Kebonrejo) to keep costs accessible while delivering exclusive ownership.',
  '["Baseline Selection & Scoping","Re-branding & Private Setup","Data & Format Tailoring","Staff Onboarding"]',
  '[{"q":"How does this differ from downloading the free apps in the catalog?","a":"Catalog apps are free community releases with default branding. White-label services deliver custom logos, private servers/databases, and tailored business templates."}]',
  'SME & Village White-Label Customization — Ansor.studio',
  'Custom branding, private domain, and isolated database built atop proven SME & Village systems.'
FROM services WHERE slug = 'whitelabel-umkm-desa'
ON CONFLICT(service_id, lang) DO UPDATE SET
  title = excluded.title, summary = excluded.summary, problems_md = excluded.problems_md, scope_md = excluded.scope_md,
  deliverables_json = excluded.deliverables_json, methodology_md = excluded.methodology_md, process_json = excluded.process_json,
  faq_json = excluded.faq_json, seo_title = excluded.seo_title, seo_description = excluded.seo_description;
--> statement-breakpoint
INSERT INTO service_translations (service_id, lang, title, summary, problems_md, scope_md, deliverables_json, methodology_md, process_json, faq_json, seo_title, seo_description)
SELECT id, 'id',
  'Setup Bot Telegram AI & Monitoring',
  'Jasa pembuatan bot Telegram cepat untuk absensi tim multi-cabang, notifikasi stok/omzet harian, monitoring server, serta asisten AI interaktif.',
  'Tim operasional sering kesulitan memantau laporan cabang, absensi lapangan, atau alert server secara cepat tanpa membuka dashboard yang berat.',
  'Pengembangan bot Telegram dengan perintah terstruktur, integrasi AI/NLP untuk tanya jawab data, penjadwalan rekap harian, serta koneksi ke database bisnis.',
  '["Bot Telegram siap pakai sesuai alur kerja tim Anda","Notifikasi realtime & rekap laporan harian/mingguan otomatis","Modul AI/NLP atau verifikasi lokasi absensi (opsional)"]',
  'Webhook Telegram berlatensi rendah dengan validasi hak akses grup/pengguna serta pengujian skenario lapangan.',
  '["Analisis Perintah & Hak Akses","Integrasi AI & Database","Uji Notifikasi Cabang","Deployment & Monitoring"]',
  '[{"q":"Apakah bot Telegram bisa mengirim laporan omzet harian ke grup owner?","a":"Ya, penjadwalan ringkasan omzet, stok kritis, atau alert gangguan server didukung penuh."}]',
  'Setup Bot Telegram AI & Monitoring — Ansor.studio',
  'Jasa pembuatan bot Telegram untuk absensi tim, notifikasi laporan harian, dan AI assistant.'
FROM services WHERE slug = 'telegram-bot-ai'
ON CONFLICT(service_id, lang) DO UPDATE SET
  title = excluded.title, summary = excluded.summary, problems_md = excluded.problems_md, scope_md = excluded.scope_md,
  deliverables_json = excluded.deliverables_json, methodology_md = excluded.methodology_md, process_json = excluded.process_json,
  faq_json = excluded.faq_json, seo_title = excluded.seo_title, seo_description = excluded.seo_description;
--> statement-breakpoint
INSERT INTO service_translations (service_id, lang, title, summary, problems_md, scope_md, deliverables_json, methodology_md, process_json, faq_json, seo_title, seo_description)
SELECT id, 'en',
  'Telegram AI Bot & Monitoring Setup',
  'Fast Telegram bots for multi-branch attendance, daily sales digests, server/uptime alerts, and interactive AI operations assistants.',
  'Operations teams need instant branch summaries, field check-ins, and server notifications without opening heavy dashboards.',
  'Command-driven Telegram bots, AI/NLP query assistants, automated daily digests, and database webhook integrations.',
  '["Custom Telegram bot tailored to your team workflow","Real-time alerts & scheduled daily/weekly summaries","Optional AI assistant or branch check-in verification"]',
  'Low-latency Telegram webhooks with strict chat authorization checks and real-world scenario QA.',
  '["Command & Role Scoping","AI & Database Wiring","Alert Testing","Deployment"]',
  '[{"q":"Can it send daily revenue summaries to an owner group?","a":"Yes, automated daily and weekly operational summaries are fully supported."}]',
  'Telegram AI Bot & Monitoring Setup — Ansor.studio',
  'Fast Telegram bots for branch check-ins, daily revenue digests, and AI operations support.'
FROM services WHERE slug = 'telegram-bot-ai'
ON CONFLICT(service_id, lang) DO UPDATE SET
  title = excluded.title, summary = excluded.summary, problems_md = excluded.problems_md, scope_md = excluded.scope_md,
  deliverables_json = excluded.deliverables_json, methodology_md = excluded.methodology_md, process_json = excluded.process_json,
  faq_json = excluded.faq_json, seo_title = excluded.seo_title, seo_description = excluded.seo_description;
--> statement-breakpoint
INSERT INTO service_translations (service_id, lang, title, summary, problems_md, scope_md, deliverables_json, methodology_md, process_json, faq_json, seo_title, seo_description)
SELECT id, 'id',
  'Pengembangan Web & Android Custom',
  'Jasa pembangunan sistem dari nol untuk kebutuhan unik di luar produk standar kami — meliputi UI/UX custom, database, API, serta aplikasi Android/Web.',
  'Ketika alur bisnis memiliki aturan khusus (skema komisi bertingkat, gudang multi-tahap, atau integrasi internal), template siap pakai tidak lagi mencukupi.',
  'Sesi discovery arsitektur, desain UI/UX modern, pembangunan aplikasi Web (Next.js/React/Laravel) atau Android (Kotlin/Flutter), QA otomatis, hingga rilis CI/CD.',
  '["Aplikasi Web / Android custom sesuai spesifikasi bisnis Anda","Arsitektur database aman, Admin CMS, & hak akses bertingkat","Dokumentasi teknis, backup database, & dukungan pasca-rilis"]',
  'Pengembangan bertahap berbasis milestone transparan: Discovery -> Desain -> Engineering -> QA -> Rilis Produksi.',
  '["Discovery & Scoping","UI/UX & Skema Database","Engineering & Integrasi","QA & Production Release"]',
  '[{"q":"Bagaimana cara menentukan biaya pasti proyek custom?","a":"Biaya menyesuaikan jumlah modul dan integrasi API. Setelah sesi diskusi kebutuhan (gratis), Anda mendapat estimasi tertulis per milestone."}]',
  'Pengembangan Web & Android Custom — Ansor.studio',
  'Pembangunan aplikasi Web dan Android custom end-to-end sesuai alur unik bisnis Anda.'
FROM services WHERE slug = 'custom-web-android-umkm'
ON CONFLICT(service_id, lang) DO UPDATE SET
  title = excluded.title, summary = excluded.summary, problems_md = excluded.problems_md, scope_md = excluded.scope_md,
  deliverables_json = excluded.deliverables_json, methodology_md = excluded.methodology_md, process_json = excluded.process_json,
  faq_json = excluded.faq_json, seo_title = excluded.seo_title, seo_description = excluded.seo_description;
--> statement-breakpoint
INSERT INTO service_translations (service_id, lang, title, summary, problems_md, scope_md, deliverables_json, methodology_md, process_json, faq_json, seo_title, seo_description)
SELECT id, 'en',
  'Custom Web & Android App Engineering',
  'End-to-end engineering for unique business requirements beyond standard templates — custom UI/UX, relational databases, APIs, and Web/Android builds.',
  'Unique business rules like multi-tier commissions or custom warehouse flows cannot be served by off-the-shelf software.',
  'Architecture discovery, custom UI/UX, full-stack web (Next.js/Laravel) or mobile (Kotlin/Flutter) engineering, automated QA, and CI/CD release.',
  '["Tailor-made Web or Android application built for your exact workflow","Secure schema design, admin controls, and role-based access","Technical docs, backup strategy, and post-launch support options"]',
  'Transparent milestone delivery: Discovery -> Design -> Engineering -> QA -> Production.',
  '["Discovery & Scoping","UI/UX & Database Design","Full-Stack Engineering","QA & Production Release"]',
  '[{"q":"How is final custom project pricing determined?","a":"After a free scoping call, we provide a clear milestone-based estimate matching your required modules and integrations."}]',
  'Custom Web & Android App Engineering — Ansor.studio',
  'End-to-end custom Web & Android application development tailored to unique workflows.'
FROM services WHERE slug = 'custom-web-android-umkm'
ON CONFLICT(service_id, lang) DO UPDATE SET
  title = excluded.title, summary = excluded.summary, problems_md = excluded.problems_md, scope_md = excluded.scope_md,
  deliverables_json = excluded.deliverables_json, methodology_md = excluded.methodology_md, process_json = excluded.process_json,
  faq_json = excluded.faq_json, seo_title = excluded.seo_title, seo_description = excluded.seo_description;
--> statement-breakpoint
INSERT INTO service_translations (service_id, lang, title, summary, problems_md, scope_md, deliverables_json, methodology_md, process_json, faq_json, seo_title, seo_description)
SELECT id, 'id',
  'Audit Teknis, Mail System & Maintenance',
  'Jasa optimasi kecepatan web & SEO teknis di Cloudflare, setup sistem email domain/disposable QA, perbaikan bug aplikasi, serta perawatan rutin bulanan.',
  'Banyak website atau aplikasi usaha lambat diakses di HP, bermasalah saat deploy Cloudflare/SSL, atau belum memiliki jadwal backup dan pemeliharaan rutin.',
  'Audit Core Web Vitals & keamanan header, konfigurasi DNS/Worker Cloudflare, instalasi utilitas QA mail/domain internal, serta maintenance berkala.',
  '["Laporan audit performa, SEO teknis, & perbaikan konfigurasi Cloudflare","Setup server mail domain / utilitas testing QA internal (opsional)","Opsi retainer maintenance bulanan & backup berkala"]',
  'Diagnostik berbasis metrik nyata (LCP/INP/CLS, header keamanan, query database) dengan perubahan terukur tanpa mengganggu layanan aktif.',
  '["Diagnostik & Audit Masalah","Perbaikan & Optimasi Edge","Verifikasi Kecepatan & Keamanan","Serah Terima / Monitoring"]',
  '[{"q":"Apakah layanan ini bisa dipesan untuk memperbaiki website yang sudah ada?","a":"Bisa. Anda dapat memesan audit satu kali mulai Rp 250rb maupun paket perawatan bulanan sesuai kebutuhan."}]',
  'Audit Teknis, Mail System & Maintenance — Ansor.studio',
  'Jasa audit performa web, optimasi Cloudflare, setup mail server, dan maintenance bulanan.'
FROM services WHERE slug = 'audit-server-mail-maintenance'
ON CONFLICT(service_id, lang) DO UPDATE SET
  title = excluded.title, summary = excluded.summary, problems_md = excluded.problems_md, scope_md = excluded.scope_md,
  deliverables_json = excluded.deliverables_json, methodology_md = excluded.methodology_md, process_json = excluded.process_json,
  faq_json = excluded.faq_json, seo_title = excluded.seo_title, seo_description = excluded.seo_description;
--> statement-breakpoint
INSERT INTO service_translations (service_id, lang, title, summary, problems_md, scope_md, deliverables_json, methodology_md, process_json, faq_json, seo_title, seo_description)
SELECT id, 'en',
  'Technical Audit, Mail System & Maintenance',
  'Web speed & technical SEO tuning on Cloudflare, domain/disposable QA mail setup, targeted bug fixing, and monthly maintenance retainers.',
  'Existing business sites often suffer from slow mobile load times, misconfigured Cloudflare DNS/SSL, or lack scheduled database backups.',
  'Core Web Vitals & security header audit, Cloudflare Workers/DNS optimization, internal QA mail setup, and ongoing maintenance.',
  '["Actionable speed, SEO, and Cloudflare configuration fixes","Optional custom domain / disposable QA mail infrastructure setup","Flexible monthly backup and maintenance retainer options"]',
  'Metrics-first diagnostics measuring LCP/CLS, security headers, and query efficiency before safe production rollout.',
  '["Diagnostics & Audit","Edge Optimization","Security & Speed Verification","Handover / Monitoring"]',
  '[{"q":"Can I book a one-off audit for an existing website?","a":"Yes, both one-off troubleshooting audits starting at IDR 250k and ongoing monthly care are available."}]',
  'Technical Audit, Mail System & Maintenance — Ansor.studio',
  'Web performance audits, Cloudflare tuning, mail tooling setup, and monthly maintenance.'
FROM services WHERE slug = 'audit-server-mail-maintenance'
ON CONFLICT(service_id, lang) DO UPDATE SET
  title = excluded.title, summary = excluded.summary, problems_md = excluded.problems_md, scope_md = excluded.scope_md,
  deliverables_json = excluded.deliverables_json, methodology_md = excluded.methodology_md, process_json = excluded.process_json,
  faq_json = excluded.faq_json, seo_title = excluded.seo_title, seo_description = excluded.seo_description;
