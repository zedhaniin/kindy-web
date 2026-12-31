"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";
import {
  KindyMonsterFace2D,
  KindyMonsterMascot2D,
  KindyWordmark2D,
} from "@/components/brand/KindyMonster2DAssets";

const ONBOARDING_HABITS = [
  {
    id: "water",
    label: "Minum 8 gelas air",
    detail: "Pengingat ringan sepanjang hari",
  },
  {
    id: "sleep",
    label: "Tidur lebih teratur",
    detail: "Wind-down tenang sebelum jam 11",
  },
  {
    id: "journal",
    label: "Jurnal 5 menit",
    detail: "Catat satu hal baik hari ini",
  },
  {
    id: "stretch",
    label: "Gerak & stretching",
    detail: "Peregangan singkat 10 menit",
  },
] as const;

export function OnboardingCarousel({ fullName }: { fullName: string }) {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [selectedHabits, setSelectedHabits] = useState<string[]>([
    "water",
    "journal",
  ]);
  const [finishing, setFinishing] = useState(false);

  const firstName = fullName.trim().split(/\s+/)[0] || "Temen";

  function toggleHabit(id: string) {
    setSelectedHabits((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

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
    <div className="kindy-app flex min-h-screen w-full items-center justify-center bg-[#F4F8FC] text-[#0F2033] sm:p-6">
      <div className="relative flex min-h-screen w-full flex-col overflow-hidden bg-[#F8FAFC] sm:min-h-[680px] sm:max-w-[440px] sm:rounded-[36px] sm:border-2 sm:border-[#DCE6F0] sm:border-b-[5px] sm:border-b-[#C4D4E4] sm:shadow-[0_24px_60px_-16px_rgba(15,32,51,0.16)]">
        <AnimatePresence mode="wait">
          {/* STEP 0: SKY SPLASH SCREEN */}
          {step === 0 && (
            <motion.div
              key="onb-step-0"
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -12 }}
              transition={{ duration: 0.22 }}
              className="relative flex flex-1 flex-col items-center justify-between bg-[#52B3EC] px-6 pt-8 pb-10 select-none"
            >
              <div className="flex w-full items-center justify-between">
                <span className="w-14" aria-hidden="true" />
                <span
                  aria-hidden="true"
                  className="h-1.5 w-12 rounded-full bg-[#FCFEFF]/35"
                />
                <button
                  type="button"
                  disabled={finishing}
                  onClick={() => void completeIntro()}
                  className="cursor-pointer rounded-full bg-[#FCFEFF]/20 px-3 py-1 text-[11px] font-bold text-[#FCFEFF] transition-colors hover:bg-[#FCFEFF]/30 disabled:opacity-50"
                >
                  Lewati
                </button>
              </div>

              <button
                type="button"
                onClick={() => setStep(1)}
                aria-label="Lanjut dari layar pembuka Kindy"
                className="flex flex-1 cursor-pointer flex-col items-center justify-center gap-4 focus:outline-none"
              >
                <motion.div
                  animate={
                    shouldReduceMotion ? undefined : { y: [0, -6, 0] }
                  }
                  transition={{
                    repeat: Number.POSITIVE_INFINITY,
                    duration: 1.6,
                    ease: "easeInOut",
                  }}
                >
                  <KindyMonsterFace2D
                    size={168}
                    mood="smiling"
                    title="Kindy 2D tersenyum"
                  />
                </motion.div>
              </button>

              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex cursor-pointer flex-col items-center gap-2.5 focus:outline-none"
              >
                <KindyWordmark2D
                  colorClass="text-[#FCFEFF]"
                  sizeClass="text-[44px]"
                />
                <span className="rounded-full bg-[#FCFEFF]/20 px-4 py-1 text-xs font-bold text-[#FCFEFF]">
                  Ketuk untuk mulai
                </span>
              </button>
            </motion.div>
          )}

          {/* STEP 1: WELCOME & MEET KINDY */}
          {step === 1 && (
            <motion.div
              key="onb-step-1"
              initial={shouldReduceMotion ? false : { opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, x: -18 }}
              transition={{ duration: 0.22 }}
              className="flex flex-1 flex-col justify-between bg-[#F8FAFC] px-6 pt-6 pb-8"
            >
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep(0)}
                  aria-label="Kembali ke Splash"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#3C5269] transition-colors hover:bg-[#EBF2F8]"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#E3ECF4]">
                  <div className="h-full w-1/3 rounded-full bg-[#52B3EC] transition-all duration-300" />
                </div>
                <button
                  type="button"
                  disabled={finishing}
                  onClick={() => void completeIntro()}
                  className="cursor-pointer rounded-full px-2.5 py-1 text-xs font-bold text-[#3C5269] hover:text-[#0F2033]"
                >
                  Lewati
                </button>
              </div>

              <div className="my-auto flex flex-col items-center gap-4 py-6 text-center">
                <div className="relative max-w-[268px] rounded-2xl border-2 border-[#DCE6F0] bg-[#FCFEFF] px-4 py-3 shadow-[0_4px_12px_rgba(15,32,51,0.06)]">
                  <p className="text-sm font-bold leading-snug text-[#0F2033]">
                    “Hai {firstName}! Aku Kindy, siap nemenin kebiasaan baikmu tiap hari.”
                  </p>
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-[#DCE6F0] bg-[#FCFEFF]"
                  />
                </div>

                <KindyMonsterMascot2D
                  size={196}
                  pose="wave"
                  title="Kindy 2D menyapa"
                />

                <p className="max-w-xs text-xs leading-relaxed font-medium text-[#3C5269] sm:text-sm">
                  Cukup langkah kecil yang konsisten—Kindy bakal nemenin dari kamar pagimu sampai malam.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-[#3CA3E0] border-b-[4px] border-b-[#2B87C2] bg-[#52B3EC] text-sm font-extrabold text-[#FCFEFF] transition-all hover:bg-[#3FA4E1] active:translate-y-[2px] active:border-b-2"
              >
                <span>Mulai Kenalan</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </motion.div>
          )}

          {/* STEP 2: PICK FIRST HABITS */}
          {step === 2 && (
            <motion.div
              key="onb-step-2"
              initial={shouldReduceMotion ? false : { opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, x: -18 }}
              transition={{ duration: 0.22 }}
              className="flex flex-1 flex-col justify-between gap-4 bg-[#F8FAFC] px-6 pt-6 pb-8"
            >
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  aria-label="Kembali"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#3C5269] transition-colors hover:bg-[#EBF2F8]"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#E3ECF4]">
                  <div className="h-full w-2/3 rounded-full bg-[#52B3EC] transition-all duration-300" />
                </div>
                <button
                  type="button"
                  disabled={finishing}
                  onClick={() => void completeIntro()}
                  className="cursor-pointer rounded-full px-2.5 py-1 text-xs font-bold text-[#3C5269] hover:text-[#0F2033]"
                >
                  Lewati
                </button>
              </div>

              <div className="flex items-center gap-3 pt-1">
                <KindyMonsterFace2D
                  size={60}
                  mood={selectedHabits.length > 0 ? "smiling" : "curious"}
                  title="Reaksi Kindy 2D"
                />
                <div className="text-left">
                  <h1 className="font-[family-name:var(--font-fredoka)] text-lg font-bold leading-tight text-[#0F2033]">
                    Mau mulai kebiasaan apa dulu?
                  </h1>
                  <p className="mt-0.5 text-xs font-medium text-[#3C5269]">
                    {selectedHabits.length} kebiasaan dipilih
                  </p>
                </div>
              </div>

              <div className="my-auto space-y-2.5 py-2">
                {ONBOARDING_HABITS.map((habit) => {
                  const isPicked = selectedHabits.includes(habit.id);
                  return (
                    <button
                      key={habit.id}
                      type="button"
                      onClick={() => toggleHabit(habit.id)}
                      aria-pressed={isPicked}
                      className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-all ${
                        isPicked
                          ? "border-[#52B3EC] border-b-[4px] border-b-[#2B87C2] bg-[#E9F6FE] text-[#0F2033]"
                          : "border-[#DCE6F0] border-b-[4px] border-b-[#C4D4E4] bg-[#FCFEFF] text-[#0F2033] hover:bg-[#F4F8FC]"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold leading-tight sm:text-sm">
                          {habit.label}
                        </div>
                        <div className="mt-0.5 truncate text-[11px] font-medium text-[#3C5269]">
                          {habit.detail}
                        </div>
                      </div>
                      <span
                        className={`flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-full border-2 ${
                          isPicked
                            ? "border-[#2B87C2] bg-[#52B3EC] text-[#FCFEFF]"
                            : "border-[#CBD8E6] bg-[#FCFEFF]"
                        }`}
                      >
                        {isPicked && <Check className="h-3 w-3 stroke-[3]" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setStep(3)}
                disabled={selectedHabits.length === 0}
                className="inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-[#3CA3E0] border-b-[4px] border-b-[#2B87C2] bg-[#52B3EC] text-sm font-extrabold text-[#FCFEFF] transition-all hover:bg-[#3FA4E1] active:translate-y-[2px] active:border-b-2 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <span>Lanjutkan</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </motion.div>
          )}

          {/* STEP 3: READY TO ENTER KINDY'S ROOM */}
          {step === 3 && (
            <motion.div
              key="onb-step-3"
              initial={shouldReduceMotion ? false : { opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, x: -18 }}
              transition={{ duration: 0.22 }}
              className="flex flex-1 flex-col justify-between bg-[#F8FAFC] px-6 pt-6 pb-8"
            >
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  aria-label="Kembali"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#3C5269] transition-colors hover:bg-[#EBF2F8]"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#E3ECF4]">
                  <div className="h-full w-full rounded-full bg-[#52B3EC] transition-all duration-300" />
                </div>
              </div>

              <div className="my-auto flex flex-col items-center gap-4 py-6 text-center">
                <KindyMonsterMascot2D
                  size={200}
                  pose="celebrate"
                  title="Kindy 2D melompat ceria"
                />
                <div className="space-y-2 px-2">
                  <h1 className="font-[family-name:var(--font-fredoka)] text-2xl font-bold tracking-tight text-[#0F2033]">
                    Kamar Kindy sudah siap!
                  </h1>
                  <p className="max-w-xs text-xs leading-relaxed font-medium text-[#3C5269] sm:text-sm">
                    {selectedHabits.length} target kebiasaanmu siap dijaga bareng Kindy setiap hari—pelan-pelan dan tanpa tekanan.
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={finishing}
                onClick={() => void completeIntro()}
                className="duo-btn-primary inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl text-sm font-extrabold disabled:opacity-60"
              >
                {finishing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <span>Masuk ke Kamar Kindy</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
