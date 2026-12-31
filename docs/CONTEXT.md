# Kindy (`kindy-web`) — Repository Context (Single Source of Truth)

> Ringkasan faktual kondisi codebase terkini per 31 Desember 2026 (`v4.3 Playful Tactile Flat — Formula 70 / 20 / 10`). Jangan menuliskan nilai secret `.env.local` di dokumen ini.

---

## 1. Tech Stack & Versi Utama (`package.json`)
- **Framework:** `next` `16.5.0` (App Router, Turbopack, `src/proxy.ts`), `react` `19.3.1`, `react-dom` `19.3.1`, `babel-plugin-react-compiler` `1.0.0`, `typescript` `^5`
- **Styling, Motion & Scroll:** `tailwindcss` `4.3.3` + `@tailwindcss/turbopack` `4.3.3`, CSS variables & `.kindy-app` tokens di `src/app/globals.css`, `lucide-react` `^1.88.0`, `motion` `^15.0.1`, `gsap` `^3.15.1`, `lenis` `^1.3.32`, `canvas-confetti` `^1.9.4`, `clsx` `^2.1.1`, `tailwind-merge` `^3.7.3`
- **Database & ORM:** `drizzle-orm` `^0.45.4`, `drizzle-kit` `^0.31.11`, `mysql2` `^3.26.1` (TiDB Serverless / MySQL 8)
- **Auth, Validasi & Media:** `jose` `^6.3.0`, `bcryptjs` `^3.0.3`, `zod` `^4.6.7`, `cloudinary` `^2.11.0`
- **Email & Push/Analytics:** `resend` `^6.51.0`, `nodemailer` `^10.6.4`, `web-push` `^4.0.0`, `@vercel/analytics` `^2.0.1`

---

## 2. Peta Struktur `src/` dan `public/`
- **App Routes (`src/app/`):**
  - Publik & Auth: `/` (`page.tsx`), `/login`, `/register`, `/verify-otp`, `/forgot-password`, `/onboarding`, `/manifest.webmanifest` (`manifest.ts`), `/icon.png`
  - App Shell (`(app)/layout.tsx`): `/home` (+ `loading.tsx`), `/pet` (+ `loading.tsx`), `/dashboard` (redirect `/home`), `/check-in`, `/task`, `/calendar`, `/focus`, `/notes`, `/wellness`, `/wallet`, `/settings`
- **API Routes (`src/app/api/`):**
  - Auth & Akun: `auth/{login,register,logout,verify-otp,resend-otp,forgot-password,google,google/callback,onboarding,tour}`, `account/{export,delete}`, `settings`
  - Fitur: `mood`, `pet`, `tasks`, `tasks/[id]`, `calendar`, `calendar/[id]`, `focus/{categories,sessions}`, `note-folders`, `note-folders/[id]`, `notes`, `notes/[id]`, `wellness`, `wallet/pockets`, `wallet/pockets/[id]`, `wallet/transactions`, `wallet/transactions/[id]`, `notifications`
  - Integrasi: `gcal`, `gcal/{connect,callback}`, `push/subscribe`, `cron/reminders`, `cloudinary/sign`, `faq-feedback`
- **Database (`src/db/`):** `index.ts` (pool TiDB + `withDbRetry`), `schema.ts` (21 tabel), `seed-v2.ts` (`npm run db:seed`)
- **Utilities (`src/lib/`):**
  - Inti & Auth: `auth.ts`, `email.ts`, `otp.ts`, `timezone.ts`, `crypto.ts`, `utils.ts`, `cloudinary.ts`, `faq-data.ts`
  - Mood & Pet Engine: `moods.ts`, `affirmations.ts`, `streak.ts`, `pet-streak.ts`, `pet-streak-shared.ts`, `monsterRigEngine.ts`, `monsterSound.ts`
  - Workspace Data/UX: `home.ts`, `calendar.ts`, `gcal-sync.ts`, `wellness.ts`, `wallet.ts`, `wallet-shared.ts`, `focus-shared.ts`, `focus-audio.ts`, `focus-tab-ux.ts`
- **Komponen Utama (`src/components/`):**
  - Global & UI Primitives: `ui/{CandyProgressBar,DocumentFolderCard,IconTile,KindyFormControls,KindyModal,KindyPageHeader,KindySealBadge,KindySkeleton,StationeryAccents,StickerBadge}.tsx`, `layout/AppShell.tsx`, `theme/ThemeProvider.tsx`, `brand/{KindyBrandMark,KindyMonster2DAssets,KindyPreloader,PloppBackdropShapes}.tsx`
  - Landing Page (`/`): `landing/{LandingClientExperience,LandingNavbar,LandingHero,LandingFeatureBento,LandingInfoSections}.tsx`
  - Maskot, Rig Animasi & Pet Room: `mascot/{MoodPeekMonster,KindyMonster2DAssets,LittleMonsterRig,InteractivePetMonster,KindyRoomBackdrop,KindySpeechBubble,Mascot}.tsx`, `pet/{PetWardrobeWorkspace,PetAccessories}.tsx`
  - Auth & Onboarding: `auth/{AuthSplitShell,AuthFlowShell,AuthVisualStage,LoginForm,RegisterForm,LogoutButton}.tsx`, `onboarding/OnboardingCarousel.tsx`, `reactbits/CodeSlots.tsx`
  - Workspace Fitur: `checkin/{CheckInRouteClient,MoodCheckInView}.tsx`, `home/{HomeDashboard,PetStreakStage,BreathingModal,SpotlightTour}.tsx`, `calendar/CalendarWorkspace.tsx`, `task/TaskWorkspace.tsx`, `focus/{FocusTimerProvider,FocusPipProvider,FocusFloatingPill,FocusWorkspace}.tsx`, `notes/{NotesWorkspace,SwipeNoteRow}.tsx`, `wellness/{WellnessWorkspace,WaterBottleGraphic,ActivityRingsCard}.tsx`, `wallet/{WalletWorkspace,SpendingRingCard}.tsx`, `settings/SettingsView.tsx`
- **Pemakaian Aset Maskot:**
  - **2D Lineless Monster (`KindyMonster2DAssets` & `MoodPeekMonster`):** Logo & Wordmark (`KindyBrandMark`), `src/app/icon.png` (favicon), `KindyPreloader`, Splash Curtain di `/` & `/onboarding`, Auth pages, `/check-in`, `BreathingModal`, kotak mood kalender, empty-state & toast fitur, serta medali tengah dock mobile.
  - **Animated Monster Rig (`LittleMonsterRig` + `InteractivePetMonster` + `KindyRoomBackdrop`):** Kamar Kindy di `/home` (`PetStreakStage.tsx`) dan `/pet` (`PetWardrobeWorkspace.tsx`), lengkap dengan animasi sentuh, makan Biskuit Bintang, ganti aksesori drag-and-drop, serta suasana kamar otomatis (Pagi, Sore, Malam). *(Komponen `.webp` lama `Mascot.tsx` tidak lagi dipakai di alur Pet utama.)*
- **Aset & Worker (`public/`):** `mascot/monster/*.webp` (legacy archive), `workers/focus-timer.worker.js`, `sw.js`, `images/kindy-logo.svg`

---

## 3. Database, Auth & Daftar Nama Environment Variables
- **Skema `src/db/schema.ts` (21 tabel, UUIDv4, semua data user scoped `userId` kecuali `faq_feedback`):**
  `users` (+ `petLevel`, `petXp`, `streakBrokenFrom`, `streakFreezeResetMonth`, `petFoodCount`, `petDrinkCount`, `equippedAccessoryHead`, `equippedAccessoryFace`, `equippedAccessoryNeck`), `auth_accounts`, `otp_tokens`, `sessions`, `mood_logs`, `affirmations`, `tasks`, `calendar_events`, `google_calendar_connections`, `focus_categories`, `focus_sessions`, `note_folders`, `notes`, `habits`, `habit_logs`, `wallet_pockets`, `wallet_transactions`, `notifications`, `push_subscriptions`, `faq_feedback`, `daily_quests`.
- **Auth & Email:** Session cookie `kindy_session` (`HttpOnly`, `SameSite=Lax`, SHA-256 hash di tabel `sessions`), `bcryptjs`, Google OAuth (`openid email profile`) + auto account-linking. OTP 6 digit memakai **Resend** primary + **SMTP Nodemailer** fallback (`src/lib/email.ts`).
- **Nama Env Vars:**
  - DB: `TIDB_HOST`, `TIDB_PORT`, `TIDB_USER`, `TIDB_PASSWORD`, `TIDB_DATABASE`
  - Auth & Enkripsi: `JWT_SECRET`, `GCAL_ENCRYPTION_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
  - Email: `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`
  - Media & Push/Cron: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `CRON_SECRET`, `NODE_ENV`

---

## 4. Komponen Global, Provider & Interaksi Kunci
- **`ThemeProvider` (`src/app/layout.tsx`):** Memuat 5 Google Fonts (`Plus_Jakarta_Sans`, `JetBrains_Mono`, `Titan_One`, `Fredoka`, `Caveat`), mengunci aplikasi pada tema **Light-Only (`#F6F9FC` / `#FCFEFF`)**, plus `<Analytics />`.
- **`AppShell` (`src/app/(app)/layout.tsx`):**
  - Membungkus rute app dengan class `.kindy-app` dan kanvas `#EAF1F7`.
  - **Sidebar Desktop Lipat:** `Home`, `Kamar Kindy` (ikon kasur `BedDouble`), `Calendar`, `Task`, `Focus`, `Notes`, `Wellness`, `Wallet`, `Account Settings`. Saat dilipat, bagian atas menampilkan logo ikon Kindy yang bisa diklik untuk membuka sidebar kembali.
  - **Mobile UI:** Topbar sticky putih di atas halaman (`@username` + Bell + Settings) dan 5-slot floating dock di bawah dengan ikon **Kindy** bulat di tengah menuju `/pet`.
  - Membungkus Global Notifications + `FocusTimerProvider` → `FocusPipProvider` + `FocusFloatingPill`.
- **Engine Pet Streak & Kamar Kindy (`src/lib/pet-streak.ts` & `/api/pet`):**
  - 5 Misi Harian acak per hari, kurva level 1–50 (`50 * (bracket)` XP), *Streak Freeze* beku aman 1–3 hari dengan tombol **Pulihkan Streak** & bar hati (kuota bulanan 3/4/5), sistem Bekal (Biskuit Bintang `+15 XP`), dan Wardrobe aksesori drag-and-drop (*Kepala*, *Wajah*, *Leher*) yang terbuka tiap kelipatan 5 level.
- **UI & Form Primitives (`v4.3`):**
  - `KindyModal`, `KindyFormControls` (`KindySelect`, `KindyDatePicker`, `KindyTimePicker`), `KindyPageHeader`, `KindySkeleton`, `DocumentFolderCard`, serta 5 komponen v4.3 (`CandyProgressBar`, `KindySealBadge`, `IconTile`, `StickerBadge`, `StationeryAccents`).

---

## 5. Status Halaman & Fitur Terkini (`v4.3`)
| Halaman | Status Design | Ringkasan Implementasi Aktual |
| :--- | :--- | :--- |
| `/` (Landing) | **Selesai (v4.3)** | Splash sky blue bersih (tanpa strip atas kepala), Navbar collapse ke logo saat scroll, Hero Fan Cards `01–03`, Cover-Flow Liquid Carousel 7 fitur + Spring Mood Slider, Giant Dome (`Lenis` + `GSAP`), 3 `DocumentFolderCard`, FAQ Master–Detail + `/api/faq-feedback`, Footer Smile Dome + `"Kembali ke atas ↑"` |
| `/login`, `/register`, `/verify-otp`, `/forgot-password`, `/onboarding` | **Selesai (v4.3)** | Kanvas terang, tombol `.kindy-pill-btn`, input `.kindy-input` & `CodeSlots`, onboarding step 0 sky splash tanpa strip + slider 2D `<MoodPeekMonster />` |
| `/home`, `/pet`, & `/check-in` | **Selesai (v4.3)** | `/home`: header personal + Bell desktop, preview `PetWardrobeWorkspace variant="home"` (`.kindy-surface-card` + `KindySealBadge` gold + `CandyProgressBar`), `Kalender Mingguan` dengan `TapeTab`, `DocumentFolderCard`, & preview `.kindy-grouped-list` untuk Tugas & Acara. `/pet`: Kamar Kindy 3 suasana waktu otomatis, `Misi Harian` dengan `KindySealBadge` mint & `CandyProgressBar`, `Bekal`, serta `Wardrobe` drag-drop. `/check-in`: Mood slider + `BreathingModal` 2D |
| `/calendar` | **Selesai (v4.3)** | Header 1 baris sejajar (`Hari \| Minggu \| Bulan`, pill `Acara \| Tugas`, `+ Tambah Acara`), Mini Month Picker `#EBF7FE`, kolom jadwal kanan sejajar tinggi kiri dengan scroll internal & header sticky, 7 hari (`Sen`–`Min`) muat utuh, pop-up `KindyModal` |
| `/wellness`, `/wallet`, `/notes` | **Selesai (v4.3)** | Wellness: grid atas 6/6 `ActivityRingsCard` + `WaterBottleGraphic`, grid bawah `.kindy-surface-card` + `IconTile` + `CandyProgressBar` + `KindySealBadge` mint. Wallet: 3 `.kindy-surface-card` + `IconTile` (sky/mint/coral), Kantong Kartu Kredit (`KINDY CARD`), grid bawah 6/6 `SpendingRingCard` (`<circle>` 100%) + `.kindy-grouped-list` Riwayat. Notes: Paper Cream editor `#FAF6EE` + `TapeTab` + `PostmarkWatermark`, Folder `.kindy-surface-card`, `SwipeNoteRow` |
| `/focus`, `/task`, `/settings` | **Selesai (v4.3)** | Focus: panel `.kindy-surface-card` & riwayat `.kindy-grouped-list` + `StickerBadge` & `.duo-btn-mint`. Task: `.kindy-surface-card`, `KindySealBadge` mint pada tugas selesai, & `StickerBadge` prioritas. Settings: Light-Only |

---

## 6. Design Token Aktif (`src/app/globals.css`)
- **Global Canvas:** `--bg-base: #F6F9FC` (`.kindy-app` men-set `--bg-base: #EAF1F7`), `--bg-surface: #FCFEFF`, `--bg-sunken: #E4ECF4`, `--hairline-divider: #E6EEF5`, `--border-ui: #0F2033`, `--text-primary: #0F2033`, `--text-secondary: #3C5269`, `--brand-primary: #006BA0`, `--accent-gold: #FFD84D` (`lip #C99100`, `ink #4A3200`), `--accent-mint: #32B36B` (`soft #E6F7EC`, `lip #1D7F49`, `ink #14532D`), `--accent-coral: #F06A6A` (`soft #FCEAEA`, `lip #B94444`, `ink #7F1D1D`), `--paper-cream: #FAF6EE`, `--kraft-tape: #C99D6F`.
- **Workspace `.kindy-app` (`v4.3`):** `.kindy-surface-card`, `.kindy-tile-press`, `.kindy-grouped-list`, `.kindy-candy-shine`, `.duo-card`, `.duo-card-active`, `.duo-btn-primary`, `.duo-btn-secondary`, `.duo-btn-gold`, `.duo-btn-butter`, `.duo-btn-mint`, `.duo-btn-peach`, `.duo-btn-coral`, `.duo-input`.
- **Fonts:** `Titan One`, `Fredoka`, `Plus Jakarta Sans`, `Caveat`, `JetBrains Mono` (`tabular-nums`).

---

## 7. Catatan Pemeliharaan & Utang Teknis
- `docs/PRD.md` tetap disimpan sebagai catatan spesifikasi awal proyek; seluruh keputusan visual dan struktur terbaru mengacu pada `docs/DESIGN.md` (v4.3) dan `docs/CONTEXT.md`.
- `.env.example` belum mencantumkan env opsional (`RESEND_*`, `GOOGLE_*`, `GCAL_*`, `VAPID_*`, `CRON_SECRET`).
- Pengingat push latar belakang (`/api/cron/reminders`) memerlukan `VAPID_*` serta pemicu cron eksternal berkala saat web tidak dibuka di browser.
