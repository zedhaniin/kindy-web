import { redirect } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import {
  CalendarWorkspace,
  type ReminderItem,
} from "@/components/calendar/CalendarWorkspace";
import { db } from "@/db";
import { reminders } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { getJakartaDateKey } from "@/lib/cards";

export default async function CalendarPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const rows = await db
    .select()
    .from(reminders)
    .where(eq(reminders.userId, user.id))
    .orderBy(asc(reminders.dueAt));

  const initialReminders: ReminderItem[] = rows.map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description,
    dueAt: row.dueAt.toISOString(),
    category: row.category,
    notifyEnabled: row.notifyEnabled,
    isDone: row.isDone,
    isArchived: row.isArchived,
  }));

  return (
    <CalendarWorkspace
      initialReminders={initialReminders}
      todayKey={getJakartaDateKey()}
    />
  );
}
