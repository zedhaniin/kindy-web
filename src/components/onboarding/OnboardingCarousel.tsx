"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronRight, Loader2 } from "lucide-react";
import { KindyBrandMark } from "@/components/brand/KindyBrandMark";
import { KindySpeechBubble } from "@/components/mascot/KindySpeechBubble";
import { MoodPeekMonster } from "@/components/mascot/MoodPeekMonster";
import type { MoodType } from "@/db/schema";

interface OnboardingSlide {
  eyebrow: string;
  title: string;
  bubble: string;
  body: string;
  cardHex: string;
  mood: MoodType | null;
  waving?: boolean;
  sitting?: boolean;
  cheering?: boolean;
}

const SLIDES: OnboardingSlide[] = [
  {
    eyebrow: "Kenalan dulu yuk",
    title: "HALO, AKU KINDY.",
    bubble: "Pelan-pelan aja bareng aku, aman kok.",
    body: "Tempat simpel buat nemenin hari-harimu. Nggak ada sistem skor kaku atau bandingin diri sama orang lain. Semua privat.",
    cardHex: "#AEE2FA",
    mood: null,
    waving: true,
  },
  {
    eyebrow: "Cek rasa harian",
    title: "SEMUA MOOD BOLEH HADIR.",
    bubble: "Seneng, capek, atau kesel? Cerita aja.",
    body: "Pilih perasaanmu tiap hari dalam hitungan detik. Nanti aku sesuaikan sapaan dan temani ritmemu hari itu.",
    cardHex: "#FEE88C",
    mood: "happy",
    sitting: true,
  },
  {
    eyebrow: "Ringan & praktis",
    title: "ATUR HARI TANPA DRAMA.",
    bubble: "Satu beres udah lumayan banget!",
    body: "Dari checklist tugas, timer fokus, catatan bebas, minum air, sampai uang jajan—semua nyambung dalam satu tempat.",
    cardHex: "#C6E8D6",
    mood: "calm",
    sitting: true,
  },
  {
    eyebrow: "Siap mulai",
    title: "LANGKAH KECIL UDAH CUKUP.",
    bubble: "Gas, kita cobain check-in pertama?",
    body: "Kalau suatu hari bolong, streak nggak langsung hangus gitu aja. Yuk mulai pelan-pelan dari hari ini.",
    cardHex: "#FED6B8",
    mood: "energized",
    cheering: true,
  },
];

export function OnboardingCarousel({ fullName }: { fullName: string }) {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const [idx, setIdx] = useState(0);
  const [finishing, setFinishing] = useState(false);

  const current = SLIDES[idx];
  const isLast = idx === SLIDES.length - 1;
  const progressPercent = ((idx + 1) / SLIDES.length) * 100;

  async function completeIntro() {
    if (finishing) return;
    setFinishing(true);
    try {
      await fetch("/api/auth/onboarding", { method: "POST" });
      router.push("/home");
      router.refresh();
    } catch {
      setFinishing(false);
    }
  }

  return (
    <div className="flex min-h-screen w-full flex-col justify-between bg-[#FBF7F0] px-5 py-6 text-[#0F2033] sm:px-8 sm:py-8">
      {/* Top Bar + Pill Skip + Progress */}
      <div className="mx-auto w-full max-w-xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center rounded-full border-2 border-[#0F2033] bg-[#F8FAFC] px-3 py-1.5 shadow-[0_3px_0_#0F2033]">
            <KindyBrandMark size="sm" />
          </div>
          <button
            type="button"
            disabled={finishing}
            onClick={() => void completeIntro()}
            className="bento-interactive cursor-pointer rounded-full bg-[#F8FAFC] px-4 py-1.5 text-xs font-bold text-[#0F2033] disabled:opacity-50"
          >
            Lewati
          </button>
        </div>

        <div
          aria-label={`Langkah ${idx + 1} dari ${SLIDES.length}`}
          className="h-3 w-full overflow-hidden rounded-full border-2 border-[#0F2033] bg-[#E4ECF4] p-0.5"
        >
          <motion.div
            initial={false}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.28 }}
            className="h-full rounded-full bg-[#006BA0]"
          />
        </div>
      </div>

      {/* Main Color-Block Onboarding Card */}
      <div className="mx-auto my-auto flex w-full max-w-xl flex-col items-center py-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={idx}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
            style={{ backgroundColor: current.cardHex }}
            className="flex w-full flex-col items-center rounded-[32px] border-2 border-[#0F2033] px-6 pt-6 pb-8 text-center shadow-[0_6px_0_#0F2033] sm:px-10 sm:py-9"
          >
            <KindySpeechBubble align="center" className="mb-3 max-w-xs">
              <p className="text-xs font-bold text-[#0F2033]">
                “{current.bubble}”
              </p>
            </KindySpeechBubble>

            <div className="my-2 flex items-end justify-center">
              <MoodPeekMonster
                mood={current.mood}
                waving={current.waving}
                sitting={current.sitting}
                cheering={current.cheering}
                outlined
                size={196}
                waveArcColor="#006BA0"
              />
            </div>

            <span className="mt-2 font-[family-name:var(--font-hand)] text-xl font-bold text-[#006BA0]">
              {current.eyebrow}
            </span>
            <h1 className="mt-1 font-[family-name:var(--font-titan)] text-2xl leading-tight tracking-tight text-[#0F2033] sm:text-4xl">
              {idx === 0
                ? `HAI ${fullName.toUpperCase().split(" ")[0]}, AKU KINDY!`
                : current.title}
            </h1>
            <p className="mt-3 max-w-md text-sm font-medium leading-relaxed text-[#0F2033]/85 sm:text-base">
              {current.body}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Step Controls */}
      <div className="mx-auto flex w-full max-w-xl items-center justify-between gap-4">
        <div className="flex items-center gap-2 rounded-full border-2 border-[#0F2033] bg-[#F8FAFC] px-3 py-2 shadow-[0_3px_0_#0F2033]">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIdx(i)}
              aria-label={`Ke slide ${i + 1}`}
              className={`h-2.5 cursor-pointer rounded-full transition-all ${
                i === idx
                  ? "w-7 border border-[#0F2033] bg-[#FEE88C]"
                  : "w-2.5 bg-[#0F2033]/25 hover:bg-[#0F2033]/45"
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          disabled={finishing}
          onClick={() => {
            if (isLast) {
              void completeIntro();
            } else {
              setIdx((prev) => prev + 1);
            }
          }}
          className="kindy-pill-btn inline-flex cursor-pointer items-center gap-2 bg-[#0F2033] px-7 py-3.5 text-sm font-bold text-[#FEE88C] disabled:opacity-60"
        >
          {finishing && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{isLast ? "Mulai Check-In" : "Lanjut"}</span>
          {!isLast && <ChevronRight className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}
