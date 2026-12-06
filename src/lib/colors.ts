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
  reply: string;
}> = [
  {
    value: "happy",
    emoji: "😄",
    label: "Ceria",
    bg: "bg-sunny",
    reply: "Seneng banget denger harimu cerah! Jangan lupa nikmatin momen baiknya ya ✨",
  },
  {
    value: "calm",
    emoji: "🌿",
    label: "Tenang",
    bg: "bg-mint",
    reply: "Hati yang tenang itu hadiah manis. Pelan-pelan aja jalanin hari ini ya.",
  },
  {
    value: "grateful",
    emoji: "💛",
    label: "Bersyukur",
    bg: "bg-sky",
    reply: "Keren banget udah bisa melihat hal-hal baik sekecil apa pun hari ini!",
  },
  {
    value: "tired",
    emoji: "🫧",
    label: "Capek",
    bg: "bg-peach",
    reply: "Nggak apa-apa banget kalau energimu lagi tipis. Istirahat dulu ya, kamu udah usaha keras.",
  },
  {
    value: "anxious",
    emoji: "🌊",
    label: "Cemas",
    bg: "bg-blue-600 text-white",
    reply: "Tarik napas pelan-pelan... Kamu aman di sini. Kalau kepala penuh, coba tulis di Diary atau Idea Dump yuk.",
  },
  {
    value: "sad",
    emoji: "🌧️",
    label: "Sedih",
    bg: "bg-pink text-white",
    reply: "Peluk virtual buat kamu 🫂 Nggak perlu dipaksa senyum. Kindy di sini nemenin kamu pelan-pelan.",
  },
];
