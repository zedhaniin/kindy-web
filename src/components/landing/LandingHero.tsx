"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Check,
  CloudRain,
  Droplets,
  Flame,
  Meh,
  Smile,
  Sparkles,
  StickyNote,
  Timer,
  Wind,
  Zap,
} from "lucide-react";
import type {
  LandingHabitItem,
  LandingTaskItem,
} from "@/components/landing/LandingClientExperience";
import { MoodPeekMonster } from "@/components/mascot/MoodPeekMonster";
import type { MoodType } from "@/db/schema";
import { MOOD_MAP } from "@/lib/moods";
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

function formatMiniClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export interface LandingHeroProps {
  isLoggedIn: boolean;
  sharedMood: MoodType;
  habits: LandingHabitItem[];
  waterGlasses: number;
  tasks: LandingTaskItem[];
  focusSec: number;
  onToggleHabit: (id: string) => void;
  onAdjustWater: (delta: number) => void;
  onJumpToSlide: (slideIndex: number) => void;
}

export function LandingHero({
  isLoggedIn,
  sharedMood,
  habits,
  waterGlasses,
  tasks,
  focusSec,
  onToggleHabit,
  onAdjustWater,
  onJumpToSlide,
}: LandingHeroProps) {
  // Brief kinetic intro curtain (~0.95s, immediately skipped if prefers-reduced-motion)
  const [splashState, setSplashState] = useState<"open" | "closing" | "done">(
    "open"
  );
  // Active card in the 3-screen fanned Hero mockup (0 = Habit, 1 = Mood, 2 = Focus/Notes)
  const [focusedScreen, setFocusedScreen] = useState<0 | 1 | 2>(1);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) {
      const t = window.setTimeout(() => setSplashState("done"), 0);
      return () => window.clearTimeout(t);
    }
    const t1 = window.setTimeout(() => setSplashState("closing"), 850);
    const t2 = window.setTimeout(() => setSplashState("done"), 1350);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  const activeMoodMeta = MOOD_MAP[sharedMood];
  const ActiveMoodIcon = MOOD_ICONS[sharedMood];
  const habitDone = habits.filter((h) => h.done).length;
  const taskDone = tasks.filter((t) => t.done).length;

  return (
    <>
      {/* 00:00–00:02 Kinetic Intro Curtain */}
      {splashState !== "done" && (
        <div
          aria-hidden="true"
          onClick={() => setSplashState("done")}
          className={cn(
            "fixed inset-0 z-50 flex flex-col items-center justify-end overflow-hidden bg-[#FEE88C] px-4 transition-transform duration-500 ease-in-out",
            splashState === "closing" ? "-translate-y-full" : "translate-y-0"
          )}
        >
          <div className="mb-6 flex flex-col items-center text-center">
            <MoodPeekMonster
              mood={null}
              cheering
              outlined
              size={220}
              className="animate-kindy-squash h-auto w-[180px] sm:w-[220px]"
            />
            <p className="mt-2 font-[family-name:var(--font-titan)] text-6xl tracking-tight text-[#006BA0] sm:text-8xl">
              kindy
            </p>
            <p className="mt-2 font-[family-name:var(--font-hand)] text-xl font-bold text-[#0F2033]">
              temen kebiasaanmu sehari-hari
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSplashState("done")}
            className="mb-8 cursor-pointer rounded-full border border-[#0F2033]/30 bg-[#FBF7F0]/80 px-3.5 py-1 text-[11px] font-semibold text-[#0F2033]"
          >
            Lewati intro
          </button>
        </div>
      )}

      {/* Band 1: Cerulean Sky Hero + 3 Fanned Clickable Mockup Screens + Rising Butter Band */}
      <section
        data-gsap-hero-band
        className="relative overflow-hidden bg-[#AEE2FA] pt-24 text-[#0F2033] sm:pt-28"
      >
        <div className="mx-auto max-w-6xl px-4 text-center sm:px-8">
          <p className="font-[family-name:var(--font-hand)] text-2xl font-bold text-[#006BA0] sm:text-3xl">
            kenalin kindy
          </p>

          <h1 className="mx-auto mt-2 max-w-4xl font-[family-name:var(--font-titan)] text-4xl leading-[1.03] tracking-tight text-[#0F2033] sm:text-6xl lg:text-[66px]">
            TEMEN HARIAN BUAT JAGA AKTIVITASMU, SATU LANGKAH KECIL TIAP HARI.
          </h1>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={isLoggedIn ? "/home" : "/register"}
              className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-[#0F2033] bg-[#FEE88C] px-6 py-3 text-sm font-bold text-[#0F2033] shadow-[0_4px_0_#0F2033] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
            >
              <span>{isLoggedIn ? "Buka Home" : "Mulai Gratis"}</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            {!isLoggedIn && (
              <Link
                href="/login"
                className="inline-flex items-center rounded-full border-[1.5px] border-[#0F2033] bg-[#FBF7F0] px-6 py-3 text-sm font-bold text-[#0F2033] shadow-[0_4px_0_#0F2033] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
              >
                Masuk Akun
              </Link>
            )}
          </div>
        </div>

        {/* 3 Fanned Interactive Mockup Screens transitioning into Butter Yellow (#FEE88C) */}
        <div className="relative mt-10 sm:mt-14">
          {/* Butter Yellow rounded container rising up behind the 3 screens */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-24 bottom-0 rounded-t-[36px] border-t-2 border-[#0F2033] bg-[#FEE88C] sm:top-32 sm:rounded-t-[48px]"
          />

          <div className="relative z-10 mx-auto max-w-5xl px-4 pb-10 sm:px-8 sm:pb-14">
            {/* Mobile screen switcher tabs for 390px */}
            <div className="mb-4 flex justify-center gap-1.5 sm:hidden">
              {(["Habit & Air", "Mood & Kindy", "Focus & Task"] as const).map(
                (label, idx) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setFocusedScreen(idx as 0 | 1 | 2)}
                    className={cn(
                      "cursor-pointer rounded-full border border-[#0F2033] px-3 py-1 text-[11px] font-bold transition-colors",
                      focusedScreen === idx
                        ? "bg-[#0F2033] text-[#FEE88C]"
                        : "bg-[#F8FAFC] text-[#0F2033]"
                    )}
                  >
                    {label}
                  </button>
                )
              )}
            </div>

            {/* 3 Fanned Screens Stage */}
            <div
              data-gsap-hero-screens
              className="relative mx-auto flex min-h-[340px] max-w-3xl items-center justify-center sm:min-h-[385px]"
            >
              {/* Screen 0: Habit & Air */}
              <div
                className={cn(
                  "relative w-[260px] rounded-[28px] border-2 border-[#0F2033] bg-[#F8FAFC] p-4 shadow-[0_18px_40px_-12px_rgba(15,32,51,0.28)] transition-[transform,opacity] duration-300 sm:w-[270px]",
                  focusedScreen === 0
                    ? "z-30 scale-105 rotate-0 opacity-100"
                    : "hidden -translate-x-48 -rotate-6 scale-95 opacity-95 sm:absolute sm:block"
                )}
              >
                {focusedScreen !== 0 && (
                  <button
                    type="button"
                    onClick={() => setFocusedScreen(0)}
                    aria-label="Fokuskan pratinjau Habit & Air"
                    className="absolute inset-0 z-20 cursor-pointer rounded-[28px]"
                  />
                )}
                <div className="flex items-center justify-between">
                  <span className="font-[family-name:var(--font-fredoka)] text-sm font-bold text-[#0F2033]">
                    Habit Hari Ini
                  </span>
                  <span className="rounded-full bg-[#C6E8D6] px-2.5 py-0.5 font-mono text-[10px] font-bold tabular-nums text-[#206B47]">
                    {habitDone}/{habits.length}
                  </span>
                </div>
                <div className="mt-3 space-y-2">
                  {habits.slice(0, 3).map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => onToggleHabit(h.id)}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-xl bg-[#FBF7F0] px-2.5 py-2 text-left text-[11px] font-semibold text-[#0F2033] hover:bg-[#C6E8D6]/50"
                    >
                      <span
                        className={cn(
                          "inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-[#0F2033]",
                          h.done ? "bg-[#C6E8D6]" : "bg-[#F8FAFC]"
                        )}
                      >
                        {h.done && <Check aria-hidden="true" className="h-2.5 w-2.5" />}
                      </span>
                      <span className={cn("truncate", h.done && "line-through opacity-60")}>
                        {h.title}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between rounded-xl bg-[#C6E8F8] px-3 py-2">
                  <span className="font-mono text-[11px] font-bold tabular-nums text-[#0F2033]">
                    Air: {waterGlasses}/8 gelas
                  </span>
                  <button
                    type="button"
                    onClick={() => onAdjustWater(1)}
                    className="cursor-pointer rounded-full border border-[#0F2033] bg-[#FEE88C] px-2 py-0.5 text-[10px] font-bold text-[#0F2033]"
                  >
                    +1
                  </button>
                </div>
              </div>

              {/* Screen 1: Mood & Kindy Buddy (Center Spotlight default) */}
              <div
                className={cn(
                  "relative w-[275px] overflow-hidden rounded-[28px] border-2 border-[#0F2033] bg-[#F8FAFC] px-4 pt-4 pb-0 shadow-[0_22px_48px_-12px_rgba(15,32,51,0.32)] transition-[transform,opacity] duration-300 sm:w-[290px]",
                  focusedScreen === 1
                    ? "z-30 scale-105 rotate-0 opacity-100"
                    : focusedScreen === 0
                      ? "hidden translate-x-48 rotate-6 scale-95 opacity-95 sm:absolute sm:block"
                      : "hidden -translate-x-48 -rotate-6 scale-95 opacity-95 sm:absolute sm:block"
                )}
              >
                {focusedScreen !== 1 && (
                  <button
                    type="button"
                    onClick={() => setFocusedScreen(1)}
                    aria-label="Fokuskan pratinjau Mood & Kindy"
                    className="absolute inset-0 z-20 cursor-pointer rounded-[28px]"
                  />
                )}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-[family-name:var(--font-fredoka)] text-sm font-bold text-[#0F2033]">
                      Hai, Temen Kindy!
                    </p>
                    <p className="text-[11px] text-[#3C5269]">
                      Mood lagi: <strong>{activeMoodMeta.label}</strong>
                    </p>
                  </div>
                  <span
                    style={{
                      backgroundColor: activeMoodMeta.badgeBgVar,
                      color: activeMoodMeta.badgeFgVar,
                    }}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#0F2033]"
                  >
                    <ActiveMoodIcon aria-hidden="true" className="h-4 w-4" />
                  </span>
                </div>

                <div
                  style={{ backgroundColor: activeMoodMeta.badgeBgVar }}
                  className="mt-3 flex flex-col items-center rounded-t-3xl px-3 pt-3 pb-0 transition-colors duration-300"
                >
                  <p className="text-center text-[11px] font-semibold text-[#0F2033]">
                    “{activeMoodMeta.validationCopy}”
                  </p>
                  <MoodPeekMonster
                    mood={sharedMood}
                    outlined
                    size={165}
                    className="mt-2 -mb-1"
                  />
                </div>
              </div>

              {/* Screen 2: Focus & Notes */}
              <div
                className={cn(
                  "relative w-[260px] rounded-[28px] border-2 border-[#0F2033] bg-[#F8FAFC] p-4 shadow-[0_18px_40px_-12px_rgba(15,32,51,0.28)] transition-[transform,opacity] duration-300 sm:w-[270px]",
                  focusedScreen === 2
                    ? "z-30 scale-105 rotate-0 opacity-100"
                    : "hidden translate-x-48 rotate-6 scale-95 opacity-95 sm:absolute sm:block"
                )}
              >
                {focusedScreen !== 2 && (
                  <button
                    type="button"
                    onClick={() => setFocusedScreen(2)}
                    aria-label="Fokuskan pratinjau Focus & Notes"
                    className="absolute inset-0 z-20 cursor-pointer rounded-[28px]"
                  />
                )}
                <div className="flex items-center justify-between">
                  <span className="font-[family-name:var(--font-fredoka)] text-sm font-bold text-[#0F2033]">
                    Fokus &amp; Catatan
                  </span>
                  <span className="rounded-full bg-[#FEE88C] px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums text-[#0F2033]">
                    {taskDone}/{tasks.length} task
                  </span>
                </div>

                <div className="mt-3 rounded-2xl bg-[#C6E8F8]/60 p-3 text-center">
                  <p className="font-mono text-2xl font-bold tabular-nums text-[#0F2033]">
                    {formatMiniClock(focusSec)}
                  </p>
                  <p className="text-[10px] font-semibold text-[#3C5269]">
                    Timer Belajar Tenang
                  </p>
                </div>

                <div className="mt-2.5 rounded-2xl bg-[#FED6B8]/65 p-3">
                  <p className="text-[10px] font-bold text-[#94471E]">
                    Notes Bebas · Privat
                  </p>
                  <p className="mt-1 line-clamp-2 text-[11px] text-[#0F2033]">
                    Hari ini lumayan padat, tapi seneng sempet nyicil tugas!
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Band 2 (inside Butter Yellow): Oversized Typography + Inline Clickable UI Micro-Chips (00:12–00:14) */}
          <div className="relative z-10 bg-[#FEE88C] px-4 pt-4 pb-14 text-center sm:px-8 sm:pb-20">
            <div data-gsap-chips-band className="mx-auto max-w-4xl">
              <p className="font-[family-name:var(--font-titan)] text-3xl leading-[1.2] tracking-tight text-[#0F2033] sm:text-5xl lg:text-[54px]">
                CATAT{" "}
                <button
                  type="button"
                  onClick={() => onJumpToSlide(2)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-[#0F2033] bg-[#F8FAFC] px-3 py-1 align-middle font-[family-name:var(--font-jakarta)] text-xs font-bold text-[#0F2033] shadow-[0_3px_0_#0F2033] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 sm:text-sm"
                >
                  <Smile aria-hidden="true" className="h-4 w-4 text-[#006BA0]" />
                  <span>{activeMoodMeta.label}</span>
                </button>{" "}
                KEBIASAAN{" "}
                <button
                  type="button"
                  onClick={() => onJumpToSlide(1)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-[#0F2033] bg-[#C6E8F8] px-3 py-1 align-middle font-[family-name:var(--font-mono)] text-xs font-bold tabular-nums text-[#0F2033] shadow-[0_3px_0_#0F2033] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 sm:text-sm"
                >
                  <Droplets aria-hidden="true" className="h-4 w-4 text-[#006BA0]" />
                  <span>{waterGlasses}/8 Gelas</span>
                </button>{" "}
                FOKUS{" "}
                <button
                  type="button"
                  onClick={() => onJumpToSlide(3)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-[#0F2033] bg-[#C6E8D6] px-3 py-1 align-middle font-[family-name:var(--font-mono)] text-xs font-bold tabular-nums text-[#0F2033] shadow-[0_3px_0_#0F2033] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 sm:text-sm"
                >
                  <Timer aria-hidden="true" className="h-4 w-4 text-[#206B47]" />
                  <span>{formatMiniClock(focusSec)}</span>
                </button>{" "}
                &amp; ISI KEPALA{" "}
                <button
                  type="button"
                  onClick={() => onJumpToSlide(5)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-[#0F2033] bg-[#FED6B8] px-3 py-1 align-middle font-[family-name:var(--font-jakarta)] text-xs font-bold text-[#0F2033] shadow-[0_3px_0_#0F2033] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 sm:text-sm"
                >
                  <StickyNote aria-hidden="true" className="h-4 w-4 text-[#94471E]" />
                  <span>Notes Bebas</span>
                </button>{" "}
                LEBIH ENTENG DARI TARGET YANG BIKIN STRES.
              </p>

              <p className="mt-5 font-[family-name:var(--font-hand)] text-2xl font-bold text-[#006BA0] sm:text-3xl">
                klik chip di atas buat langsung nyobain!
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
