import crypto from "node:crypto";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { habitLogs, habits, notifications, type HabitType } from "@/db/schema";
import { getLocalDateKey, sanitizeTimezone } from "@/lib/timezone";

export interface HabitWithTodayDto {
  id: string;
  type: HabitType;
  name: string;
  targetValue: number;
  unit: string;
  reminderTime: string | null;
  todayValue: number;
  completed: boolean;
}

function getLocalHm(timezone: string): string {
  const safeTz = sanitizeTimezone(timezone);
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: safeTz,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());
}

export async function getWellnessStateForUser(
  userId: string,
  timezone = "Asia/Jakarta",
  dailyWaterTarget = 8
): Promise<{
  todayLocal: string;
  habits: HabitWithTodayDto[];
}> {
  const todayLocal = getLocalDateKey(timezone);

  let habitRows = await db
    .select()
    .from(habits)
    .where(and(eq(habits.userId, userId), eq(habits.isActive, true)))
    .orderBy(asc(habits.createdAt));

  // Auto-seed 4 default habits for user on first access
  if (habitRows.length === 0) {
    const defaults: Array<{
      type: HabitType;
      name: string;
      targetValue: number;
      unit: string;
      reminderTime: string | null;
    }> = [
      {
        type: "water",
        name: "Minum Air",
        targetValue: Math.max(1, dailyWaterTarget),
        unit: "gelas",
        reminderTime: "10:00:00",
      },
      {
        type: "meal",
        name: "Makan Teratur",
        targetValue: 3,
        unit: "kali",
        reminderTime: "12:30:00",
      },
      {
        type: "sleep",
        name: "Tidur Cukup",
        targetValue: 1,
        unit: "sesi",
        reminderTime: "22:00:00",
      },
      {
        type: "exercise",
        name: "Gerak / Olahraga",
        targetValue: 1,
        unit: "sesi",
        reminderTime: "16:30:00",
      },
    ];

    await db.insert(habits).values(
      defaults.map((d) => ({
        id: crypto.randomUUID(),
        userId,
        type: d.type,
        name: d.name,
        targetValue: d.targetValue,
        unit: d.unit,
        reminderTime: d.reminderTime,
        isActive: true,
      }))
    );

    habitRows = await db
      .select()
      .from(habits)
      .where(and(eq(habits.userId, userId), eq(habits.isActive, true)))
      .orderBy(asc(habits.createdAt));
  }

  const todayLogs = await db
    .select()
    .from(habitLogs)
    .where(
      and(eq(habitLogs.userId, userId), eq(habitLogs.localDate, todayLocal))
    );

  const logByHabitId = new Map(todayLogs.map((l) => [l.habitId, l]));

  // Gentle in-app notification generation for due unfinished reminders today
  const nowHm = getLocalHm(timezone);
  const existingNotifs = await db
    .select({ type: notifications.type })
    .from(notifications)
    .where(eq(notifications.userId, userId));
  const sentKeys = new Set(existingNotifs.map((n) => n.type));

  const merged: HabitWithTodayDto[] = [];
  for (const h of habitRows) {
    const log = logByHabitId.get(h.id);
    const val = log?.value ?? 0;
    const completed = val >= h.targetValue;

    if (h.reminderTime && !completed) {
      const remHm = h.reminderTime.slice(0, 5);
      const shortId = h.id.replace(/-/g, "").slice(0, 16);
      const dedupeKey = `hb_${shortId}_${todayLocal}`; // <= 30 chars (notifications.type max 40)
      if (remHm <= nowHm && !sentKeys.has(dedupeKey)) {
        sentKeys.add(dedupeKey);
        await db.insert(notifications).values({
          id: crypto.randomUUID(),
          userId,
          type: dedupeKey,
          title: `Pengingat Lembut: ${h.name}`,
          body: `Sudah waktunya ${h.name.toLowerCase()} hari ini. Pelan-pelan aja ya!`,
          actionUrl: "/wellness",
          isRead: false,
        });
      }
    }

    merged.push({
      id: h.id,
      type: h.type,
      name: h.name,
      targetValue: h.targetValue,
      unit: h.unit,
      reminderTime: h.reminderTime,
      todayValue: val,
      completed,
    });
  }

  return { todayLocal, habits: merged };
}
