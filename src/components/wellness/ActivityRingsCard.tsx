"use client";

import { useId, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface KindyActivityRingItem {
  id: string;
  label: string;
  current: number;
  target: number;
  unit: string;
  color: string;
  colorEnd: string;
  bgTint: string;
}

const MAX_LAPS = 2;
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function ActivityRingsCard({
  rings,
  title = "Ring Wellness Hari Ini",
  subtitle = "Ringkasan progres pelan-pelan—tanpa tekanan.",
  compact = false,
  variant = "bold",
  className,
}: {
  rings: KindyActivityRingItem[];
  title?: string;
  subtitle?: string;
  compact?: boolean;
  variant?: "bold" | "soft";
  className?: string;
}) {
  const isSoft = variant === "soft";
  const uid = useId().replace(/:/g, "");
  const shouldReduceMotion = useReducedMotion();
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const svgSize = compact ? 112 : 176;
  const center = svgSize / 2;
  const strokeWidth = compact ? 11 : 15;
  const ringGap = compact ? 15 : 21;
  const baseRadius = center - strokeWidth * 0.7 - 4;

  const activeItem =
    rings.find((r) => r.id === hoveredId) ?? rings[0] ?? null;

  const overallPct = rings.length
    ? Math.round(
        rings.reduce((sum, r) => {
          const ratio = r.target > 0 ? Math.min(1, r.current / r.target) : 0;
          return sum + ratio;
        }, 0) /
          rings.length *
          100
      )
    : 0;

  return (
    <div
      className={cn(
        "flex items-center gap-4",
        compact
          ? isSoft
            ? "duo-card flex-row rounded-2xl p-3"
            : "flex-row rounded-2xl border-[1.5px] border-[#0F2033] bg-[#F8FAFC] p-3"
          : isSoft
            ? "duo-card flex-col rounded-[28px] p-5 sm:flex-row sm:gap-6"
            : "flex-col rounded-[28px] border-2 border-[#0F2033] bg-[#F8FAFC] p-5 shadow-[0_5px_0_#0F2033] sm:flex-row sm:gap-6",
        className
      )}
    >
      {/* Concentric SVG Activity Rings (Apple Activity Card style) */}
      <div
        style={{ width: svgSize, height: svgSize }}
        className="relative shrink-0"
      >
        <svg
          width={svgSize}
          height={svgSize}
          viewBox={`0 0 ${svgSize} ${svgSize}`}
          className="-rotate-90"
          aria-hidden="true"
        >
          <defs>
            {rings.map((ring) => (
              <linearGradient
                key={ring.id}
                id={`act-grad-${uid}-${ring.id}`}
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor={ring.color} />
                <stop offset="100%" stopColor={ring.colorEnd} />
              </linearGradient>
            ))}
          </defs>

          {rings.map((ring, idx) => {
            const radius = Math.max(14, baseRadius - idx * ringGap);
            const circumference = 2 * Math.PI * radius;
            const rawRatio = ring.target > 0 ? ring.current / ring.target : 0;
            const cappedRatio = Math.min(Math.max(rawRatio, 0), MAX_LAPS);
            const firstLap = Math.min(cappedRatio, 1);
            const dashOffset = circumference * (1 - firstLap);
            const isDimmed = hoveredId !== null && hoveredId !== ring.id;

            return (
              <g
                key={ring.id}
                style={{ opacity: isDimmed ? 0.35 : 1 }}
                className="transition-opacity duration-200"
              >
                {/* Track */}
                <circle
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  stroke={ring.color}
                  strokeOpacity={0.2}
                  strokeWidth={strokeWidth}
                />

                {/* Animated Progress Arc */}
                <motion.circle
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  stroke={`url(#act-grad-${uid}-${ring.id})`}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  initial={
                    shouldReduceMotion
                      ? false
                      : { strokeDashoffset: circumference }
                  }
                  animate={{ strokeDashoffset: dashOffset }}
                  transition={
                    shouldReduceMotion
                      ? { duration: 0.1 }
                      : {
                          duration: 0.85,
                          delay: idx * 0.12,
                          ease: EASE_OUT,
                        }
                  }
                />
              </g>
            );
          })}
        </svg>

        {/* Center Readout */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span
            className={cn(
              "font-mono font-extrabold tabular-nums leading-none text-[#0F2033]",
              compact ? "text-sm" : "text-xl"
            )}
          >
            {activeItem && hoveredId
              ? `${Math.round(
                  activeItem.target > 0
                    ? (activeItem.current / activeItem.target) * 100
                    : 0
                )}%`
              : `${overallPct}%`}
          </span>
          {!compact && (
            <span className="mt-1 max-w-[68px] truncate text-[10px] font-bold text-[#3C5269]">
              {activeItem && hoveredId ? activeItem.label : "Rata-rata"}
            </span>
          )}
        </div>
      </div>

      {/* Ring Legend & Metrics */}
      <div className="min-w-0 flex-1 space-y-2.5">
        {!compact && (
          <div className="mb-1">
            <h2 className="font-[family-name:var(--font-fredoka)] text-base font-bold text-[#0F2033]">
              {title}
            </h2>
            <p className="text-xs font-medium text-[#3C5269]">{subtitle}</p>
          </div>
        )}

        <div className={cn("grid gap-1.5", compact ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-3 lg:grid-cols-1")}>
          {rings.map((ring) => {
            const pct =
              ring.target > 0
                ? Math.round((ring.current / ring.target) * 100)
                : 0;
            const active = hoveredId === ring.id;
            return (
              <button
                key={ring.id}
                type="button"
                onMouseEnter={() => setHoveredId(ring.id)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(ring.id)}
                onBlur={() => setHoveredId(null)}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between gap-2 rounded-full text-left text-[#0F2033] transition-colors",
                  compact ? "px-2.5 py-1.5 text-[11px]" : "px-3 py-1.5 text-xs",
                  isSoft
                    ? active
                      ? "border-2 border-[#CFA019] border-b-[3px] border-b-[#A87E00] bg-[#FEE88C]"
                      : "border-2 border-[#DCE6F0] bg-[#F3F7FB]"
                    : cn(
                        "border-[1.5px] border-[#0F2033] bg-[#FCFEFF]",
                        active && "bg-[#FEE88C] shadow-[0_2px_0_#0F2033]"
                      )
                )}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: ring.color }}
                    className={cn(
                      "h-2.5 w-2.5 shrink-0 rounded-full border",
                      isSoft ? "border-[#0F2033]/25" : "border-[#0F2033]"
                    )}
                  />
                  <span className="truncate font-bold">{ring.label}</span>
                </span>
                <span className="shrink-0 font-mono font-bold tabular-nums opacity-85">
                  {ring.current}/{ring.target}
                  {compact ? "" : ` ${ring.unit}`} ({pct}%)
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
