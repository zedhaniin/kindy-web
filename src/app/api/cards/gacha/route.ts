import crypto from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import {
  encouragementCards,
  sparkTransactions,
  userCards,
  users,
  type CardRarity,
} from "@/db/schema";
import { getSession } from "@/lib/auth";

export const GACHA_COST = 30;
export const DUPLICATE_BONUS = 10;

function pickGachaRarity(): CardRarity {
  const roll = crypto.randomInt(0, 100);
  if (roll < 45) return "daily_hug";
  if (roll < 75) return "warm_whisper";
  if (roll < 92) return "sunny_spark";
  return "golden_hug";
}

export async function POST() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const outcome = await db.transaction(async (tx) => {
      const [user] = await tx
        .select({
          id: users.id,
          sparksBalance: users.sparksBalance,
        })
        .from(users)
        .where(eq(users.id, session.userId))
        .limit(1);

      if (!user) {
        return { error: "Akun tidak ditemukan.", status: 404 as const };
      }

      if (user.sparksBalance < GACHA_COST) {
        return {
          error: `Sparks kamu baru ${user.sparksBalance} (butuh ${GACHA_COST} Sparks). Yuk tulis diary atau selesaikan aktivitas hari ini!`,
          status: 400 as const,
        };
      }

      const targetRarity = pickGachaRarity();
      let poolCards = await tx
        .select()
        .from(encouragementCards)
        .where(eq(encouragementCards.rarity, targetRarity));

      if (poolCards.length === 0) {
        poolCards = await tx.select().from(encouragementCards);
      }

      if (poolCards.length === 0) {
        return {
          error: "Koleksi kartu belum tersedia.",
          status: 500 as const,
        };
      }

      const chosen = poolCards[crypto.randomInt(0, poolCards.length)];

      const [existingUserCard] = await tx
        .select()
        .from(userCards)
        .where(
          and(
            eq(userCards.userId, session.userId),
            eq(userCards.cardId, chosen.id)
          )
        )
        .limit(1);

      const isDuplicate = Boolean(existingUserCard);
      const duplicateBonus = isDuplicate ? DUPLICATE_BONUS : 0;
      const netDelta = -GACHA_COST + duplicateBonus;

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
          userId: session.userId,
          cardId: chosen.id,
          obtainedVia: "gacha",
          isPinned: false,
          count: 1,
        });
      }

      await tx
        .update(users)
        .set({
          sparksBalance: sql`${users.sparksBalance} + ${netDelta}`,
        })
        .where(eq(users.id, session.userId));

      await tx.insert(sparkTransactions).values({
        id: crypto.randomUUID(),
        userId: session.userId,
        amount: -GACHA_COST,
        source: "gacha_pull",
        description: `Gacha Kartu "${chosen.title}"`,
      });

      if (duplicateBonus > 0) {
        await tx.insert(sparkTransactions).values({
          id: crypto.randomUUID(),
          userId: session.userId,
          amount: duplicateBonus,
          source: "gacha_duplicate_bonus",
          description: `Bonus duplikat "${chosen.title}"`,
        });
      }

      return {
        status: 200 as const,
        card: chosen,
        isDuplicate,
        duplicateBonus,
        newBalance: user.sparksBalance + netDelta,
      };
    });

    if ("error" in outcome) {
      return NextResponse.json(
        { message: outcome.error },
        { status: outcome.status }
      );
    }

    return NextResponse.json(outcome);
  } catch (err) {
    console.error("Gacha pull error:", err);
    return NextResponse.json(
      { message: "Mesin gacha lagi macet sebentar. Coba lagi ya!" },
      { status: 500 }
    );
  }
}
