import crypto from "node:crypto";
import { and, eq, gte, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { sparkTransactions, users } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { getJakartaDateKey } from "@/lib/cards";

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const deckTitle = String(body.deckTitle ?? "Flashcard").slice(0, 80);

    const todayKey = getJakartaDateKey();
    const todayStart = new Date(`${todayKey}T00:00:00+07:00`);

    const sparksAwarded = await db.transaction(async (tx) => {
      const [alreadyRewarded] = await tx
        .select({ id: sparkTransactions.id })
        .from(sparkTransactions)
        .where(
          and(
            eq(sparkTransactions.userId, session.userId),
            eq(sparkTransactions.source, "flashcard_session"),
            gte(sparkTransactions.createdAt, todayStart)
          )
        )
        .limit(1);

      if (alreadyRewarded) return 0;

      const reward = 10;
      await tx
        .update(users)
        .set({
          sparksBalance: sql`${users.sparksBalance} + ${reward}`,
        })
        .where(eq(users.id, session.userId));

      await tx.insert(sparkTransactions).values({
        id: crypto.randomUUID(),
        userId: session.userId,
        amount: reward,
        source: "flashcard_session",
        description: `Selesai sesi belajar "${deckTitle}"`,
      });

      return reward;
    });

    return NextResponse.json({ sparksAwarded });
  } catch (err) {
    console.error("Flashcard session complete error:", err);
    return NextResponse.json(
      { message: "Gagal mencatat sesi belajar." },
      { status: 500 }
    );
  }
}
