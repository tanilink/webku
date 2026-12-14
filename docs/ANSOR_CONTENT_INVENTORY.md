# ANSOR STUDIO 2.0 — CONTENT & ASSET INVENTORY

## 1. Existing Portfolio Catalog (12 Products)

| # | Product Name | Proposed Slug | Prod Category | Target 2.0 Category | Target 2.0 Status | Media Assets in Repo | Download / External Link |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **GarudaTel PPOB** | `garudatel-ppob` | `web` (`recent`) | Business & Enterprise Solutions | `Live` | `garudatel.webp` (local v1.5) | `https://garudatel.my.id` |
| 2 | **Bot WhatsApp PPOB** | `bot-whatsapp-ppob` | `web` (`recent`) | Automation & Integration | `Live` | `wabot-ppob.webp` (local v1.5) | `https://wa.me/6287859000779?text=menu` |
| 3 | **Smart HPP** | `smart-hpp` | `web` (`recent`) | Business & Enterprise Solutions | `Live` | `hpp.png`, `hpp1.jpeg`, `hpp2.jpeg`, `hpp3.jpeg` | `apk/Smart HPP.apk` (1,218,166 B) |
| 4 | **Ayam SorrI** | `ayam-sorri` | `web` | Experimental Products | `Live` | `ayamsorri.png`, `1b.png`, `2b.png` | `apk/ayamsorri.apk` (1,190,972 B) |
| 5 | **Scanner Pro** | `scanner-pro` | `web` | Productivity & Utilities | `Live` | `scannerpro.png`, `1a.png`, `2a.png`, `3a.png` | `apk/scannerpro.apk` (1,181,925 B) |
| 6 | **Mas Ansor Mail** | `mas-ansor-mail` | `web` | Productivity & Utilities | `Live` | `msmail.png`, `aa.png`, `bb.png`, `cc.png` | `apk/MSMAIL.apk` (1,189,595 B) |
| 7 | **Moeslem Daily Tracker** | `moeslem-daily-tracker` | `web` | Education & Community | `Live` | `moeslem-daily-tracker.png`, `1.jpg`, `2.jpg` (`3.jpg` is duplicate blob) | `apk/moeslem-daily-tracker.apk` (1,239,141 B) |
| 8 | **Markaz Laundry** | `markaz-laundry` | `android` | Mobile Applications | `Live` | `icon-markaz-laundry.png`, `1.png`–`3.png`, `screenshot-4.jpeg`–`screenshot-10.jpeg` | `apk/Markaz Laundry.apk` (1,238,402 B) |
| 9 | **Desa Kebonrejo** | `desa-kebonrejo` | `web` | Education & Community | `Live` | `icon-web-desa.png`, `1.png`, `2.png`, `3.png` | `apk/Web Desa.apk` (1,188,012 B) |
| 10 | **Layar Retak** | `layar-retak` | `literasi` (`recent`) | Education & Community (also Journal/Literasi) | `Live` | `layar-retak.webp` (local v1.5) | `novel/layar-retak.html`, `.pdf`, `.epub` |
| 11 | **Kasir Pintar** | `kasir-pintar` | `android` | Mobile Applications | `Development` (Coming Soon) | `kasir-pintar.webp` (local v1.5) | Notify / Waitlist inquiry |
| 12 | **TokoUMKM** | `toko-umkm` | `web` | Web Applications & Platforms | `Beta` | `toko-umkm.webp` (local v1.5) | Beta Demo inquiry |

> **Content Integrity Note:** In `HEAD` `686941b`, several product modal tables (`Smart HPP`, `GarudaTel PPOB`, `Markaz Laundry`, `Desa Kebonrejo`, `Mas Ansor Mail`, `Scanner Pro`, `Ayam SorrI`) contain labeled example/demo figures (e.g., `"Statistik Transaksi (contoh)"`, `"Modal Bahan (Contoh)"`). In Ansor Studio 2.0, these must remain clearly labeled as **Sample / Demo Data** or be replaced only with verified client/product figures supplied by the owner.

---

## 2. Services & Literary Content

- **Services (Existing):**
  1. **Telegram Bot (+AI Ready)** — Absensi karyawan, bot produk digital, CS AI (NLP/FAQ), monitoring & reporting (`Rp 300.000 - Rp 12.000.000`).
  2. **WhatsApp Bot (Business API)** — Bot PPOB 24/7 + auto-refund, pengaduan kelurahan, CS + AI booking, marketing & broadcast (`Rp 500.000 - Rp 12.000.000`).
  3. **Custom Web & Android Solutions** — Derived from existing portfolio capabilities (POS UMKM, Portal Desa, PPOB Web, Kotlin/Flutter apps).
- **Editorial / Journal Seed Content:**
  - *Layar Retak: Kewarasan di Ujung Gang* (`248` pages, 8 chapters + Prolog + Ucapan Terima Kasih + Tentang Penulis + Web Speech audio support from `Layaretak.html` + `layar-retak.pdf` `317,143` B + `layar-retak.epub` `36,873` B).

---

## 3. Asset & Junk File Cleanup Inventory

- **Duplicate Image Blob (`HEAD` `686941b`):** `images/screenshots/moeslem-daily-tracker/2.jpg` and `3.jpg` have identical blob hash `a54bebbcae2e5d83d0d8cb8867370511bb1c169c`.
- **1-Byte Placeholder Files (`HEAD` `686941b`):**
  - `images/screenshots/Smart HPP/x`
  - `images/screenshots/ayamsorri/x`
  - `images/screenshots/masansor-mail/x`
  - `images/screenshots/moeslem-daily-tracker/X`
  - `images/screenshots/scannerpro/x`
  - `novel/a`
- **APK Binary Payload:** `7` APK files totaling `~8.4 MB` in Git history (`apk/*.apk`). Should be migrated to Cloudflare R2 / Release artifacts in v2.0 rather than growing Git packfiles.
