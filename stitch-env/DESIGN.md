# Kindy — DESIGN.md (Design System & Product UI Specification)

> **Version:** 1.0 (Stitch Redesign Environment)  
> **Product:** Kindy — Cheerful, Interactive, No-Pressure Online Friend & Mental Health Companion Web App  
> **Target Audience:** Teenagers & Gen Z / Young Adults (Indonesia & Global)  
> **Aesthetic Direction:** **Soft Neo-Brutalism × Playful Kawaii-Geometric Companion**

---

## 1. Brand Soul & Emotional Principles

Kindy is **not** a rigid productivity tracker or clinical therapy dashboard. It is a warm, cheerful, safe online room where users who struggle to open up to others can practice expressing their feelings, receive gentle daily reminders, celebrate small wins, and manage everyday notes and study materials **without pressure**.

- **Zero Guilt / Zero Pressure:** Never use harsh red "overdue/failed/streak broken" warnings. Missed items say *"Masih bisa dilanjut pelan-pelan 💛"*.
- **Privacy First:** Private Diary has **no AI chatbot**—just a calm, safe writing space owned exclusively by the user.
- **Playful & Alive:** Inspired by friendly geometric/blob mascots with expressive cartoon eyes, tactile rounded bento tiles, bright candy colors, and joyful micro-interactions.
- **App-Like Cross-Platform Experience:** Designed primarily for **Responsive Web (Desktop + Mobile)** with a floating bottom **Dock** navigation so mobile feels like a native companion app and desktop feels spacious and modular.

---

## 2. Visual Direction (Synthesized from Reference Moodboard)

1. **Soft Neo-Brutalism (Airy, Not Heavy):**
   - Crisp thin-to-medium ink borders (`1.5px` to `2px solid #1E2030` at ~75%–85% opacity) rather than harsh 3px pitch-black boxes.
   - Subtle offset tactile shadows (`3px 4px 0px rgba(30, 32, 48, 0.13)` or `5px 6px 0px rgba(30, 32, 48, 0.12)`) that compress on click (`translate(2px, 2px)`).
   - Generous rounded corners everywhere: `24px` (`1.5rem`) to `32px` (`2rem`) for cards, `16px` (`1rem`) for buttons/inputs, `9999px` for pills and mood marbles.
2. **Expressive Peeking Mascot & Mood Characters:**
   - Friendly flat/geometric characters with big expressive cartoon eyes (`Aptivo` / `Habitz` / `Suntera` style) peeking from the top/bottom of bento cards, greeting the user, and reacting to mood check-ins.
   - Interactive **"Mood Jar"** concept (`My Jar`): colorful emotion marbles/dots accumulating inside a visual jar alongside a 7-day weekly mini mood check-in strip (`Today` style).
3. **Layered Card Stacks & Notched Cards:**
   - **Tilted Card Stack** (`Reflections` style) for Daily Encouragement Cards and Gacha Card Reveals.
   - **Notched / Tabbed Cards** (`Anna Lane` style) for Flashcard Decks and Vault Folders, giving a physical stationery feel.
4. **Light Daylight Canvas Only (No Dark Mode Default):**
   - Bright, clean daylight paper surface (`#FAFBFD`) with a subtle halftone dot grid (`.neo-dots`: `radial-gradient(rgba(30, 32, 48, 0.08) 1.25px, transparent 1.25px)`, `22px` spacing) so colorful cards pop cleanly while keeping long-form diary reading comfortable on the eyes.

---

## 3. Color Palette (Bright Candy-Pop — **No Purple Theme**)

> **Strict Color Rule:** Do **not** use purple/violet as a primary or theme color. Use **Cobalt Blue** for Login/Primary actions, **Coral Red** for Register/Energy actions, and bright candy accents across the workspace.

### Surface & Ink Tokens
| Token | Hex / Value | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#FAFBFD` | Main app background with subtle `.neo-dots` |
| `--bg-surface` | `#FFFFFF` | Bento cards, diary editor, modals, dock |
| `--bg-warm-paper` | `#FFFDF7` | Optional warm diary paper & reflection cards |
| `--ink-primary` | `#1E2030` | Headings, body text, soft Neo-Brutalist borders |
| `--ink-muted` | `#5B6075` | Secondary descriptions, timestamps, labels |
| `--border-soft` | `rgba(30, 32, 48, 0.78)` | 1.5px–2px crisp card & input borders |
| `--shadow-soft` | `rgba(30, 32, 48, 0.14)` | Subtle offset drop shadows |

### Brand & Candy Accent Colors
| Token | Hex | Contrast Text | Usage |
| :--- | :--- | :--- | :--- |
| `Brand Blue (Login)` | `#2563EB` | `#FFFFFF` | Login split curtain, primary CTAs, active nav highlight |
| `Brand Red (Register)` | `#EF4444` | `#FFFFFF` | Register split curtain, gacha/capture CTAs, PDF badge |
| `Sunny Yellow` | `#FFE853` | `#1E2030` | Kindness Sparks wallet, Happy mood, Daily Card highlight |
| `Fresh Mint` | `#38EBA7` | `#1E2030` | Calendar & Gentle Reminders, Calm mood, completion checks |
| `Hot Bubblegum Pink` | `#FF5C97` | `#FFFFFF` | Private Diary accent, Shredder/emotional release, hearts |
| `Sky Cyan` | `#3FD9FF` | `#1E2030` | Idea Dump, Grateful mood, Info pills |
| `Warm Peach / Tangerine` | `#FF8E53` | `#1E2030` | Flashcards, Tired mood, Archive swipe reveal |

---

## 4. Typography & Hierarchy

Load via Google Fonts / `next/font/google`:
- **Display / Headings (`--font-display`):** `Bricolage Grotesque` (weights 700, 800) — playful, expressive, slightly quirky modern geometric display font. Tight tracking (`-0.02em`), bold line-heights (`1.08–1.2`).
- **UI & Body (`--font-sans`):** `Plus Jakarta Sans` (weights 400, 500, 600, 700, 800) — friendly, crisp, high legibility for Indonesian & English copy.
- **Mono / Badges / Codes (`--font-mono`):** `JetBrains Mono` (weights 600, 700, 800) — uppercase micro-labels (`10px–11px`, `tracking-wider`), OTP slots, Sparks counters, timestamps.
- **Handwriting Mode (`--font-handwriting`):** `Caveat` (weights 500, 600, 700) — optional Diary paper theme for personal journaling feel.

---

## 5. Elevation, Borders & Micro-Interaction Rules

- **Card Recipe:** `background: #FFFFFF; border: 2px solid rgba(30, 32, 48, 0.78); border-radius: 28px; box-shadow: 4px 5px 0px rgba(30, 32, 48, 0.14);`
- **Button Press Physics:** Hover lifts `-2px` (`translate(-2px, -2px)`), active presses down to `0` shadow (`translate(2px, 2px)`).
- **Signature Interactive Patterns:**
  - **Curved Curtain Auth Swap (`/login` ↔ `/register`):** Split-screen desktop card where a large curved color curtain (`rounded-l-[5.5rem]` / `rounded-r-[5.5rem]`, Blue on Login, Red on Register) slides smoothly across to swap panels.
  - **Floating Bottom Dock:** Centered pill dock (`border-2`, `rounded-[1.75rem]`, frosted white) with spring icon magnification on desktop and 4 main tabs + `"Lainnya"` drawer on mobile.
  - **Rubber Segment Tabs:** Bouncy spring pill switcher (`layoutId`) for switching views/filters.
  - **Spring Check + Confetti:** Checking off a gentle reminder bounces with an animated checkmark, pops colorful confetti, and shows a warm praise banner.
  - **Swipe-to-Archive + Fuse Undo:** Swiping a note/reminder left archives it and pops a dark toast with an animated burning-fuse Undo button.
  - **Hold-to-Delete:** Permanent destructive actions require holding the button for `1.2s` with a filling red progress bar.
  - **Visual Paper Shredder:** Emotional release feature that animates heavy thoughts/notes slicing into falling paper strips.

---

## 6. Screen Architecture & Feature Map

1. **Landing Page (`/`):**
   - Clean top nav (`Kindy` logo + `Masuk` Blue button + `Gabung Gratis` Red button).
   - Expressive hero card with peeking Kindy Sunny mascot, soft Neo-Brutalist badges, and 6 colorful Bento feature cards.
2. **Auth Flow (`/login`, `/register`, `/verify-otp`, `/forgot-password`, `/onboarding`):**
   - **Login & Register:** Exact Split-Screen Curved Curtain swap (Blue `#2563EB` for Login, Red `#EF4444` for Register), clean titles (`"Login"` / `"Membuat Akun"`) with no eyebrow pill above them, and full-fill hover submit buttons without leading dots.
   - **OTP Verification & Reset Password:** Centered Soft Neo-Brutalist card with 6 numeric `CodeSlots` boxes (pop yellow when filled).
   - **Onboarding Tour:** 4-step interactive `Stepper` introducing Kindy and awarding `+15 Kindness Sparks`.
3. **Bento Dashboard (`/dashboard`):**
   - **Tile 1 (2-col Hero):** Time-aware greeting + Interactive **Mood Buddy** check-in (6 expressive mood faces + optional short note + Kindy's empathetic reply + 7-day mini mood strip / Mood Jar preview).
   - **Tile 2:** **Daily Encouragement Card** widget (auto-claimed on first daily login, opens celebratory flip modal).
   - **Tile 3:** **Quick Safe Space Shortcuts** 2×2 colorful tiles (`Tulis Diary`, `Idea Dump`, `Flashcard`, `Folder & PDF`).
   - **Tile 4:** **Kindness Sparks Wallet** (`#FFE853`) + live animated Sparks transaction feed + `"Gacha →"` button.
   - **Tile 5:** **Gentle Schedule Preview** showing upcoming reminders with calm language.
4. **Private Diary (`/diary`):**
   - Distraction-free two-column workspace: left editor (shuffleable warm writing prompts, mood tag pills, Polos/Bergaris/Tulis Tangan paper toggle, zero AI) + right list (`RubberSegment` Aktif/Arsip, `SwipeRow` archive, `HoldButton` delete, and **"Mode Shred Beban"** paper shredder).
5. **Daily Cards & Gacha (`/cards`):**
   - Tabbed with `RubberSegment`: **Capsule Gacha Machine** (bouncing colorful capsules, `-30 Sparks` spin, 3D card flip reveal + confetti, duplicate `+10 Sparks` refund), **Collection Album** (28 cards across 4 rarities, locked `???` cards, pin favorites), and **Sparks History**.
6. **Calendar & Gentle Reminders (`/calendar`):**
   - Interactive monthly calendar grid (colored event dots) + gentle agenda list with `BellToggle`, email reminder button, `SpringCheck` + confetti appreciation, and soft *"Masih bisa dilanjut pelan-pelan"* tag for past items.
7. **Idea Dump (`/ideas`):**
   - Fast colorful sticky-note capture bar, category filter (`Ide`, `Random`, `Belajar`, `Self-Care`), pin-to-top, 1-click convert to Diary or Calendar Reminder, `SwipeRow` archive, and `Shredder`.
8. **Flashcards (`/flashcards`):**
   - Colorful deck cards with mastery progress + **3D Flip Study Mode** (`Masih Belajar` vs `Udah Nempel!`) + completion confetti & Sparks reward.
9. **Vault — Folders, PDFs & Scans (`/vault`):**
   - Interactive colorful **Folder** cards with peeking paper fan animation, nested breadcrumbs, search + type filter (`Semua`, `PDF`, `Scan`), image & PDF preview modal, and `HoldButton` delete.
