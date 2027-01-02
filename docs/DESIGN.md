# Kindy (`kindy-web`) — Canonical Design System (`docs/DESIGN.md`)

> **Versi:** 4.3 (*Playful Tactile Flat* — Formula **70 / 20 / 10**, Borderless Surface Cards, Clean Headers & Dopamine Accents Semantik)  
> **Menggantikan:** `docs/DESIGN.md` (v4.2)  
> **Acuan Utama:** `docs/DESIGN.md` (v4.3) bersama `docs/CONTEXT.md` merupakan acuan resmi terkini yang **mengesampingkan `docs/PRD.md` v1.0** apabila terdapat perbedaan desain, fitur, atau token.  
> **Selaras Dengan:** `src/app/globals.css`, `src/app/layout.tsx`, `src/components/brand/KindyMonster2DAssets.tsx`, `src/components/ui/`, dan `docs/CONTEXT.md`  
> **Target:** Pelajar & Remaja (±13–22 tahun) · *Teman Harian & Habit Companion yang Santai, Hangat, dan Suportif*  
> **Bahasa UI:** Label navigasi utama ringkas (`Home`, `Kamar Kindy`, `Calendar`, `Task`, `Focus`, `Notes`, `Wellness`, `Wallet`, `Account Settings`); seluruh copywriting, sapaan, form, dan dialog maskot memakai Bahasa Indonesia kasual yang santai, ramah, dan suportif (*kamu / aku*).

---

## 1. Jiwa Produk & Aturan Non-Negotiable

1. **Teman Harian yang Santai & Bebas Tekanan (*Zero-Guilt*):** Posisikan Kindy sebagai teman kebiasaan harian yang chill dan bikin nyaman—bukan aplikasi klinis yang kaku atau menekan. Hindari copy menghukum (*"terlambat!"*, *"gagal!"*); gunakan nada suportif seperti *"Aman meski bolong"*, *"Pelan-pelan aja"*.
2. **100% Privat & Anti-FOMO:** Tidak ada feed publik, leaderboard, likes, iklan, atau AI chatbot/Prompt Ringan di `Notes` (`Notes` murni catatan bebas + folder pastel + kartu catatan + mode privasi cuplikan).
3. **Validasi Dulu, Baru Tenangkan:** Saat mood dipilih, `<MoodPeekMonster />` menampilkan ekspresi 2D yang sesuai dan memberi ruang aman (termasuk akses latihan napas `BreathingModal` ketika mood berat).
4. **Mode Terang Wajib (*Light-Only*):** Seluruh aplikasi dikunci ke mode terang melalui `ThemeProvider` (`src/components/theme/ThemeProvider.tsx` memaksa `light` dan menghapus class `.dark`); spesifikasi tema gelap `.dark` di `docs/PRD.md` v1.0 **sudah tidak berlaku**.
5. **Aksesibilitas WCAG 2.1 Wajib:**
   - **1.4.1 Use of Color:** Warna mood/status tidak pernah berdiri sendiri; selalu dilengkapi ikon, angka, dan label/`aria-label`.
   - **1.4.3 Contrast:** Kontras teks normal wajib **>= 4,5:1** memakai tinta navy `#0F2033`, sekunder `#3C5269`, serta tinta semantik kontras tinggi (`#4A3200` di atas emas, `#114627` di atas mint lembut, `#6E2C0B` di atas peach, `#7F1D1D` di atas coral lembut).
   - **1.4.11 Non-Text Contrast:** Elemen interaktif wajib memiliki batas/lip tegas yang terbaca jelas di atas kanvas terang.
   - **2.3.3 Motion:** Seluruh animasi (`motion/react`, `gsap`, `lenis`, `requestAnimationFrame`, transisi tombol) menghormati `prefers-reduced-motion: reduce`.

---

## 2. Arsitektur Visual v4.3: Formula 70 / 20 / 10 & Pemisahan Lapisan

### 2.1 Landing Page (`/`) & Auth (`.kindy-light-lock`)
- **Gaya:** *Playful Color-Block × Soft Neo-Brutalism* pada kanvas `#F6F9FC` / `#FCFEFF` dengan dot-grid halus, Hero Cerulean Sky `#AEE2FA`, Ocean Cerulean `#006BA0`, Butter `#FEE88C`, serta border crisp navy `#0F2033` (`border-2`) + bayangan solid bawah.
- **Tombol & Input Publik (`.kindy-pill-btn`, `.kindy-input`, `CodeSlots`):** Datar 2D saat diam, naik 3D saat hover/fokus (`#0F2033` untuk tombol, `#006BA0` untuk input/OTP), dan membal saat ditekan.
- **Splash Intro (`/` & `/onboarding`):** Layar pembuka biru langit `#52B3EC` yang bersih tanpa strip dekoratif di atas kepala maskot—menampilkan `<KindyMonsterFace2D mood="smiling" />` dan wordmark `kindy`.

### 2.2 Ruang Kerja Dalam App (`.kindy-app` — v4.3 Playful Tactile Flat)
Ruang dalam app mengikuti formula proporsi visual **70 / 20 / 10**:
1. **70% Netral Bersih & Kontras Tonal:**
   - Kanvas `.kindy-app` diset ke cool-sky mist **`#D8E7F3`** (`--bg-base: #D8E7F3; background-image: none;`) agar kartu putih **`#FCFEFF`** langsung terbaca menonjol alami **tanpa border tebal**. Area *cozy sheet* khusus jurnal/Kamar Kindy memakai `--cozy-sheet: #EAE0CF` dan `--cozy-recess: #FAF6EE`.
   - **Kartu Pasif (`.kindy-surface-card` & `.duo-card` di dalam `.kindy-app`):** `#FCFEFF`, `border-radius: 1.5rem` (24px), `border: none`, serta soft base shadow `0 3px 0 rgba(15, 32, 51, 0.06)` (tanpa lip 4px).
   - **Daftar Terkelompok (`.kindy-grouped-list`):** Satu wrapper putih `#FCFEFF` borderless (`box-shadow: 0 3px 0 rgba(15, 32, 51, 0.06)`) yang menyatukan item list dengan pemisah internal **`1.5px solid #E6EEF5`**.
2. **20% Identitas Biru Kindy:**
   - Biru Kindy (`#006BA0`, `#52B3EC`, `#8CCBF0`, `#E1F3FE`) menjadi identitas merek, navigasi aktif/hover di sidebar, tombol utama `.duo-btn-primary`, angka keempat metrik di Home, serta kontrol kalender & fokus.
3. **10% Dopamine Accents Semantik (Terkonsep & Kontras Tinggi):**
   - **Butter Gold** (`#FFD84D` / border `.duo-btn-gold` `#E3B210` / lip `#C48E00` / `:root` soft `#FFF6CF` / ink `#4A3200`): XP, Level, Streak, reward quest, `.duo-btn-gold`, `.duo-btn-butter`.
   - **Fresh Mint** (`.duo-btn-mint` `#DCF5E5` / border `#167943` / lip `#0F5A31` / ink `#14532D`; `:root` `--accent-mint` `#35A062`, `--accent-mint-soft` `#D9F4E3`): Status selesai, misi tuntas, `.duo-btn-mint`.
   - **Warm Peach** (`.duo-btn-peach` `#FFEAD9` / border `#E0864B` / lip `#BE6830` / ink `#5C260B`): Tombol camilan *Susu Hangat* di tab Bekal & badge aksen hangat.
   - **Soft Coral** (`#FCEAEA` / border `.duo-btn-coral` `#DA5353` / lip `#B33838` / ink `#7F1D1D`; `:root` `--accent-coral` `#F06A6A`): Hati *Streak Freeze*, pengeluaran Wallet, peringatan, aksi hapus `.duo-btn-coral`.
   - **Lavender** (`#EFEBFF` / ink `#46329B` di `IconTile` & metrik `Tugas Aktif`): Aksen kategori tugas/jadwal.

### 2.3 Aturan Fisika Lip 3–4px, Header Bersih & Larangan Warna
- **Lip Bawah 3–4px Khusus Elemen Interaktif:** Hanya elemen interaktif (`.duo-card-active`, `.kindy-tile-press`, `.duo-btn-*`, `StickerBadge`, `KindySealBadge`, `.duo-input:focus`) yang memakai border `2px` + bibir bawah `3–4px` (*same-hue bottom lip*) dan membal `translateY(2px)` saat `:active`.
- **Header Workspace Bersih Tanpa Eyebrow Handwritten:** Judul halaman dalam app (`KindyPageHeader`, `CalendarWorkspace`, `MoodCheckInView`) langsung menampilkan judul `Fredoka` (`2xl/3xl`) + subjudul `Plus Jakarta Sans` + kontrol pill 1 baris (tanpa label tulisan tangan/eyebrow di atas judul; token `--font-hand` dipertahankan khusus untuk Landing Page `/`).
- **Larangan Warna Keras:** **DILARANG** memakai `#FFFFFF` murni, `#000000` pekat, atau gradien neon ungu–pink–biru.

---

## 3. Palet Warna & Sistem 5 Font (`globals.css` & `layout.tsx`)

### 3.1 Token CSS Inti v4.3
| Token / Peran | Nilai Hex | Dipakai Untuk |
| :--- | :--- | :--- |
| `--bg-base` (`.kindy-app`) | `#D8E7F3` | Kanvas utama ruang kerja dalam app (tanpa dot-grid) |
| `--bg-base` (Publik `:root`) | `#F6F9FC` | Kanvas Landing Page `/` & Auth |
| `--bg-surface` | `#FCFEFF` | Permukaan `.kindy-surface-card`, `.duo-card`, `.kindy-grouped-list`, sidebar |
| `--bg-sunken` | `#E4ECF4` | Permukaan cekung `.bento-sunken` & panel terdalam netral |
| `--cozy-sheet` / `--cozy-recess` | `#EAE0CF` / `#FAF6EE` | Sheet jurnal hangat di Kamar Kindy (`/pet`) & kartu koleksi/bekal |
| `--hairline-divider` | `#E6EEF5` | Pemisah internal `1.5px` di `.kindy-grouped-list` & pembatas sidebar |
| `--text-primary` / `--text-secondary` | `#0F2033` / `#3C5269` | Teks utama, tinta mata monster, metadata tanggal & waktu |
| `--brand-primary` | `#006BA0` (lip `#003B5A`) | Aksi utama (`.duo-btn-primary`), pill aktif, angka 4 metrik Home |
| `--accent-gold` / `soft` / `lip` / `ink` | `#FFD84D` / `#FFF6CF` / `#C99100` (`#C48E00` btn) / `#4A3200` | XP, Streak, Level, `.duo-btn-gold`, `.duo-btn-butter` |
| `--accent-mint` / `soft` / `lip` / `ink` | `#35A062` / `#D9F4E3` (`#DCF5E5` btn) / `#1D7F49` (`#0F5A31` btn) / `#114627` (`#14532D` btn) | Selesai, lulus, `.duo-btn-mint` |
| `.duo-btn-peach` *(tanpa CSS var `--accent-peach`)* | `#FFEAD9` (border `#E0864B`, lip `#BE6830`, ink `#5C260B`) | Tombol *Susu Hangat* (Bekal) & aksen peach interaktif |
| `--accent-coral` / `soft` / `lip` / `ink` | `#F06A6A` / `#FCEAEA` / `#B94444` (`#B33838` btn) / `#7F1D1D` | Hati freeze, peringatan, hapus, `.duo-btn-coral` |
| **7 Mood Tokens (`src/lib/moods.ts`)** | `#FEE88C`..`#F6C6C6` | Kotak kalender & ekspresi 7 mood (`happy` s/d `angry`) |

### 3.2 Tech Stack & Sistem 5 Font (`src/app/layout.tsx`)
- **Stack:** Next.js `16.5.0` (App Router, Turbopack), React `19.3.1`, Tailwind CSS `4.3.3`, `motion` `15`, `gsap` `3.15`, `lenis`, `lucide-react`, Drizzle ORM + TiDB MySQL 8.
- **5 Font:** `Titan One` (`--font-titan` — headline `/`, statistik angka besar), `Fredoka` (`--font-fredoka` — judul halaman & kartu), `Plus Jakarta Sans` (`--font-jakarta` — seluruh UI & body), `Caveat` (`--font-hand` — khusus Landing `/`), `JetBrains Mono` (`--font-mono` `tabular-nums` — timer, XP, angka tanggal, Rupiah, OTP).

---

## 4. Sistem Maskot Lineless 2D & Kamar Kindy

Seluruh maskot dan identitas brand memakai **Lineless Flat-2D Monster Kindy** (`KindyMonster2DAssets.tsx` & `MoodPeekMonster.tsx`) tanpa outline komik tebal:
- **Identitas & Logo (`KindyBrandMark.tsx`, `src/app/icon.png`):** Wajah Monster biru `#8CCBF0` dengan jambul 3-lobe, patch dahi lembut, tanduk tumpul kuning `#FEE88C`, dan pipi `#F4B48C`.
- **Ekspresi Mood (`MoodPeekMonster.tsx`):** Mendukung 7 mood + `sitting`, `waving`, `cheering`, `ledgePaws`, `glanceX`, dan `waveArcColor`.
- **Interactive Animated Rig (`/home` & `/pet` — `LittleMonsterRig.tsx`, `InteractivePetMonster.tsx`, `KindyRoomBackdrop.tsx`):**
  - Mendukung sentuh interaktif + reaksi suara (`monsterSound.ts`), animasi makan Biskuit Bintang, aksesori drag-and-drop 3 slot (`Kepala`, `Wajah`, `Leher`), kalender streak di dinding kamar, bar hati coral, dan 3 suasana kamar otomatis (Pagi, Sore, Malam).
  - **Home Bubble Chat Sementara (`PetStreakStage`):** Mengetuk Kindy memunculkan `<KindySpeechBubble variant="soft" />` di atas kepalanya selama `2,8` detik lalu menghilang otomatis ketika tidak disentuh lagi; tidak ada floating pill streak ganda atau tape dekoratif di tepi kartu.

---

## 5. Komponen UI & Konvensi Halaman Utama (`src/components/ui/` & Workspaces)

- **5 Primitif Baru v4.3 (`src/components/ui/`):**
  1. `CandyProgressBar.tsx` — bar membulat ber-kilau `.kindy-candy-shine`, animasi spring `motion/react` (aman `prefers-reduced-motion`), `tone: blue | gold | mint | coral`, `height`, `label`, `rewardSlot`.
  2. `KindySealBadge.tsx` — lencana stempel SVG **10 lengkungan** + lip bawah senada (`check`, `streak`, `level`, `custom`).
  3. `IconTile.tsx` — ubin ikon squircle `rounded-2xl` 6 tone pastel (`sky`, `gold`, `mint`, `peach`, `coral`, `lavender`) + stroke Lucide `2.35` + opsi `pressable`.
  4. `StickerBadge.tsx` — pill status ber-lip 3px dengan `label`/`children`, tone semantik, dan prop `tilt` opsional.
  5. `StationeryAccents.tsx` — komponen dekoratif opsional (`TapeTab`, `BinderRings`, `PostmarkWatermark`, `aria-hidden="true"`).
- **Ringkasan Tata Letak Ruang Utama:**
  - **`AppShell`:** Sidebar desktop `#FCFEFF` lipat bersih tanpa scrollbar di layar normal (ketika dilipat berubah jadi logo ikon Kindy; item aktif memakai pill tebal `#E1F3FE` + border `#52B3EC` + lip 4px `#196EA3`; jarak `Wallet` ke `Account Settings` lega); mobile sticky topbar di atas `#D8E7F3/90` + floating 5-slot dock `rounded-[28px]` berikon tebal warna-warni & medali **Kindy** menonjol (`-mt-7`) di tengah.
  - **`HomeDashboard` (`/home`):** Header personal + Bell desktop, `PetStreakStage` full-bleed `rounded-[32px]` (di atas kamar hanya hati coral + pill ubah nama pet) dengan strip status putih mengambang (`-mt-7`) berisi `<KindySealBadge />` level emas `48px`, angka level, `<CandyProgressBar tone="gold" height="lg" />` XP + jumlah XP, serta tombol `Kamar Kindy`; `Kalender Mingguan` `.kindy-surface-card` ber-tile mood pastel `#E6F2FA`/mood, 4 kartu metrik `.kindy-surface-card` (`Tugas Aktif`, `Fokus Hari Ini`, `Hidrasi`, `Saldo Total`) dengan angka biru `#006BA0` seragam (`tabular-nums`) serta ikon `IconTile` (`lavender`, `gold`, `sky`, `mint`), dan preview `Tugas & Acara Hari Ini` dalam 1 wadah `.kindy-grouped-list` (ikon pastel `40px` di kiri + tombol kotak taktil `→` di kanan).
  - **`PetWardrobeWorkspace` (`/pet`):** Kamar penuh di atas (`rounded-t-[32px]` + kalender dinding bersih & bar hati coral, tanpa tape/binder) menyatu dengan panel tab bawah yang otomatis mengikuti tema waktu kamar (**Pagi** biru lembut `#E5F0F9`, **Sore** senja hangat `#ECE1D2`, **Malam** biru malam tenang `#1A2D44`), berisi bar XP gold serta 3 tab taktil (`Misi Harian` timeline putus-putus + `→` + kartu mint saat selesai, `Bekal` dengan stiker `+15 XP` miring, serta `Wardrobe` dengan filter pill taktil & border aktif khusus item `equipped`).
  - **`NotesWorkspace` (`/notes`):** Tata letak lapang di dalam `.kindy-surface-card` terinspirasi grid kartu modern: header pencarian + privasi + `+ Catatan Baru` sejajar, bagian `Folder Catatan` grid pastel + kartu garis putus `Folder Baru`, bagian `Catatan Saya` grid kartu vertikal pastel (`Semua | Disematkan | 7 Hari Terakhir` + kartu garis putus `Catatan Baru`), dan dialog `KindyModal` untuk tulis/edit/baca/buat folder.
  - **`Calendar` (`/calendar`):** Header 1 baris bersih tanpa eyebrow handwritten (`Hari | Minggu | Bulan`, pill `Acara | Tugas`, `+ Tambah Acara`), mini-month picker `#EBF7FE`, panel jadwal kanan sejajar tinggi kiri dengan scroll internal & header sticky, 7 hari (`Sen`–`Min`) muat utuh, serta form acara via `KindyModal`.
  - **`Wellness` (`/wellness`):** Header bersih tanpa eyebrow, kartu pasif borderless `.duo-card`/`.kindy-surface-card` di atas `#D8E7F3`, `WaterBottleGraphic` hidrasi interaktif, serta `ActivityRingsCard` & checklist kebiasaan semantik.
  - **`Wallet` (`/wallet`):** Header bersih tanpa eyebrow, `SpendingRingCard` `<circle>` penuh dalam `.kindy-surface-card` terang, kantong saldo bergaya `KINDY CARD`, serta modal input transaksi pemasukan/pengeluaran via `KindyModal`.
  - **`Focus` & `Task` (`/focus`, `/task`):** Header bersih tanpa eyebrow, kartu kontrol borderless; `Focus` mendukung input durasi manual serta tombol tambah/kurang kelipatan 5 menit; `Task` memakai `KindyModal` untuk tambah/edit tugas.
  - **`Settings` (`/settings`):** Header bersih tanpa eyebrow di atas kartu `.kindy-surface-card`; UI switcher tema gelap dihapus/disembunyikan mengikuti aturan **Light-Only**.
