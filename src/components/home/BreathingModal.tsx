"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Wind, X } from "lucide-react";

const PHASES = [
  { label: "Tarik napas pelan...", seconds: 4, scale: 1.18 },
  { label: "Tahan sebentar...", seconds: 4, scale: 1.18 },
  { label: "Embuskan perlahan...", seconds: 4, scale: 0.92 },
] as const;

export function BreathingModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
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
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.94, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="bento-card relative w-full max-w-sm rounded-3xl border border-[var(--border-ui)] p-7 text-center"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup latihan napas"
              className="absolute right-4 top-4 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-[var(--border-ui)] bg-bg-surface text-text-secondary"
            >
              <X className="h-4 w-4" />
            </button>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--mood-calm-bg)] px-3 py-1 font-mono text-[11px] font-semibold text-[var(--mood-calm-fg)]">
              <Wind className="h-3.5 w-3.5" />
              LATIHAN NAPAS 4-4-4
            </span>

            <div className="my-8 flex items-center justify-center">
              <motion.div
                animate={{ scale: phase.scale }}
                transition={{ duration: 1.4, ease: "easeInOut" }}
                className="flex h-36 w-36 flex-col items-center justify-center rounded-full border border-[var(--border-ui)] bg-[var(--brand-pastel)] shadow-[var(--shadow-neu-up)]"
              >
                <span className="font-mono text-3xl font-bold tabular-nums text-text-primary">
                  {secLeft}
                </span>
                <span className="mt-1 text-[11px] font-semibold text-text-secondary">
                  detik
                </span>
              </motion.div>
            </div>

            <p className="text-base font-bold text-text-primary">
              {phase.label}
            </p>
            <p className="mt-1.5 text-xs text-text-secondary">
              Ikuti ritme lingkaran pelan-pelan. Nggak usah buru-buru.
            </p>

            <button
              type="button"
              onClick={onClose}
              className="mt-6 w-full cursor-pointer rounded-2xl border border-[var(--border-ui)] bg-bg-surface py-3 text-sm font-semibold text-text-primary shadow-[var(--shadow-neu-up)]"
            >
              Sudah Lebih Tenang
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
