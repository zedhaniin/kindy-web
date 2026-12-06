import { and, desc, eq, gte } from "drizzle-orm";
import { db } from "@/db";
import { moodCheckins, reminders, sparkTransactions, users } from "@/db/schema";
import { claimDailyLoginCard, getJakartaDateKey } from "@/lib/cards";

export function getJakartaGreeting(): string {
  const hourStr = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    hour12: false,
  }).format(new Date());
  const hour = Number(hourStr);
  if (hour >= 4 && hour < 11) return "Selamat pagi";
  if (hour >= 11 && hour < 15) return "Selamat siang";
  if (hour >= 15 && hour < 18) return "Selamat sore";
  return "Selamat malam";
}

export async function getDashboardData(userId: string) {
  const dailyClaim = await claimDailyLoginCard(userId);
  const todayKey = getJakartaDateKey();
  const yesterdayCutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const [freshUser, todayMoodRows, recentSparksRows, upcomingReminders] =
    await Promise.all([
      db
        .select({ sparksBalance: users.sparksBalance })
        .from(users)
        .where(eq(users.id, userId))
        .limit(1),
      db
        .select()
        .from(moodCheckins)
        .where(
          and(
            eq(moodCheckins.userId, userId),
            eq(moodCheckins.checkinDate, todayKey)
          )
        )
        .limit(1),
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

  return {
    greeting: getJakartaGreeting(),
    dailyClaim,
    sparksBalance: freshUser[0]?.sparksBalance ?? 0,
    todayMood: todayMoodRows[0] ?? null,
    recentSparks: recentSparksRows.map((row) => ({
      id: row.id,
      amount: row.amount,
      description: row.description,
      createdAt: row.createdAt.toISOString(),
    })),
    upcomingReminders,
  };
}
