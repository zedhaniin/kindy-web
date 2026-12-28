"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Calendar as CalendarIcon,
  Check,
  CheckCircle2,
  Cookie,
  CupSoda,
  Droplets,
  Eye,
  EyeOff,
  HeartHandshake,
  ListChecks,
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
import { MoodPeekMonster } from "@/components/mascot/MoodPeekMonster";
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

export function HomeDashboard(props: HomeDashboardProps) {
  const router = useRouter();
  const [todayMood, setTodayMood] = useState<MoodType | null>(props.todayMood);
  const [affirmation, setAffirmation] = useState(props.affirmation);
  const [petState, setPetState] = useState<PetStreakState>(props.petState);

  // Automatic 1x Check-in modal when no mood logged yet today
  const [checkInOpen, setCheckInOpen] = useState(props.todayMood === null);
  const [tourOpen, setTourOpen] = useState(
    !props.user.hasSeenTour && props.todayMood !== null
  );
  const [breathingOpen, setBreathingOpen] = useState(false);

  const [calendarView, setCalendarView] = useState<"day" | "week" | "month">(
    "week"
  );
  const [hideWallet, setHideWallet] = useState(props.user.hideWalletAmounts);
  const [waterCount, setWaterCount] = useState(props.waterTodayCount);
  const [homeTasks, setHomeTasks] = useState(props.todayTasks);

  const visibleCalendarDays =
    calendarView === "day"
      ? props.calendarDays.slice(-1)
      : calendarView === "week"
        ? props.calendarDays.slice(-7)
        : props.calendarDays;

  const completedQuestsCount = props.dailyQuests.filter(
    (q) => q.completed
  ).length;
  const openTasksCount = homeTasks.filter((t) => t.status === "todo").length;

  function handleCheckInDone(payload: CheckInCompletedPayload) {
    setTodayMood(payload.mood);
    setAffirmation(payload.affirmation);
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
      if (data.affirmation?.message) {
        setAffirmation(data.affirmation);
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
      }
      if (data.streak?.currentStreak !== undefined) {
        setPetState((prev) => ({
          ...prev,
          currentStreak: data.streak.currentStreak,
        }));
      }
      router.refresh();
    }
  }

  const initialLetter =
    props.user.fullName.trim().charAt(0).toUpperCase() || "K";

  return (
    <div className="space-y-6">
      {/* Top Greeting Header */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          {props.user.avatarUrl ? (
            <Image
              src={props.user.avatarUrl}
              alt={props.user.fullName}
              width={48}
              height={48}
              className="h-12 w-12 shrink-0 rounded-full border-2 border-[#0F2033] object-cover shadow-[0_3px_0_#0F2033]"
            />
          ) : (
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[#0F2033] bg-[#FEE88C] font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#0F2033] shadow-[0_3px_0_#0F2033]">
              {initialLetter}
            </div>
          )}
          <div className="min-w-0">
            <h1 className="font-[family-name:var(--font-fredoka)] text-xl font-bold leading-tight text-[#0F2033] sm:text-2xl">
              {props.greeting}
            </h1>
            <p className="truncate font-mono text-xs font-semibold text-[#3C5269]">
              @{props.user.username} · Pelan-pelan aja hari ini
            </p>
          </div>
        </div>
      </header>

      {/* Interactive Pet Streak Stage (3D Pet + Feed + Drag/Drop Accessories + Level/Freeze) */}
      <PetStreakStage
        petNickname={props.user.petNickname}
        todayMood={todayMood}
        affirmationMessage={affirmation.message}
        petState={petState}
        onPetStateChange={setPetState}
        onOpenCheckIn={() => setCheckInOpen(true)}
        onOpenBreathing={() => setBreathingOpen(true)}
      />

      {/* Non-diagnostic Gentle Reminder after >= 4 heavy consecutive days */}
      {props.showHeavyMoodReminder && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border-2 border-[#0F2033] bg-[#C6E8D6] px-5 py-4 text-[#0F2033] shadow-[0_4px_0_#0F2033]">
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
            className="bento-interactive cursor-pointer rounded-full bg-[#F8FAFC] px-4 py-2 text-xs font-bold text-[#0F2033]"
          >
            Napas Sebentar
          </button>
        </div>
      )}

      {/* 5 Daily Quests Card */}
      <section
        data-tour="header-actions"
        className="rounded-[28px] border-2 border-[#0F2033] bg-[#F8FAFC] p-5 shadow-[0_5px_0_#0F2033] sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border-2 border-[#0F2033] bg-[#FEE88C]">
              <ListChecks className="h-4 w-4 text-[#0F2033]" />
            </span>
            <div>
              <h2 className="font-[family-name:var(--font-fredoka)] text-base font-bold text-[#0F2033] sm:text-lg">
                Misi Harian {props.user.petNickname}
              </h2>
              <p className="text-[11px] font-medium text-[#3C5269]">
                5 misi acak tiap hari buat XP &amp; bekal makanan/minuman pet
              </p>
            </div>
          </div>

          <span className="rounded-full border-[1.5px] border-[#0F2033] bg-[#C6E8D6] px-3 py-1 font-mono text-xs font-bold tabular-nums text-[#206B47]">
            {completedQuestsCount}/5 kelar
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {props.dailyQuests.map((quest) => {
            const pct = Math.min(
              100,
              Math.round((quest.progress / Math.max(1, quest.target)) * 100)
            );
            return (
              <div
                key={quest.id}
                className={cn(
                  "flex flex-col justify-between rounded-2xl border-2 border-[#0F2033] p-3.5 transition-colors",
                  quest.completed ? "bg-[#C6E8D6]" : "bg-[#FBF7F0]"
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="rounded-full border border-[#0F2033] bg-[#FEE88C] px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums text-[#0F2033]">
                      +{quest.xpReward} XP
                    </span>
                    {quest.rewardItem && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#0F2033] bg-[#F8FAFC] px-2 py-0.5 text-[10px] font-bold text-[#0F2033]">
                        {quest.rewardItem === "food" ? (
                          <Cookie className="h-2.5 w-2.5 text-[#94471E]" />
                        ) : (
                          <CupSoda className="h-2.5 w-2.5 text-[#006BA0]" />
                        )}
                        <span>+1</span>
                      </span>
                    )}
                  </div>

                  <p className="mt-2.5 text-xs font-bold leading-snug text-[#0F2033]">
                    {quest.title}
                  </p>
                </div>

                <div className="mt-3">
                  <div className="flex items-center justify-between font-mono text-[10px] font-bold tabular-nums text-[#3C5269]">
                    <span>
                      {quest.progress}/{quest.target}
                    </span>
                    {quest.completed && (
                      <span className="inline-flex items-center gap-0.5 text-[#206B47]">
                        <CheckCircle2 className="h-3 w-3" />
                        Kelar
                      </span>
                    )}
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full border border-[#0F2033] bg-[#F8FAFC]">
                    <div
                      style={{ width: `${pct}%` }}
                      className={cn(
                        "h-full rounded-full transition-all duration-300",
                        quest.completed ? "bg-[#206B47]" : "bg-[#006BA0]"
                      )}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4 Document-Folder Overview Metrics */}
      <section
        data-tour="bento-previews"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <DocumentFolderCard
          compact
          backHex="#206B47"
          flapHex="#C6E8D6"
          href="/task"
          icon={<SquareCheck className="h-3.5 w-3.5 text-[#206B47]" />}
        >
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0F2033]/75">
            Tugas Aktif
          </p>
          <p className="mt-0.5 font-[family-name:var(--font-titan)] text-2xl tabular-nums text-[#206B47]">
            {openTasksCount} Tugas
          </p>
        </DocumentFolderCard>

        <DocumentFolderCard
          compact
          backHex="#D99B00"
          flapHex="#FEE88C"
          href="/focus"
          icon={<Timer className="h-3.5 w-3.5 text-[#B45309]" />}
        >
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0F2033]/75">
            Fokus Hari Ini
          </p>
          <p className="mt-0.5 font-[family-name:var(--font-titan)] text-2xl tabular-nums text-[#0F2033]">
            {props.focusMinutesToday} mnt
          </p>
        </DocumentFolderCard>

        <DocumentFolderCard
          compact
          backHex="#006BA0"
          flapHex="#C6E8F8"
          href="/wellness"
          icon={<Droplets className="h-3.5 w-3.5 text-[#006BA0]" />}
        >
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0F2033]/75">
            Hidrasi
          </p>
          <p className="mt-0.5 font-[family-name:var(--font-titan)] text-2xl tabular-nums text-[#006BA0]">
            {waterCount}/{props.waterTarget} gls
          </p>
        </DocumentFolderCard>

        <DocumentFolderCard
          compact
          backHex="#94471E"
          flapHex="#FED6B8"
          href="/wallet"
          icon={<Wallet className="h-3.5 w-3.5 text-[#94471E]" />}
        >
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0F2033]/75">
            Saldo Total
          </p>
          <p className="mt-0.5 truncate font-mono text-lg font-extrabold tabular-nums text-[#0F2033]">
            {hideWallet
              ? "Rp ••••••"
              : formatRupiah(props.walletSummary.totalBalanceIdr)}
          </p>
        </DocumentFolderCard>
      </section>

      {/* Bottom 2-Column Workspace: Today's Tasks + Mood Calendar (Color Boxes + Monster Face) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Today's Quick Tasks & Water Shortcut */}
        <section className="flex flex-col justify-between rounded-[28px] border-2 border-[#0F2033] bg-[#F8FAFC] p-5 shadow-[0_5px_0_#0F2033] lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-[family-name:var(--font-fredoka)] text-base font-bold text-[#0F2033]">
                Langkah Hari Ini
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleQuickAddWater()}
                  className="bento-interactive cursor-pointer rounded-full bg-[#C6E8F8] px-3 py-1 text-[11px] font-bold text-[#0F2033]"
                >
                  +1 Gelas
                </button>
                <Link
                  href="/task"
                  className="text-xs font-bold text-[#006BA0] hover:underline"
                >
                  Task →
                </Link>
              </div>
            </div>

            {homeTasks.length === 0 ? (
              <div className="mt-4 rounded-2xl border-2 border-dashed border-[#0F2033]/25 bg-[#FBF7F0] p-4 text-center text-xs font-medium text-[#3C5269]">
                Belum ada tugas aktif. Tambah satu hal ringan di halaman Task
                kapan sempat.
              </div>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {homeTasks.map((task, i) => {
                  const done = task.status === "done";
                  const rowBgs = ["#C6E8F8", "#FEE88C", "#C6E8D6"];
                  return (
                    <li
                      key={task.id}
                      style={{
                        backgroundColor: done ? "#E4ECF4" : rowBgs[i % 3],
                      }}
                      className="flex items-center justify-between gap-2.5 rounded-full border-2 border-[#0F2033] px-3.5 py-2.5 text-xs font-bold text-[#0F2033]"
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
                            "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#0F2033]",
                            done
                              ? "bg-[#0F2033] text-[#FEE88C]"
                              : "bg-[#F8FAFC]"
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
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between border-t-2 border-[#0F2033]/10 pt-3 text-xs">
            <span className="font-medium text-[#3C5269]">
              Samarkan nominal Wallet
            </span>
            <button
              type="button"
              onClick={() => void handleToggleWalletPrivacy()}
              aria-label={
                hideWallet
                  ? "Tampilkan nominal saldo"
                  : "Sembunyikan nominal saldo"
              }
              className="bento-interactive inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#FBF7F0] px-3 py-1 text-[11px] font-bold text-[#0F2033]"
            >
              {hideWallet ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  <span>Disembunyikan</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  <span>Tampil</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* Right: Mini Mood Calendar (Color-coded rounded boxes + 2D Monster Expressions) */}
        <section
          data-tour="mini-calendar"
          className="rounded-[28px] border-2 border-[#0F2033] bg-[#F8FAFC] p-5 shadow-[0_5px_0_#0F2033] lg:col-span-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-[family-name:var(--font-fredoka)] text-base font-bold text-[#0F2033]">
                Kalender Mood
              </h2>
              <div className="inline-flex rounded-full border-2 border-[#0F2033] bg-[#E4ECF4] p-0.5 text-[11px] font-bold">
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
                      "cursor-pointer rounded-full px-3 py-1 transition-all",
                      calendarView === tab.id
                        ? "border border-[#0F2033] bg-[#FEE88C] text-[#0F2033]"
                        : "text-[#3C5269] hover:text-[#0F2033]"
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
              className="bento-interactive inline-flex items-center gap-1.5 rounded-full bg-[#C6E8F8] px-3.5 py-1.5 text-xs font-bold text-[#0F2033]"
            >
              <CalendarIcon className="h-3.5 w-3.5" />
              <span>Buka Kalender</span>
            </Link>
          </div>

          <div
            className={cn(
              "mt-4 grid gap-2",
              calendarView === "day" ? "grid-cols-1" : "grid-cols-7"
            )}
          >
            {visibleCalendarDays.map((d) => {
              const m = d.mood ? MOOD_MAP[d.mood] : null;
              return (
                <div
                  key={d.dateKey}
                  style={{
                    backgroundColor: m ? m.badgeBgVar : "#E4ECF4",
                  }}
                  title={
                    m
                      ? `${d.dateKey}: ${m.label}`
                      : `${d.dateKey}: Belum diisi`
                  }
                  aria-label={
                    m ? `${d.dateKey}: Mood ${m.label}` : `${d.dateKey}: Kosong`
                  }
                  className={cn(
                    "flex flex-col items-center justify-between rounded-2xl border-2 px-1 py-2 transition-transform",
                    d.isToday
                      ? "border-[#0F2033] ring-2 ring-[#006BA0] shadow-[0_3px_0_#0F2033]"
                      : m
                        ? "border-[#0F2033]"
                        : "border-[#0F2033]/20"
                  )}
                >
                  <div className="text-center leading-tight">
                    <span className="block font-mono text-[9px] font-bold text-[#3C5269]">
                      {d.weekdayShort}
                    </span>
                    <span className="font-mono text-xs font-extrabold tabular-nums text-[#0F2033]">
                      {d.dayNumber}
                    </span>
                  </div>

                  <div className="mt-1 flex h-7 items-center justify-center">
                    {d.mood ? (
                      <MoodPeekMonster
                        mood={d.mood}
                        outlined
                        size={28}
                        className="shrink-0"
                      />
                    ) : (
                      <span className="font-mono text-xs font-bold text-[#3C5269]/60">
                        —
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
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
