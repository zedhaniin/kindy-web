"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CloudRain,
  Droplets,
  Eye,
  EyeOff,
  Flame,
  Meh,
  NotebookPen,
  Pause,
  Pin,
  Play,
  Plus,
  RotateCcw,
  Smile,
  Sparkles,
  Timer,
  Wallet,
  Wind,
  Zap,
} from "lucide-react";
import type {
  LandingHabitItem,
  LandingTaskItem,
} from "@/components/landing/LandingClientExperience";
import { KindySpeechBubble } from "@/components/mascot/KindySpeechBubble";
import { MoodPeekMonster } from "@/components/mascot/MoodPeekMonster";
import { SwipeNoteRow } from "@/components/notes/SwipeNoteRow";
import { SpendingRingCard } from "@/components/wallet/SpendingRingCard";
import { ActivityRingsCard } from "@/components/wellness/ActivityRingsCard";
import { WaterBottleGraphic } from "@/components/wellness/WaterBottleGraphic";
import type { MoodType } from "@/db/schema";
import { MOOD_LIST, MOOD_MAP } from "@/lib/moods";
import { cn } from "@/lib/utils";

const MOOD_ICONS: Record<MoodType, typeof Smile> = {
  happy: Smile,
  calm: Wind,
  energized: Zap,
  neutral: Meh,
  sad: CloudRain,
  anxious: Sparkles,
  angry: Flame,
};

const MOOD_SHORT_LABEL: Record<MoodType, string> = {
  happy: "Bahagia",
  calm: "Tenang",
  energized: "Semangat",
  neutral: "Biasa",
  sad: "Sedih",
  anxious: "Cemas",
  angry: "Marah",
};

const SLIDE_META = [
  {
    key: "habit",
    tag: "01 · Habit",
    previewStat: "4 habit harian",
    headline: "PANTAU HABIT HARIAN",
    teaser: "Centang kebiasaan harian sesuai ritmemu.",
    cardBg: "bg-[#FED6B8] text-[#0F2033]",
    chipBg: "bg-[#FEE88C] text-[#0F2033]",
    icon: Check,
  },
  {
    key: "water",
    tag: "02 · Hidrasi",
    previewStat: "Target 8 gelas",
    headline: "JAGA HIDRASI TUBUHMU",
    teaser: "Pantau gelas air harian pakai botol interaktif.",
    cardBg: "bg-[#C6E8F8] text-[#0F2033]",
    chipBg: "bg-[#006BA0] text-[#F8FAFC]",
    icon: Droplets,
  },
  {
    key: "mood",
    tag: "03 · Mood",
    previewStat: "7 ekspresi jujur",
    headline: "CEK MOOD PAKAI SLIDER",
    teaser: "Geser slider 7 emosi bareng Kindy.",
    cardBg: "bg-[#FEE88C] text-[#0F2033]",
    chipBg: "bg-[#0F2033] text-[#FEE88C]",
    icon: Smile,
  },
  {
    key: "focus",
    tag: "04 · Fokus",
    previewStat: "15:00 tenang",
    headline: "FOKUS TANPA DISTRAKSI",
    teaser: "Timer belajar ringan dengan progress ring.",
    cardBg: "bg-[#FEE88C] text-[#0F2033]",
    chipBg: "bg-[#006BA0] text-[#F8FAFC]",
    icon: Timer,
  },
  {
    key: "task",
    tag: "05 · Jadwal",
    previewStat: "Bebas tanda merah",
    headline: "ATUR JADWAL & TASK",
    teaser: "Kelola tugas harian tanpa warning merah.",
    cardBg: "bg-[#C6E8D6] text-[#0F2033]",
    chipBg: "bg-[#0F2033] text-[#C6E8D6]",
    icon: CalendarDays,
  },
  {
    key: "notes",
    tag: "06 · Catatan",
    previewStat: "Privat tanpa AI",
    headline: "TULIS CATATAN BEBAS",
    teaser: "Ruang tulis privat tanpa AI & timeline.",
    cardBg: "bg-[#FED6B8] text-[#0F2033]",
    chipBg: "bg-[#F8FAFC] text-[#0F2033]",
    icon: NotebookPen,
  },
  {
    key: "wallet",
    tag: "07 · Wallet",
    previewStat: "3 kantong rapi",
    headline: "KELOLA WALLET PRIBADI",
    teaser: "Pisahkan kantong utama, darurat, & hobi.",
    cardBg: "bg-[#0F2033] text-[#F8FAFC]",
    chipBg: "bg-[#FEE88C] text-[#0F2033]",
    icon: Wallet,
  },
] as const;

function getCircularOffset(index: number, active: number, total: number): number {
  let diff = index - active;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

const TASK_DAYS = [
  { label: "Kam", date: "24" },
  { label: "Jum", date: "25" },
  { label: "Sab", date: "26" },
  { label: "Min", date: "27" },
  { label: "Sen", date: "28" },
  { label: "Sel", date: "29" },
];

const FOCUS_CATEGORIES = ["Belajar", "Baca", "Santai"] as const;

function formatMiniClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function formatRupiah(amount: number): string {
  return `Rp ${amount.toLocaleString("id-ID")}`;
}

const INITIAL_DEMO_NOTES = [
  {
    id: "n1",
    title: "Evaluasi kuliah hari ini",
    preview: "Lumayan padat, tapi sempet nyicil tugas 15 menit & minum cukup.",
    pinned: true,
    tag: "Kuliah",
  },
  {
    id: "n2",
    title: "Ide hadiah ulang tahun adik",
    preview: "Cek buku gambar atau pensil warna yang kemarin dia suka.",
    pinned: false,
    tag: "Ide",
  },
  {
    id: "n3",
    title: "Hal kecil yang bikin seneng",
    preview: "Langit sore cerah pas pulang dan es teh manis hangat.",
    pinned: false,
    tag: "Harian",
  },
];

export interface LandingFeatureBentoProps {
  activeSlide: number;
  onChangeSlide: (slide: number) => void;
  sharedMood: MoodType;
  habits: LandingHabitItem[];
  waterGlasses: number;
  tasks: LandingTaskItem[];
  focusSec: number;
  focusRunning: boolean;
  onSelectMood: (mood: MoodType) => void;
  onToggleHabit: (id: string) => void;
  onAdjustWater: (delta: number) => void;
  onToggleTask: (id: string) => void;
  onToggleFocus: () => void;
  onResetFocus: () => void;
}

export function LandingFeatureBento({
  activeSlide,
  onChangeSlide,
  sharedMood,
  habits,
  waterGlasses,
  tasks,
  focusSec,
  focusRunning,
  onSelectMood,
  onToggleHabit,
  onAdjustWater,
  onToggleTask,
  onToggleFocus,
  onResetFocus,
}: LandingFeatureBentoProps) {
  const shouldReduceMotion = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const liquidFilterId = `kindy-liquid-sheen-${uid}`;

  const [liquidPulse, setLiquidPulse] = useState<{
    key: number;
    dir: -1 | 1;
  }>({ key: 0, dir: 1 });
  const [selectedDay, setSelectedDay] = useState("27");
  const [focusCat, setFocusCat] =
    useState<(typeof FOCUS_CATEGORIES)[number]>("Belajar");
  const [demoNotes, setDemoNotes] = useState(INITIAL_DEMO_NOTES);
  const [quickNoteInput, setQuickNoteInput] = useState("");
  const [hideNotePreview, setHideNotePreview] = useState(false);

  // Wallet interactive transfer demo
  const [saldoUtama, setSaldoUtama] = useState(245000);
  const [danaDarurat, setDanaDarurat] = useState(600000);
  const [tabunganHobi, setTabunganHobi] = useState(135000);
  const [hideWallet, setHideWallet] = useState(false);
  const [walletTransferred, setWalletTransferred] = useState(false);

  const habitDone = habits.filter((h) => h.done).length;
  const waterPct = Math.round((waterGlasses / 8) * 100);
  const taskDone = tasks.filter((t) => t.done).length;
  const focusRatio = 1 - focusSec / (15 * 60);

  const moodIndex = Math.max(
    0,
    MOOD_LIST.findIndex((m) => m.key === sharedMood)
  );
  const activeMoodMeta = MOOD_MAP[sharedMood];

  // Layered circular clip-path ripples (keeps previous expanding waves alive so fast scrubbing never flashes)
  const [moodRipples, setMoodRipples] = useState<
    { id: number; bg: string; originX: number }[]
  >(() => [
    {
      id: 0,
      bg: activeMoodMeta.badgeBgVar,
      originX: 16,
    },
  ]);

  function handlePickMood(mKey: MoodType, idx: number) {
    if (mKey === sharedMood) return;
    const originX = Math.round(12 + (idx / 6) * 76);
    setMoodRipples((curr) => [
      ...curr.slice(-4),
      {
        id: (curr[curr.length - 1]?.id ?? 0) + 1,
        bg: MOOD_MAP[mKey].badgeBgVar,
        originX,
      },
    ]);
    onSelectMood(mKey);
  }

  const totalWallet = saldoUtama + danaDarurat + tabunganHobi;

  function handleSisihkanDarurat() {
    if (saldoUtama < 20000) return;
    setSaldoUtama((v) => v - 20000);
    setDanaDarurat((v) => v + 20000);
    setWalletTransferred(true);
  }

  function handleResetWallet() {
    setSaldoUtama(245000);
    setDanaDarurat(600000);
    setTabunganHobi(135000);
    setWalletTransferred(false);
  }

  function handleAddQuickNote(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = quickNoteInput.trim();
    if (!trimmed) return;
    setDemoNotes((prev) => [
      {
        id: `n-${Date.now()}`,
        title: trimmed,
        preview: "Catatan cepat pribadi—bisa digeser untuk sematkan atau hapus.",
        pinned: false,
        tag: "Baru",
      },
      ...prev.slice(0, 2),
    ]);
    setQuickNoteInput("");
  }

  function goToSlide(nextIdx: number, dir: -1 | 1 = 1) {
    setLiquidPulse((p) => ({ key: p.key + 1, dir }));
    onChangeSlide(nextIdx);
  }

  function prevSlide() {
    goToSlide((activeSlide - 1 + SLIDE_META.length) % SLIDE_META.length, -1);
  }

  function nextSlide() {
    goToSlide((activeSlide + 1) % SLIDE_META.length, 1);
  }

  const currentMeta = SLIDE_META[activeSlide] ?? SLIDE_META[0];
  const ActiveMoodIcon = MOOD_ICONS[sharedMood];

  return (
    <section
      id="carousel-fitur"
      className="scroll-mt-20 relative overflow-hidden bg-[#006BA0] pt-16 pb-20 text-[#F8FAFC] sm:pt-20 sm:pb-24"
    >
      {/* Hidden SVG Liquid Distortion Filter for Liquid-Drag Button Transition Sheen */}
      <svg aria-hidden="true" className="pointer-events-none absolute h-0 w-0">
        <defs>
          <filter id={liquidFilterId}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.018 0.055"
              numOctaves="2"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="26"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <div data-gsap-carousel-head className="text-center">
          <h2 className="font-[family-name:var(--font-titan)] text-3xl leading-[1.04] tracking-tight text-[#FEE88C] sm:text-5xl">
            BARENG KINDY, KAMU BISA:
          </h2>

          {/* Dynamic Active Feature Title at the Top (Option A) */}
          <div className="mt-3 flex min-h-[38px] items-center justify-center">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={currentMeta.key}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="inline-flex items-center gap-2 rounded-full border-2 border-[#0F2033] bg-[#F8FAFC] px-4 py-1.5 text-[#0F2033] shadow-[0_3px_0_#0F2033]"
              >
                <span className="rounded-full bg-[#FEE88C] px-2 py-0.5 font-mono text-[11px] font-extrabold tabular-nums text-[#0F2033]">
                  {String(activeSlide + 1).padStart(2, "0")}/07
                </span>
                <span className="font-[family-name:var(--font-titan)] text-sm tracking-wide sm:text-base">
                  {currentMeta.headline}
                </span>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Cover-Flow Liquid Carousel Deck (Button-Driven Only, Side Arrows Flanking Active Card) */}
        <div
          data-gsap-carousel-stage
          className="relative mt-6 flex items-center justify-center"
        >
          <div className="relative h-[450px] w-full max-w-[490px] sm:h-[472px]">
            {/* Left Side Arrow */}
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Slide fitur sebelumnya"
              className="hidden sm:inline-flex absolute top-1/2 -left-6 z-40 h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-2 border-[#0F2033] bg-[#FCFEFF] text-[#0F2033] shadow-[0_4px_0_#0F2033] transition-transform hover:-translate-y-[calc(50%+2px)] active:translate-y-[calc(-50%+1px)] md:-left-14 lg:-left-16"
            >
              <ArrowLeft aria-hidden="true" className="h-5 w-5" />
            </button>

            {/* Right Side Arrow */}
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Slide fitur berikutnya"
              className="hidden sm:inline-flex absolute top-1/2 -right-6 z-40 h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-2 border-[#0F2033] bg-[#FCFEFF] text-[#0F2033] shadow-[0_4px_0_#0F2033] transition-transform hover:-translate-y-[calc(50%+2px)] active:translate-y-[calc(-50%+1px)] md:-right-14 lg:-right-16"
            >
              <ArrowRight aria-hidden="true" className="h-5 w-5" />
            </button>

            {SLIDE_META.map((slideMeta, idx) => {
              const offset = getCircularOffset(idx, activeSlide, SLIDE_META.length);
              const absOffset = Math.abs(offset);
              const isActive = offset === 0;
              const SlideIcon = slideMeta.icon;

              const targetX =
                offset === 0
                  ? "0%"
                  : offset === -1
                    ? "-96%"
                    : offset === 1
                      ? "96%"
                      : offset === -2
                        ? "-178%"
                        : offset === 2
                          ? "178%"
                          : offset < 0
                            ? "-230%"
                            : "230%";

              const targetScale =
                isActive ? 1 : absOffset === 1 ? 0.86 : absOffset === 2 ? 0.74 : 0.64;
              const targetOpacity =
                isActive ? 1 : absOffset === 1 ? 0.82 : absOffset === 2 ? 0.36 : 0;
              const targetRotate =
                isActive ? 0 : offset < 0 ? -3.5 : 3.5;
              const zIndex = isActive ? 30 : absOffset === 1 ? 20 : absOffset === 2 ? 10 : 0;

              return (
                <motion.div
                  key={slideMeta.key}
                  initial={false}
                  animate={{
                    x: targetX,
                    scale: targetScale,
                    opacity: targetOpacity,
                    rotate: shouldReduceMotion ? 0 : targetRotate,
                    skewX:
                      shouldReduceMotion || !isActive || liquidPulse.key === 0
                        ? 0
                        : [liquidPulse.dir * -2.8, liquidPulse.dir * 0.8, 0],
                  }}
                  transition={
                    shouldReduceMotion
                      ? { duration: 0.15 }
                      : { type: "spring", stiffness: 245, damping: 24 }
                  }
                  style={{ zIndex }}
                  className={cn(
                    "absolute inset-0",
                    absOffset >= 3 && "pointer-events-none"
                  )}
                >
                  {!isActive ? (
                    <button
                      type="button"
                      tabIndex={absOffset <= 1 ? 0 : -1}
                      aria-hidden={absOffset > 1}
                      onClick={() =>
                        goToSlide(idx, offset < 0 ? -1 : 1)
                      }
                      aria-label={`Buka fitur ${slideMeta.headline}`}
                      className={cn(
                        "max-sm:invisible flex h-full w-full cursor-pointer flex-col justify-between rounded-[36px] border-2 p-6 text-left shadow-[0_18px_40px_-14px_rgba(15,32,51,0.36)] transition-transform hover:scale-[1.015]",
                        slideMeta.key === "wallet"
                          ? "border-[#6E97B8]"
                          : "border-[#0F2033]",
                        slideMeta.cardBg
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            "rounded-full border border-[#0F2033] px-3 py-1 font-mono text-[11px] font-bold",
                            slideMeta.chipBg
                          )}
                        >
                          {slideMeta.tag}
                        </span>
                        <span className="rounded-full border border-current/25 px-2.5 py-0.5 font-mono text-[10px] font-bold opacity-80">
                          {slideMeta.previewStat}
                        </span>
                      </div>

                      <div className="my-auto flex flex-col items-center rounded-3xl border-[1.5px] border-current/15 bg-[#0F2033]/[0.04] px-5 py-7 text-center">
                        <span
                          className={cn(
                            "mb-4 inline-flex h-16 w-16 items-center justify-center rounded-3xl border-2 border-[#0F2033] shadow-[0_4px_0_#0F2033]",
                            slideMeta.chipBg
                          )}
                        >
                          <SlideIcon aria-hidden="true" className="h-7 w-7" />
                        </span>
                        <h3 className="font-[family-name:var(--font-titan)] text-2xl leading-tight">
                          {slideMeta.headline}
                        </h3>
                        <p className="mt-2 max-w-[26ch] text-xs font-semibold opacity-80">
                          {slideMeta.teaser}
                        </p>
                      </div>

                      <span className="mx-auto inline-flex items-center gap-1 rounded-full border border-[#0F2033] bg-[#F8FAFC] px-4 py-1.5 text-xs font-bold text-[#0F2033] shadow-[0_2px_0_#0F2033]">
                        Klik untuk coba →
                      </span>
                    </button>
                  ) : (
                    <div
                      style={
                        activeSlide === 2
                          ? {
                              backgroundColor:
                                moodRipples[0]?.bg ?? activeMoodMeta.badgeBgVar,
                            }
                          : undefined
                      }
                      className={cn(
                        "relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[36px] border-2 p-5 shadow-[0_22px_50px_-14px_rgba(15,32,51,0.45)] transition-colors duration-500 sm:p-6",
                        activeSlide === 6 ? "border-[#6E97B8]" : "border-[#0F2033]",
                        activeSlide === 2 ? "text-[#0F2033]" : slideMeta.cardBg
                      )}
                    >
                      {/* Liquid-Drag Fluid Dispersion Sheen on Button Transition */}
                      {!shouldReduceMotion && liquidPulse.key > 0 && (
                        <motion.div
                          key={`liquid-sheen-${liquidPulse.key}`}
                          aria-hidden="true"
                          initial={{
                            x: liquidPulse.dir > 0 ? "-115%" : "115%",
                            opacity: 0.75,
                          }}
                          animate={{
                            x: liquidPulse.dir > 0 ? "135%" : "-135%",
                            opacity: 0,
                          }}
                          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                          style={{ filter: `url(#${liquidFilterId})` }}
                          className="pointer-events-none absolute -inset-y-8 left-0 z-30 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[#F8FAFC]/45 to-transparent"
                        />
                      )}

                      {/* Curated Top Card Bar */}
                      <div className="relative z-10 mb-2 flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            "rounded-full border border-[#0F2033] px-3 py-0.5 font-mono text-[10.5px] font-bold",
                            slideMeta.chipBg
                          )}
                        >
                          {slideMeta.tag}
                        </span>
                        <span
                          className={cn(
                            "font-mono text-[10.5px] font-bold tabular-nums opacity-75",
                            activeSlide === 6 ? "text-[#C6E8F8]" : "text-[#0F2033]"
                          )}
                        >
                          {String(idx + 1).padStart(2, "0")} / 07
                        </span>
                      </div>

                      {/* Layered Smooth Circular Ripple Background (Magic UI animated-theme-toggler effect) */}
                      {activeSlide === 2 &&
                        moodRipples.map((r) => (
                          <motion.div
                            key={`ripple-${r.id}`}
                            aria-hidden="true"
                            initial={
                              shouldReduceMotion || r.id === 0
                                ? false
                                : { clipPath: `circle(0% at ${r.originX}% 80%)` }
                            }
                            animate={{
                              clipPath: `circle(155% at ${r.originX}% 80%)`,
                            }}
                            transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1] }}
                            style={{ backgroundColor: r.bg }}
                            className="pointer-events-none absolute inset-0 z-0"
                          />
                        ))}
                      {/* 0: Habit + Apple Activity Rings */}
                      {activeSlide === 0 && (
                        <div className="flex flex-1 flex-col justify-between space-y-3">
                          <ActivityRingsCard
                            compact
                            rings={[
                              {
                                id: "habit",
                                label: "Habit Harian",
                                current: habitDone,
                                target: habits.length,
                                unit: "habit",
                                color: "#D97706",
                                colorEnd: "#FCD34D",
                                bgTint: "#FEE88C",
                              },
                              {
                                id: "water",
                                label: "Air Minum",
                                current: waterGlasses,
                                target: 8,
                                unit: "gelas",
                                color: "#006BA0",
                                colorEnd: "#56B7EA",
                                bgTint: "#C6E8F8",
                              },
                              {
                                id: "task",
                                label: "Task Harian",
                                current: taskDone,
                                target: tasks.length,
                                unit: "task",
                                color: "#18864D",
                                colorEnd: "#49C580",
                                bgTint: "#C6E8D6",
                              },
                            ]}
                          />

                          <div className="my-auto space-y-2">
                            {habits.map((h) => (
                              <button
                                key={h.id}
                                type="button"
                                onClick={() => onToggleHabit(h.id)}
                                className={cn(
                                  "flex w-full cursor-pointer items-center justify-between rounded-2xl border-[1.5px] border-[#0F2033] px-3.5 py-2.5 text-left transition-transform hover:-translate-y-0.5 active:scale-[0.98]",
                                  h.bg
                                )}
                              >
                                <span className="flex items-center gap-2.5">
                                  <span
                                    className={cn(
                                      "inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#0F2033]",
                                      h.done ? "bg-[#0F2033] text-[#FEE88C]" : "bg-[#F8FAFC]"
                                    )}
                                  >
                                    {h.done && <Check aria-hidden="true" className="h-3 w-3" />}
                                  </span>
                                  <span
                                    className={cn(
                                      "text-xs font-bold sm:text-sm",
                                      h.done && "line-through opacity-60"
                                    )}
                                  >
                                    {h.title}
                                  </span>
                                </span>
                                <span className="text-[11px] font-bold">
                                  {h.done ? "Mantap!" : "Tap"}
                                </span>
                              </button>
                            ))}
                          </div>

                          <p className="text-center text-[11px] font-semibold text-[#94471E]">
                            Aman meski bolong—centang sesuai tenagamu hari ini.
                          </p>
                        </div>
                      )}

                      {/* 1: Botol Air / Liquid Slosh Bottle */}
                      {activeSlide === 1 && (
                        <div className="flex flex-1 flex-col items-center justify-between text-center">
                          <div className="flex w-full items-center justify-between">
                            <span className="font-[family-name:var(--font-fredoka)] text-base font-bold">
                              Target Air Minum
                            </span>
                            <span className="rounded-full border border-[#0F2033] bg-[#FEE88C] px-3 py-1 font-mono text-xs font-bold tabular-nums">
                              {waterGlasses}/8 gelas ({waterPct}%)
                            </span>
                          </div>

                          <div className="my-1">
                            <WaterBottleGraphic
                              percent={waterPct}
                              completed={waterGlasses >= 8}
                              sizeClassName="h-[205px] w-[126px]"
                              onAddGlass={() => onAdjustWater(1)}
                              onDragPercent={(nextPct) => {
                                const nextGlasses = Math.round((nextPct / 100) * 8);
                                const diff = nextGlasses - waterGlasses;
                                if (diff !== 0) onAdjustWater(diff);
                              }}
                            />
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center justify-center gap-2.5">
                              <button
                                type="button"
                                disabled={waterGlasses <= 0}
                                onClick={() => onAdjustWater(-1)}
                                className="cursor-pointer rounded-full border-[1.5px] border-[#0F2033] bg-[#F8FAFC] px-4 py-2 text-xs font-bold disabled:opacity-40"
                              >
                                - Kurangi
                              </button>
                              <button
                                type="button"
                                onClick={() => onAdjustWater(1)}
                                className="cursor-pointer rounded-full border-[1.5px] border-[#0F2033] bg-[#FEE88C] px-5 py-2 text-xs font-bold shadow-[0_3px_0_#0F2033] active:translate-y-0.5"
                              >
                                +1 Gelas
                              </button>
                            </div>
                            <p className="text-[11px] font-semibold text-[#004A70]">
                              Tarik air di dalam botol atau klik +1 Gelas.
                            </p>
                          </div>
                        </div>
                      )}

                      {/* 2: Centered Large Kindy + Top Speech Bubble + Sleek Spring-Smooth Mood Slider */}
                      {activeSlide === 2 && (
                        <div className="relative z-10 flex flex-1 flex-col justify-between">
                          {/* Centered Speech Bubble + Smooth Persistent Peeking Kindy */}
                          <div className="flex flex-1 flex-col items-center justify-end pt-1">
                            <KindySpeechBubble
                              align="center"
                              className="mb-2.5 max-w-[300px] text-center"
                            >
                              <p className="text-xs font-bold leading-snug text-[#0F2033] sm:text-sm">
                                “{activeMoodMeta.validationCopy}”
                              </p>
                            </KindySpeechBubble>

                            <div className="-mb-2 transition-transform duration-300">
                              <MoodPeekMonster
                                mood={sharedMood}
                                outlined
                                size={205}
                                className="h-auto w-[176px] sm:w-[205px]"
                              />
                            </div>
                          </div>

                          {/* Bottom Sleek Aligned 7-Step Mood Slider Dock */}
                          <div className="relative z-20 rounded-[28px] border-2 border-[#0F2033] bg-[#F8FAFC] px-3.5 pt-3 pb-3.5 shadow-[0_4px_0_#0F2033] sm:px-4">
                            <div className="mb-2 flex items-center justify-between gap-2">
                              <label
                                htmlFor="kindy-mood-slider"
                                className="inline-flex items-center gap-2 text-xs font-bold text-[#0F2033]"
                              >
                                <span>Mood:</span>
                                <span
                                  style={{
                                    backgroundColor: activeMoodMeta.badgeBgVar,
                                    color: activeMoodMeta.badgeFgVar,
                                  }}
                                  className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-[#0F2033] px-2.5 py-0.5 text-[11px] font-bold transition-colors duration-300"
                                >
                                  <ActiveMoodIcon aria-hidden="true" className="h-3 w-3" />
                                  <span>{activeMoodMeta.label}</span>
                                </span>
                              </label>
                              <span className="font-mono text-[11px] font-bold tabular-nums text-[#3C5269]">
                                {moodIndex + 1}/7
                              </span>
                            </div>

                            {/* Custom Pill Rail: Pill extends ~4.6% past first/last stops so dots/thumb never poke outside */}
                            <div className="relative py-2.5">
                              {/* Outer Pill Track */}
                              <div className="relative mx-[2.5%] h-3.5 overflow-hidden rounded-full border-2 border-[#0F2033] bg-[#E4ECF4]">
                                <motion.div
                                  initial={false}
                                  animate={{
                                    width: `${4.9 + (moodIndex / 6) * 90.2}%`,
                                  }}
                                  transition={
                                    shouldReduceMotion
                                      ? { duration: 0.1 }
                                      : { type: "spring", stiffness: 320, damping: 28 }
                                  }
                                  className="h-full rounded-full bg-[#006BA0]"
                                />
                              </div>

                              {/* 7 Stop Notches + Gliding Thumb aligned 1:1 with the 7 icon column centers below */}
                              <div className="pointer-events-none absolute inset-y-0 inset-x-[7.1428%]">
                                {MOOD_LIST.map((m, idx) => (
                                  <span
                                    key={m.key}
                                    style={{ left: `${(idx / 6) * 100}%` }}
                                    className={cn(
                                      "absolute top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-200",
                                      idx <= moodIndex ? "bg-[#F8FAFC]" : "bg-[#0F2033]/35"
                                    )}
                                  />
                                ))}

                                <motion.div
                                  initial={false}
                                  animate={{
                                    left: `${(moodIndex / 6) * 100}%`,
                                    backgroundColor: activeMoodMeta.badgeBgVar,
                                  }}
                                  transition={
                                    shouldReduceMotion
                                      ? { duration: 0.1 }
                                      : { type: "spring", stiffness: 340, damping: 26 }
                                  }
                                  className="absolute top-1/2 z-10 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#0F2033] text-[#0F2033] shadow-[0_2px_0_#0F2033]"
                                >
                                  <ActiveMoodIcon aria-hidden="true" className="h-3.5 w-3.5" />
                                </motion.div>
                              </div>

                              <input
                                id="kindy-mood-slider"
                                type="range"
                                min={0}
                                max={6}
                                step={1}
                                value={moodIndex}
                                onChange={(e) => {
                                  const idx = Number(e.target.value);
                                  const target = MOOD_LIST[idx];
                                  if (target) handlePickMood(target.key, idx);
                                }}
                                aria-label="Pilih mood dengan slider"
                                className="absolute inset-y-0 left-[2.5%] z-20 w-[95%] cursor-pointer opacity-0"
                              />
                            </div>

                            {/* Aligned 7-Step Mood Icon Buttons */}
                            <div className="mt-1 grid grid-cols-7 gap-0.5">
                              {MOOD_LIST.map((m, idx) => {
                                const Icon = MOOD_ICONS[m.key];
                                const active = idx === moodIndex;
                                return (
                                  <button
                                    key={m.key}
                                    type="button"
                                    onClick={() => handlePickMood(m.key, idx)}
                                    title={m.label}
                                    aria-label={m.label}
                                    aria-pressed={active}
                                    className="group flex cursor-pointer flex-col items-center gap-1 py-0.5 focus-visible:outline-none"
                                  >
                                    <span
                                      className={cn(
                                        "inline-flex h-8 w-8 items-center justify-center rounded-xl transition-transform group-hover:scale-105 group-focus-visible:ring-2 group-focus-visible:ring-[#006BA0]",
                                        active
                                          ? "border-[1.5px] border-[#0F2033] bg-[#0F2033] text-[#FEE88C] shadow-[0_2px_0_#006BA0]"
                                          : "text-[#3C5269] group-hover:bg-[#E4ECF4] group-hover:text-[#0F2033]"
                                      )}
                                    >
                                      <Icon aria-hidden="true" className="h-4 w-4" />
                                    </span>
                                    <span
                                      className={cn(
                                        "hidden w-full text-center text-[9px] font-bold leading-none sm:block",
                                        active ? "text-[#0F2033]" : "text-[#3C5269]"
                                      )}
                                    >
                                      {MOOD_SHORT_LABEL[m.key]}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* 3: Focus Timer Standalone */}
                      {activeSlide === 3 && (
                        <div className="flex flex-1 flex-col items-center justify-between text-center">
                          <div className="flex flex-wrap justify-center gap-1.5">
                            {FOCUS_CATEGORIES.map((cat) => (
                              <button
                                key={cat}
                                type="button"
                                onClick={() => setFocusCat(cat)}
                                className={cn(
                                  "cursor-pointer rounded-full border border-[#0F2033] px-3.5 py-1 text-xs font-bold",
                                  focusCat === cat
                                    ? "bg-[#0F2033] text-[#FEE88C]"
                                    : "bg-[#F8FAFC] text-[#0F2033]"
                                )}
                              >
                                {cat}
                              </button>
                            ))}
                          </div>

                          <div className="relative flex h-44 w-44 items-center justify-center rounded-full border-2 border-[#0F2033] bg-[#F8FAFC]">
                            <svg
                              aria-hidden="true"
                              viewBox="0 0 140 140"
                              className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
                            >
                              <circle
                                cx="70"
                                cy="70"
                                r="58"
                                fill="none"
                                stroke="#E4ECF4"
                                strokeWidth="10"
                              />
                              <circle
                                cx="70"
                                cy="70"
                                r="58"
                                fill="none"
                                stroke="#006BA0"
                                strokeWidth="10"
                                strokeLinecap="round"
                                strokeDasharray={364.42}
                                strokeDashoffset={364.42 * (1 - focusRatio)}
                                className="transition-[stroke-dashoffset] duration-300"
                              />
                            </svg>
                            <div className="relative flex flex-col items-center">
                              <span className="font-mono text-3xl font-bold tabular-nums">
                                {formatMiniClock(focusSec)}
                              </span>
                              <span className="text-xs font-bold text-[#3C5269]">
                                {focusRunning ? `Fokus · ${focusCat}` : focusCat}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={onToggleFocus}
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-[1.5px] border-[#0F2033] bg-[#0F2033] px-6 py-2.5 text-xs font-bold text-[#FEE88C] shadow-[0_3px_0_#006BA0]"
                            >
                              {focusRunning ? (
                                <Pause aria-hidden="true" className="h-3.5 w-3.5" />
                              ) : (
                                <Play aria-hidden="true" className="h-3.5 w-3.5" />
                              )}
                              <span>{focusRunning ? "Jeda" : "Mulai Fokus"}</span>
                            </button>
                            <button
                              type="button"
                              onClick={onResetFocus}
                              aria-label="Reset timer fokus"
                              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-[#0F2033] bg-[#F8FAFC]"
                            >
                              <RotateCcw aria-hidden="true" className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* 4: Task & Tanggal Standalone */}
                      {activeSlide === 4 && (
                        <div className="flex flex-1 flex-col justify-between space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="font-[family-name:var(--font-fredoka)] text-base font-bold">
                              Jadwal &amp; Task
                            </span>
                            <span className="rounded-full border border-[#0F2033] bg-[#F8FAFC] px-3 py-0.5 font-mono text-xs font-bold tabular-nums">
                              {taskDone}/{tasks.length} beres
                            </span>
                          </div>

                          <div className="grid grid-cols-6 gap-1.5">
                            {TASK_DAYS.map((d) => (
                              <button
                                key={d.date}
                                type="button"
                                onClick={() => setSelectedDay(d.date)}
                                className={cn(
                                  "flex cursor-pointer flex-col items-center rounded-2xl border py-2 text-center",
                                  selectedDay === d.date
                                    ? "border-[#0F2033] bg-[#006BA0] text-[#F8FAFC]"
                                    : "border-[#0F2033]/20 bg-[#F8FAFC] text-[#3C5269]"
                                )}
                              >
                                <span className="text-[10px] font-bold">{d.label}</span>
                                <span className="font-mono text-xs font-bold tabular-nums">
                                  {d.date}
                                </span>
                              </button>
                            ))}
                          </div>

                          <div className="my-auto space-y-2.5">
                            {tasks.map((t) => (
                              <button
                                key={t.id}
                                type="button"
                                onClick={() => onToggleTask(t.id)}
                                className="flex w-full cursor-pointer items-center justify-between rounded-2xl border-[1.5px] border-[#0F2033] bg-[#F8FAFC] px-4 py-3 text-left text-xs font-bold transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
                              >
                                <span className="flex items-center gap-2.5">
                                  <span
                                    className={cn(
                                      "inline-flex h-4 w-4 items-center justify-center rounded border border-[#0F2033]",
                                      t.done ? "bg-[#006BA0] text-[#F8FAFC]" : "bg-[#FCFEFF]"
                                    )}
                                  >
                                    {t.done && <Check aria-hidden="true" className="h-3 w-3" />}
                                  </span>
                                  <span className={cn(t.done && "line-through opacity-55")}>
                                    {t.title}
                                  </span>
                                </span>
                                <span className="font-mono text-[10px] tabular-nums text-[#3C5269]">
                                  {selectedDay} Des
                                </span>
                              </button>
                            ))}
                          </div>

                          <p className="text-center text-xs font-semibold text-[#206B47]">
                            Bebas warning merah—lanjut pelan-pelan sesuai tenagamu.
                          </p>
                        </div>
                      )}

                      {/* 5: Notes Bebas + ReactBits SwipeRow (NO Prompt/AI/PDF) */}
                      {activeSlide === 5 && (
                        <div className="flex flex-1 flex-col justify-between space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-[family-name:var(--font-fredoka)] text-base font-bold">
                              Notes Bebas · Privat
                            </span>
                            <button
                              type="button"
                              onClick={() => setHideNotePreview((v) => !v)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#0F2033] bg-[#F8FAFC] px-3 py-1 text-[11px] font-bold"
                            >
                              {hideNotePreview ? (
                                <Eye aria-hidden="true" className="h-3.5 w-3.5" />
                              ) : (
                                <EyeOff aria-hidden="true" className="h-3.5 w-3.5" />
                              )}
                              <span>{hideNotePreview ? "Tampilkan" : "Sembunyikan"}</span>
                            </button>
                          </div>

                          <form onSubmit={handleAddQuickNote} className="flex gap-1.5">
                            <label htmlFor="carousel-notes-input" className="sr-only">
                              Tambah catatan cepat Kindy
                            </label>
                            <input
                              id="carousel-notes-input"
                              type="text"
                              maxLength={80}
                              value={quickNoteInput}
                              onChange={(e) => setQuickNoteInput(e.target.value)}
                              placeholder="Tulis judul catatan baru..."
                              className="min-w-0 flex-1 rounded-full border-[1.5px] border-[#0F2033] bg-[#F8FAFC] px-3.5 py-2 text-xs font-medium text-[#0F2033] placeholder:text-[#3C5269]"
                            />
                            <button
                              type="submit"
                              aria-label="Tambah catatan"
                              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border-[1.5px] border-[#0F2033] bg-[#FEE88C] px-3.5 py-2 text-xs font-bold text-[#0F2033]"
                            >
                              <Plus aria-hidden="true" className="h-3.5 w-3.5" />
                              <span>Catat</span>
                            </button>
                          </form>

                          <div className="my-auto space-y-2">
                            {demoNotes.length === 0 ? (
                              <div className="flex flex-col items-center justify-center rounded-2xl border-[1.5px] border-dashed border-[#0F2033] bg-[#F8FAFC]/80 p-6 text-center">
                                <p className="text-xs font-bold text-[#0F2033]">
                                  Semua catatan contoh sudah dihapus.
                                </p>
                                <button
                                  type="button"
                                  onClick={() => setDemoNotes(INITIAL_DEMO_NOTES)}
                                  className="mt-2 cursor-pointer rounded-full border border-[#0F2033] bg-[#FEE88C] px-3 py-1 text-[11px] font-bold"
                                >
                                  Munculkan lagi
                                </button>
                              </div>
                            ) : (
                              demoNotes.map((n) => (
                                <SwipeNoteRow
                                  key={n.id}
                                  landingStyle
                                  title={n.title}
                                  isPinned={n.pinned}
                                  onTogglePin={() =>
                                    setDemoNotes((prev) =>
                                      prev.map((item) =>
                                        item.id === n.id
                                          ? { ...item, pinned: !item.pinned }
                                          : item
                                      )
                                    )
                                  }
                                  onDelete={() =>
                                    setDemoNotes((prev) =>
                                      prev.filter((item) => item.id !== n.id)
                                    )
                                  }
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                      <div className="flex items-center gap-1.5">
                                        {n.pinned && (
                                          <Pin
                                            aria-hidden="true"
                                            className="h-3 w-3 shrink-0 text-[#006BA0]"
                                          />
                                        )}
                                        <p className="truncate text-xs font-bold text-[#0F2033]">
                                          {n.title}
                                        </p>
                                      </div>
                                      <p
                                        className={cn(
                                          "mt-0.5 truncate text-[11px] text-[#3C5269] transition-[filter]",
                                          hideNotePreview && "blur-[3px] select-none"
                                        )}
                                      >
                                        {n.preview}
                                      </p>
                                    </div>
                                    <span className="shrink-0 rounded-full border border-[#0F2033]/25 bg-[#FED6B8] px-2 py-0.5 text-[10px] font-bold text-[#0F2033]">
                                      {n.tag}
                                    </span>
                                  </div>
                                </SwipeNoteRow>
                              ))
                            )}
                          </div>

                          <p className="text-center text-[11px] font-semibold text-[#94471E]">
                            Geser kartu catatan ke kiri untuk Sematkan / Hapus. Tanpa AI &amp; privat.
                          </p>
                        </div>
                      )}

                      {/* 6: Wallet Pribadi + KokonutUI Spending Ring */}
                      {activeSlide === 6 && (
                        <div className="flex flex-1 flex-col justify-between space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="font-[family-name:var(--font-fredoka)] text-base font-bold text-[#F8FAFC]">
                              Wallet &amp; Aktivitas
                            </span>
                            <button
                              type="button"
                              onClick={() => setHideWallet((v) => !v)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#6E97B8] bg-[#173B55] px-3 py-1 text-[11px] font-bold text-[#C6E8F8]"
                            >
                              {hideWallet ? (
                                <Eye aria-hidden="true" className="h-3.5 w-3.5" />
                              ) : (
                                <EyeOff aria-hidden="true" className="h-3.5 w-3.5" />
                              )}
                              <span>{hideWallet ? "Lihat" : "Samarkan"}</span>
                            </button>
                          </div>

                          <div className="my-auto rounded-3xl bg-[#17293B] p-3.5">
                            <SpendingRingCard
                              compact
                              darkCard
                              title="Aktivitas Kantong"
                              hideAmounts={hideWallet}
                              categories={[
                                {
                                  id: "utama",
                                  name: "Utama",
                                  amount: saldoUtama,
                                  color: "#56B7EA",
                                },
                                {
                                  id: "darurat",
                                  name: "Darurat",
                                  amount: danaDarurat,
                                  color: "#FEE88C",
                                },
                                {
                                  id: "hobi",
                                  name: "Hobi",
                                  amount: tabunganHobi,
                                  color: "#49C580",
                                },
                              ]}
                            />
                          </div>

                          <div className="space-y-2 rounded-2xl bg-[#17293B] px-4 py-3">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-[#C6E8F8]">Total Semua Kantong</span>
                              <span className="font-mono text-sm font-bold tabular-nums text-[#F8FAFC]">
                                {hideWallet ? "Rp ••••••" : formatRupiah(totalWallet)}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                disabled={saldoUtama < 20000}
                                onClick={handleSisihkanDarurat}
                                className="cursor-pointer rounded-full bg-[#FEE88C] px-3.5 py-1.5 text-[11px] font-bold text-[#0F2033] disabled:opacity-45"
                              >
                                Sisihkan Rp 20.000 → Darurat
                              </button>
                              {walletTransferred && (
                                <button
                                  type="button"
                                  onClick={handleResetWallet}
                                  className="cursor-pointer text-[11px] font-semibold text-[#C6E8F8] underline"
                                >
                                  Reset
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Compact Slide Dots + Mobile Arrows */}
        <div className="mt-5 flex items-center justify-center gap-2.5 text-center">
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Slide sebelumnya"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-[#0F2033] bg-[#FCFEFF] text-[#0F2033] sm:hidden"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          </button>

          <div className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#0F2033] bg-[#FCFEFF]/15 px-3 py-1.5">
            {SLIDE_META.map((s, idx) => (
              <button
                key={s.key}
                type="button"
                onClick={() =>
                  goToSlide(idx, idx >= activeSlide ? 1 : -1)
                }
                aria-label={`Pilih ${s.headline}`}
                className={cn(
                  "h-2.5 cursor-pointer rounded-full border border-[#0F2033] transition-[width,background-color]",
                  activeSlide === idx
                    ? "w-7 bg-[#FEE88C]"
                    : "w-2.5 bg-[#FCFEFF]/75 hover:bg-[#FCFEFF]"
                )}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={nextSlide}
            aria-label="Slide berikutnya"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-[#0F2033] bg-[#FCFEFF] text-[#0F2033] sm:hidden"
          >
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
