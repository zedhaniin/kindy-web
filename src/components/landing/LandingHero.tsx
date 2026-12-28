"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  CalendarDays,
  CheckSquare,
  CloudRain,
  Droplets,
  Flame,
  Meh,
  NotebookPen,
  Smile,
  Sparkles,
  StickyNote,
  Timer,
  Wallet,
  Wind,
  Zap,
} from "lucide-react";
import { KindySpeechBubble } from "@/components/mascot/KindySpeechBubble";
import { MoodPeekMonster } from "@/components/mascot/MoodPeekMonster";
import type { MoodType } from "@/db/schema";
import { MOOD_MAP } from "@/lib/moods";
import { cn } from "@/lib/utils";

// Atur durasi animasi intro (dalam milidetik / ms) di sini:
// - INTRO_HOLD_MS: lama layar intro diam sebelum naik (default 2000 ms = 2 detik)
// - INTRO_SLIDE_DURATION_MS: lama tirai naik menghilang (default 500 ms = 0.5 detik)
const INTRO_HOLD_MS = 1500;
const INTRO_SLIDE_DURATION_MS = 500;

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
  waterGlasses: number;
  focusSec: number;
  onJumpToSlide: (slideIndex: number) => void;
}

export function LandingHero({
  isLoggedIn,
  sharedMood,
  waterGlasses,
  focusSec,
  onJumpToSlide,
}: LandingHeroProps) {
  // Brief kinetic intro curtain (~0.95s, immediately skipped if prefers-reduced-motion)
  const [splashState, setSplashState] = useState<"open" | "closing" | "done">(
    "open"
  );
  // Active card in the 3-screen fanned Hero mockup (-1 = resting stack, 0..2 = lifted card)
  const [focusedScreen, setFocusedScreen] = useState<0 | 1 | 2>(1);

  const fanWrapperRef = useRef<HTMLDivElement>(null);
  const fanHandRef = useRef<HTMLDivElement>(null);
  const fanCardRefs = useRef<(HTMLDivElement | null)[]>([null, null, null]);
  const fanControlRef = useRef<{
    enterHand: () => void;
    leaveHand: () => void;
    hoverCard: (idx: number) => void;
    bounceCard: (idx: number) => void;
    selectMobileCard: (idx: 0 | 1 | 2) => void;
  } | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) {
      const t = window.setTimeout(() => setSplashState("done"), 0);
      return () => window.clearTimeout(t);
    }
    const t1 = window.setTimeout(() => setSplashState("closing"), INTRO_HOLD_MS);
    const t2 = window.setTimeout(
      () => setSplashState("done"),
      INTRO_HOLD_MS + INTRO_SLIDE_DURATION_MS
    );
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  // DesignBookmark Fan Cards spring engine (bottom-pivot hand spread + per-card lift/scale springs)
  useEffect(() => {
    const wrapper = fanWrapperRef.current;
    const hand = fanHandRef.current;
    if (!wrapper || !hand) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const makeSpring = (x: number, k = 400, c = 30) => ({
      x,
      v: 0,
      t: x,
      k,
      c: reduced ? 2 * Math.sqrt(k) : c,
    });
    const stepSpring = (
      s: { x: number; v: number; t: number; k: number; c: number },
      dt: number
    ) => {
      const a = -s.k * (s.x - s.t) - s.c * s.v;
      s.v += a * dt;
      s.x += s.v * dt;
    };

    const cardSprings = [0, 1, 2].map((i) => ({
      i,
      lift: makeSpring(0, 420, 20),
      sc: makeSpring(1, 420, 22),
    }));
    const fanSpring = makeSpring(reduced ? 1 : 0, 220, 18);

    let hot = reduced ? 1 : -1;
    let clock = 0;
    let userUntil = reduced ? Number.POSITIVE_INFINITY : 1.1;
    let inside = false;
    let onScreen = true;
    let rafId = 0;
    let last = performance.now();

    const timers: { t: number; fn: () => void }[] = [];
    const after = (sec: number, fn: () => void) => {
      timers.push({ t: sec, fn });
    };

    function setHot(nextHot: number) {
      hot = nextHot;
      cardSprings.forEach((c) => {
        c.lift.t = c.i === hot ? -24 : 0;
        c.sc.t = c.i === hot ? 1.06 : 1;
        const el = fanCardRefs.current[c.i];
        if (el) {
          el.style.zIndex = String(c.i === hot ? 5 : c.i === 1 ? 3 : 2);
        }
      });
    }

    function renderFrame() {
      const room = wrapper ? wrapper.clientWidth : window.innerWidth;
      const isNarrow = room < 540;
      const spread = isNarrow ? 92 : 168;
      const maxHandWidth = isNarrow ? 430 : 620;
      const handScale = Math.min(1, Math.max(0.56, (room - 16) / maxHandWidth));

      hand!.style.transform = `scale(${handScale.toFixed(4)})`;

      cardSprings.forEach((c) => {
        const el = fanCardRefs.current[c.i];
        if (!el) return;
        const d = c.i - 1;
        const x = d * (12 + fanSpring.x * (spread - 12));
        const r = d * (3.5 + fanSpring.x * 8.5);
        const y = Math.abs(d) * fanSpring.x * 14 + c.lift.x;
        el.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${r.toFixed(3)}deg) scale(${c.sc.x.toFixed(4)})`;
      });
    }

    setHot(hot);
    renderFrame();

    if (reduced) {
      fanControlRef.current = {
        enterHand: () => { },
        leaveHand: () => { },
        hoverCard: (idx) => {
          setHot(idx);
          renderFrame();
        },
        bounceCard: () => { },
        selectMobileCard: (idx) => {
          setFocusedScreen(idx);
          setHot(idx);
          renderFrame();
        },
      };
      const onResize = () => renderFrame();
      window.addEventListener("resize", onResize);
      return () => {
        fanControlRef.current = null;
        window.removeEventListener("resize", onResize);
      };
    }

    fanControlRef.current = {
      enterHand: () => {
        inside = true;
        userUntil = Number.POSITIVE_INFINITY;
        fanSpring.t = 1;
      },
      leaveHand: () => {
        inside = false;
        userUntil = clock + 2;
        fanSpring.t = 0;
        setHot(-1);
      },
      hoverCard: (idx) => {
        if (inside) {
          setHot(idx);
        }
      },
      bounceCard: (idx) => {
        const target = cardSprings[idx];
        if (target) {
          target.lift.v = -260;
        }
        setHot(idx);
      },
      selectMobileCard: (idx) => {
        setFocusedScreen(idx);
        userUntil = clock + 4;
        fanSpring.t = 1;
        setHot(idx);
        cardSprings[idx].lift.v = -220;
      },
    };

    const SEQ = [
      () => {
        fanSpring.t = 1;
      },
      () => setHot(0),
      () => setHot(1),
      () => setHot(2),
      () => setHot(-1),
      () => {
        fanSpring.t = 0;
      },
    ];
    let stepIdx = 0;
    function scheduleAuto() {
      if (clock >= userUntil) {
        SEQ[stepIdx % SEQ.length]();
        stepIdx += 1;
      }
      after(stepIdx % SEQ.length === 0 ? 1.4 : 0.78, scheduleAuto);
    }
    scheduleAuto();

    function loop(now: number) {
      rafId = 0;
      if (!onScreen || document.hidden) return;
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      clock += dt;

      for (let i = timers.length - 1; i >= 0; i--) {
        timers[i].t -= dt;
        if (timers[i].t <= 0) {
          const [item] = timers.splice(i, 1);
          item.fn();
        }
      }

      const sub = 4;
      const subDt = dt / sub;
      for (let k = 0; k < sub; k++) {
        stepSpring(fanSpring, subDt);
        cardSprings.forEach((c) => {
          stepSpring(c.lift, subDt);
          stepSpring(c.sc, subDt);
        });
      }

      renderFrame();
      rafId = requestAnimationFrame(loop);
    }

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen && !document.hidden && !rafId) {
        last = performance.now();
        rafId = requestAnimationFrame(loop);
      }
    });
    observer.observe(wrapper);

    const onVisibility = () => {
      if (!document.hidden && onScreen && !rafId) {
        last = performance.now();
        rafId = requestAnimationFrame(loop);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    last = performance.now();
    rafId = requestAnimationFrame(loop);

    return () => {
      fanControlRef.current = null;
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const activeMoodMeta = MOOD_MAP[sharedMood];
  const ActiveMoodIcon = MOOD_ICONS[sharedMood];

  return (
    <>
      {/* Centered Kinetic Intro Curtain */}
      {splashState !== "done" && (
        <div
          aria-hidden="true"
          onClick={() => setSplashState("done")}
          style={{ transitionDuration: `${INTRO_SLIDE_DURATION_MS}ms` }}
          className={cn(
            "fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#FEE88C] px-4 transition-transform ease-in-out",
            splashState === "closing" ? "-translate-y-full" : "translate-y-0"
          )}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 22 }}
            className="flex flex-col items-center text-center"
          >
            <KindySpeechBubble
              align="center"
              className="mb-3 max-w-[290px] shadow-[0_4px_0_#0F2033]"
            >
              <p className="text-xs font-extrabold leading-snug text-[#0F2033] sm:text-sm">
                “Hai! Aku Kindy, siap nemenin harimu!”
              </p>
            </KindySpeechBubble>

            <motion.div
              animate={{ y: [0, -6, 0], rotate: [0, -3, 2, -2, 0] }}
              transition={{
                repeat: Number.POSITIVE_INFINITY,
                duration: 1.4,
                ease: "easeInOut",
              }}
            >
              <MoodPeekMonster
                mood={null}
                waving
                waveArcColor="#006BA0"
                outlined
                size={215}
                className="h-auto w-[176px] sm:w-[215px]"
              />
            </motion.div>

            <p className="mt-1 font-[family-name:var(--font-titan)] text-6xl tracking-tight text-[#006BA0] sm:text-8xl">
              kindy
            </p>
            <p className="mt-1.5 font-[family-name:var(--font-hand)] text-xl font-bold text-[#0F2033] sm:text-2xl">
              temen kebiasaanmu sehari-hari
            </p>
          </motion.div>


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
              {(["Kebiasaan", "Halo Kindy!", "Catatan & Rencana"] as const).map(
                (label, idx) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() =>
                      fanControlRef.current?.selectMobileCard(idx as 0 | 1 | 2)
                    }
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

            {/* 3 Fanned Intro Cards Stage (DesignBookmark Fan Cards Physics) */}
            <div
              ref={fanWrapperRef}
              data-gsap-hero-screens
              className="relative mx-auto flex min-h-[320px] max-w-4xl items-center justify-center pt-4 sm:min-h-[380px]"
            >
              <div
                ref={fanHandRef}
                onPointerEnter={() => fanControlRef.current?.enterHand()}
                onPointerLeave={() => fanControlRef.current?.leaveHand()}
                className="relative h-[284px] w-[250px] origin-center sm:h-[312px] sm:w-[278px]"
              >
                {/* Card 0 (Left): Lacak kebiasaanmu! — Calendar + Active Person (Wellness/Habit) */}
                <div
                  ref={(el) => {
                    fanCardRefs.current[0] = el;
                  }}
                  onPointerEnter={() => fanControlRef.current?.hoverCard(0)}
                  onClick={() => fanControlRef.current?.bounceCard(0)}
                  style={{ transformOrigin: "50% 100%" }}
                  className="absolute inset-0 flex cursor-pointer flex-col justify-between rounded-[26px] border-2 border-[#0F2033] bg-[#F8FAFC] p-4 shadow-[0_18px_38px_-12px_rgba(15,32,51,0.28)] will-change-transform"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-extrabold text-[#3C5269]">
                      01
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#0F2033] bg-[#C6E8D6] px-2.5 py-0.5 text-[10px] font-bold text-[#0F2033]">
                      <CalendarDays aria-hidden="true" className="h-3 w-3" />
                      Kalender &amp; Wellness
                    </span>
                  </div>

                  {/* Illustration: Mini Calendar + Active Character Stretching */}
                  <div className="my-auto flex items-center justify-center gap-3 rounded-2xl border-[1.5px] border-[#0F2033] bg-[#E4F5FE] p-3">
                    {/* Mini Calendar Block */}
                    <div className="flex w-20 shrink-0 flex-col items-center rounded-xl border-[1.5px] border-[#0F2033] bg-[#F8FAFC] pb-2 shadow-[0_3px_0_#0F2033]">
                      <div className="w-full rounded-t-[10px] border-b-[1.5px] border-[#0F2033] bg-[#006BA0] py-0.5 text-center font-mono text-[9px] font-bold text-[#F8FAFC]">
                        DES
                      </div>
                      <span className="mt-1 font-mono text-lg font-extrabold leading-none text-[#0F2033]">
                        28
                      </span>
                      <div className="mt-1 flex gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#38EBA7]" />
                        <span className="h-1.5 w-1.5 rounded-full bg-[#FEE88C]" />
                        <span className="h-1.5 w-1.5 rounded-full bg-[#006BA0]" />
                      </div>
                    </div>

                    {/* Clean Rounded Running Activity Icon (matching Reference Photo 2) */}
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-[1.5px] border-[#0F2033] bg-[#C6E8D6] shadow-[0_3px_0_#0F2033]">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 80 80"
                        className="h-14 w-14"
                      >
                        {/* Hollow circle head */}
                        <circle
                          cx="32"
                          cy="17"
                          r="7.5"
                          fill="none"
                          stroke="#0F2033"
                          strokeWidth="6.5"
                        />
                        {/* Leading left arm & trailing bent right arm */}
                        <path
                          d="M 16 32 L 24 38 L 29 33"
                          fill="none"
                          stroke="#0F2033"
                          strokeWidth="6.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M 38 30 C 44 30, 50 35, 53 44"
                          fill="none"
                          stroke="#0F2033"
                          strokeWidth="6.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        {/* Arched running legs */}
                        <path
                          d="M 19 67 L 28 48 C 31 43, 37 44, 41 49 L 52 60 L 63 56"
                          fill="none"
                          stroke="#0F2033"
                          strokeWidth="6.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </div>

                  <div>
                    <h2 className="font-[family-name:var(--font-fredoka)] text-lg font-bold leading-tight text-[#0F2033]">
                      Lacak kebiasaanmu!
                    </h2>
                    <p className="mt-0.5 text-[11px] font-semibold text-[#3C5269]">
                      Kalender harian, target air minum &amp; gerak ringan.
                    </p>
                  </div>
                </div>

                {/* Card 1 (Center): Halo, aku Kindy! — Larger Mascot */}
                <div
                  ref={(el) => {
                    fanCardRefs.current[1] = el;
                  }}
                  onPointerEnter={() => fanControlRef.current?.hoverCard(1)}
                  onClick={() => fanControlRef.current?.bounceCard(1)}
                  style={{ transformOrigin: "50% 100%" }}
                  className="absolute inset-0 flex cursor-pointer flex-col justify-between overflow-hidden rounded-[26px] border-2 border-[#0F2033] bg-[#F8FAFC] px-4 pt-3.5 pb-0 shadow-[0_22px_44px_-12px_rgba(15,32,51,0.32)] will-change-transform"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[10px] font-extrabold text-[#3C5269]">
                          02
                        </span>
                        <span className="rounded-full border border-[#0F2033] bg-[#FEE88C] px-2 py-0.5 text-[9.5px] font-bold text-[#0F2033]">
                          Teman Harian
                        </span>
                      </div>
                      <h2 className="mt-1 font-[family-name:var(--font-fredoka)] text-base font-bold leading-tight text-[#0F2033]">
                        Halo, aku Kindy!
                      </h2>
                      <p className="text-[11px] font-semibold text-[#3C5269]">
                        Siap nemenin aktivitasmu.
                      </p>
                    </div>
                    <span
                      style={{
                        backgroundColor: activeMoodMeta.badgeBgVar,
                        color: activeMoodMeta.badgeFgVar,
                      }}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#0F2033]"
                    >
                      <ActiveMoodIcon aria-hidden="true" className="h-4 w-4" />
                    </span>
                  </div>

                  <div
                    style={{ backgroundColor: activeMoodMeta.badgeBgVar }}
                    className="mt-2 flex flex-1 flex-col items-center justify-end overflow-hidden rounded-t-[28px] px-2 pt-2 pb-0 transition-colors duration-300"
                  >
                    <MoodPeekMonster
                      mood={sharedMood}
                      outlined
                      size={182}
                      className="-mb-2 h-auto w-[166px] sm:w-[184px]"
                    />
                  </div>
                </div>

                {/* Card 2 (Right): Catat dan rencanakan aktivitasmu! — Notes + Wallet + Task */}
                <div
                  ref={(el) => {
                    fanCardRefs.current[2] = el;
                  }}
                  onPointerEnter={() => fanControlRef.current?.hoverCard(2)}
                  onClick={() => fanControlRef.current?.bounceCard(2)}
                  style={{ transformOrigin: "50% 100%" }}
                  className="absolute inset-0 flex cursor-pointer flex-col justify-between rounded-[26px] border-2 border-[#0F2033] bg-[#F8FAFC] p-4 shadow-[0_18px_38px_-12px_rgba(15,32,51,0.28)] will-change-transform"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-extrabold text-[#3C5269]">
                      03
                    </span>
                    <span className="rounded-full border border-[#0F2033] bg-[#FED6B8] px-2.5 py-0.5 text-[10px] font-bold text-[#0F2033]">
                      Notes · Dompet · Task
                    </span>
                  </div>

                  {/* Clean Icon Cluster: Notes + Dompet + Task */}
                  <div className="my-auto grid grid-cols-2 gap-2.5">
                    <div className="flex flex-col items-center justify-center rounded-2xl border-[1.5px] border-[#0F2033] bg-[#FED6B8] p-3 shadow-[0_3px_0_#0F2033]">
                      <NotebookPen
                        aria-hidden="true"
                        className="h-7 w-7 text-[#0F2033]"
                      />
                      <span className="mt-1 text-[10px] font-extrabold text-[#0F2033]">
                        Notes
                      </span>
                    </div>
                    <div className="flex flex-col items-center justify-center rounded-2xl border-[1.5px] border-[#0F2033] bg-[#C6E8F8] p-3 shadow-[0_3px_0_#0F2033]">
                      <Wallet
                        aria-hidden="true"
                        className="h-7 w-7 text-[#0F2033]"
                      />
                      <span className="mt-1 text-[10px] font-extrabold text-[#0F2033]">
                        Dompet
                      </span>
                    </div>
                    <div className="col-span-2 flex items-center justify-center gap-2 rounded-2xl border-[1.5px] border-[#0F2033] bg-[#C6E8D6] px-3 py-2 shadow-[0_3px_0_#0F2033]">
                      <CheckSquare
                        aria-hidden="true"
                        className="h-5 w-5 text-[#0F2033]"
                      />
                      <span className="text-[11px] font-extrabold text-[#0F2033]">
                        Task &amp; Fokus Terencana
                      </span>
                    </div>
                  </div>

                  <div>
                    <h2 className="font-[family-name:var(--font-fredoka)] text-base font-bold leading-tight text-[#0F2033]">
                      Catat dan rencanakan aktivitasmu!
                    </h2>
                  </div>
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
                scroll buat langsung nyobain!
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
