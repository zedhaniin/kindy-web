---
name: kindy-anti-slop-ui
description: >-
  Panduan anti-AI-slop & kurasi visual khusus Kindy (kindy-web). Wajib dipakai setiap kali membuat, menerjemahkan desain Stitch, me-refactor, atau mengaudit komponen UI, halaman Landing, Auth, Onboarding, maupun workspace dalam aplikasi.
---

# Kindy Anti-AI-Slop & Visual Craft Rules

Gunakan skill ini bersama `docs/DESIGN.md` dan `docs/CONTEXT.md`. Jangan mengorbankan identitas ceria & tenang Kindy demi aturan "minimalis kaku".

## 1. Larangan Keras "AI Slop" (Wajib Ditolak)
- **Box-Soup (Kartu Putih Bertumpuk):** Jangan menaruh kartu putih polos berborder `2px` di dalam kotak putih berborder `2px` berulang-ulang. Di area marketing, Auth, dan Onboarding, gunakan latar *color-block* full-bleed yang bergantian (`#006BA0`, `#C6E8D6`, `#C6E8F8`, `#FEE88C`, `#F4F6F8`).
- **Grid Kloningan Membosankan:** Hindari baris berisi 3–6 kartu putih identik sejajar lurus tanpa perbedaan ukuran, tint warna, atau ritme visual.
- **Klise Warna & Efek AI:**
  - DILARANG putih murni `#FFFFFF` dan hitam pekat `#000000` / `#07040B`.
  - DILARANG gradien ungu–pink–biru, neon lime, violet/indigo untuk tombol, merah terang `#EF4444`/`#CE3A2C`, dan *green-yellow* keruh.
  - DILARANG *glassmorphism* kabur berlebihan, *outer glow* neon kabur di tombol, atau animasi berat non-compositor (batasi ke `transform` & `opacity` dan hormati `prefers-reduced-motion`).
- **Copywriting Robotik / Menghakimi:** Hindari bahasa kaku ala terjemahan, placeholder Inggris di UI Indonesia, atau frasa hukuman (*"streak putus!"*, *"terlambat!"*, *"gagal"*). Gunakan nada santai hangat (*kamu/aku*, contoh: *"Aman meski bolong"*, *"Masih bisa dilanjut pelan-pelan"*).
- **Fitur Fiktif & Bocoran:** Jangan menghidupkan kembali Prompt Ringan / AI chat / upload PDF di `/notes`, dan jangan memakai profil developer di FAQ.

## 2. Standar Craft Visual Kindy (Soft Neo-Brutalism × Playful)
- **Proporsi & Tipografi:** `Plus Jakarta Sans` untuk headline/UI (headline tegas, line-height rapat, subjudul singkat maksimal 2 baris) + `JetBrains Mono` dengan `tabular-nums` untuk timer, counter, tanggal, OTP, dan nominal Rupiah.
- **Tactile Neo-Brutalist (Terukur):** Border `2px`–`2.5px solid var(--border-ui)` (`#1F354D` / `#0F2033` di Light, `#6E97B8` di Dark Slate) + hard-offset shadow crisp (`4px 5px 0px` kartu, `3px 4px 0px` tombol) pada elemen interaktif, sticker pill, dan speech bubble—bukan di setiap wrapper kosong.
- **Detail Playful (ala Maker, Tanpa Ramai):**
  - 1 kata kunci di headline utama boleh diberi highlight marker pill (`#FEE88C` miring tipis `-1deg` s.d. `-2deg`, teks `#0F2033`, border `2px`).
  - Latar *halftone dot-grid* halus (`22px`) + lingkaran wash transparan besar konsisten di semua slide/band.
  - Kartu langkah editorial boleh miring mikro (`±1°`–`±2.5°`, kembali lurus saat hover; matikan di `prefers-reduced-motion`).
  - Doodle garis tipis (panah melengkung, sparkle kecil) seperlunya untuk mengarahkan mata, bukan memenuhi ruang kosong.
- **Maskot 2D Konsisten:** Selalu pakai komponen SVG `<MoodPeekMonster />` yang **lebar & bantet** (bukan gambar hasil generate Stitch, dan bukan ketarik kurus). Jangan pakai `.webp` 3D di area publik/Auth.
- **Disiplin Ruang & Mobile-First:** Tidak boleh ada *dead blank space* vertikal janggal di `390px`, dan tidak boleh ada pill/badge bertumpuk menutupi teks atau tombol. Sejajarkan baseline footer pada kartu grid sejajar.
- **Dark Slate Mode Wajib Aman:** Pada `.dark` (`#121E2B` base, `#17293B` surface), komponen berlatar navy gelap (`#0F2033` seperti Footer/strip Wallet) wajib punya kontras border `#6E97B8` yang jelas supaya tidak tenggelam di kanvas.
- **WCAG 2.1 Wajib:** Warna mood/status tidak pernah berdiri sendiri (wajib ikon + label/aria-label), kontras teks normal ≥ 4,5:1, dan seluruh elemen interaktif memakai border tegas.

## 3. Aturan Implementasi Kode (Saat Menerjemahkan Desain Stitch)
1. **Jangan salin mentah HTML/CSS export Stitch.** Terjemahkan hanya komposisi, ritme warna, dan detail craft ke komponen React asli di `src/components/*` dengan CSS variables dari `src/app/globals.css`.
2. **Audit Visual Sebelum Selesai:** Cek ulang apakah ada `border` `1px` nyasar di elemen interaktif utama, warna hardcoded `#fff`/`#000`, overflow/clipping lengkungan yang bocor, dan jarak navbar sticky saat di-scroll.
3. **Verifikasi Wajib:** Jalankan `npx tsc --noEmit`, `npm run lint`, dan `npm run build` bebas error.
