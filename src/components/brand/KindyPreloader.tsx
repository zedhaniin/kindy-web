"use client";

import { motion } from "motion/react";
import { KindyIcon } from "@/components/brand/KindyIcon";
import { KindyLogo } from "@/components/brand/KindyLogo";

export function KindyPreloader({
  label = "Menyiapkan ruang amanmu...",
}: {
  label?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[70vh] w-full flex-col items-center justify-center px-4 py-12"
    >
      <div className="neu-card flex flex-col items-center gap-4 rounded-[2rem] border-2 border-stage-950/75 px-8 py-7 text-center">
        <motion.div
          animate={{ y: [0, -8, 0], rotate: [-2, 2, -2] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          className="neu-well rounded-3xl p-3"
        >
          <KindyIcon size={60} title="kindy memuat halaman" />
        </motion.div>

        <KindyLogo size="sm" />

        <p className="font-mono text-xs font-bold text-[#6E6A63]">{label}</p>
      </div>
    </div>
  );
}
