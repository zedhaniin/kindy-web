import { redirect } from "next/navigation";
import { and, desc, eq, isNotNull } from "drizzle-orm";
import {
  CalendarWorkspace,
  type CalendarEventDto,
  type CalendarMoodDto,
  type CalendarTaskDto,
} from "@/components/calendar/CalendarWorkspace";
import { db } from "@/db";
import { calendarEvents, moodLogs, tasks } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { getLocalDateKey } from "@/lib/timezone";

export default async function CalendarPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/api/auth/logout");
  }

  const todayLocal = getLocalDateKey(user.timezone);

  const [moodRows, taskRows, eventRows] = await Promise.all([
    db
      .select()
      .from(moodLogs)
      .where(eq(moodLogs.userId, user.id))
      .orderBy(desc(moodLogs.createdAt))
      .limit(180),
    db
      .select()
      .from(tasks)
      .where(and(eq(tasks.userId, user.id), isNotNull(tasks.dueDate)))
      .orderBy(tasks.dueDate),
    db
      .select()
      .from(calendarEvents)
      .where(eq(calendarEvents.userId, user.id))
      .orderBy(calendarEvents.localDate, calendarEvents.startAt),
  ]);

  const initialMoods: CalendarMoodDto[] = moodRows.map((m) => ({
    id: m.id,
    mood: m.mood,
    localDate: m.localDate,
    noteShort: m.noteShort,
  }));

  const initialTaskDeadlines: CalendarTaskDto[] = taskRows
    .filter((t): t is typeof t & { dueDate: string } => Boolean(t.dueDate))
    .map((t) => ({
      id: t.id,
      title: t.title,
      priority: t.priority,
      status: t.status,
      dueDate: t.dueDate,
      dueTime: t.dueTime,
    }));

  const initialEvents: CalendarEventDto[] = eventRows.map((ev) => ({
    id: ev.id,
    title: ev.title,
    description: ev.description,
    localDate: ev.localDate,
    startTime: ev.startAt.toISOString().slice(11, 16),
    endTime: ev.endAt.toISOString().slice(11, 16),
    isAllDay: ev.isAllDay,
  }));

  return (
    <CalendarWorkspace
      timezone={user.timezone}
      todayLocal={todayLocal}
      initialMoods={initialMoods}
      initialTaskDeadlines={initialTaskDeadlines}
      initialEvents={initialEvents}
    />
  );
}
