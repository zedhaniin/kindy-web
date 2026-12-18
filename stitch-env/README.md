# Panduan Setup Redesign Kindy di Google Stitch

Folder `stitch-env/` ini sudah disiapkan khusus untuk langsung dipakai di layar **"Start with your design"** pada `stitch.google.com`.

## Cara Mengisi Layar Stitch (Sesuai Screenshot Kamu)

1. **Kolom 1 — `Paste existing DESIGN.md` (atau `Upload a DESIGN.md file`):**
   - Upload file **`stitch-env/DESIGN.md`** (atau **`DESIGN.md`** di root project), atau copy-paste seluruh isinya ke kotak teks pertama.
   - File ini sudah merangkum seluruh DNA visual dari 11 gambar di folder `reference/` + seluruh fitur Kindy + aturan Soft Neo-Brutalism tanpa warna ungu.

2. **Kolom 2 — `Drag and drop files` (`Upload code, images, fonts and logos`):**
   - Drag & drop file dari:
     - `stitch-env/assets/kindy-logo.svg` (logo resmi Kindy)
     - `stitch-env/assets/mascot-sunny.svg`, `mascot-mint.svg`, `mascot-pink.svg` (karakter mata kartun bergaya reference)
     - `stitch-env/assets/globals.css` (token warna & font Tailwind Kindy)
     - Semua (atau 4–6 gambar terbaik) dari folder `reference/` — misalnya gambar `05.45.34.jpeg` (Aptivo), `05.45.34 (1).jpeg` (Habitz), `05.45.34 (2).jpeg` (Mood Calendar), `05.45.34 (4).jpeg` (Anna Lane), `05.45.34 (5).jpeg` (Suntera), `05.45.34 (8).jpeg` (My Jar), dan `09.47.01.jpeg` (Reflections).
   - *(Catatan: kalau Stitch membatasi jumlah upload file sekaligus, prioritaskan `kindy-logo.svg`, `globals.css`, dan 4–6 gambar reference favoritmu di atas!)*

3. **Kolom 3 — `Additional instructions`:**
   - Buka **`stitch-env/ADDITIONAL_INSTRUCTIONS.txt`**, copy semua teksnya, lalu paste ke kotak **"Additional instructions"**.

4. **Klik `Continue`**, lalu gunakan prompt per halaman di **`stitch-env/SCREEN_PROMPTS.md`** untuk men-generate layar demi layar Kindy secara konsisten!

5. **Setelah Selesai di Stitch:**
   - Export HTML/Tailwind atau screenshot hasil Stitch-nya ke folder project (misalnya `stitch-export/`), lalu kabari aku biar langsung kita terapkan redesign-nya ke halaman-halaman Next.js Kindy tanpa merusak fitur TiDB, Cloudinary, SMTP OTP, dan React Bits-nya! ✨
