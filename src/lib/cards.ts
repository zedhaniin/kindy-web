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

function pickWeightedRarity(): CardRarity {
  const roll = crypto.randomInt(0, 100);
  if (roll < 55) return "daily_hug";
  if (roll < 82) return "warm_whisper";
  if (roll < 96) return "sunny_spark";
  return "golden_hug";
}

export async function claimDailyLoginCard(userId: string) {
  const today = getJakartaDateKey();

  return db.transaction(async (tx) => {
    const [user] = await tx
      .select({
        id: users.id,
        lastDailyLoginDate: users.lastDailyLoginDate,
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) return null;

    if (user.lastDailyLoginDate !== today) {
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
            lastObtainedAt: new Date(),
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
          sparksBalance: sql`${users.sparksBalance} + ${dailySparks}`,
        })
        .where(eq(users.id, userId));

      await tx.insert(sparkTransactions).values({
        id: crypto.randomUUID(),
        userId,
        amount: dailySparks,
        source: "daily_login",
        description: `Login harian (${today}) + Kartu "${chosen.title}"`,
      });

      return {
        isNewToday: true,
        bonusSparks: dailySparks,
        isDuplicate: Boolean(existingUserCard),
        card: chosen,
      };
    }

    // Already claimed today: return user's latest daily card (or latest obtained card)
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
        isDuplicate: false,
        card: latestDaily.card,
      };
    }

    const [fallbackCard] = await tx.select().from(encouragementCards).limit(1);
    return fallbackCard
      ? {
          isNewToday: false,
          bonusSparks: 0,
          isDuplicate: false,
          card: fallbackCard,
        }
      : null;
  });
}
