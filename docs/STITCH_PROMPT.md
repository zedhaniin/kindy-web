# Stitch AI & Gemini Design Prompts — Kindy (`kindy-web` Remake)

Gunakan prompt di bawah ini saat membuat atau mengeksplorasi screen baru untuk Kindy di **Stitch AI** maupun saat diskusi UI di **Gemini Chat** agar selaras dengan `docs/DESIGN.md` (v3.1) dan `docs/PRD.md`.

---

## 1. Additional Instructions (Paste ke Stitch AI)

```text
Follow docs/DESIGN.md (v3.1) strictly: Soft Neo-Brutalism (tactile, airy, playful—never harsh thick pitch-black boxes, never flat boring neumorphism).
- Canvas & Surfaces: Light canvas (#F4F6F8) with 22px halftone dot grid (.neo-dots), elevated cards (#F8FAFC), sunken wells (#E4ECF4). Also support Dark Slate (#121E2B base, #17293B surface, #0F2033 sunken).
- Strict Color Rules: NEVER use pure white (#FFFFFF), pure black (#000000 / #07040B), purple-pink-blue gradients, harsh bright red (#EF4444 / #CE3A2C) on Register/badges, or lime-yellow/violet accents. Keep 80% neutral canvas / 15% calm ocean blue (#006BA0 / #0F2033, Dark #64B8E8) / 5% adaptive mood pastel & butter (#FEE88C).
- Borders & Shadows: Crisp 2px solid borders (#1F354D light / #6E97B8 dark, WCAG 1.4.11 >= 3:1) and tactile hard-offset shadows (4px 5px 0px for cards, 3px 4px 0px for buttons) with physical press physics (hover -1.5px, active +2px).
- Playful Maker Touches: Tilted butter-yellow (#FEE88C, -1deg, 2px border) keyword highlight pills, distinct pastel step badges with micro-tilt (+/-1deg straightening on hover, disabled under prefers-reduced-motion), optional thin navy line doodles for internal concepts, and 2D mascot illustrations peeking cleanly past card edges.
- Typography: Plus Jakarta Sans for UI & headings + JetBrains Mono (tabular-nums) for timers, counters, dates, OTP slots, and Rupiah currency.
- Language: Short English navigation labels (Home, Calendar, Task, Focus, Notes, Wellness, Wallet) and warm, casual Indonesian (kamu/aku, zero-guilt copy) for all content, forms, and speech bubbles.
- Mascot: 2D Friendly Little Monster (plush mochi sky-blue #8CCBF0 body, #C6E8F8 wave hair & belly, two blunt butter-yellow #FEE88C horns, navy #0F2033 outline & eyes—no claws or fangs). Never use 3D .webp on Landing or Auth pages.
```

---

## 2. Prompt Template per Layar Utama

### A0. Landing Page (`/`) — Plopp Hero + Bento Interaktif + Master-Detail FAQ Card
> Desain landing page Kindy (`#F4F6F8` Light / `#121E2B` Dark Slate) bergaya Soft Neo-Brutalism (`2px solid #1F354D` border, shadow `4px 5px 0px`, halftone dot grid `22px`). Navbar sticky terbungkus area atas translucent (`backdrop-blur-sm`) berisi logo 2D monster melambai di lingkaran `#006BA0` + wordmark `kindy`, tautan (`Tentang`, `Demonstrasi`, `Privasi`, `FAQ`), toggle tema, dan tombol `Masuk` + `Mulai Gratis`.
> Di Hero gaya Plopp (`bento-card` rounded-[28px]), tampilkan badge privasi, headline `"Satu ruang tenang buat nemenin keseharianmu."` dengan kata `"tenang"` dibungkus pill kuning mentega `#FEE88C` miring `-1deg`, CTA utama, serta maskot biru 2D melambai berukuran besar yang nongol langsung dari tepi bawah kartu utama ditemani `KindySpeechBubble` (tanpa kotak mood tester di Hero, tanpa dekorasi bintang/panah melayang).
> Lanjutkan dengan:
> 1) Seksi Profil & Cara Kerja (3 kartu langkah `01–03` dengan warna badge berbeda `--accent-butter`, `--brand-pastel`, `--mood-calm-bg` dan rotasi mikro `±1deg` yang lurus saat hover) + 3 Prinsip Aman (`100% Privat`, `Zero-Guilt`, `Tanpa Diagnosis`) berbentuk strip horizontal ringkas beraksen strip pastel kiri.
> 2) Demonstrasi 6 Kartu Bento Interaktif: Mood Check-In 7 Emosi (grid 4+3 di desktop + preview kalender 7 hari WCAG 1.4.1), Focus Timer dial dengan groove cekung & SVG progress ring `tabular-nums`, Task checklist, Wellness Botol Air SVG + progres `%`, Notes Pribadi (murni catatan bebas + toggle `Sembunyikan`, **tanpa prompt**), dan Wallet Pribadi (2 kantong + privacy eye toggle). Di baris 2 (`Task`, `Wellness`, `Notes`), sejajarkan baseline footer bawah ketiga kartu.
> 3) Panel Register Penutup (`"Siap punya ruang tenangmu sendiri hari ini?"` dengan highlight `#FEE88C` di `"ruang tenangmu"` + maskot 2D melambai besar).
> 4) Seksi Master–Detail FAQ terbungkus penuh dalam **1 `bento-card` terpadu** (daftar pertanyaan kiri + panah `→`, kartu jawaban kanan tanpa profil developer + widget 1-klik `"Apakah jawaban ini membantu?"` `Ya`/`Tidak`), diikuti Bento Footer 3 kolom.

### A. Auth Flow (`/login`, `/register`, `/verify-otp`, `/forgot-password`)
> Desain alur autentikasi Kindy memakai Soft Neo-Brutalism shell konsisten (`AuthSplitShell` & `AuthFlowShell`, `#F4F6F8` canvas dot-grid, `#F8FAFC` form, tanpa `#FFFFFF`/`#000000` murni dan tanpa merah terang). Di Desktop, split-card dengan tirai melengkung yang ter-clip rapi (`overflow-hidden` sejajar `rounded-[28px]`): panel Login biru tenang (`#006BA0`) dan panel Register Sage Mint tenang (`#C6E8D6`) berisi `KindySpeechBubble` di atas `<MoodPeekMonster />` 2D SVG (jaga panel Sage tetap bersih tanpa badge/trust chips berlebihan). Link `"← Kembali ke Beranda"` menyatu di header kartu; link switch duplikat di bawah submit hanya tampil di mobile (`lg:hidden`). Pastikan input Email tidak memakai `autoFocus` agar placeholder tidak berdempetan dengan kursor, tombol Google memiliki border `2px` konsisten, sertakan syarat password inline, `CodeSlots` 6 kotak `JetBrains Mono tabular-nums`, dan step indicator 2 tahap pada reset password.

### B. Onboarding (`/onboarding` — 4 Slide) & Mood Check-In (`/check-in`)
> - **Onboarding (`/onboarding`):** Carousel 4 slide penuh (`100vh`) bergaya Soft Neo-Brutalism (`2px #1F354D`, `4px 5px 0px`), progress bar pill di atas + tombol `Lewati`, kartu cerita hangat (`KENALAN DULU`, `CEK PERASAAN`, `TANPA TEKANAN`, `LANGKAH KECIL`) dengan ilustrasi Friendly Little Monster 2D (`<MoodPeekMonster />` berpose `waving` / `outlined`), indikator slide pill, dan tombol lanjut taktil.
> - **Mood Check-In (`/check-in`):** Selector 7 emosi (`Bahagia`, `Tenang`, `Bersemangat`, `Biasa Saja`, `Sedih`, `Cemas`, `Marah`) wajib ikon + label (WCAG 1.4.1) dalam kartu Soft Neo-Brutalist `2px`, tag konteks opsional + catatan singkat, dan `<MoodPeekMonster />` 2D SVG di tepi bawah dengan mata melirik mengikuti posisi opsi (`glanceX`) sambil memvalidasi perasaan sebelum beralih ke afirmasi penenang.

### C. Home Dashboard (`/home`)
> Desain dashboard utama Kindy dengan layout Neo-Bento Soft Neo-Brutalism (`#F4F6F8` dot-grid, kartu `#F8FAFC` `rounded-3xl`, border `2px solid #1F354D`, shadow `4px 5px 0px`). Header kiri menampilkan avatar bulat, sapaan waktu lokal (`Selamat Pagi/Siang/Sore/Malam`), dan `@username`; kanan menampilkan pill Streak, Lonceng Notifikasi, dan Settings. Kartu teratas adalah Pet Highlight Card menampilkan maskot Friendly Little Monster dengan *speech bubble* afirmasi, 2 metrik positif (`Fokus Hari Ini` & `Hidrasi`, tanpa bar Hunger/Happiness), serta tombol cepat `Ganti Mood` dan `Mulai Fokus`. Di bawahnya ada Mini Kalender dengan titik mood berwarna + ikon (WCAG 1.4.1) dan 4 bento preview (`Task`, `Focus`, `Wellness`, `Wallet` dengan privacy eye toggle). Navigasi desktop memakai sidebar kiri collapsible (7 menu); mobile memakai floating bottom dock 5 slot (`Home`, `Task`, `Focus`, `Notes`, `Menu`) + bottom sheet.

### D. Focus Session + Concentric Dial + Floating Pill (`/focus`)
> Desain halaman Focus Session Kindy bergaya Soft Neo-Brutalism (`2px solid #1F354D`, hard-offset shadow, groove cekung `#E4ECF4`). Fokus utama di kiri adalah jam timer lingkaran konsentris: ring luar berbingkai `2px`, alur progress melingkar cekung terisi arc progress SVG (`#006BA0` saat fokus, `#206B47` saat istirahat), dan angka tengah memakai `JetBrains Mono` (`tabular-nums`). Di pojok atas kartu ada tombol utility taktil (`Suara`, `Jaga Layar`, `PiP`). Di kanan ada pemilihan kategori, tautan tugas, durasi istirahat dengan toggle otomatis istirahat + tombol skip istirahat, dan riwayat sesi terbaru. Sertakan rancangan Floating Pill draggable versi Standar & Mini (tampil di semua tab termasuk `/focus`) serta jendela Document Picture-in-Picture (Standar & Mini full-bleed).

### E. Wellness & Interactive Water Bottle (`/wellness`)
> Desain halaman Wellness Kindy bertema Soft Neo-Brutalism. Kartu hero paling atas adalah Water Tracker Harian dengan ilustrasi botol minum kaca membulat (`WaterBottleGraphic`) berisi air biru gradasi (`#56B7EA` → `#006BA0`, berubah ke hijau sage `#49C580` → `#206B47` saat 100%) yang ketinggian air dan gelombangnya naik sesuai jumlah gelas, disertai counter `tabular-nums`, persentase progres, tombol `-` / `+1 Gelas`, dan input jam pengingat. Di bawahnya grid 2 kolom kartu habit (`Makan Teratur`, `Gerak / Olahraga`, `Tidur Cukup`, dan habit kustom) berbingkai `2px`.
