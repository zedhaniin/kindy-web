import type { MoodType } from "@/db/schema";

export interface MoodConfigItem {
  key: MoodType;
  label: string;
  bodyHex: string;
  hornHex: string;
  bellyHex: string;
  badgeBgVar: string;
  badgeFgVar: string;
  glowVar: string;
  glowHexLight: string;
  softBorderHex: string;
  softLipHex: string;
  isNegative: boolean;
  validationCopy: string;
}

export const MOOD_LIST: MoodConfigItem[] = [
  {
    key: "happy",
    label: "Bahagia",
    bodyHex: "#F2D86B",
    hornHex: "#FEE88C",
    bellyHex: "#FFF4C2",
    badgeBgVar: "var(--mood-happy-bg)",
    badgeFgVar: "var(--mood-happy-fg)",
    glowVar: "var(--glow-happy)",
    glowHexLight: "#FEE88C",
    softBorderHex: "#CFA019",
    softLipHex: "#A87E00",
    isNegative: false,
    validationCopy: "Ikut seneng lihat kamu bahagia hari ini!",
  },
  {
    key: "calm",
    label: "Tenang",
    bodyHex: "#9CD4B8",
    hornHex: "#FEE88C",
    bellyHex: "#D8F2E4",
    badgeBgVar: "var(--mood-calm-bg)",
    badgeFgVar: "var(--mood-calm-fg)",
    glowVar: "var(--glow-calm)",
    glowHexLight: "#C6E8D6",
    softBorderHex: "#5DA882",
    softLipHex: "#3D8561",
    isNegative: false,
    validationCopy: "Enak banget ya rasanya lagi adem gini.",
  },
  {
    key: "energized",
    label: "Bersemangat",
    bodyHex: "#F7B98A",
    hornHex: "#FEE88C",
    bellyHex: "#FDE2CC",
    badgeBgVar: "var(--mood-energized-bg)",
    badgeFgVar: "var(--mood-energized-fg)",
    glowVar: "var(--glow-energized)",
    glowHexLight: "#FED6B8",
    softBorderHex: "#D4844A",
    softLipHex: "#A85B26",
    isNegative: false,
    validationCopy: "Gas pelan-pelan, energimu lagi keren banget!",
  },
  {
    key: "neutral",
    label: "Biasa Saja",
    bodyHex: "#CBD5E1",
    hornHex: "#E8EEF4",
    bellyHex: "#E8EEF4",
    badgeBgVar: "var(--mood-neutral-bg)",
    badgeFgVar: "var(--mood-neutral-fg)",
    glowVar: "var(--glow-neutral)",
    glowHexLight: "#E2EAF0",
    softBorderHex: "#94A3B8",
    softLipHex: "#64748B",
    isNegative: false,
    validationCopy: "Lagi B aja ya? Hari yang biasa juga aman kok.",
  },
  {
    key: "sad",
    label: "Sedih",
    bodyHex: "#8CCBF0",
    hornHex: "#C6E8F8",
    bellyHex: "#D7EEF9",
    badgeBgVar: "var(--mood-sad-bg)",
    badgeFgVar: "var(--mood-sad-fg)",
    glowVar: "var(--glow-sad)",
    glowHexLight: "#C6E8F8",
    softBorderHex: "#6F93B8",
    softLipHex: "#4E7094",
    isNegative: true,
    validationCopy: "Gapapa kok kalau hari ini terasa berat.",
  },
  {
    key: "anxious",
    label: "Cemas",
    bodyHex: "#CBB6E8",
    hornHex: "#E8EEF4",
    bellyHex: "#E8DEF7",
    badgeBgVar: "var(--mood-anxious-bg)",
    badgeFgVar: "var(--mood-anxious-fg)",
    glowVar: "var(--glow-anxious)",
    glowHexLight: "#C6E8D6",
    softBorderHex: "#9E82BD",
    softLipHex: "#7A5D9C",
    isNegative: true,
    validationCopy: "Pelan-pelan dulu, tarik napas bareng yuk.",
  },
  {
    key: "angry",
    label: "Marah",
    bodyHex: "#E88B80",
    hornHex: "#FEE88C",
    bellyHex: "#F7CEC9",
    badgeBgVar: "var(--mood-angry-bg)",
    badgeFgVar: "var(--mood-angry-fg)",
    glowVar: "var(--glow-angry)",
    glowHexLight: "#C6E8F8",
    softBorderHex: "#D47A7A",
    softLipHex: "#AC5252",
    isNegative: true,
    validationCopy: "Wajar kok kalau lagi kesel. Di sini aman.",
  },
];

export const MOOD_MAP: Record<MoodType, MoodConfigItem> = Object.fromEntries(
  MOOD_LIST.map((m) => [m.key, m])
) as Record<MoodType, MoodConfigItem>;

export const MOOD_CONTEXT_TAGS = [
  "Sekolah",
  "Teman",
  "Keluarga",
  "Istirahat",
  "Keuangan",
  "Nggak tahu kenapa",
] as const;

export function isValidMood(val: unknown): val is MoodType {
  return (
    val === "happy" ||
    val === "calm" ||
    val === "energized" ||
    val === "neutral" ||
    val === "sad" ||
    val === "anxious" ||
    val === "angry"
  );
}
