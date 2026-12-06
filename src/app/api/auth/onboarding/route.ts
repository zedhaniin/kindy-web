import crypto from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { sparkTransactions, users } from "@/db/schema";
import { getSession } from "@/lib/auth";

export async function POST() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const bonusSparks = 15;

    await db.transaction(async (tx) => {
      const [user] = await tx
        .select({
          id: users.id,
          hasCompletedOnboarding: users.hasCompletedOnboarding,
        })
        .from(users)
        .where(eq(users.id, session.userId))
        .limit(1);

      if (!user) return;

      if (!user.hasCompletedOnboarding) {
        await tx
          .update(users)
          .set({
            hasCompletedOnboarding: true,
            sparksBalance: sql`${users.sparksBalance} + ${bonusSparks}`,
          })
          .where(eq(users.id, user.id));

        await tx.insert(sparkTransactions).values({
          id: crypto.randomUUID(),
          userId: user.id,
          amount: bonusSparks,
          source: "daily_login",
          description: "Hadiah selamat datang di Kindy ✨",
        });
      }
    });

    return NextResponse.json({
      message: "Selamat datang di ruang amanmu!",
      redirectTo: "/dashboard",
    });
  } catch (err) {
    console.error("Onboarding complete error:", err);
    return NextResponse.json(
      { message: "Gagal menyimpan status onboarding." },
      { status: 500 }
    );
  }
}
