"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Wind, X } from "lucide-react";
import { MoodPeekMonster } from "@/components/mascot/MoodPeekMonster";

const PHASES = [
  { label: "Tarik napas pelan...", seconds: 4, scale: 1.16, bg: "#AEE2FA" },
  { label: "Tahan sebentar...", seconds: 4, scale: 1.16, bg: "#FEE88C" },
  { label: "Embuskan perlahan...", seconds: 4, scale: 0.92, bg: "#C6E8D6" },
] as const;

export function BreathingModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const shouldReduceMotion = useReducedMotion();
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secLeft, setSecLeft] = useState(4);

  useEffect(() => {
    if (!open) return;
    const timer = setInterval(() => {
      setSecLeft((prev) => {
        if (prev > 1) return prev - 1;
        setPhaseIdx((p) => (p + 1) % PHASES.length);
        return 4;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [open]);

  const phase = PHASES[phaseIdx];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2033]/50 p-4 backdrop-blur-[2px]"
        >
          <motion.div
            initial={shouldReduceMotion ? false : { scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.94, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-[32px] border-2 border-[#0F2033] bg-[#FBF7F0] p-7 text-center shadow-[0_6px_0_#0F2033]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup latihan napas"
              className="bento-interactive absolute right-4 top-4 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#F8FAFC] text-[#0F2033]"
            >
              <X className="h-4 w-4" />
            </button>

            <span className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#0F2033] bg-[#C6E8D6] px-3 py-1 font-mono text-[11px] font-bold text-[#206B47]">
              <Wind className="h-3.5 w-3.5" />
              LATIHAN NAPAS 4-4-4
            </span>

            <div className="my-7 flex items-center justify-center">
              <motion.div
                animate={
                  shouldReduceMotion
                    ? { backgroundColor: phase.bg }
                    : { scale: phase.scale, backgroundColor: phase.bg }
                }
                transition={{ duration: 1.4, ease: "easeInOut" }}
                className="flex h-36 w-36 flex-col items-center justify-center rounded-full border-2 border-[#0F2033] shadow-[0_5px_0_#0F2033]"
              >
                <span className="font-[family-name:var(--font-titan)] text-4xl tabular-nums text-[#0F2033]">
                  {secLeft}
                </span>
                <span className="font-mono text-[11px] font-bold text-[#0F2033]/75">
                  detik
                </span>
              </motion.div>
            </div>

            <div className="mx-auto -mt-2 mb-2 flex justify-center">
              <MoodPeekMonster mood="calm" outlined sitting size={88} />
            </div>

            <p className="font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#0F2033]">
              {phase.label}
            </p>
            <p className="mt-1 text-xs font-medium text-[#3C5269]">
              Ikuti ritme lingkarannya pelan-pelan aja.
            </p>

            <button
              type="button"
              onClick={onClose}
              className="kindy-pill-btn mt-5 w-full cursor-pointer bg-[#FEE88C] py-3 text-sm font-bold text-[#0F2033]"
            >
              Udah Lebih Santai
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
