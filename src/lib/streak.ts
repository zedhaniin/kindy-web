import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getMonthlyFreezeQuota } from "@/lib/pet-streak";
import { getDiffInDays, getIsoWeekKey, getLocalDateKey } from "@/lib/timezone";

export async function recordMeaningfulActivity(
  userId: string,
  timezone = "Asia/Jakarta"
): Promise<{
  currentStreak: number;
  longestStreak: number;
  usedFreeze: boolean;
  isComeback: boolean;
}> {
  const todayLocal = getLocalDateKey(timezone);
  const currentMonth = todayLocal.slice(0, 7);
  const currentWeek = getIsoWeekKey(timezone);

  const [user] = await db
    .select({
      currentStreak: users.currentStreak,
      longestStreak: users.longestStreak,
      streakBrokenFrom: users.streakBrokenFrom,
      streakFreezeRemaining: users.streakFreezeRemaining,
      streakFreezeResetMonth: users.streakFreezeResetMonth,
      petLevel: users.petLevel,
      lastActiveLocalDate: users.lastActiveLocalDate,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!user) {
    return {
      currentStreak: 1,
      longestStreak: 1,
      usedFreeze: false,
      isComeback: false,
    };
  }

  const quota = getMonthlyFreezeQuota(user.petLevel);
  const freezeRemaining =
    user.streakFreezeResetMonth === currentMonth
      ? Math.min(quota, user.streakFreezeRemaining)
      : quota;

  if (user.lastActiveLocalDate === todayLocal) {
    return {
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      usedFreeze: false,
      isComeback: false,
    };
  }

  let nextStreak = 1;
  let nextBrokenFrom = user.streakBrokenFrom;
  let isComeback = false;

  if (user.lastActiveLocalDate) {
    const gap = getDiffInDays(user.lastActiveLocalDate, todayLocal);
    if (gap === 1) {
      nextStreak = user.currentStreak + 1;
      nextBrokenFrom = 0;
    } else if (gap <= 4 && user.currentStreak > 0) {
      // Missed 1-3 full days: Frozen state unfreezes safely upon activity
      nextStreak = user.currentStreak + 1;
      nextBrokenFrom = 0;
      isComeback = true;
    } else {
      // Missed > 3 full days: keep previous streak in streakBrokenFrom if quota remains so user can still click "Pulihkan Streak"
      if (user.currentStreak > 0 && freezeRemaining > 0) {
        nextBrokenFrom = Math.max(nextBrokenFrom, user.currentStreak);
      } else if (freezeRemaining <= 0) {
        nextBrokenFrom = 0;
      }
      nextStreak = 1;
      isComeback = user.currentStreak > 0 || nextBrokenFrom > 0;
    }
  }

  const nextLongest = Math.max(user.longestStreak, nextStreak);

  await db
    .update(users)
    .set({
      currentStreak: nextStreak,
      longestStreak: nextLongest,
      streakBrokenFrom: nextBrokenFrom,
      streakFreezeRemaining: freezeRemaining,
      streakFreezeResetMonth: currentMonth,
      streakFreezeResetWeek: currentWeek,
      lastActiveLocalDate: todayLocal,
    })
    .where(eq(users.id, userId));

  return {
    currentStreak: nextStreak,
    longestStreak: nextLongest,
    usedFreeze: false,
    isComeback,
  };
}
