import crypto from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { sparkTransactions, users } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { isPetType, type PetType } from "@/lib/kindy-theme";

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    let chosenPetType: PetType | undefined;
    try {
      const body = (await request.json()) as { petType?: unknown };
      if (body.petType !== undefined) {
        if (!isPetType(body.petType)) {
          return NextResponse.json(
            { message: "Wujud pet harus axolotl, froggy, atau seal." },
            { status: 400 }
          );
        }
        chosenPetType = body.petType;
      }
    } catch {
      // Empty JSON body is fine; keeps default petType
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
            ...(chosenPetType ? { petType: chosenPetType } : {}),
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
      } else if (chosenPetType) {
        await tx
          .update(users)
          .set({ petType: chosenPetType })
          .where(eq(users.id, user.id));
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
