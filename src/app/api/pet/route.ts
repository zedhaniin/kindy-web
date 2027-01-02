import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getSession } from "@/lib/auth";
import {
  ACCESSORY_BY_ID,
  applyPetXpGain,
  getMonthlyFreezeQuota,
  resolveEquippedAccessories,
  serializeHeadAndFace,
  serializeNeckOutfitHand,
  syncAndGetPetStreakState,
} from "@/lib/pet-streak";
import {
  type FaceAccessoryId,
  type HandAccessoryId,
  type HeadAccessoryId,
  type NeckAccessoryId,
  type OutfitAccessoryId,
} from "@/lib/pet-streak-shared";
import { getLocalDateKey } from "@/lib/timezone";

const petActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("feed"),
    item: z.enum(["food", "drink"]),
  }),
  z.object({
    action: z.literal("equip"),
    slot: z.enum(["head", "face", "neck", "outfit", "hand"]),
    accessoryId: z.string().trim().max(32).nullable(),
  }),
  z.object({
    action: z.literal("restore_streak"),
  }),
]);

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const raw = await request.json();
    const parsed = petActionSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          message:
            parsed.error.issues[0]?.message ?? "Aksi pet belum valid.",
        },
        { status: 400 }
      );
    }

    const [user] = await db
      .select({
        id: users.id,
        timezone: users.timezone,
        petNickname: users.petNickname,
        petLevel: users.petLevel,
        petXp: users.petXp,
        petFoodCount: users.petFoodCount,
        petDrinkCount: users.petDrinkCount,
        equippedAccessoryHead: users.equippedAccessoryHead,
        equippedAccessoryNeck: users.equippedAccessoryNeck,
        currentStreak: users.currentStreak,
        longestStreak: users.longestStreak,
        streakBrokenFrom: users.streakBrokenFrom,
        streakFreezeRemaining: users.streakFreezeRemaining,
        streakFreezeResetMonth: users.streakFreezeResetMonth,
      })
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1);

    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const tz = user.timezone || "Asia/Jakarta";
    const todayLocal = getLocalDateKey(tz);
    const currentMonth = todayLocal.slice(0, 7);
    const data = parsed.data;

    if (data.action === "feed") {
      const isFood = data.item === "food";
      const available = isFood ? user.petFoodCount : user.petDrinkCount;
      if (available <= 0) {
        return NextResponse.json(
          {
            message: isFood
              ? "Stok makanan lagi kosong. Selesaikan misi harian dulu ya!"
              : "Stok minuman lagi kosong. Selesaikan misi harian dulu ya!",
          },
          { status: 400 }
        );
      }

      const xpGain = 15;
      const { level, xp, leveledUp } = applyPetXpGain(
        user.petLevel,
        user.petXp,
        xpGain
      );

      await db
        .update(users)
        .set({
          petLevel: level,
          petXp: xp,
          petFoodCount: isFood ? user.petFoodCount - 1 : user.petFoodCount,
          petDrinkCount: isFood ? user.petDrinkCount : user.petDrinkCount - 1,
        })
        .where(eq(users.id, user.id));

      const petState = await syncAndGetPetStreakState(user.id, tz);
      const reactions = isFood
        ? [
            `Yey, ${user.petNickname} kenyang! Makasih camilannya.`,
            `Asik, enak banget ini! (+${xpGain} XP)`,
          ]
        : [
            `Segerr! ${user.petNickname} jadi makin seger nih.`,
            `Mantap, minuman favoritku! (+${xpGain} XP)`,
          ];
      const reaction = reactions[Math.floor(Math.random() * reactions.length)];

      return NextResponse.json({
        ok: true,
        xpGain,
        leveledUp,
        reaction,
        petState,
      });
    }

    if (data.action === "equip") {
      if (data.accessoryId !== null) {
        const meta = ACCESSORY_BY_ID.get(data.accessoryId);
        if (!meta) {
          return NextResponse.json(
            { message: "Aksesoris tidak dikenal." },
            { status: 404 }
          );
        }
        if (meta.slot !== data.slot) {
          return NextResponse.json(
            { message: "Slot aksesoris belum sesuai." },
            { status: 400 }
          );
        }
        if (user.petLevel < meta.unlockLevel) {
          return NextResponse.json(
            {
              message: `Aksesoris ini baru terbuka di Level ${meta.unlockLevel}.`,
            },
            { status: 403 }
          );
        }
      }

      const current = resolveEquippedAccessories(
        user.equippedAccessoryHead,
        user.equippedAccessoryNeck
      );

      if (
        data.slot === "neck" ||
        data.slot === "outfit" ||
        data.slot === "hand"
      ) {
        const nextNeck =
          data.slot === "neck"
            ? (data.accessoryId as NeckAccessoryId | null)
            : current.neck;
        const nextOutfit =
          data.slot === "outfit"
            ? (data.accessoryId as OutfitAccessoryId | null)
            : current.outfit;
        const nextHand =
          data.slot === "hand"
            ? (data.accessoryId as HandAccessoryId | null)
            : current.hand;

        await db
          .update(users)
          .set({
            equippedAccessoryNeck: serializeNeckOutfitHand(
              nextNeck,
              nextOutfit,
              nextHand
            ),
          })
          .where(eq(users.id, user.id));
      } else {
        const nextHead =
          data.slot === "head"
            ? (data.accessoryId as HeadAccessoryId | null)
            : current.head;
        const nextFace =
          data.slot === "face"
            ? (data.accessoryId as FaceAccessoryId | null)
            : current.face;
        await db
          .update(users)
          .set({
            equippedAccessoryHead: serializeHeadAndFace(nextHead, nextFace),
          })
          .where(eq(users.id, user.id));
      }

      const petState = await syncAndGetPetStreakState(user.id, tz);
      return NextResponse.json({
        ok: true,
        petState,
      });
    }

    // action === "restore_streak"
    const quota = getMonthlyFreezeQuota(user.petLevel);
    const freezeRemaining =
      user.streakFreezeResetMonth === currentMonth
        ? Math.min(quota, user.streakFreezeRemaining)
        : quota;

    if (user.streakBrokenFrom <= 0) {
      return NextResponse.json(
        { message: "Streak kamu aman, nggak perlu dipulihkan." },
        { status: 400 }
      );
    }

    if (freezeRemaining <= 0) {
      return NextResponse.json(
        {
          message:
            "Kuota pulihkan bulan ini sudah habis. Kita mulai lagi pelan-pelan ya.",
        },
        { status: 400 }
      );
    }

    const restoredStreak = Math.max(1, user.streakBrokenFrom + 1);
    const nextLongest = Math.max(user.longestStreak, restoredStreak);

    await db
      .update(users)
      .set({
        currentStreak: restoredStreak,
        longestStreak: nextLongest,
        streakBrokenFrom: 0,
        streakFreezeRemaining: freezeRemaining - 1,
        streakFreezeResetMonth: currentMonth,
        lastActiveLocalDate: todayLocal,
      })
      .where(eq(users.id, user.id));

    const petState = await syncAndGetPetStreakState(user.id, tz);
    return NextResponse.json({
      ok: true,
      restoredStreak,
      petState,
      reaction: `Phew! Streak ${restoredStreak} hari aman lagi.`,
    });
  } catch (err) {
    console.error("Pet action error:", err);
    return NextResponse.json(
      { message: "Gagal memproses aksi pet." },
      { status: 500 }
    );
  }
}
