import crypto from "node:crypto";
import { and, asc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { dailyQuests, users } from "@/db/schema";
import {
  ACCESSORY_BY_ID,
  MAX_PET_LEVEL,
  PET_ACCESSORIES,
  resolveEquippedAccessories,
  serializeHeadAndFace,
  serializeNeckOutfitHand,
  type DailyQuestDto,
  type PetAccessoryMeta,
  type PetAccessorySlot,
  type PetFeedItem,
  type PetStreakState,
  type StreakStatus,
} from "@/lib/pet-streak-shared";
import { getDiffInDays, getLocalDateKey } from "@/lib/timezone";

export {
  ACCESSORY_BY_ID,
  MAX_PET_LEVEL,
  PET_ACCESSORIES,
  resolveEquippedAccessories,
  serializeHeadAndFace,
  serializeNeckOutfitHand,
  type DailyQuestDto,
  type PetAccessoryMeta,
  type PetAccessorySlot,
  type PetFeedItem,
  type PetStreakState,
  type StreakStatus,
};

/**
 * Level progression curve:
 * Lv 1-10: 50 XP, Lv 11-20: 100 XP, Lv 21-30: 150 XP, Lv 31-40: 200 XP, Lv 41-50: 250 XP
 */
export function getXpNeededForLevel(level: number): number {
  const safeLevel = Math.max(1, Math.min(MAX_PET_LEVEL, level));
  const bracket = Math.floor((safeLevel - 1) / 10) + 1;
  return bracket * 50;
}

/**
 * Monthly streak restore quota by pet level:
 * Lv 1-20: 3, Lv 21-40: 4, Lv 41-50: 5
 */
export function getMonthlyFreezeQuota(level: number): number {
  if (level >= 41) return 5;
  if (level >= 21) return 4;
  return 3;
}

export function applyPetXpGain(
  currentLevel: number,
  currentXp: number,
  gainXp: number
): { level: number; xp: number; leveledUp: boolean } {
  let level = Math.max(1, Math.min(MAX_PET_LEVEL, currentLevel));
  let xp = Math.max(0, currentXp) + Math.max(0, gainXp);
  let leveledUp = false;

  while (level < MAX_PET_LEVEL) {
    const needed = getXpNeededForLevel(level);
    if (xp < needed) break;
    xp -= needed;
    level += 1;
    leveledUp = true;
  }

  if (level >= MAX_PET_LEVEL) {
    const cap = getXpNeededForLevel(MAX_PET_LEVEL);
    xp = Math.min(xp, cap);
  }

  return { level, xp, leveledUp };
}

export type QuestKey =
  | "mood_checkin"
  | "task_done_2"
  | "focus_15m"
  | "water_4"
  | "wellness_2"
  | "task_add_1"
  | "notes_create_1"
  | "wallet_tx_1"
  | "water_2";

interface QuestTemplate {
  key: QuestKey;
  title: string;
  target: number;
  xpReward: number;
  rewardItem: PetFeedItem | null;
  tier: "fixed" | "big" | "small";
}

const CHECKIN_QUEST: QuestTemplate = {
  key: "mood_checkin",
  title: "Cek mood hari ini",
  target: 1,
  xpReward: 15,
  rewardItem: null,
  tier: "fixed",
};

const BIG_QUEST_POOL: readonly QuestTemplate[] = [
  {
    key: "task_done_2",
    title: "Beresin 2 tugas hari ini",
    target: 2,
    xpReward: 25,
    rewardItem: "food",
    tier: "big",
  },
  {
    key: "focus_15m",
    title: "Fokus minimal 15 menit",
    target: 15,
    xpReward: 25,
    rewardItem: "drink",
    tier: "big",
  },
  {
    key: "water_4",
    title: "Minum 4 gelas air hari ini",
    target: 4,
    xpReward: 25,
    rewardItem: "food",
    tier: "big",
  },
  {
    key: "wellness_2",
    title: "Catat 2 progres Wellness",
    target: 2,
    xpReward: 25,
    rewardItem: "drink",
    tier: "big",
  },
];

const SMALL_QUEST_POOL: readonly QuestTemplate[] = [
  {
    key: "task_add_1",
    title: "Tambah 1 tugas baru",
    target: 1,
    xpReward: 10,
    rewardItem: null,
    tier: "small",
  },
  {
    key: "notes_create_1",
    title: "Tulis 1 catatan bebas",
    target: 1,
    xpReward: 10,
    rewardItem: null,
    tier: "small",
  },
  {
    key: "wallet_tx_1",
    title: "Catat 1 transaksi Wallet",
    target: 1,
    xpReward: 10,
    rewardItem: null,
    tier: "small",
  },
  {
    key: "water_2",
    title: "Minum 2 gelas air",
    target: 2,
    xpReward: 10,
    rewardItem: null,
    tier: "small",
  },
];

function deterministicHash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pickShuffled<T>(items: readonly T[], count: number, seed: string): T[] {
  const arr = [...items];
  let s = deterministicHash(seed);
  for (let i = arr.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr.slice(0, count);
}

export async function ensureDailyQuestsForUser(
  userId: string,
  localDate: string
): Promise<DailyQuestDto[]> {
  const existing = await db
    .select()
    .from(dailyQuests)
    .where(
      and(eq(dailyQuests.userId, userId), eq(dailyQuests.localDate, localDate))
    )
    .orderBy(asc(dailyQuests.slotIndex));

  if (existing.length > 0) {
    return existing.map((q) => ({
      id: q.id,
      questKey: q.questKey,
      title: q.title,
      slotIndex: q.slotIndex,
      progress: q.progress,
      target: q.target,
      xpReward: q.xpReward,
      rewardItem:
        q.rewardItem === "food" || q.rewardItem === "drink"
          ? q.rewardItem
          : null,
      completed: q.completedAt !== null,
    }));
  }

  // Pick 2 big quests + 2 small quests (avoid picking both water_4 and water_2)
  const bigPicks = pickShuffled(BIG_QUEST_POOL, 2, `${userId}:${localDate}:big`);
  const hasWater4 = bigPicks.some((q) => q.key === "water_4");
  const eligibleSmall = hasWater4
    ? SMALL_QUEST_POOL.filter((q) => q.key !== "water_2")
    : SMALL_QUEST_POOL;
  const smallPicks = pickShuffled(
    eligibleSmall,
    2,
    `${userId}:${localDate}:small`
  );

  // Guarantee 1-2 item rewards among daily quests (big quests already carry 1 item each -> cap at 2 items total)
  const combined: QuestTemplate[] = [
    CHECKIN_QUEST,
    ...bigPicks,
    ...smallPicks,
  ];

  const rowsToInsert = combined.map((tpl, idx) => ({
    id: crypto.randomUUID(),
    userId,
    localDate,
    questKey: tpl.key,
    title: tpl.title,
    slotIndex: idx,
    progress: 0,
    target: tpl.target,
    xpReward: tpl.xpReward,
    rewardItem: tpl.rewardItem,
    completedAt: null,
  }));

  await db
    .insert(dailyQuests)
    .values(rowsToInsert)
    .onDuplicateKeyUpdate({
      set: { slotIndex: sql`VALUES(${dailyQuests.slotIndex})` },
    });

  const inserted = await db
    .select()
    .from(dailyQuests)
    .where(
      and(eq(dailyQuests.userId, userId), eq(dailyQuests.localDate, localDate))
    )
    .orderBy(asc(dailyQuests.slotIndex));

  return inserted.map((q) => ({
    id: q.id,
    questKey: q.questKey,
    title: q.title,
    slotIndex: q.slotIndex,
    progress: q.progress,
    target: q.target,
    xpReward: q.xpReward,
    rewardItem:
      q.rewardItem === "food" || q.rewardItem === "drink" ? q.rewardItem : null,
    completed: q.completedAt !== null,
  }));
}

export async function recordQuestProgress(
  userId: string,
  timezone: string,
  questKeys: QuestKey | QuestKey[],
  delta: number
): Promise<{
  completedQuests: Array<{ title: string; xpReward: number; rewardItem: PetFeedItem | null }>;
  leveledUp: boolean;
}> {
  if (delta <= 0) return { completedQuests: [], leveledUp: false };

  const localDate = getLocalDateKey(timezone);
  const keys = Array.isArray(questKeys) ? questKeys : [questKeys];
  await ensureDailyQuestsForUser(userId, localDate);

  const todayQuests = await db
    .select()
    .from(dailyQuests)
    .where(
      and(eq(dailyQuests.userId, userId), eq(dailyQuests.localDate, localDate))
    );

  const completedNow: Array<{
    title: string;
    xpReward: number;
    rewardItem: PetFeedItem | null;
  }> = [];

  for (const q of todayQuests) {
    if (!keys.includes(q.questKey as QuestKey)) continue;
    if (q.completedAt !== null) continue;

    const nextProgress = Math.min(q.target, q.progress + delta);
    const finished = nextProgress >= q.target;

    await db
      .update(dailyQuests)
      .set({
        progress: nextProgress,
        completedAt: finished ? new Date() : null,
      })
      .where(eq(dailyQuests.id, q.id));

    if (finished) {
      completedNow.push({
        title: q.title,
        xpReward: q.xpReward,
        rewardItem:
          q.rewardItem === "food" || q.rewardItem === "drink"
            ? q.rewardItem
            : null,
      });
    }
  }

  if (completedNow.length === 0) {
    return { completedQuests: [], leveledUp: false };
  }

  const [user] = await db
    .select({
      petLevel: users.petLevel,
      petXp: users.petXp,
      petFoodCount: users.petFoodCount,
      petDrinkCount: users.petDrinkCount,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!user) return { completedQuests: completedNow, leveledUp: false };

  const totalGain = completedNow.reduce((acc, q) => acc + q.xpReward, 0);
  const foodGain = completedNow.filter((q) => q.rewardItem === "food").length;
  const drinkGain = completedNow.filter((q) => q.rewardItem === "drink").length;

  const { level, xp, leveledUp } = applyPetXpGain(
    user.petLevel,
    user.petXp,
    totalGain
  );

  await db
    .update(users)
    .set({
      petLevel: level,
      petXp: xp,
      petFoodCount: user.petFoodCount + foodGain,
      petDrinkCount: user.petDrinkCount + drinkGain,
    })
    .where(eq(users.id, userId));

  return { completedQuests: completedNow, leveledUp };
}

export async function syncAndGetPetStreakState(
  userId: string,
  timezone: string
): Promise<PetStreakState | null> {
  const todayLocal = getLocalDateKey(timezone);
  const currentMonth = todayLocal.slice(0, 7);

  const [user] = await db
    .select({
      currentStreak: users.currentStreak,
      longestStreak: users.longestStreak,
      streakBrokenFrom: users.streakBrokenFrom,
      streakFreezeRemaining: users.streakFreezeRemaining,
      streakFreezeResetMonth: users.streakFreezeResetMonth,
      petLevel: users.petLevel,
      petXp: users.petXp,
      petFoodCount: users.petFoodCount,
      petDrinkCount: users.petDrinkCount,
      equippedAccessoryHead: users.equippedAccessoryHead,
      equippedAccessoryNeck: users.equippedAccessoryNeck,
      lastActiveLocalDate: users.lastActiveLocalDate,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!user) return null;

  const quota = getMonthlyFreezeQuota(user.petLevel);
  const freezeRemaining =
    user.streakFreezeResetMonth === currentMonth
      ? Math.min(quota, user.streakFreezeRemaining)
      : quota;

  let currentStreak = user.currentStreak;
  let streakBrokenFrom = user.streakBrokenFrom;
  let streakStatus: StreakStatus = "active";
  let needsUpdate = user.streakFreezeResetMonth !== currentMonth;

  if (user.lastActiveLocalDate) {
    const gap = getDiffInDays(user.lastActiveLocalDate, todayLocal);
    if (gap <= 1) {
      streakStatus = streakBrokenFrom > 0 ? "broken_recoverable" : "active";
    } else if (gap <= 4) {
      // Missed 1 to 3 full days: Frozen safely without breaking or consuming quota yet
      streakStatus = currentStreak > 0 ? "frozen" : "active";
    } else {
      // Missed > 3 full days: Streak breaks temporarily and can be restored while quota > 0
      if (currentStreak > 0) {
        streakBrokenFrom = Math.max(streakBrokenFrom, currentStreak);
        currentStreak = 0;
        needsUpdate = true;
      }
      if (streakBrokenFrom > 0) {
        if (freezeRemaining > 0) {
          streakStatus = "broken_recoverable";
        } else {
          streakBrokenFrom = 0;
          streakStatus = "reset";
          needsUpdate = true;
        }
      }
    }
  }

  if (needsUpdate) {
    await db
      .update(users)
      .set({
        currentStreak,
        streakBrokenFrom,
        streakFreezeRemaining: freezeRemaining,
        streakFreezeResetMonth: currentMonth,
      })
      .where(eq(users.id, userId));
  }

  return {
    currentStreak,
    longestStreak: user.longestStreak,
    streakBrokenFrom,
    streakStatus,
    freezeRemaining,
    freezeQuota: quota,
    petLevel: user.petLevel,
    petXp: user.petXp,
    petXpNeeded: getXpNeededForLevel(user.petLevel),
    petFoodCount: user.petFoodCount,
    petDrinkCount: user.petDrinkCount,
    equippedAccessoryHead: user.equippedAccessoryHead,
    equippedAccessoryNeck: user.equippedAccessoryNeck,
  };
}
