# Kindy (`kindy-web`) — Canonical Design System (`docs/DESIGN.md`)

> **Versi:** 4.0 (Playful Tactile Color-Block × Soft Neo-Brutalism — Selaras Landing Page `/`)  
> **Menggantikan:** `docs/DESIGN.md` (v3.1)  
> **Selaras Dengan:** Landing Page `/`, `src/app/globals.css`, `src/app/layout.tsx`, dan `docs/CONTEXT.md`  
> **Target:** Pelajar & Remaja (±13–22 tahun) · *Teman Harian & Habit Companion yang Nyaman dan Seru*  
> **Bahasa UI:** Label navigasi utama istilah Inggris singkat (`Home`, `Calendar`, `Task`, `Focus`, `Notes`, `Wellness`, `Wallet`); seluruh isi, sapaan, form, dan afirmasi maskot menggunakan Bahasa Indonesia kasual yang hangat, ceria, dan non-judgmental (*kamu / aku*).

---

## 1. Jiwa Produk & Aturan Non-Negotiable

1. **Teman Harian yang Seru & Bebas Tekanan (*Zero-Guilt*):** Posisikan Kindy sebagai teman kebiasaan harian yang hidup, santai, dan bikin semangat—bukan aplikasi klinis/medis yang muram atau kaku. Dilarang menampilkan hukuman (*"terlambat!"*, *"streak putus!"*, *"gagal"*); pakai copy suportif seperti *"Aman meski bolong"*, *"Lanjut lagi kapan pun kamu siap"*.
2. **100% Privat & Anti-FOMO:** Tidak ada feed publik, leaderboard, likes, iklan, atau AI chatbot/Prompt Ringan di ruang catatan (`Notes` murni catatan bebas + folder kustom + blur preview).
3. **Validasi Dulu, Baru Tenangkan:** Saat emosi dipilih, `<MoodPeekMonster />` mencerminkan ekspresi & memvalidasi perasaan secara hangat, lalu menjaga suasana hati di beranda agar tetap suportif.
4. **Aksesibilitas WCAG 2.1 Wajib:**
   - **1.4.1 Use of Color:** Warna mood/status tidak pernah berdiri sendiri; wajib disertai ikon dan label/aria-label.
   - **1.4.3 Contrast:** Kontras teks normal ≥ 4,5:1.
   - **1.4.11 Non-Text Contrast:** Elemen interaktif wajib memakai border tegas `2px` (`1.5px` pada pill kecil) dengan `#0F2033` (kontras ≥ 3,0:1), tidak hanya mengandalkan bayangan.
   - **2.3.3 Motion:** Seluruh animasi (`motion/react`, `gsap`, `lenis`, `requestAnimationFrame`) wajib menghormati `prefers-reduced-motion: reduce`.

---

## 2. Bahasa Visual: Playful Tactile Color-Block × Soft Neo-Brutalism

Desain baru Kindy memadukan blok warna cerah-tenang yang terkurasi, kartu super membulat berborder crisp navy `#0F2033`, bayangan padat bawah (*solid tactile drop shadow*), serta karakter maskot 2D bantet yang ekspresif.

- **Mode Utama — Light-Only Warm Oat Cream (`#FBF7F0`) di Seluruh Aplikasi (`ThemeProvider` & `globals.css`):**
  Seluruh landing, Auth, dan workspace dalam aplikasi memakai tema terang hangat (`#FBF7F0` Warm Oat Cream + permukaan `#F8FAFC` / kertas `#FFFDF8`) dengan toggle Dark Slate dinonaktifkan di `ThemeProvider` & `SettingsView` demi konsistensi visual dan kontras border `#0F2033` yang rapi.
- **Border & Bayangan Taktil (Fisika 2D → 3D):**
  - Border tegas hangat: `2px solid #0F2033` (`border-[1.5px]` pada pill kompak/sub-elemen), bukan hitam pekat `#000000`.
  - Bayangan solid taktil di bawah: kartu statis/panggung memakai `shadow-[0_4px_0_#0F2033]`–`shadow-[0_6px_0_#0F2033]` (`shadow-[0_22px_50px_-14px_rgba(15,32,51,0.45)]` untuk kartu carousel panggung).
  - **Tombol & Kartu Interaktif (`.bento-interactive`, `.kindy-pill-btn`):** Mulai datar **2D** saat diam (`translateY(0)`, tanpa bayangan), terangkat menjadi **3D depth** saat hover/fokus (`-translate-y-[3px]`, `0 4px`/`0 5px 0`), membal turun saat diklik (`translateY(1px)`), serta menggeser ikon ujung `2.5px` khusus tombol yang punya ikon pendamping (tanpa overlay warna tambahan).
  - **Input & Slot OTP (`.kindy-input`, `CodeSlots`):** Datar **2D** saat diam (`border-2 #0F2033`, tanpa bayangan), lalu terangkat dengan depth biru cerulean (`#006BA0`, `-translate-y-[2px]`, `0 3px 0 #006BA0`, tanpa double focus ring) saat diklik/fokus.
- **Komponen Khas Kindy v4.0:**
  - **Document Folder Cards (`src/components/ui/DocumentFolderCard.tsx`):** Cangkang folder berwarna tegas (`#006BA0`, `#D99B00`, `#206B47`, `#94471E`, `#942929`) dengan lembar kertas `#FFFDF8` mengintip di belakang, tab telinga kiri melengkung S-curve berisi ikon persegi, dan angka/judul besar langsung di permukaan flap pastel tanpa kotak bersarang di dalamnya (*no box-soup*) — dipakai di Landing stats, ringkasan `/home`, serta ringkasan saldo `/wallet`.
  - **Kalender Mood Kotak Warna & Ekspresi (`HomeDashboard` & `CalendarWorkspace`):** Tiap kotak tanggal berubah warna pastel sesuai 7 mood Kindy dan menampilkan ekspresi wajah 2D `<MoodPeekMonster />` di tengah kotak (tetap disertai `aria-label` untuk WCAG).
  - **Pet Streak Stage & Lemari Pet (`/home` & `/pet` — `PetStreakStage`, `PetWardrobeWorkspace`):** Kartu beranda menampilkan ringkasan Pet (`nama + rename`, streak, sapaan, tombol `Lemari [Pet]`, XP/Level) memakai `.webp` (`<Mascot />`), sedangkan halaman khusus `/pet` menghadirkan panggung langit/bukit berpanorama dengan kartu Streak berbentuk kalender, **Bekal** (`Camilan`/`Minuman +15 XP`) di sisi kanan, serta switcher **Misi Harian** (5 quest) ↔ **Wardrobe** drag-and-drop (*auto-snap* slot kepala/leher tiap kelipatan 5 level).
  - **Navigasi Mobile (`AppShell`):** Topbar sticky pill ringan 1 baris (`#FFFDF8` di atas kanvas `#FBF7F0/85`, berisi Avatar + `@username`, Bell, dan Settings) + floating 5-slot dock di bawah (`Home`, `Task`, medali tengah `Kindy` → `/pet`, `Focus`, dan `Menu` sheet).
  - **Fan Cards (`LandingHero`):** Tumpukan 3 kartu perkenalan dengan titik poros bawah (`50% 100%`) yang mengipas terbuka otomatis atau saat di-hover dan memantul lembut saat diklik.
  - **Cover-Flow Liquid Carousel (`LandingFeatureBento`):** Kartu aktif dikelilingi kartu samping bergaya dek koleksi (`scale: 0.86`, miring `±3.5°`) dengan navigasi tombol panah `←`/`→` (bebas swipe-hijack agar slider & swipe-row di dalam kartu aman) plus efek sapuan kilau likuid SVG (`feTurbulence` + `feDisplacementMap`).
  - **Giant Mascot Dome (`#cerita` & Closing Footer):** Kubah lengkung lebar (`rounded-t-[50%_170px] sm:rounded-t-[50%_230px]`) menampilkan wajah raksasa Kindy (`tanduk kuning + mata oval + senyum ω`) dan floating pills yang bergerak lembut.
- **Larangan Warna Keras:**
  - **DILARANG** memakai `#FFFFFF` murni, `#000000` / `#07040B` pekat, gradien ungu–pink–biru AI, neon lime, violet/indigo dominan, atau merah terang (`#EF4444` / `#CE3A2C`).

---

## 3. Palet Warna & Tipografi (`src/app/globals.css` & `src/app/layout.tsx`)

### 3.1 Palet Utama & Color-Blocking (`Palet 1`)
| Peran | Hex | Dipakai Untuk |
| :--- | :--- | :--- |
| **Warm Oat Cream** | `#FBF7F0` | Kanvas editorial hangat, latar pill lembut, base Landing Page |
| **Crisp Surface / Off-White** | `#F8FAFC` | Kartu konten utama, speech bubble, input, pill kontrol |
| **Neutral App Canvas / Sunken** | `#F4F6F8` / `#E4ECF4` | Kanvas dasar workspace dalam app / rel slider cekung |
| **Primary Navy Ink & Border** | `#0F2033` | Teks utama, outline `2px`, shadow solid, latar gelap Wallet |
| **Secondary Ink** | `#3C5269` | Teks deskripsi & metadata |
| **Hero Sky Blue** | `#AEE2FA` / `#E4F5FE` | Latar Hero atas & kotak ilustrasi ringan |
| **Ocean Cerulean** | `#006BA0` | Band Carousel, aksi primer, tombol fokus, cangkang folder fitur |
| **Mascot Dome Sky** | `#8CCBF0` / `#C6E8F8` | Badan maskot Kindy, kubah raksasa, flap folder fitur, tag hidrasi |
| **Butter Yellow** | `#FEE88C` (`#D99B00` back) | Intro curtain, band penutup, tanduk Kindy, CTA cerah, flap folder mood |
| **Sage Mint** | `#C6E8D6` (`#206B47` ink/back) | Panel Register, Task/Habit selesai, folder Gratis, indikator aman |
| **Warm Peach** | `#FED6B8` (`#94471E` ink) | Notes Bebas, Habit energik, highlight hangat |
| **Muted Coral** | `#F6C6C6` (`#942929` ink) | Mood Marah, aksi Hapus (`SwipeNoteRow`), pengeluaran Wallet |

### 3.2 7 Mood Tokens (`src/lib/moods.ts` & `globals.css`)
- `happy` (`#FEE88C` / `#805B00`), `calm` (`#C6E8D6` / `#206B47`), `energized` (`#FED6B8` / `#94471E`), `neutral` (`#E2E8F0` / `#334155`), `sad` (`#D6E2EE` / `#3B5B80`), `anxious` (`#E2D6EE` / `#5B4076`), `angry` (`#F6C6C6` / `#942929`).

### 3.3 Sistem 5 Font (`src/app/layout.tsx`)
| Token CSS | Font | Penggunaan |
| :--- | :--- | :--- |
| `--font-titan` | **Titan One** (`400`) | Headline besar hero/section, judul fitur carousel, angka & judul folder besar, kata outline `.kindy-outline-word` |
| `--font-fredoka` | **Fredoka** (`500`–`700`) | Judul di dalam kartu, nama widget, subjudul FAQ |
| `--font-jakarta` | **Plus Jakarta Sans** (`400`–`800`) | Seluruh UI, tombol, form, pill navigasi, paragraf bacaan |
| `--font-caveat` (`--font-hand`) | **Caveat** (`500`–`700`) | *Eyebrow whisper* kasual-hangat (*"kenalin kindy"*, catatan tangan) |
| `--font-jetbrains-mono` | **JetBrains Mono** | Wajib `tabular-nums` untuk timer fokus, `1/7`, `01/07`, tanggal, kode OTP, dan nominal Rupiah |

---

## 4. Sistem Maskot & Micro-Interaction Komponen

- **Maskot 2D Utama (`<MoodPeekMonster />` & `<KindyBrandMark />`):**
  Monster mochi bantet berwarna biru langit (`#8CCBF0`), perut & jambul `M` `#C6E8F8`, dua tanduk `#FEE88C`, outline `#0F2033`, tersedia mode `outlined`, `waving` (`waveArcColor`), `cheering`, `sitting`, `ledgePaws`, dan `glanceX`. Wajib dipakai di Landing Page, Auth, Onboarding, Check-In, Mini/Full Calendar, Modal Napas, serta empty-state/toast di `Task`, `Notes`, `Focus`, dan `Wellness`. *(Maskot statis 3D `.webp` `<Mascot />` hanya dipertahankan khusus pada Pet Streak `/home`.)*
- **Pola Komponen Interaktif Standar (Sudah Teruji di `/` dan App):**
  1. **Wellness Botol Minum (`WaterBottleGraphic`):** Siluet botol Kindy diisi simulasi fisika cairan 1D (*slosh*, meniskus, gelembung naik via `requestAnimationFrame`), mendukung tap `+1` maupun drag vertikal/keyboard.
  2. **Wellness Activity Rings (`ActivityRingsCard`):** Cincin progres SVG konsentris ala *Apple Activity Card* (`#006BA0`, `#18864D`, `#D97706`) yang merespons progres hidrasi, makan, tidur, dan gerak.
  3. **Wallet Ring (`SpendingRingCard`):** Cincin segmen berpegas redaman (*KokonutUI Spending Ring*) yang bisa diputar dengan pointer/keyboard + tetap mematuhi `hideAmounts` (`Rp ••••••`).
  4. **Notes Swipe Row (`SwipeNoteRow`):** Baris catatan geser kiri untuk `Sematkan` / `Hapus` dan geser kanan untuk cepat `Edit` (*ReactBits SwipeRow*), tetap menyediakan tombol klik untuk desktop.
  5. **Mood Slider (`LandingFeatureBento`):** Track pill sejajar 1:1 dengan 7 ikon di bawahnya (`px-[7.1428%]` stop grid), thumb pegas berisi ikon aktif, dan gelombang `clip-path` berlapis (*layered ripples*) tanpa remount SVG maskot.

---

## 5. Peta Arsitektur Halaman (Status Selaras v4.0)

- **Landing Page (`/`):** Menggunakan **v4.0 penuh** (Intro Curtain terpusat melambai + `INTRO_HOLD_MS` → Navbar collapse ke logo tengah saat scroll → Hero Fan Cards `01–03` → Cover-Flow Liquid Carousel 7 fitur → Chunky Sky-Blue Dome → Editorial `ENTENG` + 3 `DocumentFolderCard` → Master–Detail FAQ + `/api/faq-feedback` → Giant Butter Smile Dome Footer + morphing `"Kembali ke atas ↑"` pill, ditenagai `Lenis` + `GSAP ScrollTrigger`).
- **Auth, Preloader & Onboarding (`/login`, `/register`, `/verify-otp`, `/forgot-password`, `/onboarding`):** Diselaraskan ke kanvas `#FBF7F0`, border `#0F2033`, tombol `.kindy-pill-btn`, `CodeSlots`, serta 2D `<MoodPeekMonster />` di seluruh slide & modal.
- **Ruang Dalam App (`AppShell`: `/home`, `/pet`, `/check-in`, `/task`, `/calendar`, `/focus`, `/notes`, `/wellness`, `/wallet`, `/settings`):** Seluruh workspace memakai kanvas `#FBF7F0` Light-Only, header `KindyPageHeader` (`Caveat` + `Titan One`), skeleton shimmer (`KindySkeleton`), sidebar pill desktop / topbar pill + 5-slot floating dock mobile, Lonceng Notifikasi Global, serta komponen khas Kindy (`DocumentFolderCard`, `PetStreakStage`, `PetWardrobeWorkspace`, Spring Mood Slider, `WaterBottleGraphic`, `ActivityRingsCard`, `SpendingRingCard`, `SwipeNoteRow`, Kalender Mood kotak warna + wajah 2D, dan Focus alarm berulang).
