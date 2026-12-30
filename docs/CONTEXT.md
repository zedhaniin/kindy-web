# Kindy (`kindy-web`) — Repository Context (Single Source of Truth)

> Ringkasan faktual kondisi codebase terkini untuk sinkronisasi diskusi teknis & desain. Jangan tulis nilai secret `.env.local` di dokumen ini.

## 1. Tech Stack & Versi Utama (`package.json`)
- **Framework:** `next` `16.5.0` (App Router, Turbopack, `src/proxy.ts`), `react` `19.3.1`, `react-dom` `19.3.1`, `babel-plugin-react-compiler` `1.0.0`, `typescript` `^5`
- **Styling, Motion & Scroll:** `tailwindcss` `4.3.3` + `@tailwindcss/turbopack` `4.3.3`, CSS variables di `src/app/globals.css`, `lucide-react` `^1.88.0`, `motion` `^15.0.1`, `gsap` `^3.15.1`, `lenis` `^1.3.32`, `canvas-confetti` `^1.9.4`, `clsx` `^2.1.1`, `tailwind-merge` `^3.7.3`
- **Database & ORM:** `drizzle-orm` `^0.45.4`, `drizzle-kit` `^0.31.11`, `mysql2` `^3.26.1` (TiDB Serverless / MySQL 8)
- **Auth, Validasi & Media:** `jose` `^6.3.0`, `bcryptjs` `^3.0.3`, `zod` `^4.6.7`, `cloudinary` `^2.11.0`
- **Email & Push/Analytics:** `resend` `^6.51.0`, `nodemailer` `^10.6.4`, `web-push` `^4.0.0`, `@vercel/analytics` `^2.0.1`

## 2. Peta Struktur `src/` dan `public/`
- **App Routes (`src/app/`):**
  - Publik & Auth: `/` (`page.tsx`), `/login`, `/register`, `/verify-otp`, `/forgot-password`, `/onboarding`, `/manifest.webmanifest` (`manifest.ts`), `/icon.png`
  - App Shell (`(app)/layout.tsx`): `/home`, `/pet` (`PetWardrobeWorkspace`), `/dashboard` (redirect `/home`), `/check-in`, `/task`, `/calendar`, `/focus`, `/notes`, `/wellness`, `/wallet`, `/settings` (+ skeleton `loading.tsx` di rute utama)
- **API Routes (`src/app/api/`):**
  - Auth & Akun: `auth/{login,register,logout,verify-otp,resend-otp,forgot-password,google,google/callback,onboarding,tour}`, `account/{export,delete}`, `settings`
  - Fitur: `mood`, `pet`, `tasks`, `tasks/[id]`, `calendar`, `calendar/[id]`, `focus/{categories,sessions}`, `note-folders`, `note-folders/[id]`, `notes`, `notes/[id]`, `wellness`, `wallet/pockets`, `wallet/pockets/[id]`, `wallet/transactions`, `wallet/transactions/[id]`, `notifications`
  - Integrasi: `gcal`, `gcal/{connect,callback}`, `push/subscribe`, `cron/reminders`, `cloudinary/sign`, `faq-feedback`
- **Database (`src/db/`):** `index.ts` (pool TiDB `connectTimeout: 20000`, `idleTimeout: 30000`, `keepAlive`, `withDbRetry`), `schema.ts` (21 tabel), `seed-v2.ts` (`npm run db:seed`)
- **Utilities (`src/lib/`):** `auth.ts`, `email.ts`, `otp.ts`, `timezone.ts`, `moods.ts`, `affirmations.ts`, `streak.ts`, `pet-streak.ts`, `pet-streak-shared.ts`, `home.ts`, `calendar.ts`, `wellness.ts`, `wallet.ts`, `wallet-shared.ts`, `focus-shared.ts`, `focus-audio.ts`, `focus-tab-ux.ts`, `faq-data.ts`, `cloudinary.ts`, `crypto.ts`, `gcal-sync.ts`, `utils.ts`
- **Komponen Utama (`src/components/`):**
  - Global & Brand: `ui/{DocumentFolderCard,KindyPageHeader,KindySkeleton}.tsx`, `layout/AppShell.tsx`, `theme/ThemeProvider.tsx`, `brand/{KindyBrandMark,KindyPreloader,PloppBackdropShapes}.tsx`
  - Landing Page (`/`): `landing/{LandingClientExperience,LandingNavbar,LandingHero,LandingFeatureBento,LandingInfoSections}.tsx`
  - Maskot & Pet: `mascot/{Mascot,MoodPeekMonster,KindySpeechBubble}.tsx`, `pet/{PetWardrobeWorkspace,PetAccessories}.tsx`
  - Auth & Onboarding: `auth/{AuthSplitShell,AuthFlowShell,AuthVisualStage,LoginForm,RegisterForm,LogoutButton}.tsx`, `onboarding/OnboardingCarousel.tsx`, `reactbits/CodeSlots.tsx`
  - Workspace Fitur: `checkin/{CheckInRouteClient,MoodCheckInView}.tsx`, `home/{HomeDashboard,PetStreakStage,BreathingModal,SpotlightTour}.tsx`, `calendar/CalendarWorkspace.tsx`, `task/TaskWorkspace.tsx`, `focus/{FocusTimerProvider,FocusPipProvider,FocusFloatingPill,FocusWorkspace}.tsx`, `notes/{NotesWorkspace,SwipeNoteRow}.tsx`, `wellness/{WellnessWorkspace,WaterBottleGraphic,ActivityRingsCard}.tsx`, `wallet/{WalletWorkspace,SpendingRingCard}.tsx`, `settings/SettingsView.tsx`
- **Pemakaian Aset Maskot (`.webp` vs 2D SVG):**
  - **2D SVG (`<MoodPeekMonster />`, `<KindyBrandMark />`, `<KindySpeechBubble />`):** Landing Page (`/`), seluruh Auth, `KindyPreloader`, `/onboarding`, `/check-in`, `BreathingModal`, `/calendar` mood boxes, Mini Kalender `/home`, medali tengah dock mobile, emblem header `/pet`, serta empty-state & toast di `/task`, `/notes`, `/focus`, dan `/wellness`.
  - **Statis `.webp` (`<Mascot />` dari `public/mascot/monster/{hero,wave,peek,comfort,celebrate}.webp`):** Khusus karakter **Pet Streak** di `/home` (`PetStreakStage.tsx`) dan `/pet` (`PetWardrobeWorkspace.tsx`, dengan overlay aksesoris SVG drag-and-drop).
- **Aset & Worker (`public/`):** `mascot/monster/{hero,wave,peek,comfort,celebrate}.webp`, `workers/focus-timer.worker.js`, `sw.js`, `images/kindy-logo.svg`

## 3. Database, Auth & Daftar Nama Environment Variables
- **Skema `src/db/schema.ts` (21 tabel, UUIDv4, semua data user scoped `userId` kecuali `faq_feedback`):**
  `users` (+ kolom `petLevel`, `petXp`, `streakBrokenFrom`, `streakFreezeResetMonth`, `petFoodCount`, `petDrinkCount`, `equippedAccessoryHead`, `equippedAccessoryNeck`), `auth_accounts`, `otp_tokens`, `sessions`, `mood_logs`, `affirmations`, `tasks`, `calendar_events`, `google_calendar_connections`, `focus_categories`, `focus_sessions`, `note_folders`, `notes`, `habits`, `habit_logs`, `wallet_pockets`, `wallet_transactions`, `notifications`, `push_subscriptions`, `faq_feedback`, `daily_quests`.
- **Auth & Email:** Cookie session `kindy_session` (`HttpOnly`, `SameSite=Lax`, SHA-256 hash di tabel `sessions`), `bcryptjs`, Google OAuth (`openid email profile`) dengan auto account-linking di `auth_accounts`. OTP 6 digit memakai **Resend** primary + **SMTP Nodemailer** fallback otomatis (`src/lib/email.ts`).
- **Nama Env Vars:**
  - DB: `TIDB_HOST`, `TIDB_PORT`, `TIDB_USER`, `TIDB_PASSWORD`, `TIDB_DATABASE`
  - Auth & Enkripsi: `JWT_SECRET`, `GCAL_ENCRYPTION_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
  - Email: `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`
  - Media & Push/Cron: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `CRON_SECRET`, `NODE_ENV`

## 4. Komponen Global, Provider & Micro-Interaction Kunci
- **`ThemeProvider` (`src/app/layout.tsx`):** Memuat 5 Google Fonts (`Plus_Jakarta_Sans`, `JetBrains_Mono`, `Titan_One`, `Fredoka`, `Caveat`), mengunci aplikasi ke **Light-Only Warm Cream (`#FBF7F0`)** + `<Analytics />`.
- **`AppShell` (`src/app/(app)/layout.tsx`):** Sidebar kiri lipat desktop (`Home`, `Lemari Kindy`, fitur produktivitas/keseharian, `Account Settings`) + Mobile Floating Pill Topbar 1 baris (`#FFFDF8`, avatar + `@username`, Bell, Settings) + Floating 5-Slot Mobile Dock (dengan medali tengah `Kindy` → `/pet`) + **Lonceng Notifikasi Global** (terhubung `/api/notifications`) + `FocusTimerProvider` → `FocusPipProvider` + `FocusFloatingPill` lintas rute.
- **Engine Pet Streak & Misi Harian (`src/lib/pet-streak.ts` & `/api/pet`):** 5 misi harian ter-shuffle per hari (Check-In + 4 misi acak berhadiah XP + makanan/minuman), kurva level 1–50 (`50 * (bracket)` XP), beku aman 1–3 hari, tombol **Pulihkan Streak** untuk bolong >3 hari dengan kuota bulanan `3/4/5` sesuai level, feed camilan/minuman, serta drag-and-drop aksesoris kelipatan 5 level di `/pet` (`PetWardrobeWorkspace`).
- **Komponen & Fisika Interaksi (`v4.0`):**
  - `KindyPageHeader` & `KindySkeleton`: header workspace seragam (`Caveat` + `Titan One`) & skeleton shimmer (`kindy-skeleton`).
  - **2D → 3D Depth (`globals.css`):** `.bento-interactive`, `.kindy-pill-btn`, dan `.kindy-input` (serta `CodeSlots`) mulai datar 2D saat diam, terangkat 3D saat hover/fokus (`#006BA0` depth untuk input), tanpa *overlay* biru pada tombol solid maupun double focus ring.
  - `DocumentFolderCard`: kartu folder tab bertelinga S-curve di `/`, `/home`, dan `/wallet`.
  - `WaterBottleGraphic`, `ActivityRingsCard`, `SpendingRingCard`, `SwipeNoteRow`: micro-interaction interaktif di `/` dan workspace terkait.

## 5. Status Halaman & Fitur Terkini
| Halaman | Status Design v4.0 | Catatan Aktual |
| :--- | :--- | :--- |
| `/` (Landing) | **Selesai (v4.0 Penuh)** | Intro curtain (`INTRO_HOLD_MS=2000`), Navbar collapse ke logo tengah, Hero Fan Cards (`01–03`), Cover-Flow Liquid Carousel 7 fitur (panah samping, judul atas, Mood Slider spring + layered ripples), Chunky Sky Dome (`GSAP` + `Lenis`), 3 `DocumentFolderCard`, FAQ Master-Detail & accordion animasi + `/api/faq-feedback`, Footer Smile Dome + morphing `"Kembali ke atas ↑"` |
| `/login`, `/register`, `/verify-otp`, `/forgot-password`, `/onboarding` | **Selesai (v4.0 Penuh)** | Light-Only `#FBF7F0`, `Fredoka`/`Titan One`, input `.kindy-input` & `CodeSlots` (2D → depth saat fokus), tombol `.kindy-pill-btn`, & 2D `<MoodPeekMonster />` di seluruh slide & preloader |
| `/home`, `/pet`, & `/check-in` | **Selesai (v4.0 Penuh)** | `/home`: top bar personal + Bell desktop, Pet Card ringkas (`PetStreakStage` 3D `.webp` + rename + CTA `/pet`), Kalender Mingguan kotak warna + wajah 2D, 4 `DocumentFolderCard`, & preview `Tugas Terbaru` + `Acara Mendatang`. `/pet`: panggung langit/bukit, kartu Streak kalender, Bekal kanan (`+15 XP`), tab `Misi Harian` (5 quest) ↔ `Wardrobe` drag-drop. `/check-in`: Spring Mood Slider + ripple + `BreathingModal` 2D |
| `/wellness`, `/wallet`, `/notes` | **Selesai (v4.0 Penuh)** | Water slosh `#AEE2FA` + habit pastel & toast 2D; Wallet 3 `DocumentFolderCard` + `SpendingRingCard` darkCard; Notes kertas `#FFFDF8` + `SwipeNoteRow` + empty state 2D |
| `/focus`, `/task`, `/calendar`, `/settings` | **Selesai (v4.0 Penuh)** | Focus stage Butter/Mint + alarm 3× berulang & SW notification; Task pastel + empty/toast 2D + task reminders di `/api/cron/reminders`; Calendar kotak warna & wajah 2D + dropdown `reminderMinutesBefore`; Settings Light-Only |

## 6. Design Token Aktif (`src/app/globals.css`)
- **Theme v4.0 Light-Only (`:root` & `.kindy-light-lock`):** Kanvas utama `#FBF7F0`, surface `#F8FAFC`, sunken `#E4ECF4`, border `#0F2033` (`border-2`), solid drop shadow `0 3px/4px/5px/6px 0 #0F2033`, Hero sky `#AEE2FA`, Ocean Cerulean `#006BA0`, Mascot Dome `#8CCBF0` / `#C6E8F8`, Butter `#FEE88C`, Mint `#C6E8D6`, Peach `#FED6B8`, Muted Coral `#F6C6C6`, Outline accent `.kindy-outline-word`, plus `.kindy-pill-btn`.
- **Font:** `Titan One` (`--font-titan`), `Fredoka` (`--font-fredoka`), `Plus Jakarta Sans` (`--font-jakarta`), `Caveat` (`--font-caveat`), `JetBrains Mono` (`--font-jetbrains-mono`, `tabular-nums`).

## 7. Perbedaan dengan `docs/PRD.md`, Legacy & Utang Teknis
- **Perbedaan dengan `docs/PRD.md`:**
  1. Seluruh aplikasi kini memakai **Playful Tactile Color-Block × Soft Neo-Brutalism (v4.0 Light-Only `#FBF7F0`)** dengan sistem 5 font (`Titan One`, `Fredoka`, `Plus Jakarta Sans`, `Caveat`, `JetBrains Mono`).
  2. Rute auth dipisah (`/login`, `/register`, `/verify-otp`, `/forgot-password`); Next.js 16 memakai `src/proxy.ts`.
  3. `/home` dilengkapi **Pet Streak** (5 Daily Quests acak, XP/Level 1–50, feed camilan/minuman, drag-drop aksesoris kelipatan 5 level, beku 1–3 hari & kuota pulihkan bulanan 3/4/5) dengan `.webp` hanya di Pet Streak dan 2D SVG di tempat lain.
  4. `/focus` dilengkapi Web Worker, global `FocusFloatingPill`, Document/Canvas PiP, Wake Lock, alarm audio berulang 3× + SW `showNotification`, break auto-transition, dan guard `< 1 menit`.
  5. `/calendar` memakai kotak tanggal warna & wajah 2D mood + dropdown pengingat; `/api/cron/reminders` mencakup Habit, Event, dan Task jatuh tempo.
- **Utang Teknis Ringan:**
  - `.env.example` baru memuat `TIDB_*`, `JWT_SECRET`, `CLOUDINARY_*`, `SMTP_*` (belum mencantumkan env opsional `RESEND_*`, `GOOGLE_*`, `GCAL_*`, `VAPID_*`, `CRON_SECRET`).
  - Web Push background (`/api/cron/reminders`) saat tab browser tertutup membutuhkan env `VAPID_*` + layanan cron eksternal (mis. `cron-job.org`) untuk memicu endpoint secara berkala.
