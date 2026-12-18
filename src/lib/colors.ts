import type { AccentColor, CardRarity, MoodType } from "@/db/schema";

export const ACCENT_SURFACE: Record<
  AccentColor,
  { bg: string; text: string; badge: string }
> = {
  purple: {
    bg: "bg-blue-600",
    text: "text-white",
    badge: "bg-sky text-stage-950",
  },
  sunny: {
    bg: "bg-sunny",
    text: "text-stage-950",
    badge: "bg-white text-stage-950",
  },
  mint: {
    bg: "bg-mint",
    text: "text-stage-950",
    badge: "bg-white text-stage-950",
  },
  pink: {
    bg: "bg-pink",
    text: "text-white",
    badge: "bg-sunny text-stage-950",
  },
  sky: {
    bg: "bg-sky",
    text: "text-stage-950",
    badge: "bg-white text-stage-950",
  },
  lilac: {
    bg: "bg-peach",
    text: "text-stage-950",
    badge: "bg-white text-stage-950",
  },
};

export const RARITY_META: Record<
  CardRarity,
  { label: string; bg: string; text: string }
> = {
  daily_hug: {
    label: "Daily Hug",
    bg: "bg-sky",
    text: "text-stage-950",
  },
  warm_whisper: {
    label: "Warm Whisper",
    bg: "bg-mint",
    text: "text-stage-950",
  },
  sunny_spark: {
    label: "Sunny Spark",
    bg: "bg-pink",
    text: "text-white",
  },
  golden_hug: {
    label: "Golden Hug ★",
    bg: "bg-sunny",
    text: "text-stage-950",
  },
};

export const MOOD_OPTIONS: Array<{
  value: MoodType;
  emoji: string;
  label: string;
  bg: string;
  dotHex: string;
  reply: string;
}> = [
  {
    value: "happy",
    emoji: "😄",
    label: "Senang",
    bg: "bg-sunny",
    dotHex: "#FFE853",
    reply: "Seneng banget denger harimu cerah! Jangan lupa nikmatin momen baiknya ya ✨",
  },
  {
    value: "calm",
    emoji: "🌿",
    label: "Tenang",
    bg: "bg-mint",
    dotHex: "#38EBA7",
    reply: "Hati yang tenang itu hadiah manis. Pelan-pelan aja jalanin hari ini ya.",
  },
  {
    value: "tired",
    emoji: "🫧",
    label: "Lelah",
    bg: "bg-peach",
    dotHex: "#FF8E53",
    reply: "Nggak apa-apa banget kalau energimu lagi tipis. Seduh minuman hangat & istirahat dulu ya.",
  },
  {
    value: "sad",
    emoji: "🌧️",
    label: "Sedih",
    bg: "bg-sky",
    dotHex: "#3FD9FF",
    reply: "Peluk virtual buat kamu 🫂 Nggak perlu dipaksa senyum. Mochi & Kindy di sini nemenin kamu.",
  },
  {
    value: "anxious",
    emoji: "🌊",
    label: "Cemas",
    bg: "bg-blue-600 text-white",
    dotHex: "#2563EB",
    reply: "Tarik napas pelan-pelan... Kamu aman di sini. Coba tulis isi kepalamu di Diary yuk.",
  },
  {
    value: "angry",
    emoji: "💢",
    label: "Kesal",
    bg: "bg-pink text-white",
    dotHex: "#FF5C97",
    reply: "Wajar banget ngerasa kesal! Kamu boleh banget luapin di Diary atau pakai Mode Shred Beban.",
  },
];
