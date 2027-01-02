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
  Clock,
  Droplets,
  Eye,
  EyeOff,
  HeartHandshake,
  Plus,
  Smile,
  SquareCheck,
  Timer,
  Wallet,
} from "lucide-react";
import {
  MoodCheckInView,
  type CheckInCompletedPayload,
} from "@/components/checkin/MoodCheckInView";
import { BreathingModal } from "@/components/home/BreathingModal";
import { PetStreakStage } from "@/components/home/PetStreakStage";
import { SpotlightTour } from "@/components/home/SpotlightTour";
import { useAppNotifications } from "@/components/layout/AppShell";
import { MoodPeekMonster } from "@/components/mascot/MoodPeekMonster";
import { IconTile, type IconTileTone } from "@/components/ui/IconTile";
import { KindySealBadge } from "@/components/ui/KindySealBadge";
import { StickerBadge } from "@/components/ui/StickerBadge";
import type { MoodType } from "@/db/schema";
import type { HomeCalendarDay } from "@/lib/home";
import { MOOD_MAP } from "@/lib/moods";
import type { DailyQuestDto, PetStreakState } from "@/lib/pet-streak-shared";
import { cn } from "@/lib/utils";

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
  petState: PetStreakState;
  dailyQuests: DailyQuestDto[];
  greeting: string;
  todayLocal: string;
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
  upcomingEvents: Array<{
    id: string;
    title: string;
    localDate: string;
    startTime: string;
    endTime: string;
    isAllDay: boolean;
  }>;
  walletSummary: {
    totalBalanceIdr: number;
    monthIncomeIdr: number;
    monthExpenseIdr: number;
  };
  notifications: Array<{
    id: string;
    title: string;
    body: string;
    actionUrl: string | null;
    isRead: boolean;
    createdAt: string;
  }>;
  unreadNotificationCount: number;
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatShortIndoDate(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(dt);
}

export function HomeDashboard(props: HomeDashboardProps) {
  const router = useRouter();
  const { unreadCount, toggleNotifications } = useAppNotifications();

  const [todayMood, setTodayMood] = useState<MoodType | null>(props.todayMood);
  const [petState, setPetState] = useState<PetStreakState>(props.petState);

  const [checkInOpen, setCheckInOpen] = useState(props.todayMood === null);
  const [tourOpen, setTourOpen] = useState(
    !props.user.hasSeenTour && props.todayMood !== null
  );
  const [breathingOpen, setBreathingOpen] = useState(false);

  const [hideWallet, setHideWallet] = useState(props.user.hideWalletAmounts);
  const [waterCount, setWaterCount] = useState(props.waterTodayCount);
  const [homeTasks, setHomeTasks] = useState(props.todayTasks);
  void props.dailyQuests;

  const taskIconTones: IconTileTone[] = ["mint", "gold", "peach", "lavender", "sky"];
  const eventIconTones: IconTileTone[] = ["sky", "lavender", "peach", "gold", "mint"];

  const weeklyDays = props.calendarDays.slice(-7);
  const openTasksCount = homeTasks.filter((t) => t.status === "todo").length;
  const initialLetter =
    props.user.fullName.trim().charAt(0).toUpperCase() ||
    props.user.username.charAt(0).toUpperCase() ||
    "K";
  const todayMoodMeta = todayMood ? MOOD_MAP[todayMood] : null;

  function handleCheckInDone(payload: CheckInCompletedPayload) {
    setTodayMood(payload.mood);
    if (payload.currentStreak !== undefined) {
      setPetState((prev) => ({
        ...prev,
        currentStreak: payload.currentStreak ?? prev.currentStreak,
      }));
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

  async function handleToggleWalletPrivacy() {
    const next = !hideWallet;
    setHideWallet(next);
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hideWalletAmounts: next }),
    }).catch(() => { });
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
      if (data.streak?.currentStreak !== undefined) {
        setPetState((prev) => ({
          ...prev,
          currentStreak: data.streak.currentStreak,
        }));
      }
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      {/* 1. Top Personal Bar: Profile Pill + Firm Greeting + Desktop Notif Bell */}
      <header
        data-tour="header-actions"
        className="flex items-start justify-between gap-3 sm:items-center"
      >
        <div className="flex min-w-0 items-center gap-3.5">
          <Link
            href="/settings"
            aria-label={`Profil @${props.user.username}`}
            title={`Profil @${props.user.username}`}
            className="duo-btn-secondary hidden h-12 w-12 shrink-0 items-center justify-center rounded-full p-0.5 lg:inline-flex"
          >
            {props.user.avatarUrl ? (
              <Image
                src={props.user.avatarUrl}
                alt={props.user.fullName}
                width={44}
                height={44}
                className="h-full w-full rounded-full object-cover"
              />
            ) : (
              <span className="flex h-full w-full items-center justify-center rounded-full bg-[#E1F3FE] font-[family-name:var(--font-fredoka)] text-base font-bold text-[#00527D]">
                {initialLetter}
              </span>
            )}
          </Link>

          <div className="min-w-0">
            <h1 className="truncate font-[family-name:var(--font-fredoka)] text-2xl font-bold leading-[1.1] tracking-tight text-[#0F2033] sm:text-3xl">
              {props.greeting}
            </h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-semibold text-[#3C5269]">
              <span className="font-mono font-extrabold text-[#006BA0]">
                @{props.user.username}
              </span>
              <span aria-hidden="true">·</span>
              <span>{formatShortIndoDate(props.todayLocal)}</span>
            </p>
          </div>
        </div>

        {/* Desktop Notification Bell (Mobile already has the sticky pill bar bell) */}
        <button
          type="button"
          onClick={toggleNotifications}
          aria-label="Buka notifikasi"
          title="Notifikasi & Pengingat"
          className="duo-btn-secondary relative hidden h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full lg:inline-flex"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full border border-[#FCFEFF] bg-[#006BA0]" />
          )}
        </button>
      </header>

      {/* Non-diagnostic Gentle Reminder after >= 4 heavy consecutive days */}
      {props.showHeavyMoodReminder && (
        <div className="kindy-surface-card flex flex-wrap items-center justify-between gap-3 bg-[#E1F3FE] px-5 py-4 text-[#0F2033]">
          <div className="flex items-start gap-3">
            <IconTile icon={HeartHandshake} tone="sky" size="md" />
            <div className="text-xs leading-relaxed sm:text-sm">
              <p className="font-[family-name:var(--font-fredoka)] font-bold">
                Beberapa hari ini rasanya cukup berat ya.
              </p>
              <p className="mt-0.5 text-[#3C5269]">
                Nggak apa-apa banget buat istirahat bentar atau cerita pelan-pelan
                ke orang yang kamu percaya kalau butuh teman dengar.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setBreathingOpen(true)}
            className="duo-btn-secondary cursor-pointer rounded-full px-4 py-2 text-xs font-bold"
          >
            Napas Sebentar
          </button>
        </div>
      )}

      {/* 2. Living Edge-to-Edge Kamar Kindy Stage + Overlapping Status Strip */}
      <PetStreakStage
        username={props.user.username}
        petNickname={props.user.petNickname}
        todayMood={todayMood}
        petState={petState}
        onPetStateChange={setPetState}
      />

      {/* 3. Kalender Mingguan (Pastel Mood Tiles + Overlapping StickerBadge) */}
      <section
        data-tour="mini-calendar"
        className="kindy-surface-card p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#0F2033]">
              Mood Mingguan
            </h2>
            <p className="text-xs font-medium text-[#3C5269]">
              Jejak warna suasana hatimu minggu ini
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative inline-flex">
              {!todayMoodMeta && (
                <StickerBadge
                  label="Hari Ini"
                  tone="gold"
                  tilt={-3}
                  className="pointer-events-none absolute -top-3 -right-1 z-10 shadow-xs"
                />
              )}
              <button
                type="button"
                onClick={() => setCheckInOpen(true)}
                style={
                  todayMoodMeta
                    ? {
                      backgroundColor: todayMoodMeta.badgeBgVar,
                      borderColor: todayMoodMeta.softBorderHex,
                      borderBottomColor: todayMoodMeta.softLipHex,
                    }
                    : undefined
                }
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-b-[4px] px-4 py-2 text-xs font-bold text-[#0F2033] transition-all active:translate-y-[2px] active:border-b-[2px]",
                  !todayMoodMeta && "duo-btn-gold"
                )}
              >
                <Smile className="h-3.5 w-3.5" strokeWidth={2.4} />
                <span>
                  {todayMoodMeta
                    ? `Mood: ${todayMoodMeta.label}`
                    : "+ Cek Mood"}
                </span>
              </button>
            </div>

            <Link
              href="/calendar"
              className="duo-btn-secondary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
            >
              <CalendarIcon className="h-3.5 w-3.5 text-[#006BA0]" strokeWidth={2.4} />
              <span>Buka Kalender →</span>
            </Link>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-1.5 sm:gap-2.5">
          {weeklyDays.map((d) => {
            const m = d.mood ? MOOD_MAP[d.mood] : null;
            return (
              <div
                key={d.dateKey}
                style={{
                  backgroundColor: m ? m.badgeBgVar : "#E6F2FA",
                  ...(d.isToday
                    ? {
                      borderColor: "#006BA0",
                      borderBottomColor: "#003B5A",
                    }
                    : {}),
                }}
                title={
                  m
                    ? `${d.dateKey}: ${m.label}`
                    : `${d.dateKey}: Belum diisi`
                }
                aria-label={
                  m
                    ? `${d.dateKey}: Mood ${m.label}`
                    : `${d.dateKey}: Kosong`
                }
                className={cn(
                  "flex flex-col items-center justify-between rounded-2xl px-1 py-2.5 transition-transform",
                  d.isToday
                    ? "border-2 border-b-[4px]"
                    : "shadow-[0_2px_0_rgba(15,32,51,0.05)]"
                )}
              >
                <div className="text-center leading-tight">
                  <span
                    className={cn(
                      "block whitespace-nowrap font-mono text-[8.5px] font-bold uppercase sm:text-[9px]",
                      d.isToday ? "text-[#006BA0]" : "text-[#3C5269]"
                    )}
                  >
                    {d.isToday ? "Hari ini" : d.weekdayShort}
                  </span>
                  <span
                    className={cn(
                      "mt-0.5 inline-block font-mono text-xs font-extrabold tabular-nums",
                      d.isToday
                        ? "rounded-full bg-[#006BA0] px-1.5 py-0.5 text-[#FCFEFF]"
                        : "text-[#0F2033]"
                    )}
                  >
                    {d.dayNumber}
                  </span>
                </div>

                <div className="mt-1.5 flex h-9 items-center justify-center">
                  {d.mood ? (
                    <MoodPeekMonster
                      mood={d.mood}
                      size={36}
                      className="h-8 w-8 shrink-0 sm:h-9 sm:w-9"
                    />
                  ) : (
                    <span className="font-mono text-xs font-bold text-[#3C5269]/45">
                      —
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. 4 Vibrant Overview Cards */}
      <section
        data-tour="bento-previews"
        className="grid grid-cols-2 gap-3.5 sm:gap-4 xl:grid-cols-4"
      >
        <Link
          href="/task"
          className="kindy-surface-card group flex flex-col justify-between gap-3 p-4 transition-transform duration-150 hover:-translate-y-0.5 sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#3C5269]">
              Tugas Aktif
            </p>
            <IconTile icon={SquareCheck} tone="lavender" size="md" />
          </div>
          <p className="flex items-baseline gap-1.5 text-[#006BA0]">
            <span className="font-[family-name:var(--font-titan)] text-2xl tabular-nums sm:text-3xl">
              {openTasksCount}
            </span>
            <span className="font-[family-name:var(--font-fredoka)] text-base font-bold sm:text-lg">
              Tugas
            </span>
          </p>
        </Link>

        <Link
          href="/focus"
          className="kindy-surface-card group flex flex-col justify-between gap-3 p-4 transition-transform duration-150 hover:-translate-y-0.5 sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#3C5269]">
              Fokus Hari Ini
            </p>
            <IconTile icon={Timer} tone="gold" size="md" />
          </div>
          <p className="flex items-baseline gap-1.5 text-[#006BA0]">
            <span className="font-[family-name:var(--font-titan)] text-2xl tabular-nums sm:text-3xl">
              {props.focusMinutesToday}
            </span>
            <span className="font-[family-name:var(--font-fredoka)] text-base font-bold sm:text-lg">
              menit
            </span>
          </p>
        </Link>

        <div className="kindy-surface-card flex flex-col justify-between gap-3 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <Link
              href="/wellness"
              className="text-[11px] font-extrabold uppercase tracking-wider text-[#3C5269] hover:text-[#006BA0]"
            >
              Hidrasi
            </Link>
            <IconTile icon={Droplets} tone="sky" size="md" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <Link
              href="/wellness"
              className="font-[family-name:var(--font-titan)] text-2xl tabular-nums text-[#006BA0] sm:text-3xl"
            >
              {waterCount}/{props.waterTarget}
            </Link>
            <button
              type="button"
              onClick={() => void handleQuickAddWater()}
              aria-label="Tambah 1 gelas air"
              title="+1 Gelas Air"
              className="kindy-tile-press inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border-[#52B3EC] border-b-[#196EA3] bg-[#E1F3FE] text-[#00527D]"
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} />
            </button>
          </div>
        </div>

        <div className="kindy-surface-card flex flex-col justify-between gap-3 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <Link
              href="/wallet"
              className="text-[11px] font-extrabold uppercase tracking-wider text-[#3C5269] hover:text-[#006BA0]"
            >
              Saldo Total
            </Link>
            <IconTile icon={Wallet} tone="mint" size="md" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <Link
              href="/wallet"
              className="min-w-0 truncate font-mono text-base font-extrabold tabular-nums text-[#006BA0] sm:text-lg"
            >
              {hideWallet
                ? "Rp ••••••"
                : formatRupiah(props.walletSummary.totalBalanceIdr)}
            </Link>
            <button
              type="button"
              onClick={() => void handleToggleWalletPrivacy()}
              aria-label={
                hideWallet
                  ? "Tampilkan nominal saldo"
                  : "Sembunyikan nominal saldo"
              }
              className="kindy-tile-press inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border-[#C8D8E6] border-b-[#9FB7CC] bg-[#FCFEFF] text-[#3C5269]"
            >
              {hideWallet ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </section>

      {/* 5. Single Unified Borderless Grouped Container: Tugas & Acara Terbaru */}
      <section className="kindy-surface-card relative p-5 sm:p-6">
        {(homeTasks.length > 0 || props.upcomingEvents.length > 0) && (
          <StickerBadge
            label="Agenda Aktif"
            tone="peach"
            tilt={2}
            className="pointer-events-none absolute -top-2.5 right-5 z-10 shadow-xs"
          />
        )}

        <div className="flex flex-wrap items-center justify-between gap-2.5 pb-4">
          <div className="flex items-center gap-3">
            <IconTile icon={SquareCheck} tone="mint" size="md" />
            <div>
              <h2 className="font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#0F2033]">
                Tugas &amp; Acara Hari Ini
              </h2>
              <p className="text-xs font-medium text-[#3C5269]">
                Langkah kecil dan agenda terdekatmu
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/task"
              className="duo-btn-secondary rounded-full px-3.5 py-1.5 text-xs font-bold text-[#006BA0]"
            >
              Kelola Task
            </Link>
            <Link
              href="/calendar"
              className="duo-btn-secondary rounded-full px-3.5 py-1.5 text-xs font-bold text-[#006BA0]"
            >
              Kalender
            </Link>
          </div>
        </div>

        {homeTasks.length === 0 && props.upcomingEvents.length === 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-dashed border-[#C5D6E6] bg-[#F4F8FC] p-4 sm:px-5">
            <div className="flex items-center gap-3">
              <MoodPeekMonster waving size={56} className="shrink-0" />
              <div className="text-xs">
                <p className="font-[family-name:var(--font-fredoka)] text-sm font-bold text-[#0F2033]">
                  Hari ini masih santai &amp; lega
                </p>
                <p className="font-medium text-[#3C5269]">
                  Tambah satu tugas ringan atau acara kalau ada yang mau dicatat.
                </p>
              </div>
            </div>
            <Link
              href="/task"
              aria-label="Tambah tugas di Task"
              className="kindy-tile-press inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-[#52B3EC] border-b-[#196EA3] bg-[#E1F3FE] text-sm font-extrabold text-[#00527D]"
            >
              →
            </Link>
          </div>
        ) : (
          <ul className="kindy-grouped-list overflow-hidden border border-[#E6EEF5]">
            {homeTasks.map((task, idx) => {
              const done = task.status === "done";
              const tileTone = taskIconTones[idx % taskIconTones.length];
              return (
                <li
                  key={`task-${task.id}`}
                  className={cn(
                    "flex items-center justify-between gap-3 px-4 py-3 transition-colors",
                    done ? "bg-[#DCF5E5]/55" : "bg-[#FCFEFF] hover:bg-[#F5F9FD]"
                  )}
                >
                  <button
                    type="button"
                    onClick={() =>
                      !done && void handleQuickCompleteTask(task.id)
                    }
                    aria-label={`Selesaikan ${task.title}`}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-3.5 text-left"
                  >
                    {done ? (
                      <KindySealBadge
                        variant="check"
                        tone="mint"
                        size="sm"
                      />
                    ) : (
                      <IconTile icon={Check} tone={tileTone} size="md" />
                    )}
                    <div className="min-w-0">
                      <p
                        className={cn(
                          "truncate font-[family-name:var(--font-fredoka)] text-sm font-semibold text-[#0F2033] sm:text-base",
                          done && "text-[#14532D] line-through opacity-75"
                        )}
                      >
                        {task.title}
                      </p>
                      <p className="font-mono text-[10px] font-bold text-[#3C5269] tabular-nums">
                        {done
                          ? "Tugas selesai"
                          : task.dueDate
                            ? `Tugas · ${task.dueDate.slice(5)}`
                            : "Tugas harian"}
                      </p>
                    </div>
                  </button>

                  <Link
                    href="/task"
                    aria-label={`Buka ${task.title} di halaman Task`}
                    className="kindy-tile-press inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-[#C8D8E6] border-b-[#9FB7CC] bg-[#FCFEFF] text-sm font-extrabold text-[#006BA0]"
                  >
                    →
                  </Link>
                </li>
              );
            })}

            {props.upcomingEvents.map((ev, idx) => (
              <li
                key={`event-${ev.id}`}
                className="flex items-center justify-between gap-3 bg-[#FCFEFF] px-4 py-3 transition-colors hover:bg-[#F5F9FD]"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3.5">
                  <IconTile
                    icon={Clock}
                    tone={eventIconTones[idx % eventIconTones.length]}
                    size="md"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-[family-name:var(--font-fredoka)] text-sm font-semibold text-[#0F2033] sm:text-base">
                      {ev.title}
                    </p>
                    <p className="font-mono text-[10px] font-bold text-[#006BA0] tabular-nums">
                      Acara · {ev.localDate.slice(5)} ·{" "}
                      {ev.isAllDay ? "Seharian" : ev.startTime}
                    </p>
                  </div>
                </div>

                <Link
                  href="/calendar"
                  aria-label={`Buka ${ev.title} di Kalender`}
                  className="kindy-tile-press inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-[#52B3EC] border-b-[#196EA3] bg-[#E1F3FE] text-sm font-extrabold text-[#00527D]"
                >
                  →
                </Link>
              </li>
            ))}
          </ul>
        )}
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
