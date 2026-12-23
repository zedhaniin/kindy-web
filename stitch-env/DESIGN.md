# Kindy — DESIGN.md (Design System & Product UI Specification)

> **Version:** 2.0 (Smiling Squircle + 3-Pet Streak Companion + Unified Notes & Wellness)  
> **Product:** Kindy — *"Teman Online Ceria & Bebas Tekanan"*  
> **Target Audience:** Teenagers & Gen Z / Young Adults (Indonesia)  
> **Language:** Casual-warm Indonesian (*kamu / aku*)  
> **Aesthetic Direction:** **Soft Neo-Brutalism × Soft Neumorphism Pet Stages**

---

## 1. Brand Soul & Non-Negotiable Principles

Kindy is **not** a rigid productivity tracker or clinical therapy dashboard. It is a warm, cheerful, safe online room where users who struggle to open up to others can express emotions safely, care for a personal streak pet, receive gentle reminders, and manage notes/PDFs and daily wellness **without pressure**.

1. **Zero Guilt / Zero Pressure:** Never show harsh red "overdue", "failed", or "streak broken" warnings. Past-due items gently say *"Masih bisa dilanjut pelan-pelan 💛"*.
2. **Privacy First (Zero AI in Diary):** Private Diary has **no AI chatbot** or automated sentiment analysis—just a calm, private writing space owned exclusively by the user.
3. **Light Daylight Canvas Only:** Always render on `#FAFBFD` with subtle `.neo-dots` halftone grid. **Do NOT generate dark mode screens or dark-theme toggles.**
4. **Strict No-Purple Rule:** **Never use purple or violet** anywhere in UI, illustrations, badges, or gradients.
5. **Decoupled User Mood vs. Pet Mood:** The user's daily **Mood Check-In** tracks *the user's own emotions* (6 two-tone moods) and **does not** dictate the Streak Pet's mood. The **Streak Pet** has its own independent mood/state (`Senang & Kenyang`, `Santai • Mau Camilan?`, `Ngantuk (Malam)`) driven by feeding, patting, and time of day.

---

## 2. Official Brand Identity & Mascot System

### 2.1 Smiling Squircle (`KindyIcon` & `KindyLogo`)
- **App Icon / Favicon (`KindyIcon`):** Plump Sunny Amber (`#FBBF24`) superellipse squircle with soft-matte highlight/rim shading, thick arched happy eyes (`^ ^`) and tiny rounded `'w'` smile in Warm Charcoal (`#23211E`), and diffused Soft Coral (`#FB7185`) cheek blush ovals.
- **Horizontal Wordmark (`KindyLogo`):** `KindyIcon` paired with lowercase `Plus Jakarta Sans` ExtraBold `"kındy"` (`#23211E`), where the dot on `"ı"` is replaced by a four-point **Soft Coral (`#FB7185`) sparkle star**.

### 2.2 Three Selectable Streak Pets (`KindyPet`)
Users pick their personal companion during Onboarding or anytime via **"Pilih Wujud Kindy-mu"**:
1. **`axolotl` (Axolotl):** Wide mochi head, 3-lobe scalloped frills, sitting torso, cream belly patch, paddle tail. Signature gear: **Sparkle Clip**.
2. **`froggy` (Playful Froggy):** Tall twin eye mounds, wide puffed cheeks, cream belly oval, sitting webbed paws. Signature gear: **Cozy Scarf**.
3. **`seal` (Chubby Seal):** Plump 3/4 slouching curve, forward flippers with delicate toe lines, tail flipper, curved whiskers. Signature gear: **Yuzu Citrus**.

- **Two Framing Variants:**
  - `variant="full"`: Full-body pet inside Dashboard Streak Pet card, Landing hero, Onboarding, and Auth curtain, with gentle `.mascot-breathe` idle motion and `.mascot-nudge` bounce on tap.
  - `variant="crop"`: Zoomed bottom-edge Check-In crop inside Mood Check-In stages, 6 mood buttons, and 7-day `Minggu Ini` strip.
- **Streak Gear Progression (Default: `none` / Polos):**
  `Polos` (Streak 0) → `Sparkle Clip` (2d) → `Cozy Scarf` (3d) → `Round Glasses` (5d) → `Headphones` (7d) → `Yuzu Citrus` (10d).
- **High-Contrast Dark Mood Rule:** `tired` (`#7C5E53`) and `sad` (`#446FA0`) keep `#FFFDF9` sclera & lid highlight rims for crisp eye readability.

---

## 3. Color Palette (Bright Candy-Pop + Soft Neumorphism Stages)

### 3.1 Canvas, Ink & Brand Tokens
| Token | Hex / Value | On-Color | Usage |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#FAFBFD` | `#1E2030` | Main background + `.neo-dots` (`22px` radial grid) |
| `--bg-surface` | `#FFFFFF` | `#1E2030` | Bento cards, editor, modals, floating dock |
| `--bg-surface-variant` | `#F3F5FA` | `#5B6075` | Subtle inset tracks, tab rails |
| `--bg-warm-paper` | `#FFFDF7` | `#1E2030` | Diary paper, revealed cards, Mood Jar |
| `Brand Blue (Login)` | `#2563EB` | `#FFFFFF` | Login curved curtain, primary CTAs, active tabs |
| `Brand Red (Register)` | `#EF4444` | `#FFFFFF` | Register curved curtain, highlight CTAs, PDF badges |
| `Sunny Yellow` | `#FFE853` | `#1E2030` | Kindness Sparks wallet, Daily Login badges |
| `Fresh Mint` | `#38EBA7` | `#1E2030` | Calendar, Wellness, completion checkmarks |
| `Bubblegum Pink` | `#FF5C97` | `#FFFFFF` | Private Diary, Mode Shred Beban, hearts |
| `Sky Cyan` | `#3FD9FF` | `#1E2030` | Notes & PDF, SloshGauge water fill, info pills |
| `Warm Peach` | `#FF8E53` | `#1E2030` | Streak pills, soft archive/past-due indicators |

### 3.2 Soft Neumorphism Pet Stage & Two-Tone Mood Tokens
- **Neumorphic Stage Tokens (`KINDY_COLORS`):** Surface `#EFECE6`, Warm Shadow `#D4CFC5`, Light Highlight `#FFFFFF`, Brand Amber `#FBBF24` (active mood pill & selected pet CTA), Soft Coral `#FB7185`, Warm Charcoal `#23211E`, Warm Cream `#FFFDF9`.
- **6 Two-Tone Moods (`MOOD_CONFIG`):**
  - **Senang (`happy`):** Character `#E85D2A` / Stage `#FAD2E1`
  - **Tenang (`calm`):** Character `#268C7F` / Stage `#D8F3DC`
  - **Lelah (`tired`):** Character `#7C5E53` / Stage `#EFE5D8`
  - **Sedih (`sad`):** Character `#446FA0` / Stage `#DCE9F5`
  - **Cemas (`anxious`):** Character `#2F9458` / Stage `#FBE870`
  - **Kesal (`angry`):** Character `#CC3F55` / Stage `#FCD5C5`
- **Active Mood Button Rule:** Selected mood check-in button always uses **Brand Amber `#FBBF24`** with `#23211E` text.

---

## 4. Typography & Elevation

- **Display / Headings (`--font-display`):** `Bricolage Grotesque` (700, 800)
- **UI & Body (`--font-sans`):** `Plus Jakarta Sans` (400–800)
- **Mono / Counters / Badges (`--font-mono`):** `JetBrains Mono` (400–800)
- **Diary Handwriting (`--font-handwriting`):** `Caveat` (500–700)
- **Soft Neo-Brutalist Card:** `border: 2px solid rgba(30, 32, 48, 0.78); border-radius: 32px; box-shadow: 4px 5px 0px rgba(30, 32, 48, 0.14);`
- **Soft Neumorphic Stage (`neu-card` / `neu-well`):** `#EFECE6` base with `10px 10px 20px #D4CFC5, -10px -10px 20px #FFFFFF` (or `inset 6px 6px 12px ...` for wells).

---

## 5. Global App Shell & Navigation

1. **Floating Top Bar (`AppTopBar`):**
   - Left: `KindyLogo` (`KindyIcon` + `kındy` with coral star) + `"Ruang Aman {userName}"` pill.
   - Right: Sunny `"Sparks"` pill, Sky `"Panduan"` button, and Logout button.
2. **Floating Bottom Dock (`Dock`):**
   - Centered frosted white `neo-card` (`h-[64px]`, `rounded-2xl`) with 6 core destinations:
     1. **Beranda** (`/dashboard`)
     2. **Diary** (`/diary`)
     3. **Cards** (`/cards`)
     4. **Kalender** (`/calendar`)
     5. **Notes** (`/notes` — unified Idea Dump + Folder & PDF Vault)
     6. **Wellness** (`/wellness` — Hydration SloshGauge + Meals + Light Workout)
   - Mobile (`390px`): 4 primary tabs + `"Lainnya"` drawer so labels never wrap or collide.

---

## 6. Screen-by-Screen Blueprint

1. **Landing Page (`/`):** Top nav with `KindyLogo`, Blue `Masuk`, Red `Gabung Gratis`. Hero card featuring all 3 `KindyPet` companions (`Axolotl`, `Froggy`, `Seal`) inside two-tone mood tiles + 6-card Neo-Bento feature overview.
2. **Auth Split-Screen & OTP (`/login`, `/register`, `/verify-otp`, `/forgot-password`):**
   - Desktop curved-curtain split card: Cobalt Blue (`#2563EB`) curtain on Login, Coral Red (`#EF4444`) curtain on Register, `KindyLogo` pill at top, breathing `KindyPet` on `#FFFDF9` card, clean `"Login"` / `"Membuat Akun"` headings (no eyebrow pills above titles).
   - OTP verification with 6 `CodeSlots` boxes.
3. **Onboarding (`4-Step Stepper` at `/onboarding`):**
   - Step 1: Welcome (`Kenalan`), Step 2: **"Pilih Wujud Kindy-mu"** (`PetPickerGrid` with live 6-mood preview for `Axolotl`, `Playful Froggy`, `Chubby Seal`), Step 3: Private Diary & Notes, Step 4: Companion & `+15 Sparks` welcome gift.
4. **12-Column Bento Dashboard (`/dashboard`):**
   - **Row 1 (`7 + 5` on desktop):**
     - Left (`7 cols`): **Mood Check-In** — Greeting + right-aligned two-tone Check-In stage (`KindyPet variant="crop"`), 6 mood buttons (`#FBBF24` active), supportive reply, quick note form, 7-day `Minggu Ini` strip, and `My Mood Jar`.
     - Right (`5 cols`): **Streak Pet Card** — Streak & Level badges, pet name + `"Ganti Wujud"` modal trigger, independent-mood `KindyPet variant="full"` stage (`Senang & Kenyang` / `Santai • Mau Camilan?` / `Ngantuk (Malam)`), wrapped Streak Gear pills (`Polos` → `Yuzu Citrus`), XP progress bar, `Elus` button, and 3 treat buttons (`-30 Sparks`).
   - **Row 2 (`4 + 4 + 4` on desktop):**
     - **Kartu Penyemangat Hari Ini** (tilted layered card stack + portaled Daily Login reveal modal).
     - **Ruang Cepat** (2×2 shortcuts: `Tulis Diary`, `Putar Gacha`, `Notes & PDF`, `Wellness`).
     - **Kindness Sparks Wallet** + `Gacha →` + live activity feed.
   - **Row 3 (`12 cols`):** **Pengingat Lembut Hari Ini** upcoming agenda preview.
5. **Private Diary (`/diary`):**
   - Distraction-free two-column editor (zero AI, shuffleable prompt, 6 `KindyPet crop` mood tags with `#FBBF24` active pill, paper styles `Polos` / `Bergaris` / `Tulis Tangan`, **custom Topic Folders** `+ Buat Folder`) + right panel with **Topic & Monthly filters**, `SwipeRow` archive + `FuseButton` undo, `HoldButton` delete, and **Mode Shred Beban** visual paper shredder.
6. **Cards & Card Carousel Gacha (`/cards`):**
   - `RubberSegment` tabs (`Mesin Gacha`, `Album Koleksi`, `Riwayat Sparks`).
   - **Horizontal Card Carousel:** All mystery cards start **face-down** (`KindyLogo` / `KindyIcon` patterned card backs). Clicking `Putar Carousel (-30 Sparks)` smoothly lands a mystery card in the center `▼ Slot Terpilih` frame; clicking that card triggers a `620ms` 3D `rotateY(180deg)` flip reveal + confetti + `Sematkan ke Profil`.
7. **Kalender & Pengingat Lembut (`/calendar`):**
   - Monthly interactive calendar + gentle agenda checklist (`SpringCheck` + confetti, `BellToggle`, email reminder, zero-guilt past-due tags).
8. **Notes, Folder & PDF (`/notes`):**
   - Unified Idea Dump + Vault: React Bits `Folder` grid with nested breadcrumbs, `+ Folder Baru`, quick colorful sticky notes (`ide`, `random`, `belajar`, `self_care`) with 1-click convert to Diary/Reminder, `SwipeRow` + `FuseButton` undo, `ShredderModal`, `HoldButton` delete, Cloudinary direct PDF/scan upload, and preview modal.
9. **Wellness Tracker (`/wellness`):**
   - Left (`5 cols`): Interactive draggable **SloshGauge** water bottle (`ml / goal`, animated wave crest, spring slosh tilt, `1.5L / 2L / 2.5L` presets, `-250ml / +250ml` buttons).
   - Right (`7 cols`): **Pengingat Makan** (4 check-ins) & **Workout Ringan** (3 check-ins) with `SpringCheck` + confetti + `+10 Sparks` daily self-care reward.
