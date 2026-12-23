"use client";

import { KindyBrandMark } from "@/components/brand/KindyBrandMark";
import { Mascot } from "@/components/mascot/Mascot";

export function KindyPreloader({
  label = "Menyiapkan ruang tenangmu...",
}: {
  label?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[70vh] w-full flex-col items-center justify-center px-4 py-12"
    >
      <div className="bento-card flex flex-col items-center gap-4 rounded-3xl px-8 py-7 text-center">
        <Mascot pose="wave" size={112} float />
        <KindyBrandMark size="md" />
        <p className="font-mono text-xs font-medium text-text-secondary">
          {label}
        </p>
      </div>
    </div>
  );
}
