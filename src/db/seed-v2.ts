import "dotenv/config";
import { config } from "dotenv";
import crypto from "node:crypto";
import { isNull, sql } from "drizzle-orm";
import { db, pool } from "./index";
import { affirmations, focusCategories, type MoodType } from "./schema";

config({ path: ".env.local" });

const AFFIRMATION_SEEDS: Array<{
  triggerKey: string;
  mood: MoodType | null;
  message: string;
}> = [
  // mood_selected — happy (Bahagia)
  {
    triggerKey: "mood_selected",
    mood: "happy",
    message: "Ikut seneng lihat kamu bahagia hari ini! Nikmatin rasa hangatnya pelan-pelan ya.",
  },
  {
    triggerKey: "mood_selected",
    mood: "happy",
    message: "Harimu lagi cerah banget nih! Boleh banget simpen momen ini di Notes biar inget rasanya.",
  },
  {
    triggerKey: "mood_selected",
    mood: "happy",
    message: "Senyum kamu bikin ruangan ini ikutan adem. Semoga hal baiknya awet sampai nanti!",
  },
  {
    triggerKey: "mood_selected",
    mood: "happy",
    message: "Seru banget denger kamu lagi seneng! Jangan lupa apresiasi dirimu sendiri juga.",
  },
  {
    triggerKey: "mood_selected",
    mood: "happy",
    message: "Energi positifmu kerasa sampai sini! Boleh banget bagiin satu hal yang bikin happy hari ini.",
  },

  // mood_selected — calm (Tenang)
  {
    triggerKey: "mood_selected",
    mood: "calm",
    message: "Enak banget ya rasanya lagi adem gini. Nggak perlu buru-buru ke mana-mana.",
  },
  {
    triggerKey: "mood_selected",
    mood: "calm",
    message: "Hati yang tenang itu hadiah manis buat dirimu sendiri. Jalanin hari ini dengan santai ya.",
  },
  {
    triggerKey: "mood_selected",
    mood: "calm",
    message: "Napasku ikut lega lihat kamu lagi tenang. Mau ngapain dulu hari ini?",
  },
  {
    triggerKey: "mood_selected",
    mood: "calm",
    message: "Rasanya nyaman banget pas pikiran nggak berisik. Kindy nemenin kamu di sini.",
  },
  {
    triggerKey: "mood_selected",
    mood: "calm",
    message: "Tenang itu bukan berarti kosong, tapi ruang aman buat kamu bernapas lega.",
  },

  // mood_selected — energized (Bersemangat)
  {
    triggerKey: "mood_selected",
    mood: "energized",
    message: "Gas pelan-pelan, energimu lagi keren banget! Pilih satu tugas kecil dulu yuk.",
  },
  {
    triggerKey: "mood_selected",
    mood: "energized",
    message: "Semangatmu lagi nyala! Inget tetap minum air di sela aktivitasmu ya.",
  },
  {
    triggerKey: "mood_selected",
    mood: "energized",
    message: "Keren! Lagi bertenaga gini enak banget dipakai fokus 15–25 menit.",
  },
  {
    triggerKey: "mood_selected",
    mood: "energized",
    message: "Mantap, hari ini rasanya siap gerak! Nggak harus ngebut semua sekaligus kok.",
  },
  {
    triggerKey: "mood_selected",
    mood: "energized",
    message: "Energi baru hadir! Kindy siap nemenin langkahmu dari hal yang paling gampang dulu.",
  },

  // mood_selected — neutral (Biasa Saja)
  {
    triggerKey: "mood_selected",
    mood: "neutral",
    message: "Lagi B aja ya? Hari yang biasa juga aman kok, nggak harus selalu heboh.",
  },
  {
    triggerKey: "mood_selected",
    mood: "neutral",
    message: "Nggak apa-apa ngerasa datar atau netral hari ini. Kamu tetap boleh jalan pelan-pelan.",
  },
  {
    triggerKey: "mood_selected",
    mood: "neutral",
    message: "Hari yang tenang tanpa drama juga bentuk istirahat buat pikiranmu.",
  },
  {
    triggerKey: "mood_selected",
    mood: "neutral",
    message: "Biasa aja itu valid banget. Kalau mau rebahan sebentar atau minum air, gas aja.",
  },
  {
    triggerKey: "mood_selected",
    mood: "neutral",
    message: "Nggak harus selalu penuh semangat tiap hari. Di sini kamu aman jadi apa adanya.",
  },

  // mood_selected — sad (Sedih)
  {
    triggerKey: "mood_selected",
    mood: "sad",
    message: "Gapapa kok kalau hari ini terasa berat. Kamu nggak perlu pura-pura kuat di sini.",
  },
  {
    triggerKey: "mood_selected",
    mood: "sad",
    message: "Peluk hangat dari jauh. Istirahat sebentar yuk, nggak apa-apa kalau belum bisa ngapa-ngapain.",
  },
  {
    triggerKey: "mood_selected",
    mood: "sad",
    message: "Sedih itu tanda ada hal yang penting buat hatimu. Kindy nemenin kamu diam-diam di sini.",
  },
  {
    triggerKey: "mood_selected",
    mood: "sad",
    message: "Kalau lagi pengen nangis atau nulis unek-unek, ruang Notes selalu terbuka tanpa ada yang menghakimi.",
  },
  {
    triggerKey: "mood_selected",
    mood: "sad",
    message: "Pelan-pelan aja ya hari ini. Bertahan sampai detik ini aja udah usaha yang besar.",
  },

  // mood_selected — anxious (Cemas)
  {
    triggerKey: "mood_selected",
    mood: "anxious",
    message: "Pelan-pelan dulu, tarik napas bareng yuk. Kamu aman di sini sekarang.",
  },
  {
    triggerKey: "mood_selected",
    mood: "anxious",
    message: "Kalau kepala lagi rame sama kekhawatiran, coba tumpahin satu kalimat aja di Notes.",
  },
  {
    triggerKey: "mood_selected",
    mood: "anxious",
    message: "Nggak semua hal harus beres hari ini. Fokus ke satu langkah paling kecil dulu aja.",
  },
  {
    triggerKey: "mood_selected",
    mood: "anxious",
    message: "Cemas itu wajar saat banyak hal nggak pasti. Yuk coba latihan napas 4-4-4 sebentar.",
  },
  {
    triggerKey: "mood_selected",
    mood: "anxious",
    message: "Pundaknya diturunin dikit ya... Kamu lagi di tempat yang aman sekarang.",
  },

  // mood_selected — angry (Marah)
  {
    triggerKey: "mood_selected",
    mood: "angry",
    message: "Wajar kok kalau lagi kesel. Di sini aman, kamu boleh jujur soal rasamu.",
  },
  {
    triggerKey: "mood_selected",
    mood: "angry",
    message: "Marah bukan berarti kamu jahat—mungkin ada batas dirimu yang baru kepentok. Tarik napas pelan ya.",
  },
  {
    triggerKey: "mood_selected",
    mood: "angry",
    message: "Minum air dingin sebentar atau tulis semuanya di Notes biar nggak numpuk di dada.",
  },
  {
    triggerKey: "mood_selected",
    mood: "angry",
    message: "Emosimu valid. Ambil jarak sebentar dari hal yang bikin panas hati yuk.",
  },
  {
    triggerKey: "mood_selected",
    mood: "angry",
    message: "Kindy dengerin kok tanpa menghakimi. Lepasin tegangnya pelan-pelan lewat napas dalam.",
  },

  // task_completed
  {
    triggerKey: "task_completed",
    mood: null,
    message: "Satu tugas beres! Langkah kecil itu tetep dihitung kemajuan lho.",
  },
  {
    triggerKey: "task_completed",
    mood: null,
    message: "Nice! Satu beban udah berkurang dari daftar hari ini.",
  },
  {
    triggerKey: "task_completed",
    mood: null,
    message: "Keren banget udah nyelesain satu tugas! Jangan lupa tarik napas sebentar.",
  },
  {
    triggerKey: "task_completed",
    mood: null,
    message: "Yey, kelar satu! Progres nggak harus gede asal konsisten pelan-pelan.",
  },
  {
    triggerKey: "task_completed",
    mood: null,
    message: "Usahamu barusan keren. Boleh kasih senyum tipis buat diri sendiri!",
  },

  // all_tasks_done
  {
    triggerKey: "all_tasks_done",
    mood: null,
    message: "Semua tugas hari ini tuntas! Waktunya rehat dan nikmatin waktu buat dirimu sendiri.",
  },
  {
    triggerKey: "all_tasks_done",
    mood: null,
    message: "Luar biasa! Daftar tugasmu kosong bersih. Kamu berhak banget istirahat tanpa rasa bersalah.",
  },
  {
    triggerKey: "all_tasks_done",
    mood: null,
    message: "Checklist hari ini selesai semua! Kindy bangga banget sama ketekunanmu.",
  },
  {
    triggerKey: "all_tasks_done",
    mood: null,
    message: "Mission complete! Sekarang matiin mode kerja dan santaiin pikiran ya.",
  },
  {
    triggerKey: "all_tasks_done",
    mood: null,
    message: "Hebat banget hari ini! Semua beres, tinggal jaga minum dan tidur nyenyak nanti.",
  },

  // focus_completed
  {
    triggerKey: "focus_completed",
    mood: null,
    message: "Sesi fokus selesai! Istirahat 5 menit dulu, regangin bahu dan minum air ya.",
  },
  {
    triggerKey: "focus_completed",
    mood: null,
    message: "Keren udah bertahan fokus sampai timer bunyi! Otakmu butuh jeda manis sebentar.",
  },
  {
    triggerKey: "focus_completed",
    mood: null,
    message: "Waktu fokusmu tuntas dengan rapi. Kedipin mata dan lihat jauh keluar jendela yuk.",
  },
  {
    triggerKey: "focus_completed",
    mood: null,
    message: "Satu sesi beres! Nggak perlu langsung lanjut kalau masih pengen napas dulu.",
  },
  {
    triggerKey: "focus_completed",
    mood: null,
    message: "Mantap! Fokus beberapa menit hari ini jauh lebih berarti daripada nggak mulai sama sekali.",
  },

  // habit_completed
  {
    triggerKey: "habit_completed",
    mood: null,
    message: "Makasih udah ngerawat tubuhmu hari ini! Hal kecil gini efeknya gede lho.",
  },
  {
    triggerKey: "habit_completed",
    mood: null,
    message: "Tubuhmu pasti berterima kasih atas perhatian kecil barusan!",
  },
  {
    triggerKey: "habit_completed",
    mood: null,
    message: "Satu kebiasaan baik tercatat! Pelan-pelan ngerawat diri itu wujud sayang paling nyata.",
  },
  {
    triggerKey: "habit_completed",
    mood: null,
    message: "Sip! Menjaga hal dasar kayak minum, makan, dan tidur itu pondasi paling penting.",
  },
  {
    triggerKey: "habit_completed",
    mood: null,
    message: "Keren udah sempetin rawat diri di tengah kesibukan hari ini!",
  },

  // streak_comeback
  {
    triggerKey: "streak_comeback",
    mood: null,
    message: "Kemarin istirahat dulu ya? Nggak apa-apa, lanjut pelan-pelan bareng yuk.",
  },
  {
    triggerKey: "streak_comeback",
    mood: null,
    message: "Selamat datang kembali! Nggak ada hukuman di sini—hari ini kita mulai lagi dengan tenang.",
  },
  {
    triggerKey: "streak_comeback",
    mood: null,
    message: "Seneng lihat kamu mampir lagi hari ini. Jeda kemarin nggak menghapus usahamu kok.",
  },
  {
    triggerKey: "streak_comeback",
    mood: null,
    message: "Pelan-pelan nggak apa-apa. Yang penting kamu balik lagi ke ruang amanmu hari ini.",
  },
  {
    triggerKey: "streak_comeback",
    mood: null,
    message: "Kindy tetap di sini nungguin kamu, kapan pun kamu siap jalan lagi!",
  },
];

const DEFAULT_FOCUS_CATEGORIES = [
  { name: "Belajar", iconName: "BookOpen", colorToken: "brand-pastel" },
  { name: "Kerja", iconName: "Briefcase", colorToken: "mood-calm-bg" },
  { name: "Kreatif", iconName: "Palette", colorToken: "mood-energized-bg" },
  { name: "Baca", iconName: "BookMarked", colorToken: "accent-butter" },
];

async function runSeed() {
  const [{ count: affCount }] = await db
    .select({ count: sql<number>`count(*)` })
    .from(affirmations);

  if (Number(affCount) === 0) {
    await db.insert(affirmations).values(
      AFFIRMATION_SEEDS.map((row) => ({
        id: crypto.randomUUID(),
        triggerKey: row.triggerKey,
        mood: row.mood,
        message: row.message,
        isActive: true,
      }))
    );
    console.log(`Seeded ${AFFIRMATION_SEEDS.length} affirmations.`);
  } else {
    console.log(`Affirmations already seeded (${affCount} rows).`);
  }

  const existingDefaultCats = await db
    .select()
    .from(focusCategories)
    .where(isNull(focusCategories.userId));

  if (existingDefaultCats.length === 0) {
    await db.insert(focusCategories).values(
      DEFAULT_FOCUS_CATEGORIES.map((c) => ({
        id: crypto.randomUUID(),
        userId: null,
        name: c.name,
        iconName: c.iconName,
        colorToken: c.colorToken,
      }))
    );
    console.log(`Seeded ${DEFAULT_FOCUS_CATEGORIES.length} default focus categories.`);
  } else {
    console.log(
      `Default focus categories already exist (${existingDefaultCats.length} rows).`
    );
  }
}

runSeed()
  .then(async () => {
    await pool.end();
    console.log("Seed v2 completed successfully.");
  })
  .catch(async (err) => {
    console.error("Seed v2 failed:", err);
    await pool.end();
    process.exit(1);
  });
