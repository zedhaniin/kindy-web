import crypto from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { sparkTransactions, users } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { isPetType } from "@/lib/kindy-theme";
import { getPetProgress, PET_FEED_COST, PET_FEED_XP } from "@/lib/pet";

const TREAT_LABELS: Record<"milk" | "croissant" | "scarf", string> = {
  milk: "Strawberry Milk",
  croissant: "Warm Croissant",
  scarf: "Knitted Scarf",
};

export async function PATCH(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const updates: { petName?: string; petType?: "axolotl" | "froggy" | "seal" } =
      {};

    if (body.petName !== undefined) {
      const petName = String(body.petName ?? "").trim().slice(0, 48);
      if (!petName) {
        return NextResponse.json(
          { message: "Nama pet tidak boleh kosong ya." },
          { status: 400 }
        );
      }
      updates.petName = petName;
    }

    if (body.petType !== undefined) {
      if (!isPetType(body.petType)) {
        return NextResponse.json(
          { message: "Wujud pet harus axolotl, froggy, atau seal." },
          { status: 400 }
        );
      }
      updates.petType = body.petType;
    }

    if (!updates.petName && !updates.petType) {
      return NextResponse.json(
        { message: "Tidak ada perubahan pet yang dikirim." },
        { status: 400 }
      );
    }

    await db
      .update(users)
      .set(updates)
      .where(eq(users.id, session.userId));

    return NextResponse.json(updates);
  } catch (err) {
    console.error("Rename pet error:", err);
    return NextResponse.json(
      { message: "Gagal mengganti nama pet." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const action = String(body.action ?? "pat");

    if (action === "pat") {
      return NextResponse.json({
        message: "Teman Kindy-mu seneng banget kamu elus! Pelan-pelan aja hari ini ya 💛",
      });
    }

    if (action !== "feed") {
      return NextResponse.json({ message: "Aksi tidak valid." }, { status: 400 });
    }

    const treat = (body.treat ?? "milk") as "milk" | "croissant" | "scarf";
    const treatLabel = TREAT_LABELS[treat] ?? "Strawberry Milk";

    const outcome = await db.transaction(async (tx) => {
      const [user] = await tx
        .select({
          id: users.id,
          petName: users.petName,
          petXp: users.petXp,
          sparksBalance: users.sparksBalance,
        })
        .from(users)
        .where(eq(users.id, session.userId))
        .limit(1);

      if (!user) {
        return { error: "Akun tidak ditemukan.", status: 404 as const };
      }

      if (user.sparksBalance < PET_FEED_COST) {
        return {
          error: `Sparks kamu baru ${user.sparksBalance} (butuh ${PET_FEED_COST} Sparks buat beli ${treatLabel}).`,
          status: 400 as const,
        };
      }

      const prevProgress = getPetProgress(user.petXp);
      const nextXp = user.petXp + PET_FEED_XP;
      const nextProgress = getPetProgress(nextXp);
      const fedAt = new Date();

      await tx
        .update(users)
        .set({
          sparksBalance: sql`${users.sparksBalance} - ${PET_FEED_COST}`,
          petXp: nextXp,
          petLastFedAt: fedAt,
        })
        .where(eq(users.id, session.userId));

      await tx.insert(sparkTransactions).values({
        id: crypto.randomUUID(),
        userId: session.userId,
        amount: -PET_FEED_COST,
        source: "pet_feed",
        description: `Kasih ${treatLabel} buat ${user.petName} (+${PET_FEED_XP} XP)`,
      });

      return {
        status: 200 as const,
        sparksBalance: user.sparksBalance - PET_FEED_COST,
        petXp: nextXp,
        petLastFedAt: fedAt.toISOString(),
        leveledUp: nextProgress.level > prevProgress.level,
        newLevel: nextProgress.level,
        message:
          nextProgress.level > prevProgress.level
            ? `Yeay! ${user.petName} naik ke Level ${nextProgress.level} (${nextProgress.stageLabel}) 🎉`
            : `Nyam! ${user.petName} suka banget sama ${treatLabel} (+${PET_FEED_XP} XP) 💛`,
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
    console.error("Feed pet error:", err);
    return NextResponse.json(
      { message: "Gagal memberi camilan ke pet." },
      { status: 500 }
    );
  }
}
