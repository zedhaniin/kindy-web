export const MAX_PET_LEVEL = 50;

export function getXpNeededForLevel(level: number): number {
  const safeLevel = Math.max(1, Math.min(MAX_PET_LEVEL, level));
  const bracket = Math.floor((safeLevel - 1) / 10) + 1;
  return bracket * 50;
}

export type PetAccessorySlot = "head" | "face" | "neck";
export type PetFeedItem = "food" | "drink";

export type HeadAccessoryId =
  | "beanie"
  | "headphones"
  | "beret"
  | "crown"
  | "sprout";
export type FaceAccessoryId = "glasses" | "bandaid";
export type NeckAccessoryId = "scarf" | "bowtie" | "star_necklace";
export type AccessoryId = HeadAccessoryId | FaceAccessoryId | NeckAccessoryId;

export interface EquippedAccessories {
  head: HeadAccessoryId | null;
  face: FaceAccessoryId | null;
  neck: NeckAccessoryId | null;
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
  { id: "sprout", label: "Tunas Daun", slot: "head", unlockLevel: 1 },
  { id: "bandaid", label: "Plester Pipi", slot: "face", unlockLevel: 5 },
  { id: "scarf", label: "Syal Hangat", slot: "neck", unlockLevel: 10 },
  { id: "beanie", label: "Beanie Rajut", slot: "head", unlockLevel: 15 },
  { id: "glasses", label: "Kacamata Bulat", slot: "face", unlockLevel: 20 },
  { id: "bowtie", label: "Dasi Kupu-Kupu", slot: "neck", unlockLevel: 25 },
  { id: "headphones", label: "Headphone Cozy", slot: "head", unlockLevel: 30 },
  { id: "beret", label: "Topi Baret", slot: "head", unlockLevel: 35 },
  {
    id: "star_necklace",
    label: "Kalung Bintang",
    slot: "neck",
    unlockLevel: 40,
  },
  { id: "crown", label: "Mahkota Mini", slot: "head", unlockLevel: 45 },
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
};

const VALID_HEAD = new Set<string>([
  "beanie",
  "headphones",
  "beret",
  "crown",
  "sprout",
]);
const VALID_FACE = new Set<string>(["glasses", "bandaid"]);
const VALID_NECK = new Set<string>(["scarf", "bowtie", "star_necklace"]);

function normalizeAccessoryToken(id: string | null | undefined): string | null {
  if (!id) return null;
  const trimmed = id.trim();
  if (!trimmed) return null;
  return LEGACY_ACCESSORY_MAP[trimmed] ?? trimmed;
}

/**
 * Unpacks equipped accessories from existing `equippedAccessoryHead` (supports "head|face")
 * and `equippedAccessoryNeck` columns without requiring extra DB columns.
 */
export function resolveEquippedAccessories(
  rawHead: string | null | undefined,
  rawNeck: string | null | undefined
): EquippedAccessories {
  let head: HeadAccessoryId | null = null;
  let face: FaceAccessoryId | null = null;
  let neck: NeckAccessoryId | null = null;

  if (rawHead) {
    const parts = rawHead.split("|");
    for (const part of parts) {
      const normalized = normalizeAccessoryToken(part);
      if (!normalized) continue;
      if (VALID_HEAD.has(normalized)) {
        head = normalized as HeadAccessoryId;
      } else if (VALID_FACE.has(normalized)) {
        face = normalized as FaceAccessoryId;
      }
    }
  }

  const normNeck = normalizeAccessoryToken(rawNeck);
  if (normNeck && VALID_NECK.has(normNeck)) {
    neck = normNeck as NeckAccessoryId;
  }

  return { head, face, neck };
}

/**
 * Serializes head + face into existing varchar(32) column `equipped_accessory_head`.
 */
export function serializeHeadAndFace(
  head: HeadAccessoryId | null,
  face: FaceAccessoryId | null
): string | null {
  if (!head && !face) return null;
  if (head && !face) return head;
  return `${head ?? ""}|${face ?? ""}`;
}
