"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Bell,
  Calendar as CalendarIcon,
  Check,
  CloudRain,
  Droplets,
  Eye,
  EyeOff,
  Flame,
  HeartHandshake,
  Info,
  Meh,
  Settings,
  Smile,
  Sparkles,
  SquareCheck,
  Timer,
  Wallet,
  Wind,
  X,
  Zap,
} from "lucide-react";
import {
  MoodCheckInView,
  type CheckInCompletedPayload,
} from "@/components/checkin/MoodCheckInView";
import { BreathingModal } from "@/components/home/BreathingModal";
import { SpotlightTour } from "@/components/home/SpotlightTour";
import { Mascot, type MascotPose } from "@/components/mascot/Mascot";
import type { MoodType } from "@/db/schema";
import type { HomeCalendarDay } from "@/lib/home";
import { MOOD_MAP } from "@/lib/moods";
import { cn } from "@/lib/utils";

const MINI_MOOD_ICONS: Record<MoodType, typeof Smile> = {
  happy: Smile,
  calm: Wind,
  energized: Zap,
  neutral: Meh,
  sad: CloudRain,
  anxious: Sparkles,
  angry: Flame,
};

interface NotificationDto {
  id: string;
  title: string;
  body: string;
  actionUrl: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface HomeDashboardProps {
  user: {
    id: string;
    username: string;
    fullName: string;
    avatarUrl: string | null;
    timezone: string;
    activePetId: string;
    petNickname: string;
    hasSeenTour: boolean;
    hideWalletAmounts: boolean;
    currentStreak: number;
    longestStreak: number;
    streakFreezeRemaining: number;
  };
  greeting: string;
  todayMood: MoodType | null;
  affirmation: { id: string; message: string };
  showHeavyMoodReminder: boolean;
  calendarDays: HomeCalendarDay[];
  focusMinutesToday: number;
  waterTodayCount: number;
  waterTarget: number;
  todayTasks: Array<{
    id: string;
    title: string;
    priority: "low" | "medium" | "high";
    status: "todo" | "done";
    dueDate: string | null;
  }>;
  walletSummary: {
    totalBalanceIdr: number;
    monthIncomeIdr: number;
    monthExpenseIdr: number;
  };
  notifications: NotificationDto[];
  unreadNotificationCount: number;
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function HomeDashboard(props: HomeDashboardProps) {
  const router = useRouter();
  const [todayMood, setTodayMood] = useState<MoodType | null>(props.todayMood);
  const [affirmation, setAffirmation] = useState(props.affirmation);
  const [streak, setStreak] = useState(props.user.currentStreak);

  // Automatic 1x Check-in modal when no mood logged yet today
  const [checkInOpen, setCheckInOpen] = useState(props.todayMood === null);
  const [tourOpen, setTourOpen] = useState(
    !props.user.hasSeenTour && props.todayMood !== null
  );
  const [breathingOpen, setBreathingOpen] = useState(false);
  const [petInfoOpen, setPetInfoOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(props.unreadNotificationCount);
  const [notifs, setNotifs] = useState(props.notifications);

  const [calendarView, setCalendarView] = useState<"day" | "week" | "month">(
    "week"
  );
  const [hideWallet, setHideWallet] = useState(props.user.hideWalletAmounts);
  const [waterCount, setWaterCount] = useState(props.waterTodayCount);
  const [homeTasks, setHomeTasks] = useState(props.todayTasks);
  const [celebratingPose, setCelebratingPose] = useState(false);

  const moodMeta = todayMood ? MOOD_MAP[todayMood] : null;
  const isNegativeToday = Boolean(moodMeta?.isNegative);

  // Phase 2 behavior on /home: negative moods soothe with comfort.webp & soothing ambient glow
  const petPose: MascotPose = celebratingPose
    ? "celebrate"
    : isNegativeToday
      ? "comfort"
      : "wave";
  const stageGlow = moodMeta ? moodMeta.glowVar : "var(--brand-pastel)";

  const visibleCalendarDays =
    calendarView === "day"
      ? props.calendarDays.slice(-1)
      : calendarView === "week"
        ? props.calendarDays.slice(-7)
        : props.calendarDays;

  function handleCheckInDone(payload: CheckInCompletedPayload) {
    setTodayMood(payload.mood);
    setAffirmation(payload.affirmation);
    if (payload.currentStreak !== undefined) {
      setStreak(payload.currentStreak);
    }
    setCheckInOpen(false);
    if (!props.user.hasSeenTour) {
      setTourOpen(true);
    }
    router.refresh();
  }

  function handleDismissCheckIn() {
    setCheckInOpen(false);
    if (!props.user.hasSeenTour) {
      setTourOpen(true);
    }
  }

  async function handleFinishTour() {
    setTourOpen(false);
    await fetch("/api/auth/tour", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hasSeenTour: true }),
    });
  }

  async function handleMarkNotifsRead() {
    setNotifOpen((prev) => !prev);
    if (unreadCount > 0) {
      setUnreadCount(0);
      setNotifs((prev) => prev.map((n) => ({ ...n, isRead: true })));
      await fetch("/api/notifications", { method: "PATCH" }).catch(() => {});
    }
  }

  async function handleToggleWalletPrivacy() {
    const next = !hideWallet;
    setHideWallet(next);
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hideWalletAmounts: next }),
    }).catch(() => {});
  }

  async function handleQuickAddWater() {
    setWaterCount((c) => c + 1);
    const res = await fetch("/api/wellness", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "step", type: "water", delta: 1 }),
    });
    const data = await res.json();
    if (res.ok && typeof data.value === "number") {
      setWaterCount(data.value);
      if (data.affirmation?.message) {
        setAffirmation(data.affirmation);
        setCelebratingPose(true);
      }
      router.refresh();
    }
  }

  async function handleQuickCompleteTask(taskId: string) {
    setHomeTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: "done" } : t))
    );
    const res = await fetch(`/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "done" }),
    });
    const data = await res.json();
    if (res.ok) {
      if (data.affirmation?.message) {
        setAffirmation(data.affirmation);
        if (data.allDoneToday) setCelebratingPose(true);
      }
      if (data.streak?.currentStreak !== undefined) {
        setStreak(data.streak.currentStreak);
      }
      router.refresh();
    }
  }

  const initialLetter =
    props.user.fullName.trim().charAt(0).toUpperCase() || "K";

  return (
    <div className="space-y-5">
      {/* Header */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {props.user.avatarUrl ? (
            <Image
              src={props.user.avatarUrl}
              alt={props.user.fullName}
              width={44}
              height={44}
              className="h-11 w-11 shrink-0 rounded-full border border-[var(--border-ui)] object-cover shadow-[var(--shadow-neu-up)]"
            />
          ) : (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border-ui)] bg-[var(--brand-pastel)] text-sm font-bold text-text-primary shadow-[var(--shadow-neu-up)]">
              {initialLetter}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-base font-bold leading-tight text-text-primary sm:text-lg">
              {props.greeting}
            </p>
            <p className="truncate text-xs font-medium text-text-secondary">
              @{props.user.username}
            </p>
          </div>
        </div>

        {/* Right: Streak, Notification Bell, Settings */}
        <div
          data-tour="header-actions"
          className="relative flex shrink-0 items-center gap-2"
        >
          <div
            title={`Streak ${streak} hari • Sisa hari istirahat minggu ini: ${props.user.streakFreezeRemaining}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-ui)] bg-bg-surface px-3 py-1.5 text-xs font-bold tabular-nums text-text-primary shadow-[var(--shadow-neu-up)]"
          >
            <Flame className="h-3.5 w-3.5 text-[var(--accent-butter-text)]" />
            <span>{streak}</span>
          </div>

          <button
            type="button"
            onClick={() => void handleMarkNotifsRead()}
            aria-label="Buka notifikasi"
            className="bento-interactive relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-text-primary"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[var(--brand-primary)]" />
            )}
          </button>

          <Link
            href="/settings"
            aria-label="Account Settings"
            className="bento-interactive inline-flex h-9 w-9 items-center justify-center rounded-full text-text-primary"
          >
            <Settings className="h-4 w-4" />
          </Link>

          {/* Notification Popover */}
          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                className="bento-card absolute right-0 top-12 z-40 w-72 rounded-2xl border border-[var(--border-ui)] p-4"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold text-text-primary">
                    Pengingat & Info
                  </span>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    className="cursor-pointer text-text-secondary hover:text-text-primary"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                {notifs.length === 0 ? (
                  <p className="py-3 text-xs text-text-secondary">
                    Belum ada notifikasi baru. Semuanya tenang!
                  </p>
                ) : (
                  <ul className="max-h-60 space-y-2 overflow-y-auto">
                    {notifs.map((n) => (
                      <li
                        key={n.id}
                        className="rounded-xl border border-[var(--border-soft)] bg-bg-base p-2.5 text-xs"
                      >
                        <p className="font-semibold text-text-primary">
                          {n.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-text-secondary">
                          {n.body}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Pet Highlight Card (Top of /home) */}
      <section
        data-tour="pet-card"
        style={{ backgroundColor: stageGlow }}
        className="relative overflow-hidden rounded-[28px] border border-[var(--border-ui)] p-5 shadow-[var(--shadow-neu-up)] transition-colors duration-300 sm:p-7"
      >
        <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-12">
          {/* Left: Speech Bubble + Metrics + Quick Actions */}
          <div className="space-y-4 md:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              {moodMeta ? (
                <span
                  style={{
                    backgroundColor: moodMeta.badgeBgVar,
                    color: moodMeta.badgeFgVar,
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-ui)] px-3 py-1 text-xs font-semibold"
                >
                  <span>Mood hari ini: {moodMeta.label}</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-ui)] bg-bg-surface px-3 py-1 text-xs font-semibold text-text-primary">
                  Belum cek mood hari ini
                </span>
              )}
            </div>

            {/* Speech Bubble Afirmasi */}
            <div className="rounded-2xl border border-[var(--border-soft)] bg-bg-surface/95 p-4 shadow-sm">
              <p className="text-sm font-semibold leading-relaxed text-text-primary sm:text-base">
                “{affirmation.message}”
              </p>
              <p className="mt-1 text-[11px] font-medium text-text-secondary">
                — {props.user.petNickname}
              </p>
            </div>

            {/* 2 Real Positive Metrics (NO Hunger/Happiness bars!) */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl border border-[var(--border-soft)] bg-bg-surface/90 px-3.5 py-2.5">
                <p className="text-[11px] font-medium text-text-secondary">
                  Fokus Hari Ini
                </p>
                <p className="mt-0.5 font-mono text-sm font-bold tabular-nums text-text-primary">
                  {props.focusMinutesToday} mnt
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--border-soft)] bg-bg-surface/90 px-3.5 py-2.5">
                <p className="text-[11px] font-medium text-text-secondary">
                  Hidrasi Hari Ini
                </p>
                <p className="mt-0.5 font-mono text-sm font-bold tabular-nums text-text-primary">
                  {waterCount} / {props.waterTarget} gelas
                </p>
              </div>
            </div>

            {/* Action Pills */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setCheckInOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-[var(--border-ui)] bg-[#0F2033] px-4 py-2.5 text-xs font-semibold text-[#F8FAFC] shadow-sm transition-transform hover:-translate-y-0.5 dark:bg-[#64B8E8] dark:text-[#0F2033]"
              >
                <Smile className="h-3.5 w-3.5" />
                <span>{todayMood ? "Ganti Mood" : "Cek Mood"}</span>
              </button>

              <Link
                href="/focus"
                className="bento-interactive inline-flex items-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-semibold text-text-primary"
              >
                <Timer className="h-3.5 w-3.5" />
                <span>Mulai Fokus</span>
              </Link>

              {isNegativeToday && (
                <button
                  type="button"
                  onClick={() => setBreathingOpen(true)}
                  className="bento-interactive inline-flex cursor-pointer items-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-semibold text-text-primary"
                >
                  <Wind className="h-3.5 w-3.5" />
                  <span>Latihan Napas 4-4-4</span>
                </button>
              )}
            </div>
          </div>

          {/* Right: Interactive Tappable Mascot */}
          <div className="flex flex-col items-center justify-center md:col-span-5">
            <button
              type="button"
              onClick={() => setPetInfoOpen(true)}
              aria-label={`Lihat info ${props.user.petNickname}`}
              className="group relative flex cursor-pointer flex-col items-center rounded-3xl p-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              <Mascot pose={petPose} size={172} float priority />
              <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-[var(--border-soft)] bg-bg-surface/90 px-2.5 py-0.5 text-[11px] font-medium text-text-secondary transition-colors group-hover:text-text-primary">
                <Info className="h-3 w-3" />
                <span>Ketuk {props.user.petNickname}</span>
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Non-diagnostic Gentle Reminder after >= 4 heavy consecutive days */}
      {props.showHeavyMoodReminder && (
        <div className="bento-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-ui)] bg-[var(--mood-calm-bg)] px-5 py-4 text-[var(--mood-calm-fg)]">
          <div className="flex items-start gap-3">
            <HeartHandshake className="mt-0.5 h-5 w-5 shrink-0" />
            <div className="text-xs leading-relaxed sm:text-sm">
              <p className="font-bold">
                Beberapa hari ini rasanya cukup berat ya.
              </p>
              <p className="mt-0.5 opacity-90">
                Nggak apa-apa banget untuk istirahat sebentar atau cerita pelan-pelan ke orang terpercaya, guru BK, atau tenaga profesional kalau kamu butuh teman dengar.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setBreathingOpen(true)}
            className="cursor-pointer rounded-xl border border-[var(--border-ui)] bg-bg-surface px-3.5 py-2 text-xs font-semibold text-text-primary"
          >
            Napas Sebentar
          </button>
        </div>
      )}

      {/* Mini Kalender (Day | Week | Month toggle + mood indicator dots + WCAG icon) */}
      <section
        data-tour="mini-calendar"
        className="bento-card rounded-3xl p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-text-primary">
              Kalender Mood
            </h2>
            <div className="inline-flex rounded-full border border-[var(--border-soft)] bg-bg-sunken p-0.5 text-[11px] font-semibold">
              {(
                [
                  { id: "day", label: "Hari" },
                  { id: "week", label: "Minggu" },
                  { id: "month", label: "Bulan" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCalendarView(tab.id)}
                  className={cn(
                    "cursor-pointer rounded-full px-3 py-1 transition-colors",
                    calendarView === tab.id
                      ? "bg-bg-surface text-text-primary shadow-sm"
                      : "text-text-secondary hover:text-text-primary"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <Link
            href="/calendar"
            aria-label="Buka kalender lengkap"
            title="Buka Kalender Lengkap"
            className="bento-interactive inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-text-primary"
          >
            <CalendarIcon className="h-3.5 w-3.5" />
            <span>Kalender</span>
          </Link>
        </div>

        <div
          className={cn(
            "mt-4 grid gap-2",
            calendarView === "day"
              ? "grid-cols-1"
              : "grid-cols-7"
          )}
        >
          {visibleCalendarDays.map((d) => {
            const m = d.mood ? MOOD_MAP[d.mood] : null;
            const MoodIcon = d.mood ? MINI_MOOD_ICONS[d.mood] : null;
            return (
              <div
                key={d.dateKey}
                title={m ? `${d.dateKey}: ${m.label}` : `${d.dateKey}: Belum ada catatan`}
                aria-label={
                  m ? `${d.dateKey}: Mood ${m.label}` : `${d.dateKey}: Kosong`
                }
                className={cn(
                  "flex flex-col items-center gap-1 rounded-2xl border py-2",
                  d.isToday
                    ? "border-[var(--brand-primary)] bg-[var(--brand-pastel)]/45"
                    : "border-[var(--border-soft)] bg-bg-base"
                )}
              >
                <span className="font-mono text-[10px] font-medium text-text-secondary">
                  {d.weekdayShort}
                </span>
                <span className="font-mono text-xs font-bold tabular-nums text-text-primary">
                  {d.dayNumber}
                </span>
                {m && MoodIcon ? (
                  <span
                    style={{
                      backgroundColor: m.badgeBgVar,
                      color: m.badgeFgVar,
                    }}
                    className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[var(--border-ui)]"
                  >
                    <MoodIcon className="h-3 w-3" />
                  </span>
                ) : (
                  <span className="h-5 w-5 rounded-full border border-dashed border-[var(--border-soft)]" />
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 4 Bento Preview Cards */}
      <section
        data-tour="bento-previews"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        {/* Card 1: Task */}
        <div className="bento-card flex flex-col justify-between rounded-3xl p-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-text-primary">
                <SquareCheck className="h-4 w-4 text-[var(--brand-primary)]" />
                Task
              </span>
              <Link
                href="/task"
                className="text-xs font-semibold text-[var(--brand-primary)] hover:underline"
              >
                Semua →
              </Link>
            </div>
            {homeTasks.length === 0 ? (
              <p className="mt-3 text-xs leading-relaxed text-text-secondary">
                Belum ada tugas aktif. Tambah langkah kecilmu di halaman Task!
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {homeTasks.map((task) => {
                  const done = task.status === "done";
                  return (
                    <li
                      key={task.id}
                      className="flex items-center gap-2.5 rounded-xl border border-[var(--border-soft)] bg-bg-base px-3 py-2 text-xs font-medium text-text-primary"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          !done && void handleQuickCompleteTask(task.id)
                        }
                        aria-label={`Selesaikan ${task.title}`}
                        className={cn(
                          "flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded border",
                          done
                            ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                            : "border-[var(--border-ui)] bg-bg-surface"
                        )}
                      >
                        {done && <Check className="h-3 w-3" />}
                      </button>
                      <span
                        className={cn(
                          "truncate",
                          done && "line-through opacity-60"
                        )}
                      >
                        {task.title}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Card 2: Focus */}
        <div className="bento-card flex flex-col justify-between rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-text-primary">
              <Timer className="h-4 w-4 text-[var(--brand-primary)]" />
              Focus
            </span>
            <Link
              href="/focus"
              className="bento-interactive rounded-xl px-3 py-1 text-xs font-semibold text-text-primary"
            >
              Mulai
            </Link>
          </div>
          <div className="mt-4">
            <p className="font-mono text-2xl font-bold tabular-nums text-text-primary">
              {props.focusMinutesToday} menit
            </p>
            <p className="mt-1 text-xs text-text-secondary">
              Total waktu fokus tenang hari ini.
            </p>
          </div>
        </div>

        {/* Card 3: Wellness */}
        <div className="bento-card flex flex-col justify-between rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <Link
              href="/wellness"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-text-primary hover:underline"
            >
              <Droplets className="h-4 w-4 text-[var(--brand-primary)]" />
              Wellness
            </Link>
            <button
              type="button"
              onClick={() => void handleQuickAddWater()}
              className="bento-interactive cursor-pointer rounded-xl px-3 py-1 text-xs font-semibold text-text-primary"
            >
              +1 gelas
            </button>
          </div>
          <div className="mt-4">
            <p className="font-mono text-2xl font-bold tabular-nums text-text-primary">
              {waterCount} / {props.waterTarget} gelas
            </p>
            <p className="mt-1 text-xs text-text-secondary">
              Target minum harian yang bisa kamu sesuaikan kapan saja.
            </p>
          </div>
        </div>

        {/* Card 4: Wallet */}
        <div className="bento-card flex flex-col justify-between rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <Link
              href="/wallet"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-text-primary hover:underline"
            >
              <Wallet className="h-4 w-4 text-[var(--brand-primary)]" />
              Wallet
            </Link>
            <button
              type="button"
              onClick={() => void handleToggleWalletPrivacy()}
              aria-label={
                hideWallet ? "Tampilkan nominal saldo" : "Sembunyikan nominal saldo"
              }
              className="bento-interactive inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-text-secondary"
            >
              {hideWallet ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          <div className="mt-4">
            <p className="font-mono text-2xl font-bold tabular-nums text-text-primary">
              {hideWallet
                ? "Rp ••••••"
                : formatRupiah(props.walletSummary.totalBalanceIdr)}
            </p>
            <p className="mt-1 font-mono text-[11px] tabular-nums text-text-secondary">
              {hideWallet
                ? "Nominal disembunyikan"
                : `+${formatRupiah(props.walletSummary.monthIncomeIdr)} / -${formatRupiah(props.walletSummary.monthExpenseIdr)} bulan ini`}
            </p>
          </div>
        </div>
      </section>

      {/* Modals & Overlays */}
      <AnimatePresence>
        {checkInOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2033]/55 p-3 backdrop-blur-[2px]"
          >
            <MoodCheckInView
              isModal
              initialMood={todayMood}
              onCompleted={handleCheckInDone}
              onCancel={handleDismissCheckIn}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact Pet Info Modal */}
      <AnimatePresence>
        {petInfoOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPetInfoOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2033]/50 p-4 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bento-card relative w-full max-w-sm rounded-3xl border border-[var(--border-ui)] p-6 text-center"
            >
              <button
                type="button"
                onClick={() => setPetInfoOpen(false)}
                aria-label="Tutup info pet"
                className="absolute right-4 top-4 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-[var(--border-ui)] bg-bg-surface text-text-secondary"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="flex justify-center">
                <Mascot pose="hero" size={140} float />
              </div>
              <h3 className="mt-2 text-lg font-bold text-text-primary">
                {props.user.petNickname}
              </h3>
              <p className="mt-1 text-xs text-text-secondary">
                Friendly Little Monster • Teman Tenangmu
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2.5 text-left">
                <div className="rounded-2xl border border-[var(--border-soft)] bg-bg-base p-3">
                  <p className="text-[11px] text-text-secondary">Streak Aktif</p>
                  <p className="font-mono text-base font-bold tabular-nums text-text-primary">
                    {streak} hari
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--border-soft)] bg-bg-base p-3">
                  <p className="text-[11px] text-text-secondary">
                    Streak Freeze
                  </p>
                  <p className="font-mono text-base font-bold tabular-nums text-text-primary">
                    {props.user.streakFreezeRemaining} / 2 minggu ini
                  </p>
                </div>
              </div>
              <Link
                href="/settings"
                onClick={() => setPetInfoOpen(false)}
                className="bento-interactive mt-4 inline-flex w-full items-center justify-center rounded-2xl py-2.5 text-xs font-semibold text-text-primary"
              >
                Ganti Nama Panggilan di Settings
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <BreathingModal
        open={breathingOpen}
        onClose={() => setBreathingOpen(false)}
      />

      <SpotlightTour
        open={tourOpen}
        onComplete={() => void handleFinishTour()}
      />
    </div>
  );
}
