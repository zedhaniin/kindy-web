import crypto from "node:crypto";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { habitLogs, habits, users } from "@/db/schema";
import { pickAffirmation } from "@/lib/affirmations";
import { getSession } from "@/lib/auth";
import { recordQuestProgress } from "@/lib/pet-streak";
import { recordMeaningfulActivity } from "@/lib/streak";
import { getLocalDateKey } from "@/lib/timezone";
import { getWellnessStateForUser } from "@/lib/wellness";

const stepSchema = z.object({
  action: z.literal("step"),
  habitId: z.string().optional(),
  type: z.enum(["water", "meal", "sleep", "exercise", "custom"]).optional(),
  delta: z.number().int().min(-5).max(5),
});

const createHabitSchema = z.object({
  action: z.literal("create_habit"),
  name: z.string().trim().min(1, "Nama habit wajib diisi.").max(80),
  targetValue: z.number().int().min(1).max(30).default(1),
  unit: z.string().trim().min(1).max(24).default("kali"),
  reminderTime: z
    .string()
    .regex(/^\d{2}:\d{2}(:\d{2})?$/)
    .nullable()
    .optional(),
});

const updateHabitSchema = z.object({
  action: z.literal("update_habit"),
  habitId: z.string(),
  targetValue: z.number().int().min(1).max(30).optional(),
  reminderTime: z
    .string()
    .regex(/^\d{2}:\d{2}(:\d{2})?$/)
    .nullable()
    .optional(),
});

const deleteHabitSchema = z.object({
  action: z.literal("delete_habit"),
  habitId: z.string(),
});

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const [user] = await db
    .select({
      timezone: users.timezone,
      dailyWaterTarget: users.dailyWaterTarget,
    })
    .from(users)
    .where(eq(users.id, session.userId))
    .limit(1);

  const state = await getWellnessStateForUser(
    session.userId,
    user?.timezone ?? "Asia/Jakarta",
    user?.dailyWaterTarget ?? 8
  );

  return NextResponse.json(state);
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const raw = await request.json();
    const [user] = await db
      .select({
        timezone: users.timezone,
        dailyWaterTarget: users.dailyWaterTarget,
      })
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1);

    const tz = user?.timezone ?? "Asia/Jakarta";
    const todayLocal = getLocalDateKey(tz);

    if (raw?.action === "step") {
      const parsed = stepSchema.safeParse(raw);
      if (!parsed.success) {
        return NextResponse.json(
          { message: "Permintaan log habit tidak valid." },
          { status: 400 }
        );
      }

      // Ensure user habits exist first
      const currentState = await getWellnessStateForUser(
        session.userId,
        tz,
        user?.dailyWaterTarget ?? 8
      );

      const targetHabit = parsed.data.habitId
        ? currentState.habits.find((h) => h.id === parsed.data.habitId)
        : parsed.data.type
          ? currentState.habits.find((h) => h.type === parsed.data.type)
          : undefined;

      if (!targetHabit) {
        return NextResponse.json(
          { message: "Habit tidak ditemukan." },
          { status: 404 }
        );
      }

      const [existingLog] = await db
        .select()
        .from(habitLogs)
        .where(
          and(
            eq(habitLogs.userId, session.userId),
            eq(habitLogs.habitId, targetHabit.id),
            eq(habitLogs.localDate, todayLocal)
          )
        )
        .limit(1);

      const prevVal = existingLog?.value ?? 0;
      const nextVal = Math.max(0, Math.min(99, prevVal + parsed.data.delta));
      const newlyCompleted =
        prevVal < targetHabit.targetValue && nextVal >= targetHabit.targetValue;
      const completedAt =
        nextVal >= targetHabit.targetValue
          ? existingLog?.completedAt ?? new Date()
          : null;

      if (existingLog) {
        await db
          .update(habitLogs)
          .set({ value: nextVal, completedAt })
          .where(
            and(
              eq(habitLogs.id, existingLog.id),
              eq(habitLogs.userId, session.userId)
            )
          );
      } else {
        await db.insert(habitLogs).values({
          id: crypto.randomUUID(),
          userId: session.userId,
          habitId: targetHabit.id,
          localDate: todayLocal,
          value: nextVal,
          completedAt,
        });
      }

      let questReward: Awaited<ReturnType<typeof recordQuestProgress>> | null =
        null;
      if (parsed.data.delta > 0) {
        await recordMeaningfulActivity(session.userId, tz);
        questReward = await recordQuestProgress(
          session.userId,
          tz,
          targetHabit.type === "water"
            ? ["water_4", "water_2", "wellness_2"]
            : "wellness_2",
          parsed.data.delta
        );
      }

      const affirmation = newlyCompleted
        ? await pickAffirmation({ triggerKey: "habit_completed", mood: null })
        : null;

      return NextResponse.json({
        habitId: targetHabit.id,
        value: nextVal,
        targetValue: targetHabit.targetValue,
        completed: nextVal >= targetHabit.targetValue,
        affirmation,
        quest: questReward,
      });
    }

    if (raw?.action === "create_habit") {
      const parsed = createHabitSchema.safeParse(raw);
      if (!parsed.success) {
        return NextResponse.json(
          { message: parsed.error.issues[0]?.message ?? "Data tidak valid." },
          { status: 400 }
        );
      }

      const rem = parsed.data.reminderTime
        ? parsed.data.reminderTime.length === 5
          ? `${parsed.data.reminderTime}:00`
          : parsed.data.reminderTime
        : null;

      const id = crypto.randomUUID();
      await db.insert(habits).values({
        id,
        userId: session.userId,
        type: "custom",
        name: parsed.data.name,
        targetValue: parsed.data.targetValue,
        unit: parsed.data.unit,
        reminderTime: rem,
        isActive: true,
      });

      const [created] = await db
        .select()
        .from(habits)
        .where(eq(habits.id, id))
        .limit(1);

      return NextResponse.json(
        {
          habit: created
            ? {
                ...created,
                todayValue: 0,
                completed: false,
              }
            : null,
        },
        { status: 201 }
      );
    }

    if (raw?.action === "update_habit") {
      const parsed = updateHabitSchema.safeParse(raw);
      if (!parsed.success) {
        return NextResponse.json(
          { message: "Data update tidak valid." },
          { status: 400 }
        );
      }

      const [owned] = await db
        .select()
        .from(habits)
        .where(
          and(
            eq(habits.id, parsed.data.habitId),
            eq(habits.userId, session.userId)
          )
        )
        .limit(1);

      if (!owned) {
        return NextResponse.json(
          { message: "Habit tidak ditemukan." },
          { status: 404 }
        );
      }

      const updates: Partial<typeof habits.$inferInsert> = {};
      if (parsed.data.targetValue !== undefined) {
        updates.targetValue = parsed.data.targetValue;
        if (owned.type === "water") {
          await db
            .update(users)
            .set({ dailyWaterTarget: parsed.data.targetValue })
            .where(eq(users.id, session.userId));
        }
      }
      if (parsed.data.reminderTime !== undefined) {
        updates.reminderTime =
          parsed.data.reminderTime && parsed.data.reminderTime.length === 5
            ? `${parsed.data.reminderTime}:00`
            : parsed.data.reminderTime;
      }

      await db
        .update(habits)
        .set(updates)
        .where(
          and(
            eq(habits.id, owned.id),
            eq(habits.userId, session.userId)
          )
        );

      return NextResponse.json({ ok: true, updates });
    }

    if (raw?.action === "delete_habit") {
      const parsed = deleteHabitSchema.safeParse(raw);
      if (!parsed.success) {
        return NextResponse.json(
          { message: "Habit ID tidak valid." },
          { status: 400 }
        );
      }

      await db
        .delete(habits)
        .where(
          and(
            eq(habits.id, parsed.data.habitId),
            eq(habits.userId, session.userId)
          )
        );

      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ message: "Aksi tidak valid." }, { status: 400 });
  } catch (err) {
    console.error("Wellness POST error:", err);
    return NextResponse.json(
      { message: "Gagal memproses log wellness." },
      { status: 500 }
    );
  }
}
