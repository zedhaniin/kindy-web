import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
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
  const currentWeek = getIsoWeekKey(timezone);

  const [user] = await db
    .select({
      currentStreak: users.currentStreak,
      longestStreak: users.longestStreak,
      streakFreezeRemaining: users.streakFreezeRemaining,
      streakFreezeResetWeek: users.streakFreezeResetWeek,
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

  let freezeRemaining =
    user.streakFreezeResetWeek === currentWeek ? user.streakFreezeRemaining : 2;

  if (user.lastActiveLocalDate === todayLocal) {
    return {
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      usedFreeze: false,
      isComeback: false,
    };
  }

  let nextStreak = 1;
  let usedFreeze = false;
  let isComeback = false;

  if (user.lastActiveLocalDate) {
    const gap = getDiffInDays(user.lastActiveLocalDate, todayLocal);
    if (gap === 1) {
      nextStreak = user.currentStreak + 1;
    } else if (gap === 2 && freezeRemaining > 0 && user.currentStreak > 0) {
      // Gentle Streak Freeze protects 1 missed day automatically
      freezeRemaining -= 1;
      nextStreak = user.currentStreak + 1;
      usedFreeze = true;
      isComeback = true;
    } else {
      nextStreak = 1;
      isComeback = user.currentStreak > 0;
    }
  }

  const nextLongest = Math.max(user.longestStreak, nextStreak);

  await db
    .update(users)
    .set({
      currentStreak: nextStreak,
      longestStreak: nextLongest,
      streakFreezeRemaining: freezeRemaining,
      streakFreezeResetWeek: currentWeek,
      lastActiveLocalDate: todayLocal,
    })
    .where(eq(users.id, userId));

  return {
    currentStreak: nextStreak,
    longestStreak: nextLongest,
    usedFreeze,
    isComeback,
  };
}
