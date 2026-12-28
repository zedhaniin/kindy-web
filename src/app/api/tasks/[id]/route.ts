import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { tasks, users } from "@/db/schema";
import { pickAffirmation } from "@/lib/affirmations";
import { getSession } from "@/lib/auth";
import { recordQuestProgress } from "@/lib/pet-streak";
import { recordMeaningfulActivity } from "@/lib/streak";
import { getLocalDateKey } from "@/lib/timezone";

const updateTaskSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  description: z.string().trim().max(2000).nullable().optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  status: z.enum(["todo", "done"]).optional(),
  dueDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .optional(),
  dueTime: z
    .string()
    .regex(/^\d{2}:\d{2}(:\d{2})?$/)
    .nullable()
    .optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const raw = await request.json();
    const parsed = updateTaskSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? "Data update tidak valid." },
        { status: 400 }
      );
    }

    const [existing] = await db
      .select()
      .from(tasks)
      .where(and(eq(tasks.id, id), eq(tasks.userId, session.userId)))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { message: "Tugas tidak ditemukan." },
        { status: 404 }
      );
    }

    const data = parsed.data;
    const updates: Partial<typeof tasks.$inferInsert> = {};

    if (data.title !== undefined) updates.title = data.title;
    if (data.description !== undefined) updates.description = data.description;
    if (data.priority !== undefined) updates.priority = data.priority;
    if (data.dueDate !== undefined) updates.dueDate = data.dueDate;
    if (data.dueTime !== undefined) {
      updates.dueTime =
        data.dueTime && data.dueTime.length === 5
          ? `${data.dueTime}:00`
          : data.dueTime;
    }

    const transitioningToDone =
      data.status === "done" && existing.status !== "done";

    if (data.status !== undefined) {
      updates.status = data.status;
      updates.completedAt = data.status === "done" ? new Date() : null;
    }

    await db
      .update(tasks)
      .set(updates)
      .where(and(eq(tasks.id, id), eq(tasks.userId, session.userId)));

    const [updated] = await db
      .select()
      .from(tasks)
      .where(and(eq(tasks.id, id), eq(tasks.userId, session.userId)))
      .limit(1);

    let affirmation: { id: string; message: string } | null = null;
    let streakInfo: { currentStreak: number } | null = null;
    let allDoneToday = false;

    if (transitioningToDone) {
      const [user] = await db
        .select({ timezone: users.timezone })
        .from(users)
        .where(eq(users.id, session.userId))
        .limit(1);

      const tz = user?.timezone ?? "Asia/Jakarta";
      const todayLocal = getLocalDateKey(tz);
      streakInfo = await recordMeaningfulActivity(session.userId, tz);
      await recordQuestProgress(session.userId, tz, "task_done_2", 1);

      // Check if any remaining 'todo' tasks exist for today (or overall if no dated today tasks)
      const userTasks = await db
        .select({ status: tasks.status, dueDate: tasks.dueDate })
        .from(tasks)
        .where(eq(tasks.userId, session.userId));

      const todayScoped = userTasks.filter((t) => t.dueDate === todayLocal);
      if (todayScoped.length > 0) {
        allDoneToday = todayScoped.every((t) => t.status === "done");
      } else {
        allDoneToday = userTasks.every((t) => t.status === "done");
      }

      affirmation = await pickAffirmation({
        triggerKey: allDoneToday ? "all_tasks_done" : "task_completed",
        mood: null,
      });
    }

    return NextResponse.json({
      task: updated,
      affirmation,
      streak: streakInfo,
      allDoneToday,
    });
  } catch (err) {
    console.error("Update task error:", err);
    return NextResponse.json(
      { message: "Gagal memperbarui tugas." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const [existing] = await db
      .select({ id: tasks.id })
      .from(tasks)
      .where(and(eq(tasks.id, id), eq(tasks.userId, session.userId)))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { message: "Tugas tidak ditemukan." },
        { status: 404 }
      );
    }

    await db
      .delete(tasks)
      .where(and(eq(tasks.id, id), eq(tasks.userId, session.userId)));

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete task error:", err);
    return NextResponse.json(
      { message: "Gagal menghapus tugas." },
      { status: 500 }
    );
  }
}
