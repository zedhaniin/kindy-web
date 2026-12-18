"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useSpring } from "motion/react";
import { Droplets, Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface SloshGaugeProps {
  valueMl: number;
  goalMl: number;
  onChangeMl: (nextMl: number) => void;
  onCommitMl?: (finalMl: number) => void;
}

export function SloshGauge({
  valueMl,
  goalMl,
  onChangeMl,
  onCommitMl,
}: SloshGaugeProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const latestMlRef = useRef(valueMl);
  const sloshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [dragging, setDragging] = useState(false);
  const sloshTilt = useSpring(0, { stiffness: 180, damping: 10, mass: 0.7 });

  useEffect(() => {
    latestMlRef.current = valueMl;
  }, [valueMl]);

  useEffect(() => {
    return () => {
      if (sloshTimerRef.current) {
        clearTimeout(sloshTimerRef.current);
      }
    };
  }, []);

  const safeGoal = Math.max(500, goalMl);
  const percent = Math.max(0, Math.min(100, Math.round((valueMl / safeGoal) * 100)));

  function updateFromPointer(clientY: number, commit = false) {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = 1 - Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    const snapped = Math.round((ratio * safeGoal) / 50) * 50;
    const clamped = Math.max(0, Math.min(4000, snapped));
    const delta = clamped - latestMlRef.current;
    latestMlRef.current = clamped;
    sloshTilt.set(Math.max(-9, Math.min(9, delta * 0.04)));
    onChangeMl(clamped);
    if (commit) {
      sloshTilt.set(0);
      onCommitMl?.(clamped);
    }
  }

  function stepBy(delta: number) {
    const next = Math.max(0, Math.min(4000, latestMlRef.current + delta));
    if (next === latestMlRef.current) return;
    latestMlRef.current = next;
    sloshTilt.set(delta > 0 ? 7 : -7);
    if (sloshTimerRef.current) {
      clearTimeout(sloshTimerRef.current);
    }
    sloshTimerRef.current = setTimeout(() => {
      sloshTilt.set(0);
    }, 220);
    onChangeMl(next);
    onCommitMl?.(next);
  }

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Interactive Bottle Cap */}
      <div className="h-5 w-20 rounded-t-xl border-2 border-stage-950/80 bg-blue-600 shadow-[2px_2px_0px_rgba(30,32,48,0.14)]" />

      {/* Draggable Bottle Gauge */}
      <div
        ref={containerRef}
        role="slider"
        tabIndex={0}
        aria-label="Pengukur air minum harian"
        aria-valuemin={0}
        aria-valuemax={Math.max(safeGoal, valueMl)}
        aria-valuenow={valueMl}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp" || e.key === "ArrowRight") {
            e.preventDefault();
            stepBy(250);
          } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
            e.preventDefault();
            stepBy(-250);
          }
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          draggingRef.current = true;
          setDragging(true);
          updateFromPointer(e.clientY);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          updateFromPointer(e.clientY);
        }}
        onPointerUp={(e) => {
          if (!draggingRef.current) return;
          draggingRef.current = false;
          setDragging(false);
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
          updateFromPointer(e.clientY, true);
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
          setDragging(false);
          sloshTilt.set(0);
        }}
        className={cn(
          "relative h-72 w-44 cursor-ns-resize select-none overflow-hidden rounded-[2.25rem] border-2 border-stage-950/80 bg-white shadow-[5px_6px_0px_rgba(30,32,48,0.14)] touch-none",
          dragging && "ring-4 ring-sky/50"
        )}
      >
        {/* Sloshing Water Fill: outer div tracks height cleanly; inner wide body tilts around top center so bottle edges never gap */}
        <motion.div
          animate={{ height: `${percent}%` }}
          transition={{ type: "spring", stiffness: 150, damping: 18 }}
          className="pointer-events-none absolute inset-x-0 bottom-0"
        >
          <motion.div
            style={{ rotate: sloshTilt, transformOrigin: "top center" }}
            className="absolute -inset-x-8 -bottom-12 top-0"
          >
            {/* Animated Wave Crest (hidden when empty so 0ml looks cleanly empty) */}
            {percent > 0 && (
              <motion.svg
                viewBox="0 0 200 24"
                preserveAspectRatio="none"
                animate={{ x: [0, -40, 0] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -top-3.5 left-0 h-5 w-[140%]"
              >
                <path
                  d="M0 12 Q 25 0, 50 12 T 100 12 T 150 12 T 200 12 L 200 24 L 0 24 Z"
                  fill="#3FD9FF"
                />
              </motion.svg>
            )}
            <div className="h-full w-full bg-gradient-to-b from-sky to-blue-500/85" />
          </motion.div>
        </motion.div>

        {/* Measurement Ticks */}
        <div className="pointer-events-none absolute inset-y-4 left-3 flex flex-col justify-between font-mono text-[9px] font-black text-stage-950/75">
          <span>{safeGoal}ml</span>
          <span>{Math.round(safeGoal * 0.75)}ml</span>
          <span>{Math.round(safeGoal * 0.5)}ml</span>
          <span>{Math.round(safeGoal * 0.25)}ml</span>
          <span>0ml</span>
        </div>

        {/* Center Readout Badge */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <div className="rounded-2xl border-2 border-stage-950/80 bg-white/90 px-3.5 py-2 text-center backdrop-blur-xs shadow-[2px_3px_0px_rgba(30,32,48,0.14)]">
            <Droplets className="mx-auto h-4 w-4 text-blue-600" />
            <p className="mt-0.5 font-display text-xl font-black text-stage-950">
              {valueMl} ml
            </p>
            <p className="font-mono text-[10px] font-bold text-slate-600">
              {percent}% dari target
            </p>
          </div>
        </div>
      </div>

      {/* Quick Drag Hint + Increment Buttons */}
      <p className="font-mono text-[10px] font-bold text-slate-500">
        Tarik naik/turun di botol atau klik tombol di bawah!
      </p>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          disabled={valueMl <= 0}
          onClick={() => stepBy(-250)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-xl border-2 border-stage-950/75 bg-white px-3.5 py-2 text-xs font-black text-stage-950 hover:bg-peach-soft active:scale-95 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Minus className="h-3.5 w-3.5" />
          <span>250 ml</span>
        </button>
        <button
          type="button"
          disabled={valueMl >= 4000}
          onClick={() => stepBy(250)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-xl border-2 border-stage-950/75 bg-sky px-4 py-2 text-xs font-black text-stage-950 shadow-[2px_3px_0px_rgba(30,32,48,0.14)] hover:-translate-y-0.5 active:scale-95 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>250 ml</span>
        </button>
      </div>
    </div>
  );
}
