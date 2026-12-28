---
name: kindy-anti-slop-ui
description: >-
  Panduan anti-AI-slop & kurasi visual khusus Kindy (kindy-web). Wajib dipakai setiap kali membuat, menerjemahkan desain Stitch, me-refactor, atau mengaudit komponen UI, halaman Landing, Auth, Onboarding, maupun workspace dalam aplikasi.
---

# Kindy Anti-AI-Slop & Visual Craft Rules

Gunakan skill ini bersama `docs/DESIGN.md` (v4.0) dan `docs/CONTEXT.md`. Jangan mengorbankan identitas ceria, nyaman, & bebas tekanan Kindy demi aturan "minimalis kaku".

## 1. Larangan Keras "AI Slop" (Wajib Ditolak)
- **Box-Soup (Kartu Bertumpuk di Dalam Kartu):** Jangan menaruh kotak putih berborder `2px` di dalam kartu berwarna/folder jika bukan elemen daftar interaktif (contoh folder stat `6 Fitur` / `7 Mood` / `Gratis` cukup menampilkan ikon tab + angka/judul langsung di badan folder).
- **Grid Kloningan Membosankan:** Hindari baris berisi 3–6 kartu putih identik sejajar lurus tanpa variasi warna blok, rotasi mikro, atau ritme visual.
- **Klise Warna & Efek AI:**
  - DILARANG putih murni `#FFFFFF` dan hitam pekat `#000000` / `#07040B`.
  - DILARANG gradien ungu–pink–biru, neon lime, violet/indigo untuk tombol, merah terang `#EF4444`/`#CE3A2C`, dan *green-yellow* keruh.
  - DILARANG *glassmorphism* kabur berlebihan, *outer glow* neon kabur di tombol, atau animasi berat non-compositor (hormati `prefers-reduced-motion`).
- **Copywriting Robotik / Menghakimi / Terlalu Klinis:** Hindari frasa hukuman (*"streak putus!"*, *"terlambat!"*, *"gagal"*) dan hindari nada kaku ala aplikasi terapi medis. Posisikan Kindy sebagai **teman habit harian yang ramah & seru** (*kamu/aku*, contoh: *"Aman meski bolong"*, *"Satu langkah kecil tiap hari"*).
- **Fitur Fiktif & Bocoran:** Jangan menghidupkan kembali Prompt Ringan / AI chat / upload PDF di `/notes`, dan jangan memakai profil developer di FAQ.

## 2. Standar Craft Visual Kindy (v4.0 Playful Tactile Color-Block × Soft Neo-Brutalism)
- **Light-First & Color-Blocking Terkurasi:** Kanvas utama memakai warm oat cream `#FBF7F0` / netral `#F4F6F8` dan surface `#F8FAFC`, dipadukan color-block hero sky `#AEE2FA`, ocean cerulean `#006BA0`, sky dome `#8CCBF0`/`#C6E8F8`, butter yellow `#FEE88C`, sage mint `#C6E8D6`, dan warm peach `#FED6B8` (tanpa Dark Slate di `/` maupun UI baru).
- **Sistem Tipografi 5 Font:** `Titan One` (`--font-titan`) untuk display headline/angka besar & `.kindy-outline-word`, `Fredoka` untuk judul kartu/widget, `Plus Jakarta Sans` untuk UI/nav/tombol/paragraf, `Caveat` (`--font-hand`) untuk eyebrow santai, dan `JetBrains Mono tabular-nums` untuk timer, counter, tanggal, OTP, dan nominal Rupiah.
- **Tactile Borders & Shadows:** Border `2px solid #0F2033` (`1.5px` di pill kecil) + solid drop shadow bawah (`0 3px 0 #0F2033` pill/tombol, `0 4px–6px 0 #0F2033` kartu/folder) dengan fisika tekan (`hover:-translate-y-0.5 active:translate-y-0.5`).
- **Motif & Komponen Khas Kindy:** Gunakan `StatDocumentFolder` untuk kartu ringkasan angka, `<MoodPeekMonster />` 2D bantet (bukan generate Stitch atau `.webp` di halaman publik/Auth) + `<KindySpeechBubble />`, `WaterBottleGraphic` slosh, `ActivityRingsCard`, `SpendingRingCard`, dan `SwipeNoteRow`.
- **Disiplin Ruang & Mobile-First:** Pastikan `390px` tidak overflow dan sticky navbar / bottom floating pill tidak bertabrakan dengan judul atau konten saat scroll.
- **WCAG 2.1 Wajib:** Warna mood/status tidak pernah berdiri sendiri (wajib ikon + label/aria-label), kontras teks normal ≥ 4,5:1, dan seluruh elemen interaktif memakai border tegas.

## 3. Aturan Implementasi Kode (Saat Menerjemahkan Desain Stitch / Merombak Fitur)
1. **Jangan salin mentah HTML/CSS export Stitch.** Terjemahkan komposisi ke komponen React asli di `src/components/*` dengan token warna & font Kindy v4.0 (`src/app/globals.css` & `layout.tsx`).
2. **Audit Visual Sebelum Selesai:** Cek ulang apakah ada warna hardcoded `#fff`/`#000`, overflow pada lengkungan kubah/kurva, tab ear folder yang menyisakan garis subpixel, atau slider/swipe gesture yang bentrok.
3. **Verifikasi Wajib:** Jalankan `npx tsc --noEmit`, `npx eslint` pada file tersentuh, dan `npm run build` bebas error & warning.
