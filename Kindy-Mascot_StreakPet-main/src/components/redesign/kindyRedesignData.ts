export type MoodType =
  | 'happy'
  | 'calm'
  | 'energized'
  | 'neutral'
  | 'sad'
  | 'anxious'
  | 'angry';

export interface MoodConfigItem {
  key: MoodType;
  label: string;
  dotHex: string;
  softSurfaceHex: string;
  softBorderHex: string;
  textHex: string;
  isNegative: boolean;
  validationCopy: string;
  kindyQuote: string;
}

export const KINDY_MOODS: readonly MoodConfigItem[] = [
  {
    key: 'happy',
    label: 'Bahagia',
    dotHex: '#E6B92A',
    softSurfaceHex: '#FEF7D6',
    softBorderHex: '#E8D27A',
    textHex: '#6F5200',
    isNegative: false,
    validationCopy: 'Ikut seneng lihat kamu bahagia hari ini!',
    kindyQuote: 'Energi bahagiamu nular banget hari ini. Simpan momen baiknya ya!',
  },
  {
    key: 'calm',
    label: 'Tenang',
    dotHex: '#5DA882',
    softSurfaceHex: '#E7F5EE',
    softBorderHex: '#B6DFC9',
    textHex: '#205B3E',
    isNegative: false,
    validationCopy: 'Enak banget ya rasanya lagi adem gini.',
    kindyQuote: 'Ritme yang tenang itu paling enak buat nyicil hal penting pelan-pelan.',
  },
  {
    key: 'energized',
    label: 'Bersemangat',
    dotHex: '#DF894D',
    softSurfaceHex: '#FDEEE2',
    softBorderHex: '#F0C7A8',
    textHex: '#844214',
    isNegative: false,
    validationCopy: 'Gas pelan-pelan, energimu lagi keren banget!',
    kindyQuote: 'Semangat boleh tinggi, tapi jangan lupa minum air dan istirahat bentar ya.',
  },
  {
    key: 'neutral',
    label: 'Biasa Saja',
    dotHex: '#8397AC',
    softSurfaceHex: '#EEF3F7',
    softBorderHex: '#CFDCE8',
    textHex: '#3C5269',
    isNegative: false,
    validationCopy: 'Lagi B aja ya? Hari yang biasa juga aman kok.',
    kindyQuote: 'Nggak semua hari harus luar biasa. Pelan-pelan jalan aja sudah cukup.',
  },
  {
    key: 'sad',
    label: 'Sedih',
    dotHex: '#52B3EC',
    softSurfaceHex: '#E8F5FD',
    softBorderHex: '#B5DDF6',
    textHex: '#15547B',
    isNegative: true,
    validationCopy: 'Gapapa kok kalau hari ini terasa berat.',
    kindyQuote: 'Kamu nggak harus kuat terus. Aku temenin pelan-pelan di sini ya.',
  },
  {
    key: 'anxious',
    label: 'Cemas',
    dotHex: '#9A82C4',
    softSurfaceHex: '#F1ECF9',
    softBorderHex: '#D5C7EB',
    textHex: '#4E3972',
    isNegative: true,
    validationCopy: 'Pelan-pelan dulu, tarik napas bareng yuk.',
    kindyQuote: 'Kita pecah jadi satu langkah kecil dulu. Napas bentar yuk bareng aku.',
  },
  {
    key: 'angry',
    label: 'Marah',
    dotHex: '#D97770',
    softSurfaceHex: '#FCECEB',
    softBorderHex: '#EEBFBC',
    textHex: '#822E29',
    isNegative: true,
    validationCopy: 'Wajar kok kalau lagi kesel. Di sini aman.',
    kindyQuote: 'Perasaan kesal juga valid. Boleh banget ditulis dulu biar kepalamu lebih lega.',
  },
] as const;

export const KINDY_MOOD_MAP: Record<MoodType, MoodConfigItem> = Object.fromEntries(
  KINDY_MOODS.map((m) => [m.key, m])
) as Record<MoodType, MoodConfigItem>;

export const MOOD_CONTEXT_TAGS = [
  'Sekolah',
  'Teman',
  'Keluarga',
  'Istirahat',
  'Keuangan',
  'Nggak tahu kenapa',
] as const;

export interface KindyFaqItem {
  key: string;
  category: string;
  updatedLabel: string;
  q: string;
  paragraphs: string[];
}

export const KINDY_FAQ_ITEMS: readonly KindyFaqItem[] = [
  {
    key: 'what-is-kindy',
    category: 'Tentang Kindy',
    updatedLabel: 'Diperbarui Des 2026',
    q: 'Sebenarnya Kindy itu apa sih?',
    paragraphs: [
      'Kindy adalah ruang digital pribadi untuk pelajar, mahasiswa, dan remaja agar bisa mengenali perasaan, mengatur tugas serta fokus belajar, menulis catatan pribadi, dan menjaga kebiasaan sehat harian.',
      'Semua fitur utama (Mood Check-In, Task, Calendar, Focus Timer, Notes, Wellness, dan Wallet) disatukan dalam satu tempat yang tenang—tanpa feed publik, skor produktivitas, atau tekanan sosial.',
    ],
  },
  {
    key: 'privacy-and-no-ai',
    category: 'Privasi',
    updatedLabel: 'Diperbarui Des 2026',
    q: 'Apakah catatan dan mood check-in aku benar-benar privat?',
    paragraphs: [
      'Ya, 100% privat. Tidak ada feed publik, followers, likes, atau leaderboard. Catatanmu hanya tersimpan di akunmu sendiri.',
      "Notes di Kindy juga sengaja dibuat tanpa chatbot AI yang membaca curhatanmu, lengkap dengan tombol 'Sembunyikan cuplikan' serta ikon mata di Wallet saat membuka aplikasi di tempat umum.",
    ],
  },
  {
    key: 'missed-days-streak',
    category: 'Ritme & Streak',
    updatedLabel: 'Diperbarui Des 2026',
    q: 'Kalau aku lagi capek dan bolong nggak buka Kindy, gimana?',
    paragraphs: [
      'Nggak apa-apa banget. Kindy memakai sistem Gentle Streak lengkap dengan kuota Streak Freeze otomatis (2 kali per minggu) dan tidak pernah menampilkan peringatan merah yang bikin merasa bersalah.',
      'Kapan pun kamu siap membuka Kindy lagi, kamu tinggal lanjut pelan-pelan dari hari ini.',
    ],
  },
  {
    key: 'free-and-ads',
    category: 'Akun & Biaya',
    updatedLabel: 'Diperbarui Des 2026',
    q: 'Apakah Kindy gratis dan bebas iklan?',
    paragraphs: [
      'Ya, Kindy gratis dipakai dan bebas dari iklan maupun fitur berbayar yang memaksa.',
      'Kamu cukup daftar memakai email (verifikasi OTP 6 digit) atau langsung masuk menggunakan akun Google.',
    ],
  },
  {
    key: 'non-diagnostic',
    category: 'Kesehatan Mental',
    updatedLabel: 'Diperbarui Des 2026',
    q: 'Apakah Kindy termasuk aplikasi konsultasi atau diagnosis?',
    paragraphs: [
      'Bukan. Kindy bersifat pendamping keseharian non-diagnostik untuk membantumu refleksi ringan dan menjaga rutinitas dasar.',
      'Jika kamu mengalami hari yang terasa sangat berat secara terus-menerus, Kindy akan mengingatkanmu dengan lembut untuk beristirahat atau bercerita ke orang tepercaya maupun tenaga profesional.',
    ],
  },
  {
    key: 'data-export-delete',
    category: 'Kontrol Data',
    updatedLabel: 'Diperbarui Des 2026',
    q: 'Apakah dataku bisa diunduh atau dihapus kalau suatu saat berhenti?',
    paragraphs: [
      'Tentu bisa. Di halaman Account Settings, kamu bebas mengunduh seluruh salinan datamu dalam format JSON kapan saja.',
      'Kalau suatu hari kamu ingin berhenti, tersedia juga fitur hapus akun permanen dengan konfirmasi dua langkah yang membersihkan semua data dari server.',
    ],
  },
] as const;

export interface DemoTaskItem {
  id: string;
  title: string;
  category: string;
  priority: 'low' | 'medium' | 'high';
  dueLabel: string;
  done: boolean;
}

export const INITIAL_DASHBOARD_TASKS: DemoTaskItem[] = [
  {
    id: 't1',
    title: 'Ringkas materi Algoritma bab 4 (15 menit aja)',
    category: 'Kuliah',
    priority: 'high',
    dueLabel: 'Hari ini · 19:00',
    done: false,
  },
  {
    id: 't2',
    title: 'Berangkat olahraga ringan atau stretching 10 menit',
    category: 'Wellness',
    priority: 'medium',
    dueLabel: 'Hari ini · 17:30',
    done: true,
  },
  {
    id: 't3',
    title: 'Rapikan catatan keuangan mingguan di Wallet',
    category: 'Pribadi',
    priority: 'low',
    dueLabel: 'Besok · 10:00',
    done: false,
  },
];

export interface DemoNoteItem {
  id: string;
  title: string;
  folder: string;
  updatedAt: string;
  preview: string;
  pinned?: boolean;
}

export const INITIAL_DASHBOARD_NOTES: DemoNoteItem[] = [
  {
    id: 'n1',
    title: 'Evaluasi kuliah hari ini',
    folder: 'Kuliah',
    updatedAt: 'Hari ini · 14:20',
    preview:
      'Lumayan padat, tapi sempet nyicil tugas 15 menit dan minum air cukup. Besok mau mulai lebih santai.',
    pinned: true,
  },
  {
    id: 'n2',
    title: 'Hal kecil yang bikin lega minggu ini',
    folder: 'Refleksi',
    updatedAt: 'Kemarin · 21:05',
    preview:
      'Nggak maksain begadang pas capek, terus ngobrol santai sambil jalan sore bikin kepala jauh lebih ringan.',
  },
  {
    id: 'n3',
    title: 'Ide hadiah ulang tahun adik',
    folder: 'Pribadi',
    updatedAt: '28 Des · 16:40',
    preview:
      'Cek buku sketsa ukuran A5 atau lampu meja warm white dari tabungan bulanan.',
  },
];

export function formatRupiah(amount: number): string {
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

export function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
