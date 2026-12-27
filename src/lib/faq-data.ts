export interface FaqItem {
  key: string;
  category: string;
  updatedLabel: string;
  q: string;
  paragraphs: string[];
}

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    key: "what-is-kindy",
    category: "Tentang Kindy",
    updatedLabel: "Diperbarui Des 2026",
    q: "Sebenarnya Kindy itu apa sih?",
    paragraphs: [
      "Kindy adalah ruang digital pribadi untuk pelajar, mahasiswa, dan remaja agar bisa mengenali perasaan, mengatur tugas serta fokus belajar, menulis catatan pribadi, dan menjaga kebiasaan sehat harian.",
      "Semua fitur utama (Mood Check-In, Task, Calendar, Focus Timer, Notes, Wellness, dan Wallet) disatukan dalam satu tempat yang tenang—tanpa feed publik, skor produktivitas, atau tekanan sosial.",
    ],
  },
  {
    key: "privacy-and-no-ai",
    category: "Privasi",
    updatedLabel: "Diperbarui Des 2026",
    q: "Apakah catatan dan mood check-in aku benar-benar privat?",
    paragraphs: [
      "Ya, 100% privat. Tidak ada feed publik, followers, likes, atau leaderboard. Catatanmu hanya tersimpan di akunmu sendiri.",
      "Notes di Kindy juga sengaja dibuat tanpa chatbot AI yang membaca curhatanmu, lengkap dengan tombol 'Sembunyikan cuplikan' serta ikon mata di Wallet saat membuka aplikasi di tempat umum.",
    ],
  },
  {
    key: "missed-days-streak",
    category: "Ritme & Streak",
    updatedLabel: "Diperbarui Des 2026",
    q: "Kalau aku lagi capek dan bolong nggak buka Kindy, gimana?",
    paragraphs: [
      "Nggak apa-apa banget. Kindy memakai sistem Gentle Streak lengkap dengan kuota Streak Freeze otomatis (2 kali per minggu) dan tidak pernah menampilkan peringatan merah yang bikin merasa bersalah.",
      "Kapan pun kamu siap membuka Kindy lagi, kamu tinggal lanjut pelan-pelan dari hari ini.",
    ],
  },
  {
    key: "free-and-ads",
    category: "Akun & Biaya",
    updatedLabel: "Diperbarui Des 2026",
    q: "Apakah Kindy gratis dan bebas iklan?",
    paragraphs: [
      "Ya, Kindy gratis dipakai dan bebas dari iklan maupun fitur berbayar yang memaksa.",
      "Kamu cukup daftar memakai email (verifikasi OTP 6 digit) atau langsung masuk menggunakan akun Google.",
    ],
  },
  {
    key: "non-diagnostic",
    category: "Kesehatan Mental",
    updatedLabel: "Diperbarui Des 2026",
    q: "Apakah Kindy termasuk aplikasi konsultasi atau diagnosis?",
    paragraphs: [
      "Bukan. Kindy bersifat pendamping keseharian non-diagnostik untuk membantumu refleksi ringan dan menjaga rutinitas dasar.",
      "Jika kamu mengalami hari yang terasa sangat berat secara terus-menerus, Kindy akan mengingatkanmu dengan lembut untuk beristirahat atau bercerita ke orang tepercaya maupun tenaga profesional.",
    ],
  },
  {
    key: "data-export-delete",
    category: "Kontrol Data",
    updatedLabel: "Diperbarui Des 2026",
    q: "Apakah dataku bisa diunduh atau dihapus kalau suatu saat berhenti?",
    paragraphs: [
      "Tentu bisa. Di halaman Account Settings, kamu bebas mengunduh seluruh salinan datamu dalam format JSON kapan saja.",
      "Kalau suatu hari kamu ingin berhenti, tersedia juga fitur hapus akun permanen dengan konfirmasi dua langkah yang membersihkan semua data dari server.",
    ],
  },
] as const;

export const FAQ_KEYS = FAQ_ITEMS.map((item) => item.key);
