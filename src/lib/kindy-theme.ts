export const PET_TYPES = ["axolotl", "froggy", "seal"] as const;
export type PetType = (typeof PET_TYPES)[number];

export const MOOD_TYPES = [
  "happy",
  "calm",
  "tired",
  "sad",
  "anxious",
  "angry",
] as const;
export type MoodType = (typeof MOOD_TYPES)[number];

export const ACCESSORY_TYPES = [
  "none",
  "clip",
  "scarf",
  "glasses",
  "headphones",
  "citrus",
] as const;
export type AccessoryType = (typeof ACCESSORY_TYPES)[number];

export type ShowcaseAccessorySelection = AccessoryType | "signature";

export type PetVariant = "full" | "crop";

export interface MoodTokens {
  id: MoodType;
  label: string;
  charColor: string;
  bgColor: string;
  matteTopColor: string;
  matteBottomColor: string;
  outlineColor: string;
  accentShadeColor: string;
  patchColor: string;
  blushColor: string;
  isDarkMood: boolean;
}

export interface PetMeta {
  id: PetType;
  indexLabel: string;
  name: string;
  tagline: string;
  signatureAccessory: Exclude<AccessoryType, "none">;
  signatureLabel: string;
  cropTransformClass: string;
  notes: {
    silhouette: string;
    personality: string;
    accessoryFit: string;
  };
}

export const KINDY_COLORS = {
  surface: "#EFECE6",
  shadowDark: "#D4CFC5",
  shadowLight: "#FFFFFF",
  brandAmber: "#FBBF24",
  softCoral: "#FB7185",
  warmCharcoal: "#23211E",
  mutedStone: "#6E6A63",
  warmCream: "#FFFDF9",
} as const;

export const KINDY_SHADOWS = {
  raised: "10px 10px 20px #D4CFC5, -10px -10px 20px #FFFFFF",
  raisedSm: "6px 6px 12px #D4CFC5, -6px -6px 12px #FFFFFF",
  recessed: "inset 6px 6px 12px #D4CFC5, inset -6px -6px 12px #FFFFFF",
  recessedSm: "inset 4px 4px 8px #D4CFC5, inset -4px -4px 8px #FFFFFF",
  amberPill:
    "4px 4px 10px rgba(196, 188, 173, 0.85), -3px -3px 8px rgba(255, 255, 255, 0.85), inset 0 1px 1px rgba(255, 255, 255, 0.45)",
} as const;

export const MOOD_CONFIG: Record<MoodType, MoodTokens> = {
  happy: {
    id: "happy",
    label: "Senang",
    charColor: "#E85D2A",
    bgColor: "#FAD2E1",
    matteTopColor: "#EE6D3D",
    matteBottomColor: "#E35624",
    outlineColor: "#6E2610",
    accentShadeColor: "#D44A1D",
    patchColor: "#FCE3D4",
    blushColor: "#FB7185",
    isDarkMood: false,
  },
  calm: {
    id: "calm",
    label: "Tenang",
    charColor: "#268C7F",
    bgColor: "#D8F3DC",
    matteTopColor: "#2E998B",
    matteBottomColor: "#218276",
    outlineColor: "#12463F",
    accentShadeColor: "#1E7368",
    patchColor: "#CBEAE4",
    blushColor: "#FB7185",
    isDarkMood: false,
  },
  tired: {
    id: "tired",
    label: "Lelah",
    charColor: "#7C5E53",
    bgColor: "#EFE5D8",
    matteTopColor: "#87685C",
    matteBottomColor: "#73554A",
    outlineColor: "#3B2923",
    accentShadeColor: "#664B41",
    patchColor: "#DFCFC4",
    blushColor: "#E28C8C",
    isDarkMood: true,
  },
  sad: {
    id: "sad",
    label: "Sedih",
    charColor: "#446FA0",
    bgColor: "#DCE9F5",
    matteTopColor: "#4E7AAC",
    matteBottomColor: "#3D6594",
    outlineColor: "#1F3754",
    accentShadeColor: "#355B87",
    patchColor: "#C9DDF0",
    blushColor: "#EA99A8",
    isDarkMood: true,
  },
  anxious: {
    id: "anxious",
    label: "Cemas",
    charColor: "#2F9458",
    bgColor: "#FBE870",
    matteTopColor: "#39A163",
    matteBottomColor: "#28874E",
    outlineColor: "#144B2A",
    accentShadeColor: "#237A46",
    patchColor: "#C9ECD6",
    blushColor: "#FB7185",
    isDarkMood: false,
  },
  angry: {
    id: "angry",
    label: "Kesal",
    charColor: "#CC3F55",
    bgColor: "#FCD5C5",
    matteTopColor: "#D64C62",
    matteBottomColor: "#C1364C",
    outlineColor: "#641825",
    accentShadeColor: "#B02F44",
    patchColor: "#F8CED4",
    blushColor: "#FFFDF9",
    isDarkMood: false,
  },
};

export const MOOD_LIST: MoodTokens[] = MOOD_TYPES.map((id) => MOOD_CONFIG[id]);

export const ACCESSORY_LABELS: Record<AccessoryType, string> = {
  none: "Polos",
  clip: "Sparkle Clip",
  scarf: "Cozy Scarf",
  glasses: "Round Glasses",
  headphones: "Headphones",
  citrus: "Yuzu Citrus",
};

export const STREAK_ACCESSORY_UNLOCKS: Array<{
  id: AccessoryType;
  label: string;
  minStreak: number;
}> = [
  { id: "none", label: "Polos", minStreak: 0 },
  { id: "clip", label: "Sparkle Clip", minStreak: 2 },
  { id: "scarf", label: "Cozy Scarf", minStreak: 3 },
  { id: "glasses", label: "Round Glasses", minStreak: 5 },
  { id: "headphones", label: "Headphones", minStreak: 7 },
  { id: "citrus", label: "Yuzu Citrus", minStreak: 10 },
];

export const SHOWCASE_ACCESSORY_OPTIONS: Array<{
  id: ShowcaseAccessorySelection;
  label: string;
}> = [
  { id: "none", label: "Polos" },
  { id: "signature", label: "Signature Fit" },
  { id: "clip", label: "Sparkle Clip" },
  { id: "scarf", label: "Cozy Scarf" },
  { id: "glasses", label: "Round Glasses" },
  { id: "headphones", label: "Headphones" },
  { id: "citrus", label: "Yuzu Citrus" },
];

export const PET_ROSTER: Record<PetType, PetMeta> = {
  axolotl: {
    id: "axolotl",
    indexLabel: "01.",
    name: "Axolotl",
    tagline: "Kepala selembut mochi, insang imut & ekor santai",
    signatureAccessory: "clip",
    signatureLabel: "Sparkle Clip",
    cropTransformClass: "scale-[1.24] translate-y-[16%]",
    notes: {
      silhouette:
        "Kepala lebar lembut, insang 3-lekuk, tubuh duduk santai & ekor dayung",
      personality:
        "Pendengar yang tenang, suportif, dan bikin rileks tanpa tekanan",
      accessoryFit:
        "Jepit Sparkle Coral di sisi kepala, syal hangat, & headphones tinggi",
    },
  },
  froggy: {
    id: "froggy",
    indexLabel: "02.",
    name: "Playful Froggy",
    tagline: "Pipi gembul, mata bulat ceria & kaki duduk menggemaskan",
    signatureAccessory: "scarf",
    signatureLabel: "Cozy Scarf",
    cropTransformClass: "scale-[1.24] translate-y-[14%]",
    notes: {
      silhouette:
        "Kelopak mata kembar tinggi, pipi gembul, perut krem & jari berselaput",
      personality:
        "Penyemangat ceria yang selalu merayakan kemenangan kecilmu tiap hari",
      accessoryFit:
        "Cozy scarf pas di bawah pipi gembul; lengkung headphones melewati mata",
    },
  },
  seal: {
    id: "seal",
    indexLabel: "03.",
    name: "Chubby Seal",
    tagline: "Siluet 3/4 bulat empuk, sirip mungil & kumis melengkung",
    signatureAccessory: "citrus",
    signatureLabel: "Yuzu Citrus",
    cropTransformClass: "scale-[1.22] translate-y-[11%]",
    notes: {
      silhouette:
        "Punggung bulat empuk 3/4, sirip depan halus, ekor kecil & kumis manis",
      personality:
        "Teman santai bertempo lambat untuk rehat sejenak dan menenangkan pikiran",
      accessoryFit:
        "Jeruk Yuzu seimbang di atas kepala bulat; syal melingkar dengan nyaman",
    },
  },
};

export const PET_LIST: PetMeta[] = PET_TYPES.map((id) => PET_ROSTER[id]);

export function isPetType(value: unknown): value is PetType {
  return value === "axolotl" || value === "froggy" || value === "seal";
}

export function normalizePetType(value: unknown): PetType {
  return isPetType(value) ? value : "axolotl";
}

export function getDefaultAccessoryForStreak(streak: number): AccessoryType {
  let active: AccessoryType = "none";
  for (const item of STREAK_ACCESSORY_UNLOCKS) {
    if (streak >= item.minStreak) {
      active = item.id;
    }
  }
  return active;
}

export function resolveShowcaseAccessory(
  selection: ShowcaseAccessorySelection,
  pet: PetType
): AccessoryType {
  if (selection === "signature") {
    return PET_ROSTER[pet].signatureAccessory;
  }
  return selection;
}
