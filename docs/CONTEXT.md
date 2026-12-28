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
  - App Shell (`(app)/layout.tsx`): `/home`, `/dashboard` (redirect `/home`), `/check-in`, `/task`, `/calendar`, `/focus`, `/notes`, `/wellness`, `/wallet`, `/settings`
- **API Routes (`src/app/api/`):**
  - Auth & Akun: `auth/{login,register,logout,verify-otp,resend-otp,forgot-password,google,google/callback,onboarding,tour}`, `account/{export,delete}`, `settings`
  - Fitur: `mood`, `tasks`, `tasks/[id]`, `calendar`, `calendar/[id]`, `focus/{categories,sessions}`, `note-folders`, `note-folders/[id]`, `notes`, `notes/[id]`, `wellness`, `wallet/pockets`, `wallet/pockets/[id]`, `wallet/transactions`, `wallet/transactions/[id]`, `notifications`
  - Integrasi: `gcal`, `gcal/{connect,callback}`, `push/subscribe`, `cron/reminders`, `cloudinary/sign`, `faq-feedback`
- **Database (`src/db/`):** `index.ts` (pool TiDB), `schema.ts` (20 tabel), `seed-v2.ts` (`npm run db:seed`)
- **Utilities (`src/lib/`):** `auth.ts`, `email.ts`, `otp.ts`, `timezone.ts`, `moods.ts`, `affirmations.ts`, `streak.ts`, `home.ts`, `calendar.ts`, `wellness.ts`, `wallet.ts`, `wallet-shared.ts`, `focus-shared.ts`, `focus-audio.ts`, `focus-tab-ux.ts`, `faq-data.ts`, `cloudinary.ts`, `crypto.ts`, `gcal-sync.ts`, `utils.ts`
- **Komponen Utama (`src/components/`):**
  - Global & Brand: `layout/AppShell.tsx`, `theme/ThemeProvider.tsx`, `brand/{KindyBrandMark,KindyPreloader,PloppBackdropShapes}.tsx`
  - Landing Page (`/`): `landing/{LandingClientExperience,LandingNavbar,LandingHero,LandingFeatureBento,LandingInfoSections}.tsx`
  - Maskot: `mascot/{Mascot,MoodPeekMonster,KindySpeechBubble}.tsx`
  - Auth & Onboarding: `auth/{AuthSplitShell,AuthFlowShell,AuthVisualStage,LoginForm,RegisterForm,LogoutButton}.tsx`, `onboarding/OnboardingCarousel.tsx`
  - Workspace Fitur: `checkin/{CheckInRouteClient,MoodCheckInView}.tsx`, `home/{HomeDashboard,BreathingModal,SpotlightTour}.tsx`, `calendar/CalendarWorkspace.tsx`, `task/TaskWorkspace.tsx`, `focus/{FocusTimerProvider,FocusPipProvider,FocusFloatingPill,FocusWorkspace}.tsx`, `notes/{NotesWorkspace,SwipeNoteRow}.tsx`, `wellness/{WellnessWorkspace,WaterBottleGraphic,ActivityRingsCard}.tsx`, `wallet/{WalletWorkspace,SpendingRingCard}.tsx`, `settings/SettingsView.tsx`
- **Pemakaian Aset Maskot (`.webp` vs 2D SVG):**
  - **2D SVG (`<MoodPeekMonster />`, `<KindyBrandMark />`, `<KindySpeechBubble />`):** Landing Page (`/`), seluruh alur Auth (`/login`, `/register`, `/verify-otp`, `/forgot-password`), dan halaman Check-In (`/check-in`).
  - **Statis `.webp` (`<Mascot />` dari `public/mascot/monster/{hero,wave,peek,comfort,celebrate}.webp`):** Preloader (`KindyPreloader`), `/onboarding` (`OnboardingCarousel`), `/home` (`HomeDashboard` & `SpotlightTour`), `TaskWorkspace`, `NotesWorkspace`, `FocusWorkspace`, dan `WellnessWorkspace`.
- **Aset & Worker (`public/`):** `mascot/monster/{hero,wave,peek,comfort,celebrate}.webp`, `workers/focus-timer.worker.js`, `sw.js`, `images/kindy-logo.svg`

## 3. Database, Auth & Daftar Nama Environment Variables
- **Skema `src/db/schema.ts` (20 tabel, UUIDv4, semua data user scoped `userId` kecuali `faq_feedback`):**
  `users`, `auth_accounts`, `otp_tokens`, `sessions`, `mood_logs`, `affirmations`, `tasks`, `calendar_events`, `google_calendar_connections`, `focus_categories`, `focus_sessions`, `note_folders`, `notes`, `habits`, `habit_logs`, `wallet_pockets`, `wallet_transactions`, `notifications`, `push_subscriptions`, `faq_feedback`.
- **Auth & Email:** Cookie session `kindy_session` (`HttpOnly`, `SameSite=Lax`, SHA-256 hash di tabel `sessions`), `bcryptjs`, Google OAuth (`openid email profile`) dengan auto account-linking di `auth_accounts`. OTP 6 digit memakai **Resend** primary + **SMTP Nodemailer** fallback otomatis (`src/lib/email.ts`).
- **Nama Env Vars:**
  - DB: `TIDB_HOST`, `TIDB_PORT`, `TIDB_USER`, `TIDB_PASSWORD`, `TIDB_DATABASE`
  - Auth & Enkripsi: `JWT_SECRET`, `GCAL_ENCRYPTION_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
  - Email: `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`
  - Media & Push/Cron: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `CRON_SECRET`, `NODE_ENV`

## 4. Komponen Global, Provider & Micro-Interaction Kunci
- **`ThemeProvider` (`src/app/layout.tsx`):** Memuat 5 Google Fonts (`Plus_Jakarta_Sans`, `JetBrains_Mono`, `Titan_One`, `Fredoka`, `Caveat`), mengelola tema + `<Analytics />`. Landing Page `/` dikunci ke mode terang (`.kindy-light-lock`).
- **`AppShell` (`src/app/(app)/layout.tsx`):** Collapsible Sidebar desktop + Floating Bottom Dock mobile + `FocusTimerProvider` → `FocusPipProvider` + `FocusFloatingPill` lintas rute.
- **Komponen Micro-Interaction Terbaru (`v4.0`):**
  - `WaterBottleGraphic`: simulasi gelombang cairan slosh 1D, meniskus, gelembung, tap `+1` + drag vertikal (`onDragPercent`/`onCommitPercent`).
  - `ActivityRingsCard`: ring konsentris ala *Apple Activity Card* di Slide 0 `/` dan `/wellness`.
  - `SpendingRingCard`: cincin kategori interaktif berpegas redaman di Slide 6 `/` dan `/wallet`.
  - `SwipeNoteRow`: baris catatan geser kiri/kanan (*Sematkan*, *Hapus*, *Edit*) di Slide 5 `/` dan `/notes`.

## 5. Status Halaman & Fitur Terkini
| Halaman | Status Design v4.0 | Catatan Aktual |
| :--- | :--- | :--- |
| `/` (Landing) | **Selesai (v4.0 Penuh)** | Intro curtain (`INTRO_HOLD_MS=2000`), Navbar collapse ke logo tengah, Hero Fan Cards (`01–03`), Cover-Flow Liquid Carousel 7 fitur (panah samping, judul atas, Mood Slider spring + layered ripples), Chunky Sky Dome (`GSAP` + `Lenis`), 3 Document Folder stats (`6 Fitur`, `7 Mood`, `Gratis`), FAQ Master-Detail + `/api/faq-feedback`, Footer Smile Dome + morphing `"Kembali ke atas ↑"` |
| `/wellness`, `/wallet`, `/notes` | **Widget Upgrade Beres** (UI shell masih tema v3.1) | Fitur interaktif baru (`WaterBottleGraphic` slosh, `ActivityRingsCard`, `SpendingRingCard`, `SwipeNoteRow`) sudah terpasang & tersambung ke API/DB; menunggu penyelarasan styling menyeluruh ke v4.0 |
| `/login`, `/register`, `/verify-otp`, `/forgot-password` | **Beres (Masih gaya v3.1)** | Berfungsi penuh (`AuthSplitShell`/`AuthFlowShell` + 2D SVG); perlu penyelarasan ke gaya v4.0 Light-First & `Fredoka`/`Titan One` jika ingin seragam dengan `/` |
| `/onboarding`, `/check-in`, `/home`, `/task`, `/calendar`, `/focus`, `/settings` | **Fungsi Beres (Masih gaya v3.1)** | Semua alur & API aktif berjalan; tampilan masih memakai token lama `#F4F6F8` / `.bento-card` + `.webp` (di `/home`, `/onboarding`, `/task`, `/focus`) dan siap dirancang ulang selaras tema Landing `/` |

## 6. Design Token Aktif (`src/app/globals.css`)
- **Theme v4.0 Landing (`kindy-light-lock`):** Light-only hangat `#FBF7F0`, Hero sky `#AEE2FA`, Ocean Cerulean `#006BA0`, Mascot Dome `#8CCBF0` / `#C6E8F8`, Butter `#FEE88C`, Mint `#C6E8D6`, Peach `#FED6B8`, Ink/Border `#0F2033` (`border-2`, solid shadow `0 3px/4px/6px 0 #0F2033`), Outline accent `.kindy-outline-word`.
- **Theme Internal App Saat Ini (`.bento-card` di `globals.css`):** Light `--bg-base: #F4F6F8`, `--bg-surface: #F8FAFC`, `--bg-sunken: #E4ECF4`, `--border-ui: #1F354D` (plus Dark Slate `.dark: #121E2B` yang rencananya disederhanakan ke Light-First selaras `/`).
- **Font:** `Titan One` (`--font-titan`), `Fredoka` (`--font-fredoka`), `Plus Jakarta Sans` (`--font-jakarta`), `Caveat` (`--font-caveat`), `JetBrains Mono` (`--font-jetbrains-mono`, `tabular-nums`).

## 7. Perbedaan dengan `docs/PRD.md`, Legacy & Utang Teknis
- **Perbedaan dengan `docs/PRD.md`:**
  1. Landing Page (`/`) bergeser dari framing "ruang tenang klinis / Neo-Brutalism `.neo-dots`" menjadi **Temen Harian Habit Tracker yang Ceria & Nyaman** (`Playful Tactile Color-Block`, Light-only, `Titan One` + `Fredoka` + `Caveat`, `GSAP` + `Lenis`).
  2. Rute auth dipisah (`/login`, `/register`, `/verify-otp`, `/forgot-password`); Next.js 16 memakai `src/proxy.ts`.
  3. `/focus` diperluas dengan Web Worker, global `FocusFloatingPill`, Document/Canvas PiP, Wake Lock, Web Audio chime, break auto-transition, dan guard `< 1 menit`.
  4. `/wellness` & `/wallet` & `/notes` memakai widget interaktif slosh bottle, activity rings, spending ring, dan swipe row (tanpa Prompt Ringan & tanpa PDF/scan).
- **Utang Teknis & Sisa Legacy:**
  - Komponen pra-rombak di `src/components/`: `PhaseStubCard.tsx`, `magicui/*`, `ui/InteractiveHoverButton.tsx`, dan `reactbits/*` (kecuali `CodeSlots.tsx` di `/verify-otp`; catatan: `WaterBottleGraphic` & `SwipeNoteRow` kini sudah menggantikan kebutuhan `SloshGauge` & `SwipeRow` lama) belum dibersihkan.
  - `.env.example` baru memuat `TIDB_*`, `JWT_SECRET`, `CLOUDINARY_*`, `SMTP_*` (belum mencantumkan env opsional `RESEND_*`, `GOOGLE_*`, `GCAL_*`, `VAPID_*`, `CRON_SECRET`).
  - Inkonsistensi visual antara Landing Page `/` (v4.0 Light-First Color-Block `Titan One`/`Fredoka`) dengan halaman Auth & Workspace dalam aplikasi (yang masih memakai tema v3.1 `#F4F6F8` + toggle Dark Slate `.dark`).
