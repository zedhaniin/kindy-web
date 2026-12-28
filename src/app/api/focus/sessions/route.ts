import crypto from "node:crypto";
import { and, desc, eq, isNull, or } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import {
  focusCategories,
  focusSessions,
  tasks,
  users,
} from "@/db/schema";
import { pickAffirmation } from "@/lib/affirmations";
import { getSession } from "@/lib/auth";
import { recordQuestProgress } from "@/lib/pet-streak";
import { recordMeaningfulActivity } from "@/lib/streak";
import { getLocalDateKey } from "@/lib/timezone";

const saveSessionSchema = z.object({
  categoryId: z.string().nullable().optional(),
  taskId: z.string().nullable().optional(),
  durationMinutes: z.number().int().min(1).max(240),
  breakMinutes: z.number().int().min(0).max(60).default(5),
  startedAtMs: z.number().int().positive(),
  endedAtMs: z.number().int().positive(),
  status: z.enum(["completed", "cancelled"]),
});

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const rows = await db
    .select()
    .from(focusSessions)
    .where(eq(focusSessions.userId, session.userId))
    .orderBy(desc(focusSessions.startedAt))
    .limit(20);

  return NextResponse.json({ sessions: rows });
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const raw = await request.json();
    const parsed = saveSessionSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          message:
            parsed.error.issues[0]?.message ?? "Data sesi fokus tidak valid.",
        },
        { status: 400 }
      );
    }

    const {
      categoryId,
      taskId,
      durationMinutes,
      breakMinutes,
      startedAtMs,
      endedAtMs,
      status,
    } = parsed.data;

    let verifiedCategoryId: string | null = null;
    if (categoryId) {
      const [cat] = await db
        .select({ id: focusCategories.id })
        .from(focusCategories)
        .where(
          and(
            eq(focusCategories.id, categoryId),
            or(
              isNull(focusCategories.userId),
              eq(focusCategories.userId, session.userId)
            )
          )
        )
        .limit(1);
      if (cat) verifiedCategoryId = cat.id;
    }

    let verifiedTaskId: string | null = null;
    if (taskId) {
      const [t] = await db
        .select({ id: tasks.id })
        .from(tasks)
        .where(and(eq(tasks.id, taskId), eq(tasks.userId, session.userId)))
        .limit(1);
      if (t) verifiedTaskId = t.id;
    }

    const [user] = await db
      .select({ timezone: users.timezone })
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1);

    const tz = user?.timezone ?? "Asia/Jakarta";
    const localDate = getLocalDateKey(tz);

    const id = crypto.randomUUID();
    await db.insert(focusSessions).values({
      id,
      userId: session.userId,
      categoryId: verifiedCategoryId,
      taskId: verifiedTaskId,
      durationMinutes,
      breakMinutes,
      startedAt: new Date(startedAtMs),
      endedAt: new Date(endedAtMs),
      status,
      localDate,
    });

    const [created] = await db
      .select()
      .from(focusSessions)
      .where(eq(focusSessions.id, id))
      .limit(1);

    let affirmation: { id: string; message: string } | null = null;
    if (status === "completed") {
      await recordMeaningfulActivity(session.userId, tz);
      await recordQuestProgress(
        session.userId,
        tz,
        "focus_15m",
        durationMinutes
      );
      affirmation = await pickAffirmation({
        triggerKey: "focus_completed",
        mood: null,
      });
    }

    return NextResponse.json(
      { session: created, affirmation },
      { status: 201 }
    );
  } catch (err) {
    console.error("Save focus session error:", err);
    return NextResponse.json(
      { message: "Gagal menyimpan sesi fokus." },
      { status: 500 }
    );
  }
}
