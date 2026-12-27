# **PRD Induk — Kindy (**kindy-web**)**

**Versi:** 1.0 (Master Specification)  
**Terakhir diperbarui:** 23 Desember 2026  
**Jenis Produk:** Web App (responsif mobile-first & desktop) — *Personal Life & Wellness Companion*  
**Target Pengguna:** Remaja & pelajar (usia ±13–22 tahun)  
**Bahasa UI (Opsi A):** Label navigasi utama memakai istilah Inggris singkat (Home, Task, Focus, Notes, Wellness, Wallet, Calendar); seluruh isi teks, sapaan, form, onboarding, tutorial, 7 emosi, notifikasi, dan afirmasi maskot **full Bahasa Indonesia** santai dan non-judgmental.

## **1\. Tujuan Produk & Prinsip Inti**

### **1.1 Visi & Tujuan**

Kindy adalah satu ruang digital yang tenang bagi pelajar dan remaja untuk mengenali perasaan, mengatur jadwal/tugas, menjaga fokus belajar, mencatat ide/jurnal, membangun kebiasaan sehat harian, dan mengelola uang pribadi tanpa tekanan sosial maupun tampilan klinis yang kaku.

### **1.2 Prinsip Produk (Non-Negotiable)**

* **Core Loop Harian Ringan (30–90 detik):** Buka aplikasi → cek mood 1–2 tap → dapat validasi & afirmasi maskot → lanjut aksi kecil (tulis catatan, centang tugas, mulai fokus, \+1 gelas minum, atau catat pengeluaran).  
* **100% Privat & Anti-FOMO:** Tidak ada feed publik, *like*, *leaderboard*, *gacha card*, pembelian dalam aplikasi, atau mekanisme hukuman saat bolong.  
* **Validasi Dulu, Baru Tenangkan:** Saat mood negatif dipilih, maskot mencerminkan emosi tersebut untuk validasi (*facial mirroring*), lalu kembali menenangkan di layar beranda agar tidak menjadi *echo chamber* negatif.  
* **Ramah Pengguna Muda & Beban Kognitif Rendah:** Kalimat pendek dan mudah dipindai (gaya bahasa setara ≤ kelas 6 SD), ruang kosong (*whitespace*) lega, aksi utama jelas, tanpa dinding teks atau font mini.  
* **Tidak Mendiagnosis:** Fitur wellness & pengingat mood berulang hanya memberi saran lembut dan pengingat dukungan eksternal, bukan diagnosis medis.

## **2\. Landasan Riset (Rujukan Keputusan Desain)**

* **Kaya & Epps (2004):** Hijau utama (95,9% positif, 0% negatif), kuning (93,9% positif), dan biru utama (79,6% positif, 61,2% asosiasi *calm*) jadi fondasi warna. Hindari *green-yellow* (71,4% negatif), abu-abu tua (89,8% negatif), hitam pekat (78,6% negatif), dan merah dominan (28,6% asosiasi marah). Putih murni juga memberi 25,5% asosiasi *kosong/hampa*, sehingga kanvas memakai *muted off-white*.  
* **Palmer & Schloss (2010) — *Ecological Valence Theory*:** Preferensi warna selaras dengan asosiasi objek alami (langit, laut, daun, matahari) sehingga biru langit pastel, hijau sage, dan kuning mentega terasa aman secara alami.  
* **Elliot & Maier (2014) — *Color-in-Context Theory*:** Merah terang pada halaman daftar/peringatan harian bisa memicu stres/penghindaran (*avoidance*), maka panel *Register* memakai sage mint dan mood *Marah* memakai *coral muted*.  
* **Plass et al. (2014 / *Article in Press* 2013):** Bentuk bulat mirip wajah (*round face-like*) adalah pemicu utama emosi positif dan retensi afektif—lebih konsisten dibanding warna hangat saja—terutama di atas latar netral lembut.  
* **Heidig, Müller, & Reichelt (2015):** Persepsi *classical aesthetics* (rapi/bersih) \+ *expressive aesthetics* (sentuhan hidup secukupnya) \+ *usability* (muat cepat tanpa jeda panjang) paling kuat memengaruhi **motivasi intrinsik** (*positive activation* menjelaskan 29,3% varians). Hindari pasangan kontras kasar seperti magenta–hijau.  
* **Piepenbrock, Mayr, & Buchner (2014):** *Light mode* (*positive display polarity*) unggul untuk ketajaman baca, maka dijadikan *default* dengan opsi *Dark Slate*.  
* **W3C WCAG 2.1 (6 Mei 2025):**  
  * 1.4.1 Use of Color: warna mood/status **tidak pernah** jadi satu-satunya penanda (wajib ikon \+ teks/aria-label).  
  * 1.4.3 Contrast: kontras teks normal ≥ 4,5:1.  
  * 1.4.11 Non-text Contrast: komponen interaktif *neumorphic* wajib memakai border tipis 1px (≥ 3,0:1), bukan mengandalkan bayangan saja.  
  * 2.3.3 Animation from Interactions: wajib hormati prefers-reduced-motion: reduce.  
* **NN/Group — *Designing for Kids* (Liu, 2018\) & *Teenager's UX* (Kendrick & Nielsen, 2019):** Ekspresi wajah maskot jelas & tidak ambigu, ikon akrab sesuai dunia nyata, potong copy jadi *chunks* pendek, beri banyak *whitespace*, dan hindari teks terlalu kecil.

## **3\. Tech Stack & Arsitektur Sistem**

| Layer | Teknologi | Catatan Teknis |
| :---- | :---- | :---- |
| **Framework** | Next.js (App Router) \+ TypeScript | Server Components untuk shell & fetch awal; Client Components hanya untuk bagian interaktif. |
| **Styling & UI** | Tailwind CSS \+ CSS Variables | Token warna didefinisikan di src/app/globals.css agar kompatibel dengan Tailwind v3 maupun v4. |
| **Icon & Motion** | lucide-react \+ Framer Motion | Compositor-only (transform, opacity), transisi 180ms–260ms, prefers-reduced-motion. |
| **Font** | next/font/google: Plus Jakarta Sans \+ JetBrains Mono | JetBrains Mono dengan tabular-nums khusus timer, angka tanggal, dan nominal Wallet. |
| **Database** | TiDB Serverless / MySQL 8 | Skema penuh dibuat sejak awal. Gunakan ORM (Drizzle/Prisma) \+ query berparameter wajib filter user\_id. |
| **Auth** | Email \+ Password \+ OTP \+ **Google OAuth** | Pisahkan tabel users dan auth\_accounts agar mendukung *account linking* otomatis tanpa duplikat akun. Cookie session HttpOnly, Secure, SameSite=Lax (token di-hash di DB atau Auth.js adapter). |
| **Email OTP** | **Resend** | Wajib verifikasi domain/subdomain pengirim (mis. mail.byzed.web.id via SPF/DKIM di DNS DomaiNesia). Dipakai untuk OTP daftar akun & reset password. |
| **Upload Avatar** | Object Storage eksternal (mis. Cloudinary) | Kompres klien (maks 512×512 WebP/JPEG, ≤ 500 KB) sebelum upload; simpan URL di users.avatar\_url, **jangan** simpan base64 di DB. |
| **Hosting** | Vercel | Semua logika tanggal harian **wajib** memakai users.timezone / zona waktu browser, bukan jam UTC server Vercel. |

## **4\. Sistem Desain, Token Warna & Maskot**

### **4.1 Aturan Estetika & Porsi 80 / 15 / 5**

* **Style:** *Soft Modern Neo-Bento* — permukaan terangkat halus \+ border 1px tegas (\--border-ui).  
* **Porsi:** \~80% kanvas netral (\--bg-base / \--bg-surface), \~15% identitas brand (\#006BA0 / \#0F2033), \~5% aksen mood adaptif (\--glow-\*, badge, titik kalender).  
* **Larangan Keras:**  
  * Tidak boleh menggunakan latar putih murni \#FFFFFF atau hitam pekat \#000000 / \#07040B.  
  * Tidak boleh menggunakan gradien ungu–pink–biru.  
  * Tidak boleh menggunakan latar *neon lime* penuh layar.  
  * Tidak boleh menggunakan merah terang (seperti \#CE3A2C) untuk panel *Register* atau *badge* harian.  
  * Tidak boleh menggunakan *green-yellow* (kuning-kehijauan keruh/muntah).

### **4.2 CSS Tokens (**src/app/globals.css**)**

```css
:root {
  /* Neutrals (Light Mode - Default) */
  --bg-base: #F4F6F8;
  --bg-surface: #F8FAFC;
  --bg-sunken: #E8EEF4;
  --border-ui: #6B8094;      /* WCAG 1.4.11 >= 3.0:1 pada elemen interaktif */
  --border-soft: #D6E2EE;    /* dekoratif non-interaktif */
  --text-primary: #0F2033;   /* kontras > 14:1 */
  --text-secondary: #40556B; /* kontras > 7:1 */

  /* Brand Identity */
  --brand-primary: #006BA0;
  --brand-on-primary: #F8FAFC;
  --brand-pastel: #C6E8F8;
  --brand-sky-fill: #8CCBF0;
  --accent-butter: #FEE88C;
  --accent-butter-text: #805B00;

  /* Neumorphic Soft Shadows */
  --shadow-neu-up: 6px 6px 14px rgba(15, 32, 51, 0.08),
                   -6px -6px 14px rgba(250, 252, 254, 0.9);
  --shadow-neu-down: inset 3px 3px 7px rgba(15, 32, 51, 0.08),
                     inset -3px -3px 7px rgba(250, 252, 254, 0.9);

  /* Auth Split Panels */
  --auth-login-panel: #006BA0;
  --auth-login-fg: #F8FAFC;
  --auth-register-panel: #C6E8D6; /* Sage mint tenang, BUKAN merah terang */
  --auth-register-fg: #0F2033;

  /* Semantic / Wallet */
  --semantic-income: #206B47;
  --semantic-expense: #942929;
  --semantic-transfer: #006BA0;

  /* 7 Mood Tokens: Badge Light & Soothing Ambient Glow */
  --mood-happy-bg: #FEE88C;     --mood-happy-fg: #805B00;     --glow-happy: #FEE88C;
  --mood-calm-bg: #C6E8D6;      --mood-calm-fg: #206B47;      --glow-calm: #C6E8D6;
  --mood-energized-bg: #FED6B8; --mood-energized-fg: #94471E; --glow-energized: #FED6B8;
  --mood-neutral-bg: #E2E8F0;   --mood-neutral-fg: #334155;   --glow-neutral: #E2EAF0;
  --mood-sad-bg: #D6E2EE;       --mood-sad-fg: #3B5B80;       --glow-sad: #C6E8F8;     /* soothing shift */
  --mood-anxious-bg: #E2D6EE;   --mood-anxious-fg: #5B4076;   --glow-anxious: #C6E8D6; /* soothing shift */
  --mood-angry-bg: #F6C6C6;     --mood-angry-fg: #942929;     --glow-angry: #C6E8F8;   /* soothing shift */
}

.dark {
  --bg-base: #121E2B;
  --bg-surface: #17293B;
  --bg-sunken: #0F2033;
  --border-ui: #648094;
  --border-soft: #293B4E;
  --text-primary: #E8EEF4;
  --text-secondary: #A0B8CB;

  --brand-primary: #64B8E8;
  --brand-on-primary: #0F2033;
  --brand-pastel: #173B55;
  --accent-butter-text: #FEE88C;

  --shadow-neu-up: 6px 6px 14px rgba(5, 10, 18, 0.45),
                   -4px -4px 12px rgba(59, 91, 128, 0.14);
  --shadow-neu-down: inset 3px 3px 7px rgba(5, 10, 18, 0.5),
                     inset -2px -2px 6px rgba(59, 91, 128, 0.12);

  --auth-login-panel: #173B55;
  --auth-login-fg: #E8EEF4;
  --auth-register-panel: #1F4437;
  --auth-register-fg: #E8EEF4;

  --semantic-income: #9CD4B8;
  --semantic-expense: #F6C6C6;
  --semantic-transfer: #8CCBF0;

  --mood-happy-bg: rgba(254, 232, 140, 0.14);     --mood-happy-fg: #FEE88C;
  --mood-calm-bg: rgba(198, 232, 214, 0.14);      --mood-calm-fg: #C6E8D6;
  --mood-energized-bg: rgba(254, 214, 184, 0.14); --mood-energized-fg: #FED6B8;
  --mood-neutral-bg: rgba(203, 213, 225, 0.16);   --mood-neutral-fg: #CBD5E1;
  --mood-sad-bg: rgba(214, 226, 238, 0.14);       --mood-sad-fg: #D6E2EE;
  --mood-anxious-bg: rgba(226, 214, 238, 0.14);   --mood-anxious-fg: #E2D6EE;
  --mood-angry-bg: rgba(246, 198, 198, 0.14);     --mood-angry-fg: #F6C6C6;
}

@keyframes kindy-float {
  0%, 100% { transform: translateY(0px); }
  50%      { transform: translateY(-6px); }
}
.animate-kindy-float { animation: kindy-float 3.6s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .animate-kindy-float { animation: none; }
}
```

### **4.3 Sistem Maskot (**Friendly Little Monster**)**

* **MVP \= 1 pet aktif:** monster (tubuh *pear-shaped mochi/plush* lembut \#8CCBF0, perut \#C6E8F8, dua tanduk bulat tumpul \#FEE88C, mata oval navy \#0F2033, tanpa gigi/taring/cakar).  
* **Aset statis transparan** di public/mascot/monster/: hero.webp, wave.webp, peek.webp, comfort.webp, celebrate.webp (latar \#F4F6F8, halo bawaan, dan kartu bawaan pada peek/comfort **wajib sudah dihapus transparan** agar menyatu di Light & Dark Mode).  
* **Komponen SVG interaktif** \<MoodPeekMonster/\>**:** dipakai di layar **Mood Check-in** (7 warna & ekspresi wajah) dan sebagai monster nongol di bawah panel **Auth** agar transisi warna, alis, mulut, dan lirikan pupil mulus tanpa *flicker*.  
* **Kesiapan ekspansi (Post-MVP):** Komponen \<Mascot mood="{...}" pet="{...}" pose="{...}"/\> menerima prop pet \= "monster" dan database menyimpan users.active\_pet\_id (default 'monster') sehingga kelak **Chubby Seal**, **Froggy**, dan **Axolotl** bisa ditambahkan lewat *unlock* hari aktif kumulatif tanpa refactor arsitektur.

## **5\. Arsitektur Navigasi & Peta Rute**

### **5.1 Mobile (**\< lg**) — Floating Dock Opsi C (5 Slot Lega)**

Pola *floating pill* di bawah layar (bottom-4, aman safe-area-inset-bottom). Lebar slot ≥ 65px pada layar 360px sehingga muat **ikon \+ label pendek** tanpa salah pencet.

* **Item Aktif:** Pil biru \--brand-primary (\#006BA0 light / \#64B8E8 dark) \+ titik indikator kecil di bawahnya.  
* **5 Slot Tetap:**  
  * Home (/home) — House  
  * Task (/task) — SquareCheck  
  * Focus (/focus) — Timer  
  * Notes (/notes) — NotebookPen  
  * Menu (membuka *Neo-Bento Bottom Sheet*) — LayoutGrid  
* **Isi Bottom Sheet** Menu**:** Grid kartu empuk (ikon \+ judul \+ deskripsi 1 baris):  
  * Calendar (/calendar) — *Jadwal, deadline tugas & reminder*  
  * Wellness (/wellness) — *Air minum, tidur, makan & olahraga*  
  * Wallet (/wallet) — *Pemasukan, pengeluaran & tabungan*  
  * Pintasan bawah: Account Settings (/settings)  
* **Pintasan 1-Tap di** Home**:** Ikon kalender di Mini Kalender → /calendar; tombol \+1 gelas (Wellness); tombol \+ Catat (Wallet).

### **5.2 Desktop (**≥ lg**) — Collapsible Sidebar (7 Halaman Penuh)**

Sidebar kiri yang bisa dilipat menjadi mode *icon-only* (240px ↔ 72px):

* **Utama:** Home  
* **Produktivitas:** Calendar · Task · Focus · Notes  
* **Keseharian:** Wellness · Wallet  
* **Bawah:** Account Settings

### **5.3 Daftar Rute Lengkap**

```
/login              → Auth split-card (Desktop) & Plopp-style peek (Mobile): Login, Register, OTP, Lupa Password, Google Login
/onboarding         → Intro Carousel (3–4 slide, khusus user baru)
/check-in           → Modal/Overlay Mood Check-in 7 emosi (muncul 1x/hari saat tanggal lokal baru)
/home               → Dashboard + Pet Highlight + Mini Kalender + 4 Preview Bento + Spotlight Tour (5 langkah)
/calendar           → Kalender terpadu (Mood + Deadline Task + Event/Reminder + GCal template/.ics + OAuth Fase 3)
/task               → To-do list, prioritas, filter, hubungkan ke Focus Session
/focus              → Timer fokus timestamp-based, kategori, riwayat sesi
/notes              → Catatan/jurnal, folder/kategori custom, prompt ringan, privacy preview toggle
/wellness           → Water tracker, habit harian (minum, makan, tidur, olahraga, custom) & pengingat
/wallet             → Pemasukan, pengeluaran, transfer antar kantong tabungan, laporan bulanan, privacy eye
/settings           → Profil (avatar/username), tema, timezone, privasi default, ulangi tur, Google Calendar, logout
```

## **6\. Spesifikasi Detail Per Fitur**

### **6.1 Auth (**/login**) — Split Card \+ Mobile *Plopp* \+ Resend OTP \+ Google Login**

* **Tampilan Desktop:** Panel ganda *split-card* dengan animasi geser halus saat berpindah **Login ↔ Daftar Akun**.  
  * Panel **Login:** latar \--auth-login-panel (\#006BA0) \+ teks \#F8FAFC.  
  * Panel **Daftar Akun:** latar \--auth-register-panel (\#C6E8D6) \+ teks \#0F2033 (**tanpa merah terang**).  
  * Kedua panel menampilkan muka **Friendly Little Monster** nongol lembut di tepi bawah.  
* **Tampilan Mobile:** Tata letak gaya *Plopp* kiri — kanvas atas tenang (\--bg-base), form/aksi di tengah, tombol utama \#0F2033 (dark: \#64B8E8), dan monster nongol dari tepi bawah layar.  
* **Form Daftar Manual:** Nama Lengkap, Email, Password (min. 8 karakter), Konfirmasi Password → kirim **OTP 6 digit via Resend**.  
  * OTP di-hash sebelum disimpan ke otp\_tokens, berlaku **10 menit**, *cooldown* kirim ulang **60 detik**, maks **5 percobaan salah** sebelum kode dikunci dan user diminta kirim ulang.  
* **Lupa Password:** Input email → OTP via Resend (purpose \= 'reset\_password') → set password baru → cabut semua sesi lama.  
* **Login dengan Google:**  
  * Tombol **"Lanjut dengan Google"** hanya meminta scope dasar (openid, email, profile) — **tidak** meminta izin Google Calendar di halaman login.  
  * User Google dianggap email terverifikasi (lewati layar OTP) → langsung ke /onboarding bila user baru.  
  * **Account Linking Otomatis:** Jika email Google sudah terdaftar dan terverifikasi lewat credentials, tautkan ke users.id yang sama di auth\_accounts (jangan membuat akun duplikat atau melempar error).  
* **Seragamkan Bahasa:** Gunakan "Masuk", "Daftar Akun", "Lupa Password?", "Belum punya akun?", "Sudah punya akun?".

### **6.2 Onboarding Intro Carousel & Spotlight Tour**

* **Intro Carousel (**/onboarding**):** Muncul tepat 1× bagi user dengan has\_seen\_intro \= false. Terdiri dari **4 slide** bergaya bersih ala *Foku* (progress bar tipis di atas, ilustrasi monster hero/wave/comfort/celebrate, tombol navy Lanjut \>, tautan Lewati). Menyimpan has\_seen\_intro \= true ke DB.  
* **Spotlight Tour (di** /home**):** Muncul 1× bagi user dengan has\_seen\_tour \= false setelah intro selesai. Overlay gelap transparan \+ highlight target elemen \+ popover (Skip / Lewati tur, Kembali, Lanjut). **Maksimal 5 langkah:**  
  1. **Pet & Mood Harian** (card pet \+ tombol ganti mood & afirmasi)  
  2. **Streak, Notifikasi & Settings** (pojok kanan atas header)  
  3. **Kalender Mini** (indikator mood & pintasan /calendar)  
  4. **Ringkasan Fitur** (bento preview)  
  5. **Navigasi Utama** (Mobile Dock / Desktop Sidebar)  
* Menyimpan has\_seen\_tour \= true ke TiDB/MySQL (bukan localStorage saja). Bisa dipicu ulang lewat tombol **"Ulangi Tur Aplikasi"** di /settings.

### **6.3 7-Emotion Mood Check-in & Affirmation Engine *(Pengganti Gacha Card)***

* **Tanpa Gacha / Album Ucapan.** Semua kalimat afirmasi muncul kontekstual melalui *speech bubble* maskot di /home atau *toast* kecil berikon wajah monster.  
* **Pemicu Check-in:** Muncul otomatis 1× saat user membuka aplikasi di local\_date baru yang belum memiliki record mood\_logs (bukan setiap *refresh*). User juga bisa menambah/memperbarui mood kapan pun dari Home.  
* **Layout Check-in (Gaya *Plopp* Kiri):**  
  * Atas: Pertanyaan "Gimana perasaanmu hari ini?" \+ subjudul 1 baris "Pilih yang paling dekat sama rasamu sekarang."  
  * Tengah: **Grid** 3 × 2 **\+ 1 tombol lebar** Biasa Saja **di baris ke-3**, masing-masing berisi **ikon \+ label teks** \+ tag opsional (*Sekolah, Teman, Keluarga, Istirahat, Keuangan, Nggak tahu kenapa*), dan tombol utama Simpan Mood (\#0F2033).  
  * Bawah (\~35% layar): \<MoodPeekMonster/\> SVG interaktif nongol dari tepi bawah, berubah warna badan, ekspresi alis/mulut, dan melirik halus ke tombol yang dipilih \+ micro-copy validasi 1 baris.

| Key | Label ID | Warna Badan Monster | Aksen Tanduk | Ekspresi | Micro-Copy Validasi (Contoh) | Glow Beranda (Fase 2\) |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| happy | **Bahagia** | \#F2D86B | \#FEE88C | Mata melengkung senyum, pipi merona | *"Ikut seneng lihat kamu bahagia hari ini\!"* | \#FEE88C |
| calm | **Tenang** | \#9CD4B8 | \#FEE88C | Mata setengah terpejam rileks, senyum tipis | *"Enak banget ya rasanya lagi adem gini."* | \#C6E8D6 |
| energized | **Bersemangat** | \#F7B98A | \#FEE88C | Mata lebar berbinar, alis terangkat ceria | *"Gas pelan-pelan, energimu lagi keren banget\!"* | \#FED6B8 |
| neutral | **Biasa Saja** | \#CBD5E1 | \#E8EEF4 | Mata santai agak sayu, mulut garis datar kecil | *"Lagi B aja ya? Hari yang biasa juga aman kok."* | \#E2EAF0 *(tipis)* |
| sad | **Sedih** | \#8CCBF0 | \#C6E8F8 | Alis miring sendu, mulut lengkung kecil ke bawah | *"Gapapa kok kalau hari ini terasa berat."* | \#C6E8F8 *(comfort)* |
| anxious | **Cemas** | \#CBB6E8 | \#E8EEF4 | Alis agak berkerut, mulut bergelombang kecil | *"Pelan-pelan dulu, tarik napas bareng yuk."* | \#C6E8D6 *(comfort)* |
| angry | **Marah** | \#E88B80 | \#FEE88C | Alis menukik gemas, mulut cemberut *(tanpa taring)* | *"Wajar kok kalau lagi kesel. Di sini aman."* | \#C6E8F8 *(comfort)* |

* **Perilaku Fase 2 (Beranda):** Setelah user menyimpan mood negatif (sad, anxious, angry), monster kembali ke warna biru pastel asli \#8CCBF0 dalam pose comfort.webp (memeluk bantal bintang) dengan *ambient glow* penenang \+ tombol opsional **Latihan Napas 4-4-4**.  
* **Pengingat Mood Berat Berulang:** Bila 4 hari berturut-turut mood utamanya adalah sad/anxious/angry, tampilkan kartu lembut non-diagnostik di Home yang mengajak istirahat dan ngobrol dengan orang terpercaya/guru BK/tenaga profesional.  
* **Affirmation Engine:** Bank tabel affirmations mendukung trigger\_key: mood\_selected (per 7 mood), task\_completed, all\_tasks\_done, focus\_completed, habit\_completed, streak\_comeback. Pilih acak tanpa mengulang ID terakhir yang baru ditampilkan.

### **6.4 Home Page (**/home**)**

* **Header:**  
  1. Kiri: Avatar bulat (avatar\_url atau inisial) \+ sapaan jam lokal perangkat (Selamat Pagi 04–10, Selamat Siang 11–14, Selamat Sore 15–17, Selamat Malam 18–03) \+ username tepat di bawahnya.  
  2. Kanan: Pill **Streak** (ikon api/bintang \+ angka), **Lonceng Notifikasi** (unread dot lembut), **Settings**.  
* **Pet Highlight Card (Paling Atas):** Pose dinamis (wave default, comfort saat mood negatif, celebrate saat milestone/semua tugas selesai). Di atas kepala ada *speech bubble* afirmasi. Di bawah monster **tidak boleh ada bar** Hunger**/**Happiness; ganti dengan 2 metrik positif nyata (contoh: Fokus Hari Ini: X mnt & Hidrasi: X/8 gelas), plus tombol cepat Ganti Mood dan Mulai Fokus. Tap monster membuka modal ringkas info pet & nickname (bukan halaman terpisah di MVP).  
* **Mini Kalender:** Toggle Hari \| Minggu \| Bulan \+ tombol ikon kalender kanan atas menuju /calendar. Setiap lingkaran tanggal menampilkan **titik warna mood** hari itu \+ ikon mini/tooltip label (WCAG 1.4.1).  
* **Bento Preview Grid (4 Kartu):**  
  1. Task — maks 3 tugas teratas hari ini (bisa langsung centang\!).  
  2. Focus — progres fokus hari ini \+ tombol cepat Mulai.  
  3. Wellness — progres minum \+ tombol cepat \+1 gelas.  
  4. Wallet — saldo total & ringkasan bulan ini dengan **privacy eye toggle**.

### **6.5 Task (**/task**)**

* CRUD tugas (title, description, priority: rendah/sedang/tinggi, due\_date, due\_time).  
* Filter: Hari Ini, Mendatang, Selesai, Semua.  
* Aksi cepat pada tiap tugas: tombol Fokus (membuka /focus?taskId=...).  
* Centang selesai → hitung ulang *streak*, picu afirmasi task\_completed (atau all\_tasks\_done bila seluruh tugas hari itu tuntas).  
* Semua tugas bertanggal otomatis tampil di lapisan deadline /calendar.

### **6.6 Calendar (**/calendar**)**

* Tampilan **Bulan**, **Minggu**, dan **Agenda Harian**.  
* **3 Lapisan Data Terpadu** (dengan filter toggle):  
  * **Mood Harian** (mood\_logs — titik warna \+ ikon \+ catatan singkat).  
  * **Deadline Tugas** (tasks — otomatis sinkron dari /task).  
  * **Event / Reminder** (calendar\_events — CRUD jadwal/acara/deadline custom).  
* **Integrasi Google Calendar (2 Tahap):**  
  * **Fase 2 (langsung aktif untuk semua user):** Tombol **"+ Tambahkan ke Google Calendar"** (buka URL template resmi Google Calendar terisi judul, tanggal, deskripsi) \+ unduh file .ics per event.  
  * **Fase 3 (OAuth otomatis):** Konfigurasi Client ID/Secret di level sistem (sekali saja); user secara opsional menekan **"Hubungkan Google Calendar"** di /settings untuk izin eksplisit sinkronisasi otomatis & notifikasi native HP.

### **6.7 Focus Session (**/focus**)**

* Kategori default: Belajar, Kerja, Kreatif, Baca \+ tambah kategori custom.  
* Opsional tautkan 1 tugas dari /task.  
* Pilihan durasi: 5, 10, 15, 25, 30, 45, 60 menit \+ tombol − / \+ \+ opsi durasi istirahat.  
* **Logika Timer Anti-Lag:** Simpan startedAt dan endAt timestamp (ms); hitung remaining \= Math.max(0, endAt \- Date.now()) agar akurat meski tab di-minimize atau pindah tab browser. Dukung *Pause/Resume*, *Selesai Lebih Awal*, dan *Reset*.  
* Sesi selesai → simpan focus\_sessions (status \= 'completed'), update Home, picu afirmasi focus\_completed \+ pose celebrate sebentar.

### **6.8 Notes (**/notes**)**

* Dua mode cepat: **Catatan Bebas** dan **Prompt Ringan** (pilihan pemantik 1 kalimat untuk mengurangi *blank-page anxiety*, mis. *"Satu hal kecil yang bikin lega hari ini?"*).  
* **Folder / Kategori Custom:** CRUD folder dengan warna badge lembut (\--mood-\* / \--brand-pastel), filter catatan per folder, *pin* catatan, dan pencarian judul/isi.  
* **Privacy Toggle:** Tombol **"Sembunyikan cuplikan"** di toolbar daftar agar isi curhat hanya menampilkan judul \+ tanggal \+ folder saat buka HP di tempat umum.

### **6.9 Wellness (**/wellness**)**

* **Water Tracker:** Penghitung \+1 / \-1 gelas \+ target harian (default 8, bisa diubah).  
* **Habit & Pengingat Harian:** Template bawaan **Minum**, **Makan**, **Tidur**, **Olahraga** \+ tambah habit custom; masing-masing punya reminder\_time opsional & *checkbox*/progress harian.  
* **Notifikasi:** Fase 2 memakai **in-app notification bell** \+ banner halus saat aplikasi dibuka; Fase 3 menambahkan **PWA \+ Web Push Notification** terjadwal.

### **6.10 Wallet (**/wallet**)**

* **3 Tipe Transaksi Tegas:**  
  * income (pemasukan — warna \--semantic-income)  
  * expense (pengeluaran — warna \--semantic-expense)  
  * transfer (pindah dana antar kantong — warna \--semantic-transfer, **dikeluarkan dari total pemasukan & pengeluaran laporan bulanan** agar tidak dobel hitung\!)  
* **Kantong Tabungan (**wallet\_pockets**):** Default *Saldo Utama*, *Uang Kos*, *Dana Darurat*, *Uang Jajan* (bisa edit/tambah/hapus dengan target\_amount\_idr opsional & bar progres).  
* **Akurasi Uang:** Semua nominal bertipe integer Rupiah (BIGINT), amount\_idr \> 0, dihitung dari buku besar (wallet\_transactions) agar saldo tidak pernah melenceng. Seluruh angka memakai tabular-nums.  
* **Privacy Eye Toggle:** Sembunyikan/tampilkan nominal jadi Rp •••••• di Wallet maupun kartu preview Home.

### **6.11 Gentle Streak System**

* Hari dianggap aktif (local\_date) bila user melakukan minimal 1 aktivitas bermakna: mood\_logs, menyelesaikan task, menyelesaikan focus\_sessions, menulis/memperbarui notes, atau mencatat habit\_logs.  
* **Streak Freeze (Hari Istirahat):** 2 kuota per minggu otomatis melindungi streak saat user absen 1 hari. Copy selalu empatik (*"Kemarin istirahat dulu ya? Nggak apa-apa, lanjut pelan-pelan bareng yuk."*).

### **6.12 Account Settings (**/settings**)**

* Edit username, full\_name, upload foto profil (kompres \+ simpan URL object storage).  
* Preferensi tema (Terang default / Gelap Slate / Ikuti Perangkat), timezone, default hide\_notes\_preview, default hide\_wallet\_amounts, target gelas minum harian.  
* Tombol **"Ulangi Tur Aplikasi"** (reset has\_seen\_tour & arahkan ke /home).  
* Bagian **Integrasi Google Calendar** (Fase 3: status koneksi \+ Hubungkan / Putuskan).  
* Keamanan: Ubah Password (khusus akun credentials), daftar *provider* tertaut (Email / Google), Logout, serta (Fase 3\) **Ekspor Data** & **Hapus Akun Permanen**.

## **7\. Skema Database Penuh (TiDB Serverless / MySQL 8\)**

Seluruh query wajib menyertakan WHERE user\_id \= ? dari session server tervalidasi. Gunakan UUIDv4 (CHAR(36)) untuk ID.

```sql
CREATE TABLE users (
  id CHAR(36) PRIMARY KEY,
  username VARCHAR(40) NOT NULL UNIQUE,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  avatar_url VARCHAR(500) NULL,
  timezone VARCHAR(64) NOT NULL DEFAULT 'Asia/Jakarta',
  theme ENUM('light', 'dark', 'system') NOT NULL DEFAULT 'light',
  active_pet_id VARCHAR(32) NOT NULL DEFAULT 'monster',
  pet_nickname VARCHAR(40) NOT NULL DEFAULT 'Kindy',
  has_seen_intro BOOLEAN NOT NULL DEFAULT FALSE,
  has_seen_tour BOOLEAN NOT NULL DEFAULT FALSE,
  daily_water_target INT NOT NULL DEFAULT 8,
  hide_notes_preview BOOLEAN NOT NULL DEFAULT FALSE,
  hide_wallet_amounts BOOLEAN NOT NULL DEFAULT FALSE,
  current_streak INT NOT NULL DEFAULT 0,
  longest_streak INT NOT NULL DEFAULT 0,
  streak_freeze_remaining INT NOT NULL DEFAULT 2,
  streak_freeze_reset_week CHAR(8) NULL,
  last_active_local_date DATE NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE auth_accounts (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  provider ENUM('credentials', 'google') NOT NULL,
  provider_account_id VARCHAR(255) NULL,
  password_hash VARCHAR(255) NULL,
  email_verified_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_provider_account (provider, provider_account_id),
  UNIQUE KEY uq_user_provider (user_id, provider),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE otp_tokens (
  id CHAR(36) PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  purpose ENUM('verify_email', 'reset_password') NOT NULL,
  code_hash VARCHAR(255) NOT NULL,
  attempts INT NOT NULL DEFAULT 0,
  expires_at DATETIME NOT NULL,
  resend_available_at DATETIME NOT NULL,
  consumed_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_otp_email_purpose (email, purpose, created_at)
);

CREATE TABLE sessions (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_sessions_user (user_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE mood_logs (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  mood ENUM('happy', 'calm', 'energized', 'neutral', 'sad', 'anxious', 'angry') NOT NULL,
  local_date DATE NOT NULL,
  tags_json JSON NULL,
  note_short VARCHAR(200) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_mood_user_date (user_id, local_date, created_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE affirmations (
  id CHAR(36) PRIMARY KEY,
  trigger_key VARCHAR(40) NOT NULL,
  mood ENUM('happy', 'calm', 'energized', 'neutral', 'sad', 'anxious', 'angry') NULL,
  message VARCHAR(240) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  INDEX idx_affirmations_lookup (trigger_key, mood, is_active)
);

CREATE TABLE tasks (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  title VARCHAR(160) NOT NULL,
  description TEXT NULL,
  priority ENUM('low', 'medium', 'high') NOT NULL DEFAULT 'medium',
  status ENUM('todo', 'done') NOT NULL DEFAULT 'todo',
  due_date DATE NULL,
  due_time TIME NULL,
  completed_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_tasks_user_due (user_id, status, due_date),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE calendar_events (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  title VARCHAR(160) NOT NULL,
  description TEXT NULL,
  local_date DATE NOT NULL,
  start_at DATETIME NOT NULL,
  end_at DATETIME NOT NULL,
  is_all_day BOOLEAN NOT NULL DEFAULT FALSE,
  reminder_minutes_before INT NULL,
  google_event_id VARCHAR(255) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_events_user_date (user_id, local_date),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE google_calendar_connections (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL UNIQUE,
  google_email VARCHAR(255) NOT NULL,
  access_token_enc TEXT NOT NULL,
  refresh_token_enc TEXT NOT NULL,
  token_expires_at DATETIME NOT NULL,
  calendar_id VARCHAR(255) NOT NULL DEFAULT 'primary',
  sync_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE focus_categories (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NULL, -- NULL = kategori default sistem
  name VARCHAR(40) NOT NULL,
  icon_name VARCHAR(40) NOT NULL DEFAULT 'Clock',
  color_token VARCHAR(32) NOT NULL DEFAULT 'brand-pastel',
  INDEX idx_focus_cat_user (user_id)
);

CREATE TABLE focus_sessions (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  category_id CHAR(36) NULL,
  task_id CHAR(36) NULL,
  duration_minutes INT NOT NULL,
  break_minutes INT NOT NULL DEFAULT 5,
  started_at DATETIME NOT NULL,
  ended_at DATETIME NULL,
  status ENUM('completed', 'cancelled') NOT NULL,
  local_date DATE NOT NULL,
  INDEX idx_focus_user_date (user_id, local_date),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES focus_categories(id) ON DELETE SET NULL,
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE SET NULL
);

CREATE TABLE note_folders (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  name VARCHAR(50) NOT NULL,
  color_token VARCHAR(32) NOT NULL DEFAULT 'brand-pastel',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_note_folders_user (user_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE notes (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  folder_id CHAR(36) NULL,
  title VARCHAR(160) NOT NULL,
  content MEDIUMTEXT NOT NULL,
  is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
  prompt_used VARCHAR(240) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_notes_user_updated (user_id, is_pinned, updated_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (folder_id) REFERENCES note_folders(id) ON DELETE SET NULL
);

CREATE TABLE habits (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  type ENUM('water', 'meal', 'sleep', 'exercise', 'custom') NOT NULL,
  name VARCHAR(80) NOT NULL,
  target_value INT NOT NULL DEFAULT 1,
  unit VARCHAR(24) NOT NULL DEFAULT 'kali',
  reminder_time TIME NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_habits_user (user_id, is_active),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE habit_logs (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  habit_id CHAR(36) NOT NULL,
  local_date DATE NOT NULL,
  value INT NOT NULL DEFAULT 0,
  completed_at DATETIME NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_habit_daily (user_id, habit_id, local_date),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE CASCADE
);

CREATE TABLE wallet_pockets (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  name VARCHAR(60) NOT NULL,
  icon_name VARCHAR(40) NOT NULL DEFAULT 'Wallet',
  color_token VARCHAR(32) NOT NULL DEFAULT 'brand-pastel',
  target_amount_idr BIGINT NULL,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_pockets_user (user_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE wallet_transactions (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  type ENUM('income', 'expense', 'transfer') NOT NULL,
  amount_idr BIGINT NOT NULL,
  pocket_id CHAR(36) NOT NULL,
  to_pocket_id CHAR(36) NULL,
  category VARCHAR(50) NOT NULL DEFAULT 'Lainnya',
  note VARCHAR(200) NULL,
  local_date DATE NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (amount_idr > 0),
  INDEX idx_tx_user_date (user_id, local_date),
  INDEX idx_tx_user_pocket (user_id, pocket_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (pocket_id) REFERENCES wallet_pockets(id) ON DELETE RESTRICT,
  FOREIGN KEY (to_pocket_id) REFERENCES wallet_pockets(id) ON DELETE RESTRICT
);

CREATE TABLE notifications (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  type VARCHAR(40) NOT NULL,
  title VARCHAR(120) NOT NULL,
  body VARCHAR(240) NOT NULL,
  action_url VARCHAR(200) NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_notif_user_read (user_id, is_read, created_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE push_subscriptions (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  endpoint TEXT NOT NULL,
  p256dh VARCHAR(255) NOT NULL,
  auth VARCHAR(255) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_push_user (user_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

## **8\. Rancangan Eksekusi Per Fase (Antigravity Workflow)**

### **Fase 0 — Persiapan Manual (Prasyarat Sebelum Antigravity Mulai)**

* \[ \] Taruh 5 aset transparan Friendly Little Monster di public/mascot/monster/ (hero.webp, wave.webp, peek.webp, comfort.webp, celebrate.webp).  
* \[ \] Siapkan database TiDB Serverless baru (khusus kindy-web) dan simpan DATABASE\_URL di .env.local.  
* \[ \] Daftarkan Resend \+ verifikasi subdomain pengirim (mis. mail.byzed.web.id di DNS DomaiNesia), simpan RESEND\_API\_KEY & RESEND\_FROM\_EMAIL.  
* \[ \] Buat OAuth 2.0 Client di Google Cloud Console (fase awal hanya scope dasar openid email profile), simpan GOOGLE\_CLIENT\_ID & GOOGLE\_CLIENT\_SECRET.  
* \[ \] Siapkan SESSION\_SECRET acak panjang \+ (opsional saat avatar siap) env storage Cloudinary.

### **Fase 1 — Pondasi, Auth, Onboarding, Navigasi Opsi C, Home, 7 Mood & Settings Dasar**

* **Cakupan:**  
  * Setup token warna (globals.css), font (Plus Jakarta Sans \+ JetBrains Mono), dan theme provider (light default, dark slate, system).  
  * Migrasi skema DB penuh \+ seed data (affirmations Bahasa Indonesia untuk 7 mood & trigger event, plus focus\_categories default).  
  * Auth /login: Desktop split-card animated (\#006BA0 ↔ \#C6E8D6, tanpa merah terang), Mobile gaya *Plopp* kiri, \<MoodPeekMonster/\> di panel bawah, **Resend OTP** (daftar \+ lupa password), **Login dengan Google** dengan *account linking*.  
  * Intro Carousel (/onboarding, 4 slide) & Spotlight Tour di /home (5 langkah, tersimpan di DB).  
  * Shell Navigasi: **Mobile Floating Dock Opsi C** (Home · Task · Focus · Notes · Menu \+ bottom sheet Menu berisi Calendar · Wellness · Wallet · Settings) & **Desktop Collapsible Sidebar** (7 menu lengkap).  
  * Layar **Mood Check-in 7 Emosi** (grid 3×2 \+ 1 tombol lebar Biasa Saja, SVG \<MoodPeekMonster/\> 7 warna & ekspresi, 2 fase validasi → comfort).  
  * /home: Header dinamis jam lokal, Pet Highlight Card (tanpa bar Hunger/Happiness, speech bubble afirmasi, 2 metrik positif), Mini Kalender (toggle Day/Week/Month \+ titik mood), 4 kartu bento preview (data placeholder rapi / real jika ada), modal Latihan Napas 4-4-4, dan pengingat lembut jika mood negatif ≥ 4 hari beruntun.  
  * /settings dasar: edit username/nama/avatar, tema, timezone, ulangi tur aplikasi, logout.  
  * Route stub rapi untuk /calendar, /task, /focus, /notes, /wellness, /wallet dengan pesan *"Segera hadir di tahap berikutnya"*.  
* **Checklist QA Fase 1:**  
  * Daftar manual → OTP masuk via Resend → salah 5× terkunci → cooldown 60 detik berjalan.  
  * Daftar/login Google memakai email yang sama → tertaut ke 1 users.id (bukan akun dobel).  
  * User baru melihat Intro Carousel → Spotlight Tour 5 langkah → refresh tidak muncul ulang; tombol *Ulangi Tur* memunculkannya kembali.  
  * Tidak ada \#FFFFFF murni, tidak ada gradien ungu–pink–biru, kontras border \--border-ui & teks aman di Light dan Dark Slate.  
  * 5 slot Mobile Dock lega di layar 360px dan tidak terpotong safe-area.  
  * Maskot transparan mulus di *Dark Slate* (tidak ada kotak abu-abu/putih).

**Prompt Eksekusi Fase 1 (Copy-Paste ke Antigravity):**

```
Baca `docs/PRD.md` secara menyeluruh sebagai sumber kebenaran utama.
Pada iterasi ini, kerjakan HANYA **Fase 1** sampai tuntas dan teruji. Jangan implementasikan logika fitur Fase 2 atau Fase 3 terlebih dahulu (cukup buat halaman stub rapi untuk `/calendar`, `/task`, `/focus`, `/notes`, `/wellness`, `/wallet`).

Target Fase 1:
1. Terapkan design system token CSS dari bagian 4.2 di `src/app/globals.css`, font `Plus Jakarta Sans` & `JetBrains Mono`, dukungan Light (`#F4F6F8` default) & Dark Slate (`#121E2B`), bebas `#FFFFFF` murni, `#000000`, dan gradien ungu-pink-biru.
2. Buat migrasi SQL lengkap (bagian 7) untuk TiDB/MySQL serta seed `affirmations` (minimal 5 kalimat Bahasa Indonesia natural per 7 mood dan per trigger event) dan `focus_categories` default.
3. Bangun autentikasi `/login` (full Bahasa Indonesia):
   - Desktop: split-card beranimasi geser (`#006BA0` Login <-> `#C6E8D6` Register, tanpa merah terang) dengan monster nongol di bawah.
   - Mobile: gaya Plopp kiri (`--bg-base` tenang di atas, monster nongol di bawah).
   - Email/Password + OTP 6 digit via Resend (hash OTP, expired 10 menit, cooldown 60 detik, maks 5 percobaan) + Lupa Password.
   - Login dengan Google (scope dasar `openid email profile` saja) dengan auto account linking di tabel `auth_accounts`.
4. Bangun `/onboarding` (Intro Carousel 4 slide, 1x untuk user baru) dan Spotlight Tour 5 langkah di `/home` (`has_seen_intro` dan `has_seen_tour` disimpan di DB).
5. Bangun shell navigasi Opsi C: Mobile Floating Dock 5 slot (`Home`, `Task`, `Focus`, `Notes`, `Menu` -> Neo-Bento bottom sheet berisi `Calendar`, `Wellness`, `Wallet`, `Settings`) dan Desktop Collapsible Sidebar 7 menu.
6. Bangun komponen `<Mascot />` (5 file `.webp` transparan di `public/mascot/monster/`) dan SVG interaktif `<MoodPeekMonster />` untuk 7 mood termasuk `Biasa Saja` (`#CBD5E1`).
7. Bangun Mood Check-in 7 emosi (grid 3x2 + 1 tombol lebar `Biasa Saja`) dengan alur 2 fase (validasi -> comfort glow penenang pada mood negatif) yang muncul 1x per tanggal lokal baru user.
8. Bangun `/home` (header sapaan jam lokal client + username + streak + bell + settings, Pet Highlight Card tanpa bar Hunger/Happiness, speech bubble afirmasi, Mini Kalender toggle Hari/Minggu/Bulan dengan indikator titik mood + ikon, 4 preview bento, modal Latihan Napas 4-4-4) dan `/settings` dasar (tema, username/avatar, timezone, ulangi tur, logout).

Jalankan `npm run build` / TypeScript check untuk memastikan tidak ada error sebelum selesai, dan pastikan seluruh query DB selalu ter-scope oleh `user_id` session aktif.
```

### **Fase 2 — Produktivitas & Keseharian (**Task**,** Calendar**,** Focus**,** Notes**,** Wellness**)**

* **Cakupan:**  
  * /task: CRUD tugas, prioritas, filter, centang selesai → *streak* \+ afirmasi task\_completed/all\_tasks\_done, tombol cepat mulai Focus dari tugas.  
  * /calendar: Kalender 3 lapis (mood harian \+ deadline tugas \+ CRUD calendar\_events), tombol **"+ Tambahkan ke Google Calendar"** (URL template) & ekspor .ics. Hubungkan ikon kalender di Mini Kalender /home → /calendar.  
  * /focus: Timer berbasis timestamp (endAt \- Date.now()), kategori default \+ custom, tautan ke 1 tugas, preset & custom durasi \+ istirahat, riwayat sesi, afirmasi focus\_completed, data real ke preview Home.  
  * /notes: Folder custom (CRUD \+ warna badge lembut), catatan bebas & prompt ringan, pencarian, *pin*, dan toggle **Sembunyikan cuplikan teks** (hide\_notes\_preview).  
  * /wellness: Seed default habit (Minum, Makan, Tidur, Olahraga) saat user baru masuk/buka pertama kali, water tracker \+1/\-1 (sinkron dengan tombol cepat di Home), habit custom, jam pengingat *in-app* ke tabel notifications (lonceng header).  
* **Checklist QA Fase 2:**  
  * Timer /focus tetap akurat saat pindah tab browser selama ≥ 2 menit.  
  * Membuat/mengubah due\_date di /task langsung muncul/berubah di /calendar.  
  * File .ics dan tautan Google Calendar membuka event dengan judul dan waktu zona lokal yang benar.  
  * Toggle privasi /notes menyembunyikan isi cuplikan teks di daftar catatan.  
  * Uji *IDOR*: user A tidak bisa membaca/edit/hapus task, event, note, atau habit milik user B.

**Prompt Eksekusi Fase 2 (Copy-Paste ke Antigravity):**

```
Lanjutkan pengembangan `kindy-web` berdasarkan `docs/PRD.md`. Fase 1 sudah selesai.
Pada iterasi ini, kerjakan **Fase 2** secara penuh (jangan sentuh integrasi Wallet, Google Calendar OAuth, atau Web Push Fase 3 dulu).

Target Fase 2:
1. `/task`: CRUD tugas lengkap (`tasks`), prioritas, filter (`Hari Ini`, `Mendatang`, `Selesai`, `Semua`), tombol mulai Focus dari tugas, update streak + picu afirmasi maskot (`task_completed` / `all_tasks_done`).
2. `/calendar`: Kalender Bulan/Minggu/Agenda 3 lapis (mood dari `mood_logs`, deadline dari `tasks`, CRUD event dari `calendar_events`). Tambahkan tombol "+ Tambahkan ke Google Calendar" (URL template) dan ekspor `.ics`. Sinkronkan dengan Mini Kalender `/home`.
3. `/focus`: Timer berbasis selisih timestamp (`endAt - Date.now()`, bukan decrement `setInterval`), kategori default + custom (`focus_categories`), tautan opsional ke `task_id`, pause/resume/reset, riwayat `focus_sessions`, afirmasi `focus_completed`.
4. `/notes`: CRUD folder (`note_folders`) dan catatan (`notes`), prompt refleksi opsional, pin, search, dan toggle `Sembunyikan cuplikan` (`hide_notes_preview`).
5. `/wellness`: Auto-seed 4 habit bawaan (`Minum`, `Makan`, `Tidur`, `Olahraga`) per user baru, water tracker `+1`/`-1` (sinkron dengan tombol cepat di `/home`), habit custom, dan pengingat in-app di ikon lonceng `notifications`.
6. Ganti kartu preview placeholder di `/home` untuk `Task`, `Focus`, dan `Wellness` dengan data real.

Pastikan seluruh endpoint API tervalidasi Zod, scoped ketat ke `user_id`, memakai tanggal lokal sesuai `users.timezone`, lolos `npm run build`, dan tetap mematuhi seluruh aturan warna/WCAG dari PRD.
```

### **Fase 3 —** Wallet**, Google Calendar OAuth, Web Push, Ekspor/Hapus Akun & Polish**

* **Cakupan:**  
  * /wallet: Auto-seed kantong bawaan (*Saldo Utama*, *Uang Kos*, *Dana Darurat*, *Uang Jajan*), CRUD kantong (+ target tabungan), transaksi income, expense, dan transfer **internal** (dihitung via buku besar BIGINT di dalam DB transaction, transfer dikecualikan dari total pemasukan/pengeluaran bulanan), laporan arus kas bulanan, tabular-nums, *privacy eye toggle*, sinkron kartu preview Home.  
  * **Google Calendar OAuth (di** /settings**):** Izin terpisah (calendar.events) — enkripsi access\_token & refresh\_token di google\_calendar\_connections, auto-sync create/update/delete calendar\_events ke Google Calendar bila sync\_enabled \= true.  
  * **PWA \+ Web Push Notifications:** manifest.webmanifest, service worker, opt-in push di /settings, push\_subscriptions, dan cron endpoint terproteksi untuk pengingat Wellness & reminder event.  
  * **Kontrol Privasi Penuh:** Ekspor data JSON milik user & hapus akun permanen (dengan konfirmasi ulang).  
  * **Polish & Audit:** Cek performa (*Lighthouse* / Core Web Vitals), uji prefers-reduced-motion, cek kontras akhir semua komponen di Light & Dark Slate.  
* **Checklist QA Fase 3:**  
  * Transfer Rp 100.000 dari *Saldo Utama* ke *Uang Kos* mengubah saldo masing-masing kantong dengan tepat, **tanpa** menaikkan total Pemasukan maupun Pengeluaran bulan itu.  
  * Nominal Wallet tersembunyi (Rp ••••••) baik di /wallet maupun /home saat *privacy eye* aktif.  
  * Token Google Calendar tersimpan terenkripsi dan bisa diputuskan (*disconnect*) dengan bersih.

**Prompt Eksekusi Fase 3 (Copy-Paste ke Antigravity):**

```
Lanjutkan pengembangan `kindy-web` berdasarkan `docs/PRD.md`. Fase 1 dan Fase 2 sudah berjalan baik.
Pada iterasi ini, kerjakan **Fase 3**:

1. `/wallet`: Auto-seed 4 kantong default (`Saldo Utama`, `Uang Kos`, `Dana Darurat`, `Uang Jajan`), CRUD kantong + target nominal (`BIGINT`), CRUD transaksi `income`, `expense`, dan `transfer` internal (atomik, transfer TIDAK boleh dihitung sebagai income/expense di laporan bulanan). Hitung saldo akurat dari ledger `wallet_transactions`. Pakai `tabular-nums`, warna semantik (`--semantic-income`, `--semantic-expense`, `--semantic-transfer`), dan privacy eye toggle (`hide_wallet_amounts`) yang tersinkron ke preview `/home`.
2. Google Calendar OAuth opsional di `/settings`: gunakan scope terpisah `https://www.googleapis.com/auth/calendar.events`, enkripsi token di `google_calendar_connections`, dan sinkronkan `calendar_events` bila user mengaktifkan `sync_enabled`. Sediakan tombol Hubungkan & Putuskan.
3. PWA dasar + Web Push Notification (opsional opt-in di `/settings`, simpan ke `push_subscriptions`, endpoint cron terproteksi secret header untuk pengingat habit & jadwal).
4. Tambahkan fitur Ekspor Data Akun (JSON) dan Hapus Akun Permanen (konfirmasi dua langkah) di `/settings`.
5. Audit kontras WCAG 2.1 (Light & Dark Slate), `prefers-reduced-motion`, keamanan session/IDOR, dan jalankan `npm run build` bebas error.
```

## **9\. Roadmap Post-MVP (Fase 4 — Di Luar Cakupan Saat Ini)**

* Koleksi *unlockable streak pets* (**Chubby Seal**, **Froggy**, **Axolotl**) berbasis **total hari aktif kumulatif** (bukan wajib berurutan) \+ halaman mandiri /companion yang masuk ke bottom sheet Menu & sidebar Desktop.  
* *PIN / Passcode Lock* khusus tab /notes.  
* Ringkasan pola mingguan deskriptif (mis. *"Minggu ini tag 'Sekolah' sering muncul bersama 'Cemas'"* tanpa nada menghakimi).

Kalau kamu mau sekalian aku siapkan **file SQL seed awal berisi daftar kalimat afirmasi Bahasa Indonesia** (7 mood \+ semua event) atau **file SVG** \<MoodPeekMonster/\> biar tinggal lempar ke kindy-web bareng PRD.md, bilang aja\!