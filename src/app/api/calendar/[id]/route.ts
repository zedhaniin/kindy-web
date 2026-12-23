import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { calendarEvents } from "@/db/schema";
import { getSession } from "@/lib/auth";
import {
  deleteCalendarEventFromGoogle,
  syncCalendarEventToGoogle,
} from "@/lib/gcal-sync";

const updateEventSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  description: z.string().trim().max(2000).nullable().optional(),
  localDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  startTime: z
    .string()
    .regex(/^\d{2}:\d{2}$/)
    .optional(),
  endTime: z
    .string()
    .regex(/^\d{2}:\d{2}$/)
    .optional(),
  isAllDay: z.boolean().optional(),
});

function toWallClockDate(dateKey: string, hm: string): Date {
  const [y, m, d] = dateKey.split("-").map(Number);
  const [hh, mm] = hm.split(":").map(Number);
  return new Date(Date.UTC(y, m - 1, d, hh, mm, 0));
}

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
    const parsed = updateEventSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? "Input tidak valid." },
        { status: 400 }
      );
    }

    const [existing] = await db
      .select()
      .from(calendarEvents)
      .where(
        and(
          eq(calendarEvents.id, id),
          eq(calendarEvents.userId, session.userId)
        )
      )
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { message: "Acara tidak ditemukan." },
        { status: 404 }
      );
    }

    const data = parsed.data;
    const targetDate = data.localDate ?? existing.localDate;
    const isAllDay = data.isAllDay ?? existing.isAllDay;
    const existingStartHm = existing.startAt.toISOString().slice(11, 16);
    const existingEndHm = existing.endAt.toISOString().slice(11, 16);

    const startAt = toWallClockDate(
      targetDate,
      isAllDay ? "00:00" : data.startTime ?? existingStartHm
    );
    const endAt = toWallClockDate(
      targetDate,
      isAllDay ? "23:59" : data.endTime ?? existingEndHm
    );

    await db
      .update(calendarEvents)
      .set({
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.description !== undefined
          ? { description: data.description }
          : {}),
        localDate: targetDate,
        isAllDay,
        startAt,
        endAt,
      })
      .where(
        and(
          eq(calendarEvents.id, id),
          eq(calendarEvents.userId, session.userId)
        )
      );

    await syncCalendarEventToGoogle(session.userId, id);

    const [updated] = await db
      .select()
      .from(calendarEvents)
      .where(
        and(
          eq(calendarEvents.id, id),
          eq(calendarEvents.userId, session.userId)
        )
      )
      .limit(1);

    return NextResponse.json({ event: updated });
  } catch (err) {
    console.error("Update calendar event error:", err);
    return NextResponse.json(
      { message: "Gagal memperbarui acara." },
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
      .select({
        id: calendarEvents.id,
        googleEventId: calendarEvents.googleEventId,
      })
      .from(calendarEvents)
      .where(
        and(
          eq(calendarEvents.id, id),
          eq(calendarEvents.userId, session.userId)
        )
      )
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { message: "Acara tidak ditemukan." },
        { status: 404 }
      );
    }

    await deleteCalendarEventFromGoogle(
      session.userId,
      existing.googleEventId
    );

    await db
      .delete(calendarEvents)
      .where(
        and(
          eq(calendarEvents.id, id),
          eq(calendarEvents.userId, session.userId)
        )
      );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete calendar event error:", err);
    return NextResponse.json(
      { message: "Gagal menghapus acara." },
      { status: 500 }
    );
  }
}
