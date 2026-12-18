# Kindy — Stitch Screen Prompts Pack

Setelah klik **Continue** di Stitch, kamu bisa pakai prompt per layar di bawah ini satu per satu agar seluruh desain tetap konsisten dengan `DESIGN.md` dan gambar di `reference/`:

---

## 1. Bento Dashboard (`/dashboard` — Desktop & Mobile)
>
> Design the main **Kindy Dashboard** (`/dashboard`) for desktop web and mobile view in Indonesian, following `DESIGN.md` (Soft Neo-Brutalism, bright candy colors, NO purple, subtle `.neo-dots` canvas).
> Include:
>
> 1. Compact floating top bar: `Kindy` logo, `"125 Sparks"` Sunny Yellow pill (`#FFE853`), `"Panduan"` Sky Cyan button, and Logout button.
> 2. **Bento Grid (3 columns desktop, 1 column mobile)**:
>    - **Tile 1 (2-col Hero):** Greeting `"Selamat pagi, Sheren!"`, interactive **Mood Buddy** check-in with 6 cute cartoon-eyed geometric mood blobs (`Ceria`, `Tenang`, `Bersyukur`, `Capek`, `Cemas`, `Sedih` inspired by the Suntera/Habitz/Today reference images), a short mood note input, and a mini 7-day weekly mood strip + colorful **Mood Jar** preview.
>    - **Tile 2:** **Kartu Penyemangat Hari Ini** (layered tilted card stack style like the Reflections reference) with rarity pill (`Sunny Spark`), warm message, affirmation quote, and `"Gacha →"` button.
>    - **Tile 3:** **Ruang Cepat** 2×2 colorful shortcut tiles (`Tulis Diary` Pink, `Idea Dump` Sky, `Flashcard` Mint, `Folder & PDF` Peach) with cute peeking eyes on the corner.
>    - **Tile 4:** **Kindness Sparks Wallet** (`#FFE853`) + live activity feed rows + Red `"Gacha"` CTA.
>    - **Tile 5:** **Pengingat Lembut** showing upcoming calm schedule items with Mint badge.
> 3. Floating bottom app-like **Dock** navigation (`Beranda`, `Diary`, `Cards`, `Kalender`, `Idea Dump`, `Flashcard`, `Folder & PDF`).

---

## 2. Landing Page (`/`)
>
> Design the **Kindy Landing Page** (`/`) in Indonesian using Soft Neo-Brutalism and bright candy colors (NO purple).
> Top header with `Kindy` logo, Blue `"Masuk"` button (`#2563EB`), and Red `"Gabung Gratis"` button (`#EF4444`).
> Playful hero card with a large cute peeking Sunny Yellow Kindy mascot on the right, headline `"Teman online yang hangat buat nemenin harimu pelan-pelan."`, warm subtext, and primary CTAs. Below the hero, a 6-card Neo-Bento feature grid (`Private Diary`, `Daily Card & Gacha`, `Kalender & Reminders`, `Idea Dump & Flashcard`, `Folder, PDF & Scans`, `Playful & App-Like`) with cute expressive mascot badges.

---

## 3. Split-Screen Login & Register + OTP (`/login`, `/register`, `/verify-otp`)
>
> Design two split-screen auth views matching `AuthSplitShell` and `DESIGN.md`:
>
> - **Login (`/login`):** Left side is a large **Cobalt Blue (`#2563EB`)** curved curtain (`rounded-r-[5.5rem]`) with the `Kindy` logo, `"Selamat Datang Kembali"`, and `"Daftar Sekarang"` switch button. Right side is a clean white form titled `"Login"` (no pill badge above title), email, password with eye toggle, `"Ingat saya"`, `"Lupa Password?"`, and full-width Blue `"Masuk ke Dasbor"` button.
> - **Register (`/register`):** Right side is a large **Coral Red (`#EF4444`)** curved curtain (`rounded-l-[5.5rem]`), left side is `"Membuat Akun"` form with Nama Lengkap, Email Aktif, Password, Konfirmasi Password, and Red `"Daftar Sekarang"` button.
> - **Verify OTP (`/verify-otp`):** Centered Soft Neo-Brutalist card with 6 numeric `CodeSlots` boxes (filled boxes glow Sunny Yellow `#FFE853`), countdown resend link, and `"Verifikasi & Masuk"` button.

---

## 4. Private Diary & Shredder (`/diary`)
>
> Design the **Private Diary** (`/diary`) screen in Indonesian.
> Top banner with Pink `"PRIVATE DIARY"` badge, Mint `"PRIVAT • TANPA AI"` lock pill, and Sunny `"Mode Shred Beban"` button.
> Two-column layout:
>
> - Left: Distraction-free paper editor with a Sky Cyan shuffleable writing prompt box, 6 Mood Buddy tag pills, paper switcher (`Polos`, `Bergaris`, `Tulis Tangan`), lined textarea, and Blue `"Simpan ke Ruang Privat"` button (`+20 Sparks`).
> - Right: `"Catatanmu"` panel with bouncy `RubberSegment` (`Aktif` | `Arsip`), swipeable diary cards, and a reader card below with `"Edit"`, Pink `"Shred & Lepaskan"`, and `"Tahan Hapus"` hold-button. Also show a compact preview modal of the **Paper Shredder** slicing a heavy thought into falling paper strips.

---

## 5. Daily Encouragement Cards & Capsule Gacha (`/cards`)
>
> Design the **Cards & Mesin Gacha** (`/cards`) screen in Indonesian using Soft Neo-Brutalism.
> Header showing `"12 / 28 KOLEKSI"` Mint pill and `"150 Sparks"` Sunny Yellow wallet box. `RubberSegment` tabs: `"Mesin Gacha"`, `"Album Koleksi"`, `"Riwayat Sparks"`.
> Two-column Gacha view:
>
> - Left: Blue Neo-Brutalist **Kindy Capsule Dispenser** machine with a white glass dome filled with colorful bouncing capsules (`#FFE853`, `#FF5C97`, `#3FD9FF`, `#38EBA7`, `#EF4444`, `#FF8E53`), drop-rate pills, and full-width Sunny `"Putar Gacha (-30 Sparks)"` button.
> - Right: Layered **3D Card Reveal Stage** displaying a bright unlocked Encouragement Card with cute mascot illustration, rarity badge, warm message, and white affirmation box.

---

## 6. Calendar & Gentle Reminders (`/calendar`)
>
> Design the **Kalender & Pengingat Lembut** (`/calendar`) screen in Indonesian, inspired by the Anna Lane & Mood Calendar references (bright colors, NO purple).
> Top banner with Mint badge, `RubberSegment` (`Kalender` | `Semua Agenda` | `Arsip`).
> Left: Clean interactive monthly calendar with Sunny Yellow today highlight, Blue selected date, Pink event dots, plus a quick `"+ Tambah Pengingat Lembut"` form.
> Right: Gentle To-Do checklist cards with bouncy `SpringCheck` checkboxes, category pills (`Self-Care`, `Belajar`, `Kegiatan`), soft Peach `"Masih bisa dilanjut pelan-pelan 💛"` tag for past items (no scary red alerts), `BellToggle` button, email reminder button, and a celebration confetti toast when checked off.

---

## 7. Idea Dump & Flashcards (`/ideas`, `/flashcards`)
>
> Design two companion screens in Indonesian:
>
> - **Idea Dump (`/ideas`):** Quick sticky-note capture bar with 5 bright color swatches and category pills, `RubberSegment` filter, and bright sticky-note cards pinned at top with 1-click `"→ Jadi Diary"` and `"→ Jadi Pengingat"` buttons.
> - **Flashcards (`/flashcards`):** Left sidebar of colorful notched Flashcard Decks (`Kosakata Jepang`, `Psikologi`, etc.) with mastery counters (`6/10 paham`), and right main stage showing a large interactive **3D Flip Flashcard** (Sunny Yellow front question card) with `"🔁 Masih Belajar"` and `"✅ Udah Nempel!"` buttons below.

---

## 8. Vault — Folders, PDFs & Scans (`/vault`)
>
> Design the **Folder, PDF & Scans Vault** (`/vault`) screen in Indonesian.
> Header with Red `"FOLDER, PDF & SCANS"` badge and Blue `"Upload PDF / Scan"` button. Toolbar with `"Buat Folder"` + color swatches, search bar, and `RubberSegment` (`Semua` | `PDF` | `Scan`).
> Display interactive colorful **Folder** cards with 3 paper sheets fanning out at the top (Sunny, Sky, Mint, Pink, Peach) and a clean grid below of PDF document cards and photo scan thumbnails with `"Preview"` and `"Hapus"` buttons.
