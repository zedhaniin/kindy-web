import crypto from "node:crypto";
import { and, eq, isNotNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { sendNotification, setVapidDetails } from "web-push";
import { db } from "@/db";
import {
  calendarEvents,
  habitLogs,
  habits,
  notifications,
  pushSubscriptions,
  tasks,
  users,
} from "@/db/schema";
import { getLocalDateKey, getLocalHm } from "@/lib/timezone";

function isAuthorizedCron(request: Request): {
  ok: boolean;
  reason?: string;
} {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return { ok: false, reason: "CRON_SECRET is not configured" };
  }
  const authHeader = request.headers.get("authorization");
  const bearer = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : null;
  const headerSecret = request.headers.get("x-cron-secret")?.trim() ?? null;

  if (bearer === secret || headerSecret === secret) {
    return { ok: true };
  }
  return { ok: false, reason: "Unauthorized" };
}

function getDueHmFromMinutes(startHm: string, minusMinutes: number): string {
  const [hh, mm] = startHm.split(":").map(Number);
  const total = Math.max(0, hh * 60 + mm - minusMinutes);
  const nh = String(Math.floor(total / 60)).padStart(2, "0");
  const nm = String(total % 60).padStart(2, "0");
  return `${nh}:${nm}`;
}

async function runReminderSweep(request: Request) {
  const auth = isAuthorizedCron(request);
  if (!auth.ok) {
    return NextResponse.json(
      { message: auth.reason },
      { status: auth.reason === "Unauthorized" ? 401 : 503 }
    );
  }

  const vapidPublic = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const vapidPrivate = process.env.VAPID_PRIVATE_KEY;
  const pushReady = Boolean(vapidPublic && vapidPrivate);

  if (pushReady && vapidPublic && vapidPrivate) {
    const contactEmail = process.env.SMTP_USER || "hello@kindy.app";
    setVapidDetails(`mailto:${contactEmail}`, vapidPublic, vapidPrivate);
  }

  const [allUsers, activeHabits, dueTasksToday, allSubs] = await Promise.all([
    db.select({ id: users.id, timezone: users.timezone }).from(users),
    db
      .select()
      .from(habits)
      .where(and(eq(habits.isActive, true), isNotNull(habits.reminderTime))),
    db.select().from(tasks).where(eq(tasks.status, "todo")),
    db.select().from(pushSubscriptions),
  ]);

  const userMap = new Map(allUsers.map((u) => [u.id, u.timezone || "Asia/Jakarta"]));
  const subsByUser = new Map<string, typeof allSubs>();
  for (const sub of allSubs) {
    const list = subsByUser.get(sub.userId) ?? [];
    list.push(sub);
    subsByUser.set(sub.userId, list);
  }

  let notificationsCreated = 0;
  let pushesSent = 0;
  let prunedSubs = 0;

  // Group due items per user cleanly
  const userIdsWithSignals = new Set<string>([
    ...activeHabits.map((h) => h.userId),
    ...dueTasksToday.map((t) => t.userId),
    ...allSubs.map((s) => s.userId),
  ]);

  for (const userId of userIdsWithSignals) {
    const tz = userMap.get(userId) ?? "Asia/Jakarta";
    const todayLocal = getLocalDateKey(tz);
    const nowHm = getLocalHm(tz);

    const [todayHabitLogs, todayEvents, existingNotifs] = await Promise.all([
      db
        .select()
        .from(habitLogs)
        .where(
          and(
            eq(habitLogs.userId, userId),
            eq(habitLogs.localDate, todayLocal)
          )
        ),
      db
        .select()
        .from(calendarEvents)
        .where(
          and(
            eq(calendarEvents.userId, userId),
            eq(calendarEvents.localDate, todayLocal),
            isNotNull(calendarEvents.reminderMinutesBefore)
          )
        ),
      db
        .select({ type: notifications.type })
        .from(notifications)
        .where(eq(notifications.userId, userId)),
    ]);

    const sentKeys = new Set(existingNotifs.map((n) => n.type));
    const logMap = new Map(todayHabitLogs.map((l) => [l.habitId, l]));
    const userHabits = activeHabits.filter((h) => h.userId === userId);
    const pendingPayloads: Array<{
      title: string;
      body: string;
      url: string;
    }> = [];

    for (const h of userHabits) {
      if (!h.reminderTime) continue;
      const val = logMap.get(h.id)?.value ?? 0;
      if (val >= h.targetValue) continue;

      const remHm = h.reminderTime.slice(0, 5);
      const shortId = h.id.replace(/-/g, "").slice(0, 16);
      const dedupeKey = `hb_${shortId}_${todayLocal}`;
      if (remHm <= nowHm && !sentKeys.has(dedupeKey)) {
        sentKeys.add(dedupeKey);
        const title = `Pengingat Lembut: ${h.name}`;
        const body = `Sudah waktunya ${h.name.toLowerCase()} hari ini. Pelan-pelan aja ya!`;
        await db.insert(notifications).values({
          id: crypto.randomUUID(),
          userId,
          type: dedupeKey,
          title,
          body,
          actionUrl: "/wellness",
          isRead: false,
        });
        notificationsCreated += 1;
        pendingPayloads.push({ title, body, url: "/wellness" });
      }
    }

    for (const ev of todayEvents) {
      if (ev.reminderMinutesBefore === null) continue;
      const startHm = ev.isAllDay
        ? "08:00"
        : ev.startAt.toISOString().slice(11, 16);
      const triggerHm = getDueHmFromMinutes(startHm, ev.reminderMinutesBefore);
      const shortId = ev.id.replace(/-/g, "").slice(0, 16);
      const dedupeKey = `ev_${shortId}_${todayLocal}`;

      if (triggerHm <= nowHm && !sentKeys.has(dedupeKey)) {
        sentKeys.add(dedupeKey);
        const title = `Pengingat Acara: ${ev.title}`;
        const body = ev.isAllDay
          ? "Acara ini dijadwalkan seharian hari ini. Tetap tenang & siap pelan-pelan."
          : `Dimulai pukul ${startHm}. Siap-siap pelan-pelan ya!`;
        await db.insert(notifications).values({
          id: crypto.randomUUID(),
          userId,
          type: dedupeKey,
          title,
          body,
          actionUrl: "/calendar",
          isRead: false,
        });
        notificationsCreated += 1;
        pendingPayloads.push({ title, body, url: "/calendar" });
      }
    }

    const userDueTasks = dueTasksToday.filter(
      (t) => t.userId === userId && t.dueDate === todayLocal
    );
    for (const tk of userDueTasks) {
      const targetHm = tk.dueTime ? tk.dueTime.slice(0, 5) : "08:00";
      const shortId = tk.id.replace(/-/g, "").slice(0, 16);
      const dedupeKey = `tk_${shortId}_${todayLocal}`;

      if (targetHm <= nowHm && !sentKeys.has(dedupeKey)) {
        sentKeys.add(dedupeKey);
        const title = `Pengingat Task: ${tk.title}`;
        const body = tk.dueTime
          ? `Jadwal pukul ${tk.dueTime.slice(0, 5)} hari ini. Pelan-pelan aja diberesinnya.`
          : "Ada tugas bertanggal hari ini. Cek kalau udah sempat ya.";
        await db.insert(notifications).values({
          id: crypto.randomUUID(),
          userId,
          type: dedupeKey,
          title,
          body,
          actionUrl: "/task",
          isRead: false,
        });
        notificationsCreated += 1;
        pendingPayloads.push({ title, body, url: "/task" });
      }
    }

    if (pushReady && pendingPayloads.length > 0) {
      const userSubs = subsByUser.get(userId) ?? [];
      for (const payload of pendingPayloads) {
        const serialized = JSON.stringify(payload);
        for (const sub of userSubs) {
          try {
            await sendNotification(
              {
                endpoint: sub.endpoint,
                keys: { p256dh: sub.p256dh, auth: sub.auth },
              },
              serialized
            );
            pushesSent += 1;
          } catch (err: unknown) {
            const statusCode =
              typeof err === "object" && err !== null && "statusCode" in err
                ? Number((err as { statusCode?: number }).statusCode)
                : 0;
            if (statusCode === 404 || statusCode === 410) {
              await db
                .delete(pushSubscriptions)
                .where(eq(pushSubscriptions.id, sub.id));
              prunedSubs += 1;
            }
          }
        }
      }
    }
  }

  return NextResponse.json({
    ok: true,
    pushConfigured: pushReady,
    notificationsCreated,
    pushesSent,
    prunedSubs,
  });
}

export async function GET(request: Request) {
  return runReminderSweep(request);
}

export async function POST(request: Request) {
  return runReminderSweep(request);
}
