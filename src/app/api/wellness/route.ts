import crypto from "node:crypto";
import { and, eq, gte, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { sparkTransactions, users, wellnessLogs } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { getJakartaDateKey } from "@/lib/cards";
import {
  DEFAULT_MEALS,
  DEFAULT_WORKOUTS,
  parseWellnessJson,
  type WellnessMealsState,
  type WellnessWorkoutsState,
} from "@/lib/wellness";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const todayKey = getJakartaDateKey();
  const [row] = await db
    .select()
    .from(wellnessLogs)
    .where(
      and(
        eq(wellnessLogs.userId, session.userId),
        eq(wellnessLogs.logDate, todayKey)
      )
    )
    .limit(1);

  return NextResponse.json({
    logDate: todayKey,
    waterMl: row?.waterMl ?? 0,
    waterGoalMl: row?.waterGoalMl ?? 2000,
    meals: parseWellnessJson(row?.mealsJson, DEFAULT_MEALS),
    workouts: parseWellnessJson(row?.workoutsJson, DEFAULT_WORKOUTS),
  });
}

export async function PUT(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const todayKey = getJakartaDateKey();
    const todayStart = new Date(`${todayKey}T00:00:00+07:00`);

    const rawGoal = Number(body.waterGoalMl ?? 2000);
    const rawWater = Number(body.waterMl ?? 0);
    const waterGoalMl = Math.max(
      1000,
      Math.min(4000, Number.isFinite(rawGoal) ? Math.round(rawGoal) : 2000)
    );
    const waterMl = Math.max(
      0,
      Math.min(4000, Number.isFinite(rawWater) ? Math.round(rawWater) : 0)
    );
    const meals: WellnessMealsState = {
      breakfast: Boolean(body.meals?.breakfast),
      lunch: Boolean(body.meals?.lunch),
      dinner: Boolean(body.meals?.dinner),
      snack: Boolean(body.meals?.snack),
    };
    const workouts: WellnessWorkoutsState = {
      stretching: Boolean(body.workouts?.stretching),
      walk: Boolean(body.workouts?.walk),
      breathing: Boolean(body.workouts?.breathing),
    };

    const mealsJson = JSON.stringify(meals);
    const workoutsJson = JSON.stringify(workouts);

    const outcome = await db.transaction(async (tx) => {
      await tx
        .insert(wellnessLogs)
        .values({
          id: crypto.randomUUID(),
          userId: session.userId,
          logDate: todayKey,
          waterMl,
          waterGoalMl,
          mealsJson,
          workoutsJson,
        })
        .onDuplicateKeyUpdate({
          set: {
            waterMl,
            waterGoalMl,
            mealsJson,
            workoutsJson,
          },
        });

      const checkedMeals = Object.values(meals).filter(Boolean).length;
      const checkedWorkouts = Object.values(workouts).filter(Boolean).length;
      const milestoneReached =
        waterMl >= 1000 || checkedMeals + checkedWorkouts >= 2;

      let sparksAwarded = 0;
      if (milestoneReached) {
        const [alreadyRewarded] = await tx
          .select({ id: sparkTransactions.id })
          .from(sparkTransactions)
          .where(
            and(
              eq(sparkTransactions.userId, session.userId),
              eq(sparkTransactions.source, "wellness"),
              gte(sparkTransactions.createdAt, todayStart)
            )
          )
          .limit(1);

        if (!alreadyRewarded) {
          sparksAwarded = 10;
          await tx
            .update(users)
            .set({
              sparksBalance: sql`${users.sparksBalance} + ${sparksAwarded}`,
            })
            .where(eq(users.id, session.userId));

          await tx.insert(sparkTransactions).values({
            id: crypto.randomUUID(),
            userId: session.userId,
            amount: sparksAwarded,
            source: "wellness",
            description: `Self-care Wellness hari ini (${todayKey})`,
          });
        }
      }

      return {
        logDate: todayKey,
        waterMl,
        waterGoalMl,
        meals,
        workouts,
        sparksAwarded,
      };
    });

    return NextResponse.json(outcome);
  } catch (err) {
    console.error("Save wellness log error:", err);
    return NextResponse.json(
      { message: "Gagal menyimpan log wellness." },
      { status: 500 }
    );
  }
}
