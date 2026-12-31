# Kindy (`kindy-web`) — Canonical Design System (`docs/DESIGN.md`)

> **Versi:** 4.3 (*Playful Tactile Flat* — Formula **70 / 20 / 10**, Borderless Surface Cards & Dopamine Accents Semantik)  
> **Menggantikan:** `docs/DESIGN.md` (v4.2)  
> **Selaras Dengan:** `src/app/globals.css`, `src/app/layout.tsx`, `src/components/brand/KindyMonster2DAssets.tsx`, `src/components/ui/`, dan `docs/CONTEXT.md`  
> **Target:** Pelajar & Remaja (±13–22 tahun) · *Teman Harian & Habit Companion yang Santai, Hangat, dan Suportif*  
> **Bahasa UI:** Label navigasi utama ringkas (`Home`, `Kamar Kindy`, `Calendar`, `Task`, `Focus`, `Notes`, `Wellness`, `Wallet`, `Account Settings`); seluruh copywriting, sapaan, form, dan dialog maskot memakai Bahasa Indonesia kasual yang santai, ramah, dan suportif (*kamu / aku*, tidak lebay).

---

## 1. Jiwa Produk & Aturan Non-Negotiable

1. **Teman Harian yang Santai & Bebas Tekanan (*Zero-Guilt*):** Posisikan Kindy sebagai teman kebiasaan harian yang chill dan bikin nyaman—bukan aplikasi klinis yang kaku atau menekan. Hindari copy menghukum (*"terlambat!"*, *"gagal!"*); gunakan nada ramah seperti *"Aman meski bolong"*, *"Pelan-pelan aja"*.
2. **100% Privat & Anti-FOMO:** Tidak ada feed publik, leaderboard, likes, iklan, atau AI chatbot/Prompt Ringan di `Notes` (`Notes` murni catatan bebas + folder kustom + blur preview).
3. **Validasi Dulu, Baru Tenangkan:** Saat mood dipilih, `<MoodPeekMonster />` menampilkan ekspresi 2D yang sesuai dan memberi ruang aman (termasuk akses latihan napas `BreathingModal` ketika mood berat).
4. **Aksesibilitas WCAG 2.1 Wajib:**
   - **1.4.1 Use of Color:** Warna mood/status tidak pernah berdiri sendiri; selalu dilengkapi ikon, angka, dan label/`aria-label`.
   - **1.4.3 Contrast:** Kontras teks normal wajib **>= 4,5:1** memakai tinta navy `#0F2033`, sekunder `#3C5269`, serta tinta semantik kontras tinggi (`#4A3200` di atas emas, `#14532D` di atas mint lembut, `#7F1D1D` di atas coral lembut).
   - **1.4.11 Non-Text Contrast:** Elemen interaktif wajib memiliki batas/lip tegas yang terbaca jelas di atas kanvas terang.
   - **2.3.3 Motion:** Seluruh animasi (`motion/react`, `gsap`, `lenis`, `requestAnimationFrame`, transisi tombol) wajib menghormati `prefers-reduced-motion: reduce`.

---

## 2. Arsitektur Visual v4.3: Formula 70 / 20 / 10 & Pemisahan Lapisan

### 2.1 Landing Page (`/`) & Auth (`.kindy-light-lock`)
- **Gaya:** *Playful Color-Block × Soft Neo-Brutalism* pada kanvas `#F6F9FC` / `#FCFEFF`, Hero Cerulean Sky `#AEE2FA`, aksen Ocean Cerulean `#006BA0`, Butter `#FEE88C`, serta border crisp navy `#0F2033` (`border-2`) + bayangan solid bawah.
- **Tombol & Input Publik (`.kindy-pill-btn`, `.kindy-input`, `CodeSlots`):** Datar 2D saat diam, naik 3D saat hover/fokus (`#0F2033` untuk tombol, `#006BA0` untuk input/OTP), dan membal saat ditekan.
- **Splash Intro (`/landing` & `/onboarding`):** Layar pembuka biru langit `#52B3EC` yang bersih tanpa strip dekoratif di atas kepala maskot—menampilkan `<KindyMonsterFace2D mood="smiling" />` dan wordmark `kindy`.

### 2.2 Ruang Kerja Dalam App (`.kindy-app` — v4.3 Playful Tactile Flat)
Ruang dalam app mengikuti formula proporsi visual **70 / 20 / 10**:
1. **70% Netral Bersih & Kontras Tonal:**
   - Kanvas `.kindy-app` dinaikkan ke **`#EAF1F7`** (`--bg-base: #EAF1F7`) agar kartu putih bersih **`#FCFEFF`** langsung menonjol alami **tanpa memerlukan border tebal**.
   - **Kartu Pasif (`.kindy-surface-card`):** Putih `#FCFEFF`, `border-radius: 1.5rem` (24px), hairline tipis `1px solid rgba(15, 32, 51, 0.05)` + soft base shadow `0 2px 0 rgba(15, 32, 51, 0.06)` (tanpa lip 3–4px).
   - **Daftar Terkelompok (`.kindy-grouped-list`):** Satu wrapper putih `#FCFEFF` yang menyatukan item list dengan pemisah internal **`1.5px solid #E6EEF5`**.
2. **20% Identitas Biru Kindy:**
   - Biru Kindy (`#006BA0`, `#52B3EC`, `#8CCBF0`, `#E9F6FE`) tetap menjadi penggerak identitas merek, navigasi terpilih, tombol utama `.duo-btn-primary`, serta kontrol kalender & fokus.
3. **10% Dopamine Accents Semantik (Terstruktur & Terkendali):**
   - **Butter Gold** (`#FFD84D` / lip `#C99100` / soft `#FFF6CF` / ink `#4A3200`): Streak, XP, Level, reward harian, serta `.duo-btn-gold` / `.duo-btn-butter`.
   - **Fresh Mint** (`#32B36B` / lip `#1D7F49` / soft `#E6F7EC` / ink `#14532D`): Status selesai, lulus, habit terpenuhi, serta `.duo-btn-mint` (fill pastel `#E6F7EC` + tinta `#14532D` demi kontras > 7:1).
   - **Soft Coral** (`#F06A6A` / lip `#B94444` / soft `#FCEAEA` / ink `#7F1D1D`): Hati *Streak Freeze*, peringatan, aksi destruktif, serta `.duo-btn-coral`.
   - **Warm Peach** (`#FFF0E5` / border `#E8925A` / lip `#B85F28` / ink `#6E2C0B`): Aksen hangat `.duo-btn-peach` & ubin ikon kebiasaan ringan.
   - **Stationery Accents:** Paper Cream (`#FAF6EE`) dan Kraft Tape (`#C99D6F`) khusus aksen catatan, polaroid mood, dan pembatas jurnal.

### 2.3 Aturan Fisika Lip 3–4px & Larangan Warna
- **Lip Bawah 3–4px Khusus Elemen Interaktif:** Hanya komponen yang ditekan/diklik (`.kindy-tile-press`, `.duo-btn-*`, `.duo-card`, `StickerBadge`, `KindySealBadge`, `.duo-input:focus`) yang memakai border + bibir bawah `3–4px` (*same-hue bottom lip*) dan membal `translateY(2px)` saat `:active`. Kartu baca/ringkasan pasif memakai `.kindy-surface-card` atau `.kindy-grouped-list`.
- **Larangan Warna Keras:** **DILARANG** memakai `#FFFFFF` murni, `#000000` pekat, atau gradien neon ungu–pink–biru.

---

## 3. Palet Warna & Sistem 5 Font (`globals.css` & `layout.tsx`)

### 3.1 Token CSS Inti v4.3
| Token / Peran | Nilai Hex | Dipakai Untuk |
| :--- | :--- | :--- |
| `--bg-base` (`.kindy-app`) | `#EAF1F7` | Kanvas utama ruang kerja dalam app |
| `--bg-base` (Publik) | `#F6F9FC` | Kanvas Landing Page `/` & Auth |
| `--bg-surface` | `#FCFEFF` | Permukaan `.kindy-surface-card`, `.kindy-grouped-list`, sidebar |
| `--hairline-divider` | `#E6EEF5` | Pemisah internal `1.5px` di `.kindy-grouped-list` |
| `--text-primary` / `--text-secondary` | `#0F2033` / `#3C5269` | Teks utama, tinta mata monster, metadata tanggal & waktu |
| `--brand-primary` | `#006BA0` (lip `#004266`) | Aksi utama (`.duo-btn-primary`), bar progress biru, fokus input |
| `--accent-gold` / `soft` / `lip` / `ink` | `#FFD84D` / `#FFF6CF` / `#C99100` / `#4A3200` | XP, Streak, Level, `.duo-btn-gold`, `.duo-btn-butter` |
| `--accent-mint` / `soft` / `lip` / `ink` | `#32B36B` / `#E6F7EC` / `#1D7F49` / `#14532D` | Selesai, lulus, `.duo-btn-mint` (Opsi A pastel kontras tinggi) |
| `--accent-coral` / `soft` / `lip` / `ink` | `#F06A6A` / `#FCEAEA` / `#B94444` / `#7F1D1D` | Hati freeze, peringatan, hapus, `.duo-btn-coral` |
| `--paper-cream` / `--kraft-tape` | `#FAF6EE` / `#C99D6F` | Aksen stationery (`TapeTab`, `BinderRings`, `StickerBadge cream`) |
| **7 Mood Tokens (`src/lib/moods.ts`)** | `#FEE88C`..`#F6C6C6` | Kotak kalender & ekspresi 7 mood (`happy` s/d `angry`) |

### 3.2 Sistem 5 Font (`src/app/layout.tsx`) & Tech Stack Inti
- **Stack:** Next.js `16.5.0` (App Router, Turbopack), React `19.3.1`, Tailwind CSS `4.3.3`, `motion` `15`, `gsap` `3.15`, `lenis`, `lucide-react`, Drizzle ORM + TiDB MySQL 8.
- **5 Font Resmi:**
| Token CSS | Font | Penggunaan |
| :--- | :--- | :--- |
| `--font-titan` | **Titan One** (`400`) | Headline besar Landing Page `/`, angka statistik utama, outline `.kindy-outline-word` |
| `--font-fredoka` | **Fredoka** (`500`–`700`) | Judul halaman workspace (`KindyPageHeader`), judul kartu, dialog ringan |
| `--font-jakarta` | **Plus Jakarta Sans** (`400`–`800`) | Seluruh UI, navigasi, form, label tombol, deskripsi |
| `--font-caveat` (`--font-hand`) | **Caveat** (`500`–`700`) | *Eyebrow* kasual di header (*"kenalin kindy"*, *"jadwal & mood"*) |
| `--font-jetbrains-mono` | **JetBrains Mono** | Wajib `tabular-nums` untuk timer fokus, XP, streak, angka progress, tanggal, OTP, dan nominal Rupiah |

---

## 4. Sistem Maskot Lineless 2D & Kamar Kindy

Seluruh maskot dan identitas brand memakai **Lineless Flat-2D Monster Kindy** (`KindyMonster2DAssets.tsx` & `MoodPeekMonster.tsx`) tanpa outline komik tebal:
- **Identitas & Logo (`KindyBrandMark.tsx`, `src/app/icon.png`):** Ikon Monster biru `#8CCBF0` dengan jambul 3-lobe, patch dahi lembut, tanduk tumpul kuning `#FEE88C`, serta pipi `#F4B48C`.
- **Ekspresi Mood (`MoodPeekMonster.tsx`):** Mendukung 7 mood + mode `sitting`, `waving`, `cheering`, `ledgePaws`, `glanceX`, dan `waveArcColor`.
- **Interactive Animated Rig (`/home` & `/pet` — `LittleMonsterRig.tsx`, `InteractivePetMonster.tsx`, `KindyRoomBackdrop.tsx`):** Mendukung sentuh interaktif + reaksi suara (`monsterSound.ts`), animasi makan Biskuit Bintang, aksesori drag-and-drop 3 slot (`Kepala`, `Wajah`, `Leher`), kalender streak dinding, bar hati coral, serta 3 suasana waktu otomatis (Pagi/Siang, Sore, Malam).

---

## 5. Komponen UI Reusable v4.3 (`src/components/ui/`)

Selain `KindyPageHeader`, `KindyModal`, `KindyFormControls`, `KindySkeleton`, dan `DocumentFolderCard`, v4.3 menyediakan 5 primitif baru siap pakai:
1. **`CandyProgressBar.tsx`:** Progress bar membulat dengan efek `.kindy-candy-shine` di sisi atas, spring fill via `motion/react` (aman `prefers-reduced-motion`), rasio angka `JetBrains Mono tabular-nums`, prop `tone` (`'blue' | 'gold' | 'mint' | 'coral'`), `height`, `label`, dan `rewardSlot`.
2. **`KindySealBadge.tsx`:** Lencana stempel SVG **10 lengkungan (*scalloped seal*)** dengan lapisan bibir bawah senada untuk varian `check` (mint), `streak` / `level` (gold), dan `custom` (`blue` / `coral`).
3. **`IconTile.tsx`:** Ubin ikon squircle (`rounded-2xl`) pastel dengan ikon Lucide ber-stroke tebal (`strokeWidth={2.35}`), mendukung 6 tone (`sky`, `gold`, `mint`, `peach`, `coral`, `lavender`) serta prop opsional `pressable` (`.kindy-tile-press`).
4. **`StickerBadge.tsx`:** Pill status ringkas ber-lip 3px dengan prop `tilt` opsional (derajat kemiringan) dalam tone `blue | gold | mint | peach | coral | cream`.
5. **`StationeryAccents.tsx`:** Komponen dekoratif `aria-hidden="true"` `pointer-events-none` berupa `TapeTab` (selotip Kraft/Biru/Emas), `BinderRings` (cincin binder jurnal), dan `PostmarkWatermark` (stempel pos pudar).
