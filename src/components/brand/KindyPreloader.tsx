"use client";

import { KindyBrandMark } from "@/components/brand/KindyBrandMark";
import { MoodPeekMonster } from "@/components/mascot/MoodPeekMonster";

export function KindyPreloader({
  label = "Nyiapin ruang harianmu bentar...",
}: {
  label?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[70vh] w-full flex-col items-center justify-center bg-[#FBF7F0] px-4 py-12"
    >
      <div className="flex flex-col items-center gap-3 rounded-[28px] border-2 border-[#0F2033] bg-[#AEE2FA] px-8 pt-7 pb-6 text-center shadow-[0_6px_0_#0F2033]">
        <MoodPeekMonster
          waving
          outlined
          size={156}
          waveArcColor="#006BA0"
          className="animate-kindy-float"
        />
        <div className="rounded-full border-2 border-[#0F2033] bg-[#F8FAFC] px-4 py-1.5 shadow-[0_3px_0_#0F2033]">
          <KindyBrandMark size="sm" />
        </div>
        <p className="font-mono text-xs font-bold text-[#0F2033]">{label}</p>
      </div>
    </div>
  );
}
