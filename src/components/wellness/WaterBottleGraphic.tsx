"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";

/**
 * Interactive SVG Water Bottle whose liquid level smoothly rises
 * and falls with gentle surface waves as the user logs glasses of water.
 */
export function WaterBottleGraphic({
  percent,
  completed,
  onAddGlass,
}: {
  percent: number;
  completed: boolean;
  onAddGlass: () => void;
}) {
  const uid = useId().replace(/:/g, "");
  const clipId = `bottle-clip-${uid}`;
  const gradId = `bottle-grad-${uid}`;
  const shouldReduceMotion = useReducedMotion();

  const clamped = Math.max(0, Math.min(100, percent));
  // Bottle interior spans y=30 to y=166 (total 136px fillable height)
  const interiorBottom = 166;
  const interiorHeight = 134;
  const fillPx = (clamped / 100) * interiorHeight;
  const waterSurfaceY = interiorBottom - fillPx;

  return (
    <button
      type="button"
      onClick={onAddGlass}
      aria-label={`Botol air (${clamped}% terisi). Klik untuk tambah 1 gelas`}
      title="Klik botol untuk +1 gelas air"
      className="group relative flex shrink-0 cursor-pointer flex-col items-center rounded-3xl p-2 transition-transform hover:scale-[1.03] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-[var(--brand-primary)]"
    >
      <svg
        width="108"
        height="176"
        viewBox="0 0 108 176"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-xs"
      >
        <defs>
          <clipPath id={clipId}>
            <rect x="20" y="28" width="68" height="138" rx="20" />
          </clipPath>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor={completed ? "#49C580" : "#56B7EA"}
            />
            <stop
              offset="100%"
              stopColor={completed ? "#18864D" : "#006BA0"}
            />
          </linearGradient>
        </defs>

        {/* Bottle Cap & Neck */}
        <rect
          x="36"
          y="4"
          width="36"
          height="14"
          rx="5"
          fill="#0F2033"
          className="dark:fill-[#64B8E8]"
        />
        <rect
          x="32"
          y="18"
          width="44"
          height="8"
          rx="4"
          fill="var(--bg-sunken)"
          stroke="var(--border-ui)"
          strokeWidth="1.5"
        />

        {/* Bottle Interior Background */}
        <rect
          x="20"
          y="28"
          width="68"
          height="138"
          rx="20"
          fill="var(--bg-base)"
        />

        {/* Animated Liquid inside clipped bottle silhouette */}
        <g clipPath={`url(#${clipId})`}>
          <motion.g
            initial={false}
            animate={{ y: waterSurfaceY }}
            transition={
              shouldReduceMotion
                ? { duration: 0.15 }
                : { type: "spring", stiffness: 120, damping: 18 }
            }
          >
            {/* Back Wave */}
            <motion.path
              d="M -40 4 Q -25 -2 -10 4 T 20 4 T 50 4 T 80 4 T 110 4 T 140 4 L 140 160 L -40 160 Z"
              fill={completed ? "#7CE0A6" : "#8AD0F5"}
              opacity="0.55"
              animate={
                shouldReduceMotion || clamped === 0
                  ? undefined
                  : { x: [0, 30, 0] }
              }
              transition={
                shouldReduceMotion
                  ? undefined
                  : { repeat: Infinity, duration: 5.5, ease: "easeInOut" }
              }
            />

            {/* Main Liquid Body + Front Wave */}
            <motion.path
              d="M -40 6 Q -25 11 -10 6 T 20 6 T 50 6 T 80 6 T 110 6 T 140 6 L 140 160 L -40 160 Z"
              fill={`url(#${gradId})`}
              animate={
                shouldReduceMotion || clamped === 0
                  ? undefined
                  : { x: [0, -30, 0] }
              }
              transition={
                shouldReduceMotion
                  ? undefined
                  : { repeat: Infinity, duration: 4.2, ease: "easeInOut" }
              }
            />

            {/* Subtle rising bubbles when water > 0% */}
            {clamped > 5 && (
              <>
                <circle cx="38" cy="28" r="2.5" fill="#FDFEFF" opacity="0.45" />
                <circle cx="64" cy="42" r="3" fill="#FDFEFF" opacity="0.35" />
                <circle cx="50" cy="60" r="2" fill="#FDFEFF" opacity="0.4" />
              </>
            )}
          </motion.g>
        </g>

        {/* Glass Measurement Lines */}
        <line
          x1="72"
          y1="62"
          x2="82"
          y2="62"
          stroke="var(--border-ui)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <line
          x1="68"
          y1="97"
          x2="82"
          y2="97"
          stroke="var(--border-ui)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <line
          x1="72"
          y1="132"
          x2="82"
          y2="132"
          stroke="var(--border-ui)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Glass Reflection Highlight */}
        <path
          d="M 29 44 L 29 144"
          stroke="#FDFEFF"
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.48"
        />

        {/* Crisp Bottle Outer Frame */}
        <rect
          x="20"
          y="28"
          width="68"
          height="138"
          rx="20"
          stroke="var(--border-ui)"
          strokeWidth="2"
        />
      </svg>

      <span className="mt-1 rounded-full border border-[var(--border-soft)] bg-bg-base px-2.5 py-0.5 font-mono text-[11px] font-bold tabular-nums text-text-primary">
        {clamped}%
      </span>
    </button>
  );
}
