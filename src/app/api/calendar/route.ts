import crypto from "node:crypto";
import { and, desc, eq, isNotNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { calendarEvents, moodLogs, tasks, users } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { syncCalendarEventToGoogle } from "@/lib/gcal-sync";
import { getLocalDateKey } from "@/lib/timezone";

const createEventSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Judul acara tidak boleh kosong.")
    .max(160),
  description: z.string().trim().max(2000).optional().nullable(),
  localDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal wajib YYYY-MM-DD."),
  startTime: z
    .string()
    .regex(/^\d{2}:\d{2}$/, "Jam mulai wajib HH:MM.")
    .optional()
    .default("09:00"),
  endTime: z
    .string()
    .regex(/^\d{2}:\d{2}$/, "Jam selesai wajib HH:MM.")
    .optional()
    .default("10:00"),
  isAllDay: z.boolean().optional().default(false),
  reminderMinutesBefore: z.number().int().min(0).max(10080).nullable().optional(),
});

function buildUtcDateTimeFromLocal(dateKey: string, timeHm: string): Date {
  // Persists clean local wall-clock datetime as Date
  const [y, m, d] = dateKey.split("-").map(Number);
  const [hh, mm] = timeHm.split(":").map(Number);
  return new Date(Date.UTC(y, m - 1, d, hh, mm, 0));
}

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

  const timezone = user?.timezone ?? "Asia/Jakarta";
  const todayLocal = getLocalDateKey(timezone);

  const [moods, taskDeadlines, events] = await Promise.all([
    db
      .select()
      .from(moodLogs)
      .where(eq(moodLogs.userId, session.userId))
      .orderBy(desc(moodLogs.createdAt))
      .limit(180),
    db
      .select()
      .from(tasks)
      .where(
        and(eq(tasks.userId, session.userId), isNotNull(tasks.dueDate))
      )
      .orderBy(tasks.dueDate),
    db
      .select()
      .from(calendarEvents)
      .where(eq(calendarEvents.userId, session.userId))
      .orderBy(calendarEvents.localDate, calendarEvents.startAt),
  ]);

  return NextResponse.json({
    timezone,
    todayLocal,
    moods,
    taskDeadlines,
    events,
  });
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const raw = await request.json();
    const parsed = createEventSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          message:
            parsed.error.issues[0]?.message ?? "Data acara tidak valid.",
        },
        { status: 400 }
      );
    }

    const {
      title,
      description,
      localDate,
      startTime,
      endTime,
      isAllDay,
      reminderMinutesBefore,
    } = parsed.data;

    const startAt = buildUtcDateTimeFromLocal(
      localDate,
      isAllDay ? "00:00" : startTime
    );
    const endAt = buildUtcDateTimeFromLocal(
      localDate,
      isAllDay ? "23:59" : endTime
    );

    const id = crypto.randomUUID();
    await db.insert(calendarEvents).values({
      id,
      userId: session.userId,
      title,
      description: description || null,
      localDate,
      startAt,
      endAt,
      isAllDay,
      reminderMinutesBefore: reminderMinutesBefore ?? null,
    });

    await syncCalendarEventToGoogle(session.userId, id);

    const [created] = await db
      .select()
      .from(calendarEvents)
      .where(eq(calendarEvents.id, id))
      .limit(1);

    return NextResponse.json({ event: created }, { status: 201 });
  } catch (err) {
    console.error("Create calendar event error:", err);
    return NextResponse.json(
      { message: "Gagal membuat acara kalender." },
      { status: 500 }
    );
  }
}
