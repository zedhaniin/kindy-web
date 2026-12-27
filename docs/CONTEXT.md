# Kindy (`kindy-web`) — Repository Context (Single Source of Truth)

> Ringkasan faktual kondisi codebase terkini untuk sinkronisasi diskusi teknis & desain. Jangan tulis nilai secret `.env.local` di dokumen ini.

## 1. Tech Stack & Versi Utama (`package.json`)
- **Framework:** `next` `16.5.0` (App Router, Turbopack, `src/proxy.ts`), `react` `19.3.1`, `react-dom` `19.3.1`, `babel-plugin-react-compiler` `1.0.0`, `typescript` `^5`
- **Styling & UI:** `tailwindcss` `4.3.3` + `@tailwindcss/turbopack` `4.3.3`, CSS variables di `src/app/globals.css`, `lucide-react` `^1.88.0`, `motion` `^15.0.1`, `canvas-confetti` `^1.9.4`, `clsx` `^2.1.1`, `tailwind-merge` `^3.7.3`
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
- **Komponen Utama (`src/components/`):** `layout/AppShell.tsx`, `theme/ThemeProvider.tsx`, `brand/{KindyBrandMark,KindyPreloader,PloppBackdropShapes}.tsx`, `landing/{LandingNavbar,LandingHero,LandingFeatureBento,LandingInfoSections}.tsx`, `mascot/{Mascot,MoodPeekMonster,KindySpeechBubble}.tsx`, `auth/{AuthSplitShell,AuthFlowShell,AuthVisualStage,LoginForm,RegisterForm,LogoutButton}.tsx`, `onboarding/OnboardingCarousel.tsx`, `checkin/MoodCheckInView.tsx`, `home/{HomeDashboard,BreathingModal,SpotlightTour}.tsx`, `calendar/CalendarWorkspace.tsx`, `task/TaskWorkspace.tsx`, `focus/{FocusTimerProvider,FocusPipProvider,FocusFloatingPill,FocusWorkspace}.tsx`, `notes/NotesWorkspace.tsx`, `wellness/{WellnessWorkspace,WaterBottleGraphic}.tsx`, `wallet/WalletWorkspace.tsx`, `settings/SettingsView.tsx`
- **Pemakaian Aset Maskot (`.webp` vs 2D SVG):**
  - **2D SVG (`<MoodPeekMonster />`, `<KindyBrandMark />` / `<KindyLogo />`, `<KindySpeechBubble />`):** Landing Page (`/`: Hero, 6 Bento, Closing CTA), seluruh alur Auth (`/login`, `/register`, `/verify-otp`, `/forgot-password`), serta halaman Check-In (`/check-in`).
  - **Statis `.webp` (`<Mascot />` dari `public/mascot/monster/{hero,wave,peek,comfort,celebrate}.webp`):** Preloader (`KindyPreloader`), `/onboarding` (`OnboardingCarousel` 4 slide), `/home` (`HomeDashboard` Pet Highlight & `SpotlightTour`), `TaskWorkspace` (banner & empty state), `NotesWorkspace` (empty state), `FocusWorkspace` (chip apresiasi), dan `WellnessWorkspace` (badge pencapaian).
- **Aset & Worker (`public/`):** `mascot/monster/{hero,wave,peek,comfort,celebrate}.webp`, `workers/focus-timer.worker.js`, `sw.js`, `images/kindy-logo.svg`

## 3. Database, Auth & Daftar Nama Environment Variables
- **Skema `src/db/schema.ts` (20 tabel, UUIDv4, semua data user scoped `userId` kecuali agregat FAQ):**
  `users`, `auth_accounts`, `otp_tokens`, `sessions`, `mood_logs`, `affirmations`, `tasks`, `calendar_events`, `google_calendar_connections`, `focus_categories`, `focus_sessions`, `note_folders`, `notes`, `habits`, `habit_logs`, `wallet_pockets`, `wallet_transactions`, `notifications`, `push_subscriptions`, `faq_feedback`.
- **Auth & Email:** Cookie session `kindy_session` (`HttpOnly`, `SameSite=Lax`, SHA-256 hash di tabel `sessions`), password hash `bcryptjs`, Google OAuth (`openid email profile`) dengan auto account-linking di `auth_accounts`. Email OTP 6 digit memakai **Resend** sebagai primary + **SMTP Nodemailer** sebagai fallback otomatis (`src/lib/email.ts`).
- **Nama Env Vars (hanya nama, cek `.env.local` / Vercel untuk isi):**
  - DB: `TIDB_HOST`, `TIDB_PORT`, `TIDB_USER`, `TIDB_PASSWORD`, `TIDB_DATABASE`
  - Auth & Enkripsi: `JWT_SECRET`, `GCAL_ENCRYPTION_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
  - Email: `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`
  - Media & Push/Cron: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `CRON_SECRET`, `NODE_ENV`

## 4. Komponen Global, Provider & Utilitas Kunci
- **`ThemeProvider`** (`src/app/layout.tsx`): Mengelola `light` (default), `dark` (Dark Slate), `system`, anti-FOUC inline script, + `<Analytics />` dari `@vercel/analytics/next`.
- **`AppShell`** (`src/app/(app)/layout.tsx`): Desktop Collapsible Sidebar (7 menu) + Mobile Floating Dock Opsi C (5 slot + Neo-Bento bottom sheet Menu), membungkus `FocusTimerProvider` → `FocusPipProvider` + `FocusFloatingPill` (lintas rute).
- **`FocusTimerProvider` & `FocusPipProvider`**: Engine timer lintas halaman memakai Dedicated Web Worker (`250ms`), `Date.now()` timestamp (`endAtMs`), `localStorage` per `userId`, Screen Wake Lock (`navigator.wakeLock`), Web Audio chime, notifikasi OS, Document PiP (`Standar` & `Mini` full-bleed) + Canvas `<video>` PiP fallback, serta floating pill draggable (`FocusFloatingPill`) termasuk di tab `/focus`.
- **Client/Server Split Helpers:** `focus-shared.ts` dan `wallet-shared.ts` dipisah agar komponen client tidak pernah mengimpor `src/db/index.ts` (`mysql2`). `timezone.ts` menjaga tanggal lokal sesuai `users.timezone`.

## 5. Status Halaman & Fitur Terkini
| Halaman | Status | Catatan |
| :--- | :--- | :--- |
| `/` (Landing) | Polish Batch 1–2 Beres | Navbar translucent, Hero Plopp + highlight `#FEE88C`, Cara Kerja `01–03`, Strip Prinsip Aman, 6 Bento (Notes tanpa prompt), Closing CTA, FAQ terbungkus card + `/api/faq-feedback` |
| `/login`, `/register`, `/verify-otp`, `/forgot-password` | Polish Batch 1–2 Beres | Shell & logo 2D konsisten, clipping lengkung & `autoFocus` diperbaiki, password rules, `CodeSlots` & step indicator |
| `/onboarding`, `/check-in` | Beres | Carousel 4 slide (`.webp`); 7-emotion check-in + `<MoodPeekMonster />` 2D SVG |
| `/home` | Beres | Pet Highlight (`.webp`), afirmasi, Mini Kalender, 4 preview real, Tour 5 langkah, Napas 4-4-4 |
| `/task`, `/calendar` | Beres | CRUD, priority, filter, 3-lapis kalender, `.ics`, GCal template & OAuth sync |
| `/focus` | Upgrade Beres | Worker, global pill, PiP Mini/Standar, Wake Lock, Break auto-transition, `<1m` guard |
| `/notes` | Beres | Folder kustom, pin, search, `hideNotesPreview` (tanpa prompt & tanpa upload PDF/scan) |
| `/wellness` | Upgrade Beres | Botol air SVG animasi klik-untuk-minum, 4 habit default + kustom + reminder |
| `/wallet` | Beres | 4 kantong default, ledger BIGINT, transfer internal dikecualikan, privacy eye |
| `/settings` | Beres | Profil/avatar Cloudinary, tema, timezone, GCal OAuth, Web Push PWA, Ekspor JSON, Hapus Akun |

## 6. Design Token Aktif (`src/app/globals.css`)
- **Style:** **Soft Neo-Brutalism** (halftone dot-grid `22px`, border `2px` `--border-ui`, *hard offset shadow* `4px 5px 0px var(--neo-shadow)` & fisika tombol tekan).
- **Light (Default):** `--bg-base: #F4F6F8`, `--bg-surface: #F8FAFC`, `--bg-sunken: #E4ECF4`, `--text-primary: #0F2033`, `--text-secondary: #3C5269`, `--border-ui: #1F354D`, `--brand-primary: #006BA0`, `--brand-pastel: #C6E8F8`, `--accent-butter: #FEE88C`.
- **Dark Slate (`.dark`):** `--bg-base: #121E2B`, `--bg-surface: #17293B`, `--bg-sunken: #0F2033`, `--text-primary: #E8EEF4`, `--text-secondary: #A0B8CB`, `--border-ui: #6E97B8`, `--brand-primary: #64B8E8`, `--brand-pastel: #173B55`.
- **Font:** `Plus Jakarta Sans` (`--font-jakarta`) & `JetBrains Mono` (`--font-jetbrains-mono`, `tabular-nums`).

## 7. Perbedaan dengan `docs/PRD.md`, Legacy & Utang Teknis
- **Perbedaan dengan `docs/PRD.md`:**
  1. Rute auth dipisah (`/login`, `/register`, `/verify-otp`, `/forgot-password`) selain split-card di `/login`.
  2. Next.js 16 memakai `src/proxy.ts` menggantikan `middleware.ts`.
  3. `/focus` diperluas dengan global timer, Web Worker, Wake Lock, Document/Canvas PiP, Web Audio chime, break auto-transition, dan guard early-finish `< 1 menit`.
  4. `/wellness` tracker air memakai SVG botol air interaktif (`WaterBottleGraphic`).
  5. `/notes` menghilangkan mode Prompt Ringan (fokus catatan bebas + folder + sembunyikan cuplikan).
  6. Env auth/DB menggunakan `JWT_SECRET` & `TIDB_*` (bukan `SESSION_SECRET`/`DATABASE_URL`), dan email mendukung Resend + fallback SMTP Nodemailer.
- **Utang Teknis & Sisa Legacy:**
  - *(Selesai)* Tabel `faq_feedback` sudah di-push ke TiDB dan file sementara `contoh faq buat kindy.mp4` sudah dihapus dari root.
  - Komponen sisa pra-rombak di `src/components/`: `PhaseStubCard.tsx`, `magicui/*`, `ui/InteractiveHoverButton.tsx`, dan `reactbits/*` (kecuali `CodeSlots.tsx` yang masih dipakai OTP `/verify-otp`) belum dibersihkan.
  - `.env.example` baru memuat `TIDB_*` (`TIDB_DATABASE=kindy`), `JWT_SECRET`, `CLOUDINARY_*`, serta `SMTP_*`, dan belum mencantumkan variabel `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GCAL_ENCRYPTION_KEY`, `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, atau `CRON_SECRET`.
  - Fitur Google Login, Google Calendar OAuth, Web Push, dan cron `/api/cron/reminders` otomatis nonaktif dengan pesan ramah jika env opsionalnya belum diisi.
  - Halaman dalam aplikasi (`/home`, `/onboarding`, `/check-in`, `/task`, `/calendar`, `/focus`, `/notes`, `/wellness`, `/wallet`, `/settings`) sebagian masih memakai border `1px` (`border` / `--border-soft`) meskipun `.bento-card` & `--shadow-neu-up` sudah mewarisi token Soft Neo-Brutalism dari `globals.css`.
  - Polish UI/UX Batch 1–2 selesai pada Logo 2D (`kindy-logo.svg` & `KindyLogo`), Landing Page interaktif (Hero + Profil + 6 Bento + Panel Register + FAQ card + Footer), Auth flow (`/login`, `/register`, `/verify-otp`, `/forgot-password`), serta transisi penuh token visual ke **Soft Neo-Brutalism**.
