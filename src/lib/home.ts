import { and, desc, eq, gte, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  calendarEvents,
  focusSessions,
  moodLogs,
  notifications,
  tasks,
  users,
  walletTransactions,
  type MoodType,
} from "@/db/schema";
import { pickAffirmation } from "@/lib/affirmations";
import { MOOD_MAP } from "@/lib/moods";
import {
  ensureDailyQuestsForUser,
  syncAndGetPetStreakState,
} from "@/lib/pet-streak";
import { getLocalDateKey, getLocalGreeting, shiftLocalDateKey } from "@/lib/timezone";
import { getWellnessStateForUser } from "@/lib/wellness";

export interface HomeCalendarDay {
  dateKey: string;
  dayNumber: number;
  weekdayShort: string;
  isToday: boolean;
  mood: MoodType | null;
}

export async function getHomeData(userId: string) {
  const [user] = await db
    .select({
      id: users.id,
      username: users.username,
      fullName: users.fullName,
      avatarUrl: users.avatarUrl,
      timezone: users.timezone,
      activePetId: users.activePetId,
      petNickname: users.petNickname,
      hasSeenTour: users.hasSeenTour,
      dailyWaterTarget: users.dailyWaterTarget,
      hideWalletAmounts: users.hideWalletAmounts,
      currentStreak: users.currentStreak,
      longestStreak: users.longestStreak,
      streakFreezeRemaining: users.streakFreezeRemaining,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!user) return null;

  const tz = user.timezone || "Asia/Jakarta";
  const todayLocal = getLocalDateKey(tz);
  const monthStart = `${todayLocal.slice(0, 7)}-01`;
  const thirtyDaysAgo = shiftLocalDateKey(todayLocal, -29);

  // Auto-seed default habits, sync pet streak & ensure 5 daily quests
  const [wellnessState, petState, dailyQuests] = await Promise.all([
    getWellnessStateForUser(userId, tz, user.dailyWaterTarget),
    syncAndGetPetStreakState(userId, tz),
    ensureDailyQuestsForUser(userId, todayLocal),
  ]);

  const [
    recentMoods,
    todayTasks,
    upcomingEventRows,
    focusRows,
    walletRows,
    notifRows,
  ] = await Promise.all([
    db
      .select()
      .from(moodLogs)
      .where(
        and(
          eq(moodLogs.userId, userId),
          gte(moodLogs.localDate, thirtyDaysAgo)
        )
      )
      .orderBy(desc(moodLogs.createdAt))
      .limit(90),
    db
      .select({
        id: tasks.id,
        title: tasks.title,
        priority: tasks.priority,
        status: tasks.status,
        dueDate: tasks.dueDate,
      })
      .from(tasks)
      .where(and(eq(tasks.userId, userId), eq(tasks.status, "todo")))
      .orderBy(tasks.dueDate, desc(tasks.createdAt))
      .limit(3),
    db
      .select({
        id: calendarEvents.id,
        title: calendarEvents.title,
        localDate: calendarEvents.localDate,
        startAt: calendarEvents.startAt,
        endAt: calendarEvents.endAt,
        isAllDay: calendarEvents.isAllDay,
      })
      .from(calendarEvents)
      .where(
        and(
          eq(calendarEvents.userId, userId),
          gte(calendarEvents.localDate, todayLocal)
        )
      )
      .orderBy(calendarEvents.localDate, calendarEvents.startAt)
      .limit(3),
    db
      .select({
        durationMinutes: focusSessions.durationMinutes,
      })
      .from(focusSessions)
      .where(
        and(
          eq(focusSessions.userId, userId),
          eq(focusSessions.localDate, todayLocal),
          eq(focusSessions.status, "completed")
        )
      ),
    db
      .select({
        type: walletTransactions.type,
        amountIdr: walletTransactions.amountIdr,
        localDate: walletTransactions.localDate,
      })
      .from(walletTransactions)
      .where(eq(walletTransactions.userId, userId)),
    db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(10),
  ]);

  const waterHabit = wellnessState.habits.find((h) => h.type === "water");
  const waterTodayCount = waterHabit?.todayValue ?? 0;
  const waterTarget = waterHabit?.targetValue ?? user.dailyWaterTarget;

  // Latest mood per date
  const latestMoodByDate = new Map<string, MoodType>();
  for (const row of recentMoods) {
    if (!latestMoodByDate.has(row.localDate)) {
      latestMoodByDate.set(row.localDate, row.mood);
    }
  }

  const todayMood = latestMoodByDate.get(todayLocal) ?? null;

  // Check if 4 consecutive logged days (with latest day today or recent) are negative moods
  const sortedDates = Array.from(latestMoodByDate.keys()).sort((a, b) =>
    b.localeCompare(a)
  );
  let consecutiveHeavyDays = 0;
  for (const d of sortedDates) {
    const m = latestMoodByDate.get(d);
    if (m && MOOD_MAP[m].isNegative) {
      consecutiveHeavyDays++;
    } else {
      break;
    }
  }
  const showHeavyMoodReminder = consecutiveHeavyDays >= 4;

  // Build 30-day calendar window ending today
  const calendarDays: HomeCalendarDay[] = Array.from(
    { length: 28 },
    (_, idx) => {
      const dateKey = shiftLocalDateKey(todayLocal, idx - 27);
      const [y, m, d] = dateKey.split("-").map(Number);
      const dt = new Date(Date.UTC(y, m - 1, d));
      const weekdayShort = new Intl.DateTimeFormat("id-ID", {
        timeZone: "UTC",
        weekday: "short",
      })
        .format(dt)
        .slice(0, 3);
      return {
        dateKey,
        dayNumber: d,
        weekdayShort,
        isToday: dateKey === todayLocal,
        mood: latestMoodByDate.get(dateKey) ?? null,
      };
    }
  );

  const focusMinutesToday = focusRows.reduce(
    (sum, item) => sum + item.durationMinutes,
    0
  );

  // Wallet balance & monthly income/expense (excluding transfer)
  let totalBalanceIdr = 0;
  let monthIncomeIdr = 0;
  let monthExpenseIdr = 0;
  for (const tx of walletRows) {
    if (tx.type === "income") {
      totalBalanceIdr += tx.amountIdr;
      if (tx.localDate >= monthStart) monthIncomeIdr += tx.amountIdr;
    } else if (tx.type === "expense") {
      totalBalanceIdr -= tx.amountIdr;
      if (tx.localDate >= monthStart) monthExpenseIdr += tx.amountIdr;
    }
  }

  const affirmation = todayMood
    ? await pickAffirmation({ triggerKey: "mood_selected", mood: todayMood })
    : await pickAffirmation({ triggerKey: "streak_comeback", mood: null });

  const [{ unreadCount }] = await db
    .select({ unreadCount: sql<number>`count(*)` })
    .from(notifications)
    .where(
      and(eq(notifications.userId, userId), eq(notifications.isRead, false))
    );

  return {
    user: {
      id: user.id,
      username: user.username,
      fullName: user.fullName,
      avatarUrl: user.avatarUrl,
      timezone: tz,
      activePetId: user.activePetId,
      petNickname: user.petNickname,
      hasSeenTour: user.hasSeenTour,
      hideWalletAmounts: user.hideWalletAmounts,
      currentStreak: petState?.currentStreak ?? user.currentStreak,
      longestStreak: petState?.longestStreak ?? user.longestStreak,
      streakFreezeRemaining:
        petState?.freezeRemaining ?? user.streakFreezeRemaining,
    },
    petState: petState ?? {
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      streakBrokenFrom: 0,
      streakStatus: "active" as const,
      freezeRemaining: user.streakFreezeRemaining,
      freezeQuota: 3,
      petLevel: 1,
      petXp: 0,
      petXpNeeded: 50,
      petFoodCount: 1,
      petDrinkCount: 1,
      equippedAccessoryHead: null,
      equippedAccessoryNeck: null,
    },
    dailyQuests,
    greeting: getLocalGreeting(tz),
    todayLocal,
    todayMood,
    affirmation,
    showHeavyMoodReminder,
    calendarDays,
    focusMinutesToday,
    waterTodayCount,
    waterTarget,
    todayTasks,
    upcomingEvents: upcomingEventRows.map((ev) => ({
      id: ev.id,
      title: ev.title,
      localDate: ev.localDate,
      startTime: ev.startAt.toISOString().slice(11, 16),
      endTime: ev.endAt.toISOString().slice(11, 16),
      isAllDay: ev.isAllDay,
    })),
    walletSummary: {
      totalBalanceIdr,
      monthIncomeIdr,
      monthExpenseIdr,
    },
    notifications: notifRows.map((n) => ({
      id: n.id,
      title: n.title,
      body: n.body,
      actionUrl: n.actionUrl,
      isRead: n.isRead,
      createdAt: n.createdAt.toISOString(),
    })),
    unreadNotificationCount: Number(unreadCount) || 0,
  };
}
