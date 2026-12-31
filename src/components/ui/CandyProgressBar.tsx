"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export type CandyProgressTone = "blue" | "gold" | "mint" | "coral";

export interface CandyProgressBarProps {
  value: number;
  max: number;
  tone?: CandyProgressTone;
  height?: "sm" | "md" | "lg" | number;
  label?: string;
  rewardSlot?: ReactNode;
  showValue?: boolean;
  className?: string;
}

const TONE_STYLES: Record<
  CandyProgressTone,
  {
    trackBg: string;
    trackBorder: string;
    fillBg: string;
    fillLip: string;
    labelInk: string;
  }
> = {
  blue: {
    trackBg: "#E4F1FA",
    trackBorder: "#C5DFF0",
    fillBg: "#006BA0",
    fillLip: "#004E75",
    labelInk: "#0F2033",
  },
  gold: {
    trackBg: "#FFF6CF",
    trackBorder: "#F2D572",
    fillBg: "#FFD84D",
    fillLip: "#C99100",
    labelInk: "#4A3200",
  },
  mint: {
    trackBg: "#E6F7EC",
    trackBorder: "#A9DFBF",
    fillBg: "#32B36B",
    fillLip: "#1D7F49",
    labelInk: "#14532D",
  },
  coral: {
    trackBg: "#FCEAEA",
    trackBorder: "#F4B8B8",
    fillBg: "#F06A6A",
    fillLip: "#B94444",
    labelInk: "#7F1D1D",
  },
};

const HEIGHT_PX: Record<"sm" | "md" | "lg", number> = {
  sm: 10,
  md: 14,
  lg: 20,
};

/**
 * Playful tactile flat progress bar with top candy-shine highlight and reduced-motion-safe spring fill.
 */
export function CandyProgressBar({
  value,
  max,
  tone = "blue",
  height = "md",
  label,
  rewardSlot,
  showValue = true,
  className,
}: CandyProgressBarProps) {
  const shouldReduceMotion = useReducedMotion();
  const safeMax = Math.max(1, max);
  const clamped = Math.max(0, Math.min(value, safeMax));
  const pct = Math.round((clamped / safeMax) * 100);
  const palette = TONE_STYLES[tone];
  const barHeight = typeof height === "number" ? Math.max(8, height) : HEIGHT_PX[height];

  return (
    <div className={cn("w-full space-y-1.5", className)}>
      {(label || showValue || rewardSlot) && (
        <div className="flex items-center justify-between gap-2 text-xs">
          {label ? (
            <span
              style={{ color: palette.labelInk }}
              className="truncate font-bold"
            >
              {label}
            </span>
          ) : (
            <span />
          )}

          <div className="flex shrink-0 items-center gap-2">
            {showValue && (
              <span className="font-mono text-[11px] font-bold tabular-nums text-[#3C5269]">
                {clamped}/{safeMax}
              </span>
            )}
            {rewardSlot}
          </div>
        </div>
      )}

      <div
        role="progressbar"
        aria-label={label ?? "Progres"}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={clamped}
        style={{
          height: `${barHeight}px`,
          backgroundColor: palette.trackBg,
          borderColor: palette.trackBorder,
        }}
        className="relative w-full overflow-hidden rounded-full border-[1.5px] p-[2px]"
      >
        <motion.div
          initial={shouldReduceMotion ? false : { width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={
            shouldReduceMotion
              ? { duration: 0.01 }
              : { type: "spring", stiffness: 220, damping: 24, mass: 0.8 }
          }
          style={{
            backgroundColor: palette.fillBg,
            boxShadow: `inset 0 -2px 0 ${palette.fillLip}`,
          }}
          className={cn(
            "relative h-full rounded-full transition-colors",
            clamped > 0 && "min-w-[10px]"
          )}
        >
          <span
            aria-hidden="true"
            className="kindy-candy-shine pointer-events-none absolute inset-x-1 top-[1px] h-[42%] rounded-full"
          />
        </motion.div>
      </div>
    </div>
  );
}
