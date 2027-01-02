export const MAX_PET_LEVEL = 50;

export function getXpNeededForLevel(level: number): number {
  const safeLevel = Math.max(1, Math.min(MAX_PET_LEVEL, level));
  const bracket = Math.floor((safeLevel - 1) / 10) + 1;
  return bracket * 50;
}

export type PetAccessorySlot = "head" | "face" | "neck" | "outfit" | "hand";
export type PetFeedItem = "food" | "drink";

export type HeadAccessoryId =
  | "beanie"
  | "headphones"
  | "beret"
  | "crown"
  | "sprout"
  | "bucket_hat"
  | "halo_cloud";
export type FaceAccessoryId =
  | "glasses"
  | "bandaid"
  | "star_shades"
  | "heart_stickers";
export type NeckAccessoryId = "scarf" | "bowtie" | "star_necklace";
export type OutfitAccessoryId =
  | "tuxedo"
  | "dress"
  | "soccer_jersey"
  | "basketball_jersey";
export type HandAccessoryId =
  | "mini_plush"
  | "star_wand"
  | "journal_book"
  | "clover_umbrella"
  | "glow_lantern"
  | "lollipop"
  | "ice_cream";
export type AccessoryId =
  | HeadAccessoryId
  | FaceAccessoryId
  | NeckAccessoryId
  | OutfitAccessoryId
  | HandAccessoryId;

export interface EquippedAccessories {
  head: HeadAccessoryId | null;
  face: FaceAccessoryId | null;
  neck: NeckAccessoryId | null;
  outfit: OutfitAccessoryId | null;
  hand: HandAccessoryId | null;
}

export type StreakStatus =
  | "active"
  | "frozen"
  | "broken_recoverable"
  | "reset";

export interface PetAccessoryMeta {
  id: AccessoryId;
  label: string;
  slot: PetAccessorySlot;
  unlockLevel: number;
}

export interface DailyQuestDto {
  id: string;
  questKey: string;
  title: string;
  slotIndex: number;
  progress: number;
  target: number;
  xpReward: number;
  rewardItem: PetFeedItem | null;
  completed: boolean;
}

export interface PetStreakState {
  currentStreak: number;
  longestStreak: number;
  streakBrokenFrom: number;
  streakStatus: StreakStatus;
  freezeRemaining: number;
  freezeQuota: number;
  petLevel: number;
  petXp: number;
  petXpNeeded: number;
  petFoodCount: number;
  petDrinkCount: number;
  equippedAccessoryHead: string | null;
  equippedAccessoryNeck: string | null;
}

export const PET_ACCESSORIES: readonly PetAccessoryMeta[] = [
  // Lv 1
  { id: "sprout", label: "Tunas Daun", slot: "head", unlockLevel: 1 },
  { id: "mini_plush", label: "Boneka Awan", slot: "hand", unlockLevel: 1 },
  // Lv 5
  { id: "bandaid", label: "Plester Pipi", slot: "face", unlockLevel: 5 },
  { id: "bucket_hat", label: "Bucket Hat Awan", slot: "head", unlockLevel: 5 },
  { id: "lollipop", label: "Lolipop Swirl", slot: "hand", unlockLevel: 5 },
  // Lv 10
  { id: "scarf", label: "Syal Hangat", slot: "neck", unlockLevel: 10 },
  { id: "dress", label: "Dress Pastel", slot: "outfit", unlockLevel: 10 },
  { id: "journal_book", label: "Buku Jurnal", slot: "hand", unlockLevel: 10 },
  // Lv 15
  { id: "beanie", label: "Beanie Rajut", slot: "head", unlockLevel: 15 },
  {
    id: "heart_stickers",
    label: "Stiker Pipi Hati",
    slot: "face",
    unlockLevel: 15,
  },
  { id: "ice_cream", label: "Es Krim Cone", slot: "hand", unlockLevel: 15 },
  // Lv 20
  { id: "glasses", label: "Kacamata Bulat", slot: "face", unlockLevel: 20 },
  {
    id: "soccer_jersey",
    label: "Jersey Sepak Bola",
    slot: "outfit",
    unlockLevel: 20,
  },
  // Lv 25
  { id: "bowtie", label: "Dasi Kupu-Kupu", slot: "neck", unlockLevel: 25 },
  {
    id: "clover_umbrella",
    label: "Payung Daun",
    slot: "hand",
    unlockLevel: 25,
  },
  // Lv 30
  { id: "headphones", label: "Headphone Cozy", slot: "head", unlockLevel: 30 },
  {
    id: "star_shades",
    label: "Kacamata Bintang",
    slot: "face",
    unlockLevel: 30,
  },
  {
    id: "basketball_jersey",
    label: "Jersey Basket #2",
    slot: "outfit",
    unlockLevel: 30,
  },
  // Lv 35
  { id: "beret", label: "Topi Baret", slot: "head", unlockLevel: 35 },
  { id: "star_wand", label: "Tongkat Bintang", slot: "hand", unlockLevel: 35 },
  // Lv 40
  {
    id: "star_necklace",
    label: "Kalung Bintang",
    slot: "neck",
    unlockLevel: 40,
  },
  { id: "tuxedo", label: "Tuxedo Rapi", slot: "outfit", unlockLevel: 40 },
  { id: "glow_lantern", label: "Lentera Bulan", slot: "hand", unlockLevel: 40 },
  // Lv 45
  { id: "crown", label: "Mahkota Mini", slot: "head", unlockLevel: 45 },
  { id: "halo_cloud", label: "Awan Melayang", slot: "head", unlockLevel: 45 },
] as const;

export const ACCESSORY_BY_ID = new Map(
  PET_ACCESSORIES.map((item) => [item.id as string, item])
);

const LEGACY_ACCESSORY_MAP: Record<string, AccessoryId> = {
  sparkle_clip: "sprout",
  cozy_scarf: "scarf",
  round_glasses: "glasses",
  star_badge: "star_necklace",
  sun_hat: "beret",
  // Compact 2-char codes for zero-migration varchar(32) multi-slot storage
  sc: "scarf",
  bt: "bowtie",
  sn: "star_necklace",
  tx: "tuxedo",
  dr: "dress",
  sj: "soccer_jersey",
  bj: "basketball_jersey",
  mp: "mini_plush",
  sw: "star_wand",
  jb: "journal_book",
  cu: "clover_umbrella",
  gl: "glow_lantern",
  lp: "lollipop",
  ic: "ice_cream",
};

const COMPACT_CODE_BY_ID: Partial<Record<AccessoryId, string>> = {
  scarf: "sc",
  bowtie: "bt",
  star_necklace: "sn",
  tuxedo: "tx",
  dress: "dr",
  soccer_jersey: "sj",
  basketball_jersey: "bj",
  mini_plush: "mp",
  star_wand: "sw",
  journal_book: "jb",
  clover_umbrella: "cu",
  glow_lantern: "gl",
  lollipop: "lp",
  ice_cream: "ic",
};

const VALID_HEAD = new Set<string>([
  "beanie",
  "headphones",
  "beret",
  "crown",
  "sprout",
  "bucket_hat",
  "halo_cloud",
]);
const VALID_FACE = new Set<string>([
  "glasses",
  "bandaid",
  "star_shades",
  "heart_stickers",
]);
const VALID_NECK = new Set<string>(["scarf", "bowtie", "star_necklace"]);
const VALID_OUTFIT = new Set<string>([
  "tuxedo",
  "dress",
  "soccer_jersey",
  "basketball_jersey",
]);
const VALID_HAND = new Set<string>([
  "mini_plush",
  "star_wand",
  "journal_book",
  "clover_umbrella",
  "glow_lantern",
  "lollipop",
  "ice_cream",
]);

function normalizeAccessoryToken(id: string | null | undefined): string | null {
  if (!id) return null;
  const trimmed = id.trim();
  if (!trimmed) return null;
  return LEGACY_ACCESSORY_MAP[trimmed] ?? trimmed;
}

/**
 * Unpacks all 5 equipped accessory slots from existing `equippedAccessoryHead` ("head|face")
 * and `equippedAccessoryNeck` ("neck|outfit|hand" using compact codes) without extra DB columns.
 */
export function resolveEquippedAccessories(
  rawHead: string | null | undefined,
  rawNeck: string | null | undefined
): EquippedAccessories {
  let head: HeadAccessoryId | null = null;
  let face: FaceAccessoryId | null = null;
  let neck: NeckAccessoryId | null = null;
  let outfit: OutfitAccessoryId | null = null;
  let hand: HandAccessoryId | null = null;

  if (rawHead) {
    for (const part of rawHead.split("|")) {
      const normalized = normalizeAccessoryToken(part);
      if (!normalized) continue;
      if (VALID_HEAD.has(normalized)) {
        head = normalized as HeadAccessoryId;
      } else if (VALID_FACE.has(normalized)) {
        face = normalized as FaceAccessoryId;
      }
    }
  }

  if (rawNeck) {
    for (const part of rawNeck.split("|")) {
      const normalized = normalizeAccessoryToken(part);
      if (!normalized) continue;
      if (VALID_NECK.has(normalized)) {
        neck = normalized as NeckAccessoryId;
      } else if (VALID_OUTFIT.has(normalized)) {
        outfit = normalized as OutfitAccessoryId;
      } else if (VALID_HAND.has(normalized)) {
        hand = normalized as HandAccessoryId;
      }
    }
  }

  return { head, face, neck, outfit, hand };
}

/**
 * Serializes head + face into existing varchar(32) column `equipped_accessory_head` (max 25 chars).
 */
export function serializeHeadAndFace(
  head: HeadAccessoryId | null,
  face: FaceAccessoryId | null
): string | null {
  if (!head && !face) return null;
  if (head && !face) return head;
  return `${head ?? ""}|${face ?? ""}`;
}

/**
 * Serializes neck + outfit + hand into existing varchar(32) column `equipped_accessory_neck` (max 8 chars when compact).
 */
export function serializeNeckOutfitHand(
  neck: NeckAccessoryId | null,
  outfit: OutfitAccessoryId | null,
  hand: HandAccessoryId | null
): string | null {
  if (!neck && !outfit && !hand) return null;
  if (neck && !outfit && !hand) return neck;
  const parts: string[] = [];
  if (neck) parts.push(COMPACT_CODE_BY_ID[neck] ?? neck);
  if (outfit) parts.push(COMPACT_CODE_BY_ID[outfit] ?? outfit);
  if (hand) parts.push(COMPACT_CODE_BY_ID[hand] ?? hand);
  return parts.join("|");
}
