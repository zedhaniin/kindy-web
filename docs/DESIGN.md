# Kindy (`kindy-web`) — Canonical Design System (`docs/DESIGN.md`)

> **Versi:** 3.1 (Soft Neo-Brutalism × 2D Waving Monster Remake)  
> **Menggantikan:** `stitch-env/DESIGN.md` (v1.0) & root `DESIGN.md` (v2.0)  
> **Selaras Dengan:** `docs/PRD.md`, `docs/CONTEXT.md`, `src/app/globals.css`, dan `src/app/layout.tsx`  
> **Target:** Pelajar & Remaja (±13–22 tahun) · *Personal Life & Wellness Companion*  
> **Bahasa UI:** Label navigasi utama istilah Inggris singkat (`Home`, `Calendar`, `Task`, `Focus`, `Notes`, `Wellness`, `Wallet`); seluruh isi, sapaan, form, dan afirmasi maskot menggunakan Bahasa Indonesia kasual yang hangat dan non-judgmental.

---

## 1. Jiwa Produk & Aturan Non-Negotiable

1. **Zero Guilt / Bebas Tekanan:** Dilarang menampilkan teks hukuman (*"terlambat!"*, *"streak putus!"*, *"gagal"*). Keterlambatan selalu memakai nada lembut (*"Masih bisa dilanjut pelan-pelan"*).
2. **100% Privat & Anti-FOMO:** Tidak ada feed publik, leaderboard, likes, gacha card, atau AI chatbot di ruang catatan pribadi.
3. **Validasi Dulu, Baru Tenangkan:** Saat emosi negatif dipilih di Check-In, maskot memvalidasi emosi (*facial mirroring*), lalu kembali menenangkan di `/home` dengan glow penenang.
4. **Aksesibilitas WCAG 2.1 Wajib:**
   - **1.4.1 Use of Color:** Warna mood/status tidak pernah berdiri sendiri; wajib disertai ikon dan label/aria-label.
   - **1.4.3 Contrast:** Kontras teks normal ≥ 4,5:1.
   - **1.4.11 Non-Text Contrast:** Elemen interaktif wajib memiliki border tegas minimal 1px (`2px solid var(--border-ui)` di gaya Soft Neo-Brutalism, kontras ≥ 3,0:1), tidak hanya mengandalkan bayangan.
   - **2.3.3 Motion:** Hormati `prefers-reduced-motion: reduce`; animasi hanya memakai properti compositor (`transform`, `opacity`).

---

## 2. Aturan Estetika: Soft Neo-Brutalism (Tactile, Airy & Playful)

- **Porsi Visual 80 / 15 / 5:**
  - ~80% kanvas netral tenang (`--bg-base` bertekstur dot-grid halus `22px` `.neo-dots` & `--bg-surface`)
  - ~15% warna identitas brand (`#006BA0` / `#0F2033` di Light; `#64B8E8` di Dark Slate)
  - ~5% aksen mood adaptif, badge, dan titik indikator kalender
- **Border & Shadow Soft Neo-Brutalist:**
  - Border tegas tapi hangat: `2px solid var(--border-ui)` (`#1F354D` Light / `#6E97B8` Dark Slate — kontras ≥ 3:1 sesuai WCAG 1.4.11, bukan hitam pekat `#000000`).
  - Bayangan *hard offset* halus (`4px 5px 0px var(--neo-shadow)` untuk kartu, `3px 4px 0px var(--neo-shadow)` untuk tombol) dengan fisika tekan (`hover: translate(-1.5px, -1.5px)`, `active: translate(2px, 2px)`).
- **Larangan Warna Keras:**
  - **DILARANG** memakai latar putih murni `#FFFFFF` atau hitam pekat `#000000` / `#07040B`.
  - **DILARANG** memakai gradien ungu–pink–biru atau latar neon lime penuh layar.
  - **DILARANG** memakai merah terang (seperti `#CE3A2C` / `#EF4444`) untuk panel Register atau badge harian.
  - **DILARANG** memakai *green-yellow* (kuning-kehijauan keruh).

---

## 3. Token Warna & Tipografi (`src/app/globals.css`)

### 3.1 Light Mode (Default)
| Token | Nilai | Peran |
| :--- | :--- | :--- |
| `--bg-base` | `#F4F6F8` | Kanvas utama aplikasi + halftone dot-grid `22px` |
| `--bg-surface` | `#F8FAFC` | Permukaan kartu `.bento-card`, sidebar, dock, modal |
| `--bg-sunken` | `#E4ECF4` | Wadah cekung `.bento-sunken`, track progress, groove jam |
| `--border-ui` | `#1F354D` | Border `2px` kartu & elemen interaktif (WCAG 1.4.11 ≥ 3:1) |
| `--border-soft` | `rgba(15, 32, 51, 0.22)` | Divider & border elemen sekunder/non-interaktif |
| `--text-primary` | `#0F2033` | Teks utama, outline maskot & tombol gelap |
| `--text-secondary` | `#3C5269` | Teks sekunder, subjudul, metadata |
| `--brand-primary` | `#006BA0` | Aksi utama, item navigasi aktif, ring fokus, latar logo |
| `--brand-on-primary` | `#F8FAFC` | Teks di atas `--brand-primary` |
| `--brand-pastel` | `#C6E8F8` | Highlight pastel, pill aktif |
| `--accent-butter` | `#FEE88C` | Aksen hangat lembut (teks `--accent-butter-text: #805B00`) |
| `--neo-shadow` | `rgba(15, 32, 51, 0.16)` | Bayangan *hard offset* utama (`--neo-shadow-strong: 0.22`) |
| `--neo-dot` | `rgba(15, 32, 51, 0.085)` | Warna titik dot-grid latar |

### 3.2 Dark Slate Mode (`.dark`)
| Token | Nilai | Peran |
| :--- | :--- | :--- |
| `--bg-base` | `#121E2B` | Kanvas gelap utama (*Dark Slate*, bukan hitam pekat) |
| `--bg-surface` | `#17293B` | Permukaan kartu & navigasi |
| `--bg-sunken` | `#0F2033` | Wadah cekung & groove |
| `--border-ui` | `#6E97B8` | Border `2px` elemen interaktif |
| `--border-soft` | `rgba(160, 184, 203, 0.28)` | Divider & border kartu sekunder |
| `--text-primary` | `#E8EEF4` | Teks utama |
| `--text-secondary` | `#A0B8CB` | Teks sekunder |
| `--brand-primary` | `#64B8E8` | Aksi utama & navigasi aktif |
| `--brand-on-primary` | `#0F2033` | Teks di atas `--brand-primary` |
| `--neo-shadow` | `rgba(5, 11, 18, 0.62)` | Bayangan *hard offset* mode gelap |
| `--neo-dot` | `rgba(160, 184, 203, 0.11)` | Warna titik dot-grid mode gelap |

### 3.3 Panel Auth, Semantik Wallet & 7 Mood Tokens
- **Auth Split Panels:** Login (`--auth-login-panel: #006BA0`, teks `#F8FAFC`) · Register (`--auth-register-panel: #C6E8D6` Sage Mint tenang, teks `#0F2033`).
- **Wallet Semantic:** Income (`#206B47` / dark `#9CD4B8`), Expense (`#942929` / dark `#F6C6C6`), Transfer (`#006BA0` / dark `#8CCBF0`).
- **7 Mood Tokens (`happy`, `calm`, `energized`, `neutral`, `sad`, `anxious`, `angry`):**
  - `happy` (`#FEE88C` / `#805B00`), `calm` (`#C6E8D6` / `#206B47`), `energized` (`#FED6B8` / `#94471E`), `neutral` (`#E2E8F0` / `#334155`), `sad` (`#D6E2EE` / `#3B5B80`), `anxious` (`#E2D6EE` / `#5B4076`), `angry` (`#F6C6C6` / `#942929`).
  - Pada mood negatif (`sad`, `anxious`, `angry`), *ambient glow* Beranda bergeser ke nada penenang (`#C6E8F8` / `#C6E8D6`).

### 3.4 Tipografi & Elevasi Soft Neo-Brutalism
- **UI & Display:** `Plus Jakarta Sans` (`--font-jakarta`)
- **Angka & Timer:** `JetBrains Mono` (`--font-jetbrains-mono`) wajib `tabular-nums` untuk jam timer, tanggal kalender, slot OTP, counter FAQ, dan nominal Rupiah Wallet.
- **Tactile Offset Shadows:**
  - `.bento-card` / `--shadow-neu-up`: `border: 2px solid var(--border-ui); box-shadow: 4px 5px 0px var(--neo-shadow);`
  - `.bento-sunken` / `--shadow-neu-down`: `border: 1.5px solid var(--border-ui); box-shadow: inset 2px 2px 0px rgba(15, 32, 51, 0.12);`
  - `.bento-interactive`: border `2px solid var(--border-ui)`, shadow `3px 4px 0px var(--neo-shadow)`, terangkat `(-1.5px, -1.5px)` saat hover, dan turun `(2px, 2px)` saat ditekan (`active`).

---

## 4. Sistem Maskot & Logo 2D (`Friendly Little Monster`)

- **Logo Resmi 2D (`public/images/kindy-logo.svg` & `KindyLogo` / `KindyBrandMark`):**
  Monster biru 2D datar ber-outline `#0F2033` dalam pose **melambai menyapa** (badan `#8CCBF0`, jambul `M` di puncak kepala, ombak poni & perut `#C6E8F8`, 2 tanduk `#FEE88C`, tangan kiri terangkat + 2 garis gerak melengkung `#C6E8F8`, alis melengkung ramah, mata oval `#0F2033` + titik kilau, pipi lembut, senyum `ω`) di dalam lingkaran biru `#006BA0` + wordmark lowercase `kindy` (`Plus Jakarta Sans`).
- **Aturan Area Publik & Auth:**
  Landing Page (`/`) dan seluruh halaman Auth (`/login`, `/register`, `/verify-otp`, `/forgot-password`) **wajib memakai ilustrasi monster 2D SVG** (`KindyLogo`, `<MoodPeekMonster />`, `<KindySpeechBubble />`, `PloppBackdropShapes`) — tidak memakai gambar 3D `.webp`.
- **Aset Statis Dalam Aplikasi (`public/mascot/monster/`):** `hero.webp`, `wave.webp`, `peek.webp`, `comfort.webp`, `celebrate.webp` (dibungkus `<Mascot />`) dipakai di ruang terautentikasi (`/home`, onboarding, banner afirmasi).
- **Komponen SVG Interaktif (`<MoodPeekMonster />` & `<KindySpeechBubble />`):**
  - Mendukung 7 warna/ekspresi mood, mode `outlined`, `ledgePaws`, serta pose `waving` (`waveArcColor="#006BA0"` di latar pastel terang, `#C6E8F8` di panel biru `#006BA0`).
  - `<KindySpeechBubble />` menyediakan bubble chat berbingkai `2px` `--border-ui` dengan ekor panah menunjuk ke kepala Kindy.

---

## 5. Arsitektur Halaman, Navigasi & Komponen Kunci

### 5.1 Landing Page (`/`) — Alur Urutan Resmi
1. **Floating Navbar (`LandingNavbar`):** Logo 2D `kindy`, tautan (`Tentang`, `Demonstrasi`, `Privasi`, `FAQ`), toggle tema Light/Dark Slate, dan tombol `Masuk` + `Mulai Gratis` (atau `Buka Home`).
2. **Plopp Hero (`LandingHero`):** Kartu utama Soft Neo-Brutalist berisi badge privasi, headline *"Satu ruang tenang buat nemenin keseharianmu."*, CTA, dan maskot biru 2D melambai berukuran besar (`~345px` desktop) yang nongol langsung dari tepi bawah card utama + `KindySpeechBubble` (tanpa kotak mood tester di Hero).
3. **Profil & Cara Kerja (`LandingAboutSections`):** 3 langkah ritme 30–90 detik (`#cara-kerja`) dan 3 Prinsip Aman (`#privasi`: `100% Privat`, `Zero-Guilt`, `Tanpa Diagnosis`).
4. **Demonstrasi Fitur Interaktif (`LandingFeatureBento` `#fitur`):** 6 kartu demo client-only — Mood Check-In 7 Emosi + preview kalender 7 hari WCAG 1.4.1, Focus Timer dial mini, Task checklist, Wellness Botol Air SVG, **Notes Pribadi** (murni catatan + blur preview, tanpa prompt), dan Wallet Pribadi (2 kantong + privacy eye toggle).
5. **Panel Register Penutup (`LandingClosingAndFaq`):** Panel ajakan daftar gaya Plopp dengan monster biru 2D melambai + bubble *"Aku tungguin di dalam ya!"*.
6. **Master–Detail FAQ (`#faq`) & Bento Footer:**
   - **Desktop:** 2 kolom (daftar pertanyaan di kiri dengan highlight + panah `→`, kartu jawaban di kanan dengan metadata kategori/tanggal + widget 1-klik **"Apakah jawaban ini membantu?"** `Ya` / `Tidak` tanpa profil developer, mencatat agregat anonim ke `POST /api/faq-feedback`).
   - **Mobile:** Accordion ringkas dengan widget feedback yang sama.
   - **Footer:** Bento card 3 kolom (Ringkasan brand + badge, tautan Jelajahi, aksi akun, & copyright).

### 5.2 Auth Flow (`/login`, `/register`, `/verify-otp`, `/forgot-password`)
- Wrapper terpadu (`AuthSplitShell` untuk Login/Register, `AuthFlowShell` untuk OTP/Lupa Password) dengan `"← Kembali ke Beranda"` menyatu di kartu, tombol switch bersih tanpa glow kabur, panel sage `/register` bersih tanpa trust chips tambahan, indikator syarat password inline, Google OAuth border `2px` konsisten, `CodeSlots` 6 kotak `tabular-nums`, dan step indicator 2 tahap pada reset password.

### 5.3 Ruang Dalam Aplikasi (`AppShell`)
- **Desktop (`≥ lg`):** Collapsible Left Sidebar (`240px` ↔ `72px`): `Home` · `Calendar`, `Task`, `Focus`, `Notes` · `Wellness`, `Wallet` · `Account Settings`.
- **Mobile (`< lg`):** Floating Dock 5 slot lega (`Home`, `Task`, `Focus`, `Notes`, `Menu`) + Neo-Bento Bottom Sheet (`Calendar`, `Wellness`, `Wallet`, `Account Settings`).
- **Pola Komponen Utama:**
  - **Focus Session:** Concentric Soft Neo-Brutalist Clock Dial, Dedicated Web Worker (`250ms`), timer lintas rute (`FocusTimerProvider`), draggable Floating Pill (`FocusFloatingPill` mode Standar & Mini, tampil juga di `/focus`), Document/Canvas PiP full-bleed (`FocusPipProvider`), Screen Wake Lock, chime Web Audio, dan auto-transition istirahat.
  - **Notes (`/notes`):** Murni catatan bebas privat + folder kustom + pin + search + toggle sembunyikan cuplikan (tanpa Prompt Ringan dan tanpa upload PDF/scan).
  - **Wellness (`/wellness`):** Botol air SVG animasi klik-untuk-minum (`WaterBottleGraphic`), 4 habit harian + kustom + pengingat lembut.
  - **Wallet (`/wallet`):** Buku besar `BIGINT`, 4 kantong tabungan default, transfer internal dikecualikan dari laporan bulanan, dan privacy eye toggle (`Rp ••••••`).
