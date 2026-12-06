import { config } from "dotenv";
config({ path: ".env.local" });
config();
import crypto from "node:crypto";
import { db, pool } from "./index";
import { encouragementCards, type AccentColor, type CardRarity } from "./schema";

interface SeedCard {
  code: string;
  title: string;
  message: string;
  affirmation: string;
  rarity: CardRarity;
  themeColor: AccentColor;
  iconKey: string;
}

export const INITIAL_CARDS: SeedCard[] = [
  // Daily Hug (Common - 12 cards)
  {
    code: "KINDY-DH-01",
    title: "Pelan-Pelan Aja",
    message:
      "Nggak semua hal harus selesai hari ini. Langkah kecil yang kamu ambil sekarang juga udah dihitung progres, kok.",
    affirmation: "Aku boleh melangkah sesuai ritmeku sendiri.",
    rarity: "daily_hug",
    themeColor: "sunny",
    iconKey: "sun",
  },
  {
    code: "KINDY-DH-02",
    title: "Minum Air Dulu Yuk",
    message:
      "Sebelum mikirin banyak hal yang bikin kepala penuh, ambil jeda sebentar, tarik napas pelan, dan minum segelas air dulu ya.",
    affirmation: "Merawat hal kecil di diriku itu bentuk sayang.",
    rarity: "daily_hug",
    themeColor: "sky",
    iconKey: "droplets",
  },
  {
    code: "KINDY-DH-03",
    title: "Kamu Nggak Sendirian",
    message:
      "Walaupun hari ini terasa sepi dan berat buat diceritain ke siapa-siapa, ruang ini selalu ada buat nemenin kamu tanpa menghakimi.",
    affirmation: "Perasaanku valid dan layak didengar.",
    rarity: "daily_hug",
    themeColor: "purple",
    iconKey: "heart-handshake",
  },
  {
    code: "KINDY-DH-04",
    title: "Istirahat Bukan Malas",
    message:
      "Kalau energimu hari ini cuma cukup buat bertahan dan rebahan, itu bukan kemunduran. Bateraimu memang lagi butuh diisi ulang.",
    affirmation: "Istirahat adalah bagian dari bertumbuh.",
    rarity: "daily_hug",
    themeColor: "mint",
    iconKey: "battery-charging",
  },
  {
    code: "KINDY-DH-05",
    title: "Satu Kalimat Pun Cukup",
    message:
      "Bingung mau cerita dari mana? Nggak apa-apa banget kalau hari ini kamu cuma nulis satu kata atau satu kalimat di diary.",
    affirmation: "Aku nggak perlu sempurna untuk mulai.",
    rarity: "daily_hug",
    themeColor: "pink",
    iconKey: "feather",
  },
  {
    code: "KINDY-DH-06",
    title: "Apresiasi Buat Kemarin",
    message:
      "Terima kasih ya sudah melewati hari kemarin yang mungkin nggak gampang. Kamu berhasil sampai di hari ini, dan itu keren.",
    affirmation: "Aku bangga karena terus bertahan.",
    rarity: "daily_hug",
    themeColor: "lilac",
    iconKey: "sparkles",
  },
  {
    code: "KINDY-DH-07",
    title: "Lepasin Bahumu",
    message:
      "Coba cek sebentar: bahumu lagi tegang? Rahangmu lagi mengatup? Yuk turunin bahunya pelan-pelan dan embuskan napas panjang.",
    affirmation: "Tubuhku aman untuk merasa rileks sekarang.",
    rarity: "daily_hug",
    themeColor: "sky",
    iconKey: "wind",
  },
  {
    code: "KINDY-DH-08",
    title: "Nggak Perlu Bandingin Diri",
    message:
      "Setiap orang punya musim mekarnya masing-masing. Kamu nggak telat, kamu cuma lagi tumbuh di jalurmu sendiri.",
    affirmation: "Perjalananku unik dan berharga.",
    rarity: "daily_hug",
    themeColor: "mint",
    iconKey: "sprout",
  },
  {
    code: "KINDY-DH-09",
    title: "Kecil Tapi Bermakna",
    message:
      "Merapikan kasur, mandi, atau sekadar membuka jendela pagi ini sudah termasuk kemenangan kecil yang layak dirayakan.",
    affirmation: "Usaha kecilku hari ini tetap berarti.",
    rarity: "daily_hug",
    themeColor: "sunny",
    iconKey: "star",
  },
  {
    code: "KINDY-DH-10",
    title: "Hujan Nggak Selamanya",
    message:
      "Kalau suasana hati lagi mendung, biarkan aja lewat pelan-pelan tanpa dipaksa harus langsung ceria. Mataharimu bakal muncul lagi.",
    affirmation: "Emosi berat ini hanya singgah sementara.",
    rarity: "daily_hug",
    themeColor: "purple",
    iconKey: "cloud-sun",
  },
  {
    code: "KINDY-DH-11",
    title: "Sayangi Diri Sendiri",
    message:
      "Coba perlakukan dirimu hari ini selembut cara kamu menenangkan teman baikmu saat dia lagi sedih.",
    affirmation: "Aku layak menerima kebaikan dari diriku sendiri.",
    rarity: "daily_hug",
    themeColor: "pink",
    iconKey: "smile",
  },
  {
    code: "KINDY-DH-12",
    title: "Fokus Hari Ini Aja",
    message:
      "Masa lalu nggak bisa diubah, masa depan belum terjadi. Untuk sekarang, kita jaga baik-baik diri kita di hari ini dulu ya.",
    affirmation: "Hari ini aku cukup, saat ini aku aman.",
    rarity: "daily_hug",
    themeColor: "lilac",
    iconKey: "compass",
  },

  // Warm Whisper (Uncommon - 8 cards)
  {
    code: "KINDY-WW-01",
    title: "Berani Merasa",
    message:
      "Menangis atau merasa lelah bukan tanda kamu lemah. Itu tandanya kamu manusia yang sudah terlalu lama berusaha kuat.",
    affirmation: "Kelembutanku adalah kekuatanku.",
    rarity: "warm_whisper",
    themeColor: "pink",
    iconKey: "heart",
  },
  {
    code: "KINDY-WW-02",
    title: "Batas Sehat Itu Keren",
    message:
      "Berkata 'nggak dulu ya' saat energimu habis bukan egois. Itu cara kamu menjaga ruang aman di dalam dirimu.",
    affirmation: "Aku berhak menjaga batasan energiku.",
    rarity: "warm_whisper",
    themeColor: "mint",
    iconKey: "shield-check",
  },
  {
    code: "KINDY-WW-03",
    title: "Luka Butuh Waktu",
    message:
      "Kalau trust issue bikin kamu susah percaya orang lain, pelan-pelan aja. Mulai dari percaya sama perasaanmu sendiri di sini.",
    affirmation: "Aku boleh sembuh tanpa dikejar waktu.",
    rarity: "warm_whisper",
    themeColor: "purple",
    iconKey: "flower-2",
  },
  {
    code: "KINDY-WW-04",
    title: "Kepala Penuh? Taruh Sini",
    message:
      "Pikiran yang muter terus di kepala rasanya capek banget. Coba tuangin semuanya ke Idea Dump biar kepalamu agak lega.",
    affirmation: "Pikiranku punya tempat aman untuk beristirahat.",
    rarity: "warm_whisper",
    themeColor: "sunny",
    iconKey: "lightbulb",
  },
  {
    code: "KINDY-WW-05",
    title: "Kamu Berharga Apa Adanya",
    message:
      "Nilaimu sebagai manusia nggak diukur dari seberapa produktif kamu hari ini, seberapa tinggi nilaimu, atau pujian orang lain.",
    affirmation: "Keberadaanku sendiri sudah cukup berharga.",
    rarity: "warm_whisper",
    themeColor: "sky",
    iconKey: "gem",
  },
  {
    code: "KINDY-WW-06",
    title: "Nggak Harus Selalu Oke",
    message:
      "Di dunia yang sering menuntut kita kelihatan baik-baik aja, di Kindy kamu bebas jujur kalau hari ini rasanya berantakan.",
    affirmation: "Aku jujur pada diriku tanpa takut dihakimi.",
    rarity: "warm_whisper",
    themeColor: "lilac",
    iconKey: "cloud",
  },
  {
    code: "KINDY-WW-07",
    title: "Belajar Dengan Tenang",
    message:
      "Kalau materi kuliah atau kerjaan terasa numpuk, pecah jadi satu bagian kecil dulu. Kamu pasti bisa paham pelan-pelan.",
    affirmation: "Satu halaman hari ini lebih baik daripada cemas semalaman.",
    rarity: "warm_whisper",
    themeColor: "sky",
    iconKey: "book-open",
  },
  {
    code: "KINDY-WW-08",
    title: "Terima Kasih Sudah Berjuang",
    message:
      "Banyak hal yang kamu tanggung sendirian tanpa orang lain tahu. Kindy mau bilang: kamu hebat banget sudah sejauh ini.",
    affirmation: "Perjuangan diam-diamku sangat berarti.",
    rarity: "warm_whisper",
    themeColor: "sunny",
    iconKey: "award",
  },

  // Sunny Spark (Rare - 5 cards)
  {
    code: "KINDY-SS-01",
    title: "Sinar Kecil Di Dalammu",
    message:
      "Bahkan di hari yang paling abu-abu sekalipun, selalu ada bagian kecil dari dirimu yang tetap berharap dan pengen tumbuh. Jaga cahaya itu ya!",
    affirmation: "Cahayaku nggak padam, cuma lagi beristirahat.",
    rarity: "sunny_spark",
    themeColor: "sunny",
    iconKey: "zap",
  },
  {
    code: "KINDY-SS-02",
    title: "Versi Masa Depanmu Tersenyum",
    message:
      "Suatu hari nanti kamu bakal nengok ke belakang dan berterima kasih sama dirimu yang sekarang karena nggak nyerah waktu lagi berat.",
    affirmation: "Setiap hari membawaku lebih dekat ke versi diriku yang damai.",
    rarity: "sunny_spark",
    themeColor: "mint",
    iconKey: "rocket",
  },
  {
    code: "KINDY-SS-03",
    title: "Suaramu Pantas Didengar",
    message:
      "Menulis di sini adalah latihan berani bersuara. Pelan-pelan, kamu bakal nemuin keberanian dan orang yang tepat untuk mendengarkanmu.",
    affirmation: "Suaraku penting dan aku berani mengekspresikannya.",
    rarity: "sunny_spark",
    themeColor: "purple",
    iconKey: "megaphone",
  },
  {
    code: "KINDY-SS-04",
    title: "Keajaiban Konsistensi Lembut",
    message:
      "Bukan tentang lari paling cepat, tapi tentang tetap hadir buat dirimu sendiri dengan penuh kasih setiap harinya.",
    affirmation: "Aku bertumbuh dengan lembut dan konsisten.",
    rarity: "sunny_spark",
    themeColor: "pink",
    iconKey: "sparkles",
  },
  {
    code: "KINDY-SS-05",
    title: "Ruang Aman Sejati",
    message:
      "Kamu lagi membangun rumah yang nyaman di dalam dirimu sendiri—tempat di mana kamu bisa pulang kapan pun dunia terasa bising.",
    affirmation: "Diriku adalah tempat pulang yang paling hangat.",
    rarity: "sunny_spark",
    themeColor: "sky",
    iconKey: "home",
  },

  // Golden Hug (Special/Secret - 3 cards)
  {
    code: "KINDY-GH-01",
    title: "Pelukan Hangat Emas",
    message:
      "Kartu langka ini khusus buat ngingetin kamu: nggak ada luka yang terlalu aneh, nggak ada cerita yang terlalu sepele. Kamu pantas dicintai dengan tulus.",
    affirmation: "Aku utuh, aku berharga, dan aku layak bahagia.",
    rarity: "golden_hug",
    themeColor: "sunny",
    iconKey: "crown",
  },
  {
    code: "KINDY-GH-02",
    title: "Keep Moving Forward",
    message:
      "Apapun badai yang lagi kamu lewatin diam-diam, ingat bahwa kamu lebih kuat dari yang kamu kira—dan kamu nggak harus sempurna untuk terus maju.",
    affirmation: "Pelan atau cepat, aku tetap melangkah maju.",
    rarity: "golden_hug",
    themeColor: "purple",
    iconKey: "flame",
  },
  {
    code: "KINDY-GH-03",
    title: "Surat Cinta Dari Kindy",
    message:
      "Terima kasih sudah mempercayakan sebagian ceritamu di sini. Semoga hari-harimu ke depan penuh tawa ringan, tidur nyenyak, dan hati yang lega.",
    affirmation: "Hari-hari baik sedang berjalan menemuiku.",
    rarity: "golden_hug",
    themeColor: "pink",
    iconKey: "gift",
  },
];

export async function seedEncouragementCards() {
  for (const card of INITIAL_CARDS) {
    await db
      .insert(encouragementCards)
      .values({
        id: crypto.randomUUID(),
        code: card.code,
        title: card.title,
        message: card.message,
        affirmation: card.affirmation,
        rarity: card.rarity,
        themeColor: card.themeColor,
        iconKey: card.iconKey,
      })
      .onDuplicateKeyUpdate({
        set: {
          title: card.title,
          message: card.message,
          affirmation: card.affirmation,
          rarity: card.rarity,
          themeColor: card.themeColor,
          iconKey: card.iconKey,
        },
      });
  }
}

async function main() {
  await seedEncouragementCards();
  console.log(`Seeded ${INITIAL_CARDS.length} encouragement cards into TiDB!`);
  await pool.end();
}

// Run directly when executed as CLI script
if (process.argv[1]?.endsWith("seed-cards.ts")) {
  main().catch((err) => {
    console.error("Failed to seed cards:", err);
    process.exit(1);
  });
}
