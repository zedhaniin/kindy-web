"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

interface RubberSegmentProps<T extends string> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId?: string;
  activeBg?: string;
  className?: string;
}

export function RubberSegment<T extends string>({
  options,
  value,
  onChange,
  layoutId = "rubber-segment-pill",
  activeBg = "bg-sunny",
  className = "",
}: RubberSegmentProps<T>) {
  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex flex-wrap items-center gap-1 rounded-2xl border-2 border-stage-950/75 bg-white p-1 shadow-[4px_4px_0px_rgba(30,32,48,0.15)]",
        className
      )}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              "relative cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-black transition-colors",
              active ? "text-stage-950" : "text-slate-600 hover:text-stage-950"
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{
                  type: "spring",
                  stiffness: 420,
                  damping: 24,
                  mass: 0.8,
                }}
                className={cn(
                  "absolute inset-0 rounded-xl border-2 border-stage-950/75 shadow-[2px_3px_0px_rgba(30,32,48,0.15)]",
                  activeBg
                )}
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              <span>{opt.label}</span>
              {typeof opt.count === "number" && (
                <span className="rounded-md bg-stage-950/10 px-1.5 py-0.2 font-mono text-[10px]">
                  {opt.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
