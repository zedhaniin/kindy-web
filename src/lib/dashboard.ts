import { and, desc, eq, gte } from "drizzle-orm";
import { db } from "@/db";
import { moodCheckins, reminders, sparkTransactions, users } from "@/db/schema";
import {
  claimDailyLoginCard,
  getJakartaDateKey,
  getJakartaHour,
} from "@/lib/cards";
import { getPetVisualState } from "@/lib/pet";
import { normalizePetType } from "@/lib/kindy-theme";

export function getJakartaGreeting(): string {
  const hour = getJakartaHour();
  if (hour >= 4 && hour < 11) return "Selamat pagi";
  if (hour >= 11 && hour < 15) return "Selamat siang";
  if (hour >= 15 && hour < 18) return "Selamat sore";
  return "Selamat malam";
}

export async function getDashboardData(userId: string) {
  const dailyClaim = await claimDailyLoginCard(userId);
  const now = new Date();
  const todayKey = getJakartaDateKey(now);
  const jakartaHour = getJakartaHour(now);
  const yesterdayCutoff = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  const [freshUser, recentMoodRows, recentSparksRows, upcomingReminders] =
    await Promise.all([
      db
        .select({
          sparksBalance: users.sparksBalance,
          currentStreak: users.currentStreak,
          longestStreak: users.longestStreak,
          petName: users.petName,
          petType: users.petType,
          petXp: users.petXp,
          petLastFedAt: users.petLastFedAt,
        })
        .from(users)
        .where(eq(users.id, userId))
        .limit(1),
      db
        .select()
        .from(moodCheckins)
        .where(eq(moodCheckins.userId, userId))
        .orderBy(desc(moodCheckins.checkinDate))
        .limit(18),
      db
        .select()
        .from(sparkTransactions)
        .where(eq(sparkTransactions.userId, userId))
        .orderBy(desc(sparkTransactions.createdAt))
        .limit(5),
      db
        .select()
        .from(reminders)
        .where(
          and(
            eq(reminders.userId, userId),
            eq(reminders.isArchived, false),
            eq(reminders.isDone, false),
            gte(reminders.dueAt, yesterdayCutoff)
          )
        )
        .orderBy(reminders.dueAt)
        .limit(3),
    ]);

  const userRow = freshUser[0];
  const todayMood =
    recentMoodRows.find((row) => row.checkinDate === todayKey) ?? null;

  const moodByDate = new Map(
    recentMoodRows.map((row) => [row.checkinDate, row.mood])
  );

  // Build 7-day rolling mood strip (oldest -> today)
  const weeklyMoodStrip = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date(now.getTime() - (6 - idx) * 24 * 60 * 60 * 1000);
    const dateKey = getJakartaDateKey(d);
    const dayLabel = new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      weekday: "short",
    })
      .format(d)
      .slice(0, 3);
    return {
      dateKey,
      dayLabel,
      isToday: dateKey === todayKey,
      mood: moodByDate.get(dateKey) ?? null,
    };
  });

  const moodJar = recentMoodRows.map((row) => ({
    id: row.id,
    mood: row.mood,
    checkinDate: row.checkinDate,
  }));

  const petVisualState = getPetVisualState(
    userRow?.petLastFedAt ?? null,
    jakartaHour,
    now.getTime()
  );

  return {
    greeting: getJakartaGreeting(),
    dailyClaim,
    sparksBalance: userRow?.sparksBalance ?? 0,
    currentStreak: userRow?.currentStreak ?? 1,
    longestStreak: userRow?.longestStreak ?? 1,
    petName: userRow?.petName ?? "Mochi",
    petType: normalizePetType(userRow?.petType),
    petXp: userRow?.petXp ?? 0,
    petVisualState,
    todayMood,
    weeklyMoodStrip,
    moodJar,
    recentSparks: recentSparksRows.map((row) => ({
      id: row.id,
      amount: row.amount,
      description: row.description,
      createdAt: row.createdAt.toISOString(),
    })),
    upcomingReminders,
  };
}
