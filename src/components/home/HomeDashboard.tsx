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
import { SpotlightTour } from "@/components/home/SpotlightTour";
import { useAppNotifications } from "@/components/layout/AppShell";
import { MoodPeekMonster } from "@/components/mascot/MoodPeekMonster";
import { PetWardrobeWorkspace } from "@/components/pet/PetWardrobeWorkspace";
import { DocumentFolderCard } from "@/components/ui/DocumentFolderCard";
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
              <span className="flex h-full w-full items-center justify-center rounded-full bg-[#FEE88C] font-[family-name:var(--font-fredoka)] text-base font-bold text-[#0F2033]">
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
            <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full border border-[#006BA0] bg-[#FEE88C]" />
          )}
        </button>
      </header>

      {/* Non-diagnostic Gentle Reminder after >= 4 heavy consecutive days */}
      {props.showHeavyMoodReminder && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border-2 border-[#5DA882] border-b-[4px] border-b-[#3D8561] bg-[#C6E8D6] px-5 py-4 text-[#0F2033]">
          <div className="flex items-start gap-3">
            <HeartHandshake className="mt-0.5 h-5 w-5 shrink-0 text-[#206B47]" />
            <div className="text-xs leading-relaxed sm:text-sm">
              <p className="font-bold">
                Beberapa hari ini rasanya cukup berat ya.
              </p>
              <p className="mt-0.5 text-[#0F2033]/85">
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

      {/* 2. Living Kamar Kindy (Slim Header + Room + Compact Level Bar on Home) */}
      <PetWardrobeWorkspace
        dataTour="pet-card"
        variant="home"
        username={props.user.username}
        initialPetNickname={props.user.petNickname}
        todayMood={todayMood}
        initialPetState={props.petState}
        dailyQuests={props.dailyQuests}
        controlledPetState={petState}
        onPetStateChange={setPetState}
      />

      {/* 3. Kalender Mingguan Gallery Preview (Weekly only + Cek Mood + Direct ke /calendar) */}
      <section
        data-tour="mini-calendar"
        className="duo-card p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <h2 className="font-[family-name:var(--font-fredoka)] text-base font-bold text-[#0F2033] sm:text-lg">
              Kalender Mingguan
            </h2>
            <p className="text-[11px] font-medium text-[#3C5269]">
              Galeri suasana hatimu minggu ini
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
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
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-b-[4px] px-3.5 py-1.5 text-xs font-bold text-[#0F2033] transition-all active:translate-y-[2px] active:border-b-[2px]",
                !todayMoodMeta && "duo-btn-butter"
              )}
            >
              <Smile className="h-3.5 w-3.5" />
              <span>
                {todayMoodMeta
                  ? `Mood: ${todayMoodMeta.label}`
                  : "+ Cek Mood"}
              </span>
            </button>

            <Link
              href="/calendar"
              className="duo-btn-secondary inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold"
            >
              <CalendarIcon className="h-3.5 w-3.5 text-[#006BA0]" />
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
                  backgroundColor: m ? m.badgeBgVar : "#F2F7FB",
                  borderColor: d.isToday
                    ? "#006BA0"
                    : m
                      ? m.softBorderHex
                      : "#DCE6F0",
                  borderBottomWidth: d.isToday ? "4px" : "3px",
                  borderBottomColor: d.isToday
                    ? "#004E75"
                    : m
                      ? m.softLipHex
                      : "#C4D4E4",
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
                className="flex flex-col items-center justify-between rounded-2xl border-2 px-1 py-2.5 transition-colors"
              >
                <div className="text-center leading-tight">
                  <span
                    className={cn(
                      "block font-mono text-[9px] font-bold",
                      d.isToday ? "text-[#006BA0]" : "text-[#3C5269]"
                    )}
                  >
                    {d.isToday ? "Hari ini" : d.weekdayShort}
                  </span>
                  <span
                    className={cn(
                      "mt-0.5 inline-block font-mono text-xs font-extrabold tabular-nums",
                      d.isToday
                        ? "rounded-full bg-[#006BA0] px-1.5 py-0.5 text-[#F8FAFC]"
                        : "text-[#0F2033]"
                    )}
                  >
                    {d.dayNumber}
                  </span>
                </div>

                <div className="mt-1.5 flex h-8 items-center justify-center">
                  {d.mood ? (
                    <MoodPeekMonster
                      mood={d.mood}
                      outlined
                      size={30}
                      className="shrink-0"
                    />
                  ) : (
                    <span className="font-mono text-xs font-bold text-[#3C5269]/55">
                      —
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. 4 Document-Folder Overview Metrics (v4.1 soft same-hue borders & lips) */}
      <section
        data-tour="bento-previews"
        className="grid grid-cols-2 gap-3.5 sm:gap-4 xl:grid-cols-4"
      >
        <DocumentFolderCard
          compact
          variant="soft"
          backHex="#5DA882"
          flapHex="#C6E8D6"
          borderHex="#4D9470"
          lipHex="#367555"
          sheetCount={openTasksCount > 1 ? 3 : openTasksCount === 1 ? 2 : 1}
          href="/task"
          icon={<SquareCheck className="h-3 w-3 text-[#206B47]" />}
        >
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0F2033]/75">
            Tugas Aktif
          </p>
          <p className="mt-0.5 flex items-baseline gap-1.5 text-[#206B47]">
            <span className="font-[family-name:var(--font-titan)] text-xl tabular-nums sm:text-2xl">
              {openTasksCount}
            </span>
            <span className="font-[family-name:var(--font-fredoka)] text-base font-bold sm:text-lg">
              Tugas
            </span>
          </p>
        </DocumentFolderCard>

        <DocumentFolderCard
          compact
          variant="soft"
          backHex="#E8B838"
          flapHex="#FEE88C"
          borderHex="#CFA019"
          lipHex="#A87E00"
          sheetCount={props.focusMinutesToday > 0 ? 3 : 2}
          href="/focus"
          icon={<Timer className="h-3 w-3 text-[#9A5B00]" />}
        >
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0F2033]/75">
            Fokus Hari Ini
          </p>
          <p className="mt-0.5 flex items-baseline gap-1 text-[#0F2033]">
            <span className="font-[family-name:var(--font-titan)] text-xl tabular-nums sm:text-2xl">
              {props.focusMinutesToday}
            </span>
            <span className="font-[family-name:var(--font-fredoka)] text-sm font-bold sm:text-base">
              mnt
            </span>
          </p>
        </DocumentFolderCard>

        <DocumentFolderCard
          compact
          variant="soft"
          backHex="#4BA3D6"
          flapHex="#C6E8F8"
          borderHex="#2E86B8"
          lipHex="#1A6591"
          sheetCount={waterCount >= 4 ? 3 : waterCount >= 1 ? 2 : 1}
          href="/wellness"
          icon={<Droplets className="h-3 w-3 text-[#006BA0]" />}
          trailing={
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                void handleQuickAddWater();
              }}
              aria-label="Tambah 1 gelas air"
              title="+1 Gelas Air"
              className="duo-btn-secondary inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#006BA0]"
            >
              <Plus className="h-4 w-4" />
            </button>
          }
        >
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0F2033]/75">
            Hidrasi
          </p>
          <p className="mt-0.5 font-[family-name:var(--font-titan)] text-xl tabular-nums text-[#006BA0] sm:text-2xl">
            {waterCount}/{props.waterTarget}
          </p>
        </DocumentFolderCard>

        <DocumentFolderCard
          compact
          variant="soft"
          backHex="#E2965F"
          flapHex="#FED6B8"
          borderHex="#C97942"
          lipHex="#A05827"
          sheetCount={3}
          href="/wallet"
          icon={<Wallet className="h-3 w-3 text-[#94471E]" />}
          trailing={
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                void handleToggleWalletPrivacy();
              }}
              aria-label={
                hideWallet
                  ? "Tampilkan nominal saldo"
                  : "Sembunyikan nominal saldo"
              }
              className="duo-btn-secondary inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full"
            >
              {hideWallet ? (
                <EyeOff className="h-3.5 w-3.5" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
            </button>
          }
        >
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0F2033]/75">
            Saldo Total
          </p>
          <p className="mt-0.5 truncate font-mono text-base font-extrabold tabular-nums text-[#0F2033] sm:text-lg">
            {hideWallet
              ? "Rp ••••••"
              : formatRupiah(props.walletSummary.totalBalanceIdr)}
          </p>
        </DocumentFolderCard>
      </section>

      {/* 5. Side-by-Side Preview: Tugas Terbaru + Acara Mendatang */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Left: Tugas Terbaru */}
        <section className="duo-card p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-[family-name:var(--font-fredoka)] text-base font-bold text-[#0F2033]">
              Tugas Terbaru
            </h2>
            <Link
              href="/task"
              className="duo-btn-secondary rounded-full px-3 py-1 text-xs font-bold text-[#006BA0]"
            >
              Kelola Task →
            </Link>
          </div>

          {homeTasks.length === 0 ? (
            <div className="mt-3 rounded-2xl border-2 border-dashed border-[#C4D4E4] bg-[#F3F7FB] p-4 text-center text-xs font-medium text-[#3C5269]">
              Belum ada tugas aktif. Tambah satu hal ringan di halaman Task
              kapan sempat.
            </div>
          ) : (
            <ul className="mt-3 space-y-2">
              {homeTasks.map((task, i) => {
                const done = task.status === "done";
                const rowStyles = [
                  { bg: "#E4F5FE", border: "#4BA3D6", lip: "#2E86B8" },
                  { bg: "#FEE88C", border: "#CFA019", lip: "#A87E00" },
                  { bg: "#C6E8D6", border: "#5DA882", lip: "#3D8561" },
                ][i % 3];
                return (
                  <li
                    key={task.id}
                    style={{
                      backgroundColor: done ? "#EBF1F6" : rowStyles.bg,
                      borderColor: done ? "#C4D4E4" : rowStyles.border,
                      borderBottomColor: done ? "#9EB2C7" : rowStyles.lip,
                    }}
                    className="flex items-center justify-between gap-2.5 rounded-full border-2 border-b-[3px] px-3.5 py-2 text-xs font-bold text-[#0F2033]"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        !done && void handleQuickCompleteTask(task.id)
                      }
                      aria-label={`Selesaikan ${task.title}`}
                      className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left"
                    >
                      <span
                        className={cn(
                          "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2",
                          done
                            ? "border-[#004E75] bg-[#006BA0] text-[#FCFEFF]"
                            : "border-[#7A94AC] bg-[#FCFEFF]"
                        )}
                      >
                        {done && <Check className="h-3 w-3" />}
                      </span>
                      <span
                        className={cn(
                          "truncate",
                          done && "line-through opacity-60"
                        )}
                      >
                        {task.title}
                      </span>
                    </button>
                    {task.dueDate && (
                      <span className="shrink-0 font-mono text-[10px] font-bold tabular-nums text-[#0F2033]/75">
                        {task.dueDate.slice(5)}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Right: Acara Mendatang */}
        <section className="duo-card p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-[family-name:var(--font-fredoka)] text-base font-bold text-[#0F2033]">
              Acara Mendatang
            </h2>
            <Link
              href="/calendar"
              className="duo-btn-secondary rounded-full px-3 py-1 text-xs font-bold text-[#006BA0]"
            >
              Semua Acara →
            </Link>
          </div>

          {props.upcomingEvents.length === 0 ? (
            <div className="mt-3 rounded-2xl border-2 border-dashed border-[#C4D4E4] bg-[#F3F7FB] p-4 text-center text-xs font-medium text-[#3C5269]">
              Belum ada acara terjadwal dalam waktu dekat. Ketuk jam di
              Kalender untuk menambahkan agenda baru.
            </div>
          ) : (
            <ul className="mt-3 space-y-2">
              {props.upcomingEvents.map((ev, idx) => {
                const evStyle = [
                  { bg: "#FED6B8", border: "#D4844A", lip: "#A85B26" },
                  { bg: "#C6E8D6", border: "#5DA882", lip: "#3D8561" },
                  { bg: "#FEE88C", border: "#CFA019", lip: "#A87E00" },
                ][idx % 3];
                return (
                  <li key={ev.id}>
                    <Link
                      href="/calendar"
                      style={{
                        backgroundColor: evStyle.bg,
                        borderColor: evStyle.border,
                        borderBottomColor: evStyle.lip,
                      }}
                      className="flex items-center justify-between gap-3 rounded-2xl border-2 border-b-[3px] px-3.5 py-2.5 text-xs font-bold text-[#0F2033] transition-all hover:brightness-[0.98] active:translate-y-[1px]"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          style={{ borderColor: evStyle.border }}
                          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-[1.5px] bg-[#FCFEFF]"
                        >
                          <Clock className="h-3.5 w-3.5 text-[#006BA0]" />
                        </span>
                        <span className="truncate">{ev.title}</span>
                      </div>
                      <span
                        style={{ borderColor: evStyle.border }}
                        className="shrink-0 rounded-full border bg-[#FCFEFF] px-2.5 py-0.5 font-mono text-[10px] font-bold tabular-nums text-[#0F2033]"
                      >
                        {ev.localDate.slice(5)} ·{" "}
                        {ev.isAllDay ? "Seharian" : ev.startTime}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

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
