export const MAX_PET_LEVEL = 50;

export function getXpNeededForLevel(level: number): number {
  const safeLevel = Math.max(1, Math.min(MAX_PET_LEVEL, level));
  const bracket = Math.floor((safeLevel - 1) / 10) + 1;
  return bracket * 50;
}

export type PetAccessorySlot = "head" | "neck";
export type PetFeedItem = "food" | "drink";

export type StreakStatus =
  | "active"
  | "frozen"
  | "broken_recoverable"
  | "reset";

export interface PetAccessoryMeta {
  id: string;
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
  { id: "sparkle_clip", label: "Jepit Bintang", slot: "head", unlockLevel: 1 },
  { id: "cozy_scarf", label: "Syal Hangat", slot: "neck", unlockLevel: 5 },
  {
    id: "round_glasses",
    label: "Kacamata Bulat",
    slot: "head",
    unlockLevel: 10,
  },
  { id: "headphones", label: "Headphone Chill", slot: "head", unlockLevel: 15 },
  { id: "star_badge", label: "Pin Bintang", slot: "neck", unlockLevel: 20 },
  { id: "sun_hat", label: "Topi Piknik", slot: "head", unlockLevel: 25 },
] as const;

export const ACCESSORY_BY_ID = new Map(
  PET_ACCESSORIES.map((item) => [item.id, item])
);
