import crypto from "node:crypto";
import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { tasks, users } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { recordQuestProgress } from "@/lib/pet-streak";
import { recordMeaningfulActivity } from "@/lib/streak";
import { getLocalDateKey } from "@/lib/timezone";

const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Judul tugas tidak boleh kosong.")
    .max(160, "Judul tugas maksimal 160 karakter."),
  description: z.string().trim().max(2000).optional().nullable(),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
  dueDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD.")
    .optional()
    .nullable(),
  dueTime: z
    .string()
    .regex(/^\d{2}:\d{2}(:\d{2})?$/, "Format jam tidak valid.")
    .optional()
    .nullable(),
});

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const [user] = await db
    .select({ timezone: users.timezone })
    .from(users)
    .where(eq(users.id, session.userId))
    .limit(1);

  const todayLocal = getLocalDateKey(user?.timezone ?? "Asia/Jakarta");

  const rows = await db
    .select()
    .from(tasks)
    .where(eq(tasks.userId, session.userId))
    .orderBy(tasks.status, tasks.dueDate, desc(tasks.createdAt));

  return NextResponse.json({ tasks: rows, todayLocal });
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const raw = await request.json();
    const parsed = createTaskSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? "Data tugas tidak valid." },
        { status: 400 }
      );
    }

    const { title, description, priority, dueDate, dueTime } = parsed.data;
    const normalizedTime = dueTime
      ? dueTime.length === 5
        ? `${dueTime}:00`
        : dueTime
      : null;

    const id = crypto.randomUUID();
    await db.insert(tasks).values({
      id,
      userId: session.userId,
      title,
      description: description || null,
      priority,
      status: "todo",
      dueDate: dueDate || null,
      dueTime: normalizedTime,
    });

    const [created] = await db
      .select()
      .from(tasks)
      .where(eq(tasks.id, id))
      .limit(1);

    const [userRow] = await db
      .select({ timezone: users.timezone })
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1);
    const tz = userRow?.timezone ?? "Asia/Jakarta";
    await recordMeaningfulActivity(session.userId, tz);
    const quest = await recordQuestProgress(
      session.userId,
      tz,
      "task_add_1",
      1
    );

    return NextResponse.json({ task: created, quest }, { status: 201 });
  } catch (err) {
    console.error("Create task error:", err);
    return NextResponse.json(
      { message: "Gagal membuat tugas baru." },
      { status: 500 }
    );
  }
}
