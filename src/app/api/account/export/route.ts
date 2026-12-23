import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import {
  authAccounts,
  calendarEvents,
  focusCategories,
  focusSessions,
  googleCalendarConnections,
  habitLogs,
  habits,
  moodLogs,
  noteFolders,
  notes,
  notifications,
  tasks,
  users,
  walletPockets,
  walletTransactions,
} from "@/db/schema";
import { getSession } from "@/lib/auth";
import { getLocalDateKey } from "@/lib/timezone";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, session.userId))
    .limit(1);

  if (!user) {
    return NextResponse.json({ message: "User not found" }, { status: 404 });
  }

  const [
    linkedAuthAccounts,
    userMoodLogs,
    userTasks,
    userEvents,
    gcalConn,
    userFocusCategories,
    userFocusSessions,
    userNoteFolders,
    userNotes,
    userHabits,
    userHabitLogs,
    userWalletPockets,
    userWalletTransactions,
    userNotifications,
  ] = await Promise.all([
    db
      .select({
        id: authAccounts.id,
        provider: authAccounts.provider,
        emailVerifiedAt: authAccounts.emailVerifiedAt,
        createdAt: authAccounts.createdAt,
      })
      .from(authAccounts)
      .where(eq(authAccounts.userId, session.userId)),
    db
      .select()
      .from(moodLogs)
      .where(eq(moodLogs.userId, session.userId))
      .orderBy(desc(moodLogs.createdAt)),
    db
      .select()
      .from(tasks)
      .where(eq(tasks.userId, session.userId))
      .orderBy(desc(tasks.createdAt)),
    db
      .select()
      .from(calendarEvents)
      .where(eq(calendarEvents.userId, session.userId))
      .orderBy(calendarEvents.localDate),
    db
      .select({
        googleEmail: googleCalendarConnections.googleEmail,
        calendarId: googleCalendarConnections.calendarId,
        syncEnabled: googleCalendarConnections.syncEnabled,
        updatedAt: googleCalendarConnections.updatedAt,
      })
      .from(googleCalendarConnections)
      .where(eq(googleCalendarConnections.userId, session.userId))
      .limit(1),
    db
      .select()
      .from(focusCategories)
      .where(eq(focusCategories.userId, session.userId)),
    db
      .select()
      .from(focusSessions)
      .where(eq(focusSessions.userId, session.userId))
      .orderBy(desc(focusSessions.startedAt)),
    db
      .select()
      .from(noteFolders)
      .where(eq(noteFolders.userId, session.userId)),
    db
      .select()
      .from(notes)
      .where(eq(notes.userId, session.userId))
      .orderBy(desc(notes.updatedAt)),
    db
      .select()
      .from(habits)
      .where(eq(habits.userId, session.userId)),
    db
      .select()
      .from(habitLogs)
      .where(eq(habitLogs.userId, session.userId)),
    db
      .select()
      .from(walletPockets)
      .where(eq(walletPockets.userId, session.userId)),
    db
      .select()
      .from(walletTransactions)
      .where(eq(walletTransactions.userId, session.userId))
      .orderBy(desc(walletTransactions.localDate), desc(walletTransactions.createdAt)),
    db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, session.userId))
      .orderBy(desc(notifications.createdAt)),
  ]);

  const dateStamp = getLocalDateKey(user.timezone);
  const safeUsername = user.username.replace(/[^a-z0-9_-]/gi, "_");
  const payload = {
    app: "Kindy",
    schemaVersion: "1.0",
    exportedAt: new Date().toISOString(),
    profile: user,
    authProviders: linkedAuthAccounts,
    googleCalendar: gcalConn[0] ?? null,
    moodLogs: userMoodLogs,
    tasks: userTasks,
    calendarEvents: userEvents,
    focusCategories: userFocusCategories,
    focusSessions: userFocusSessions,
    noteFolders: userNoteFolders,
    notes: userNotes,
    habits: userHabits,
    habitLogs: userHabitLogs,
    walletPockets: userWalletPockets,
    walletTransactions: userWalletTransactions,
    notifications: userNotifications,
  };

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="kindy-export-${safeUsername}-${dateStamp}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
