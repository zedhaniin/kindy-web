import crypto from "node:crypto";
import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  encouragementCards,
  sparkTransactions,
  userCards,
  users,
  type CardRarity,
} from "@/db/schema";

export function getJakartaDateKey(date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function getJakartaHour(date = new Date()): number {
  return Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      hour12: false,
    }).format(date)
  );
}

function pickWeightedRarity(): CardRarity {
  const roll = crypto.randomInt(0, 100);
  if (roll < 55) return "daily_hug";
  if (roll < 82) return "warm_whisper";
  if (roll < 96) return "sunny_spark";
  return "golden_hug";
}

export async function claimDailyLoginCard(userId: string) {
  const now = new Date();
  const today = getJakartaDateKey(now);
  const yesterday = getJakartaDateKey(new Date(now.getTime() - 24 * 60 * 60 * 1000));

  return db.transaction(async (tx) => {
    const [user] = await tx
      .select({
        id: users.id,
        lastDailyLoginDate: users.lastDailyLoginDate,
        currentStreak: users.currentStreak,
        longestStreak: users.longestStreak,
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) return null;

    if (user.lastDailyLoginDate !== today) {
      const nextStreak =
        user.lastDailyLoginDate === yesterday ? user.currentStreak + 1 : 1;
      const nextLongest = Math.max(user.longestStreak, nextStreak);
      const bonusPetXp = 20 + Math.min(nextStreak, 7) * 5;

      const targetRarity = pickWeightedRarity();
      let poolCards = await tx
        .select()
        .from(encouragementCards)
        .where(eq(encouragementCards.rarity, targetRarity));

      if (poolCards.length === 0) {
        poolCards = await tx.select().from(encouragementCards);
      }

      if (poolCards.length === 0) {
        return null;
      }

      const chosen = poolCards[crypto.randomInt(0, poolCards.length)];

      const [existingUserCard] = await tx
        .select()
        .from(userCards)
        .where(
          and(eq(userCards.userId, userId), eq(userCards.cardId, chosen.id))
        )
        .limit(1);

      if (existingUserCard) {
        await tx
          .update(userCards)
          .set({
            count: sql`${userCards.count} + 1`,
            lastObtainedAt: now,
          })
          .where(eq(userCards.id, existingUserCard.id));
      } else {
        await tx.insert(userCards).values({
          id: crypto.randomUUID(),
          userId,
          cardId: chosen.id,
          obtainedVia: "daily",
          isPinned: false,
          count: 1,
        });
      }

      const dailySparks = 10;
      await tx
        .update(users)
        .set({
          lastDailyLoginDate: today,
          currentStreak: nextStreak,
          longestStreak: nextLongest,
          petXp: sql`${users.petXp} + ${bonusPetXp}`,
          sparksBalance: sql`${users.sparksBalance} + ${dailySparks}`,
        })
        .where(eq(users.id, userId));

      await tx.insert(sparkTransactions).values({
        id: crypto.randomUUID(),
        userId,
        amount: dailySparks,
        source: "daily_login",
        description: `Streak ${nextStreak} hari (+${bonusPetXp} Pet XP) • "${chosen.title}"`,
      });

      return {
        isNewToday: true,
        bonusSparks: dailySparks,
        bonusPetXp,
        currentStreak: nextStreak,
        isDuplicate: Boolean(existingUserCard),
        card: chosen,
      };
    }

    const [latestDaily] = await tx
      .select({ card: encouragementCards })
      .from(userCards)
      .innerJoin(
        encouragementCards,
        eq(userCards.cardId, encouragementCards.id)
      )
      .where(
        and(eq(userCards.userId, userId), eq(userCards.obtainedVia, "daily"))
      )
      .orderBy(desc(userCards.lastObtainedAt))
      .limit(1);

    if (latestDaily) {
      return {
        isNewToday: false,
        bonusSparks: 0,
        bonusPetXp: 0,
        currentStreak: user.currentStreak,
        isDuplicate: false,
        card: latestDaily.card,
      };
    }

    const [fallbackCard] = await tx.select().from(encouragementCards).limit(1);
    return fallbackCard
      ? {
          isNewToday: false,
          bonusSparks: 0,
          bonusPetXp: 0,
          currentStreak: user.currentStreak,
          isDuplicate: false,
          card: fallbackCard,
        }
      : null;
  });
}
