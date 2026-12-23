"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronRight, Loader2 } from "lucide-react";
import { KindyBrandMark } from "@/components/brand/KindyBrandMark";
import { Mascot, type MascotPose } from "@/components/mascot/Mascot";

const SLIDES: Array<{
  pose: MascotPose;
  eyebrow: string;
  title: string;
  body: string;
  glowHex: string;
}> = [
  {
    pose: "wave",
    eyebrow: "KENALAN DULU YUK",
    title: "Hai! Aku Kindy, teman tenangmu.",
    body: "Di sini nggak ada target yang bikin stres atau membandingkan dirimu sama orang lain. Semua 100% privat buat kamu.",
    glowHex: "var(--brand-pastel)",
  },
  {
    pose: "hero",
    eyebrow: "CEK PERASAANMU",
    title: "Semua emosi boleh hadir di sini.",
    body: "Pilih perasaanmu tiap hari cuma dalam 1–2 tap. Kindy bakal dengerin dan kasih dukungan pelan-pelan sesuai rasamu.",
    glowHex: "var(--mood-happy-bg)",
  },
  {
    pose: "comfort",
    eyebrow: "ATUR HARI TANPA TEKANAN",
    title: "Tugas, fokus, catatan & jaga diri.",
    body: "Catat hal penting, fokus belajar pakai timer, jaga minum air, sampai atur uang jajan dalam satu ruang yang adem.",
    glowHex: "var(--mood-calm-bg)",
  },
  {
    pose: "celebrate",
    eyebrow: "SIAP MULAI",
    title: "Langkah kecil tiap hari sudah cukup.",
    body: "Yuk cek perasaanmu hari ini dulu, biar Kindy bisa nemenin kamu dengan pas.",
    glowHex: "var(--mood-energized-bg)",
  },
];

export function OnboardingCarousel({ fullName }: { fullName: string }) {
  const router = useRouter();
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
    <div className="flex min-h-screen w-full flex-col justify-between bg-bg-base px-5 py-6 sm:px-8 sm:py-8">
      {/* Top Progress Bar + Skip */}
      <div className="mx-auto w-full max-w-lg space-y-4">
        <div className="flex items-center justify-between">
          <KindyBrandMark size="sm" />
          <button
            type="button"
            disabled={finishing}
            onClick={() => void completeIntro()}
            className="cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold text-text-secondary transition-colors hover:bg-bg-sunken hover:text-text-primary disabled:opacity-50"
          >
            Lewati
          </button>
        </div>

        <div
          aria-label={`Langkah ${idx + 1} dari ${SLIDES.length}`}
          className="h-1.5 w-full overflow-hidden rounded-full bg-bg-sunken"
        >
          <motion.div
            initial={false}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.24 }}
            className="h-full rounded-full bg-[var(--brand-primary)]"
          />
        </div>
      </div>

      {/* Main Slide Content */}
      <div className="mx-auto my-auto flex w-full max-w-lg flex-col items-center py-6 text-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="flex w-full flex-col items-center"
          >
            <div
              style={{ backgroundColor: current.glowHex }}
              className="mb-6 flex h-52 w-52 items-center justify-center rounded-[2.5rem] border border-[var(--border-soft)] shadow-[var(--shadow-neu-up)] transition-colors duration-300"
            >
              <Mascot pose={current.pose} size={168} float priority />
            </div>

            <span className="font-mono text-[11px] font-semibold tracking-wider text-[var(--brand-primary)]">
              {current.eyebrow}
            </span>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
              {idx === 0 ? `Hai ${fullName}! Aku Kindy.` : current.title}
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-text-secondary sm:text-base">
              {current.body}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Step Controls */}
      <div className="mx-auto flex w-full max-w-lg items-center justify-between gap-4">
        <div className="flex items-center gap-1.5">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIdx(i)}
              aria-label={`Ke slide ${i + 1}`}
              className={`h-2 cursor-pointer rounded-full transition-all ${
                i === idx
                  ? "w-6 bg-[var(--brand-primary)]"
                  : "w-2 bg-[var(--border-ui)]/40"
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
          className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-[var(--border-ui)] bg-[#0F2033] px-6 py-3.5 text-sm font-semibold text-[#F8FAFC] shadow-[var(--shadow-neu-up)] transition-transform hover:-translate-y-0.5 disabled:opacity-60 dark:bg-[#64B8E8] dark:text-[#0F2033]"
        >
          {finishing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : null}
          <span>{isLast ? "Mulai Check-In" : "Lanjut"}</span>
          {!isLast && <ChevronRight className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}
