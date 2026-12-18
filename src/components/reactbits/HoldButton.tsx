"use client";

import { useEffect, useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface HoldButtonProps {
  onConfirm: () => void | Promise<void>;
  holdDurationMs?: number;
  label?: string;
  holdingLabel?: string;
  disabled?: boolean;
  className?: string;
}

export function HoldButton({
  onConfirm,
  holdDurationMs = 1200,
  label = "Tahan untuk Hapus",
  holdingLabel = "Menahan...",
  disabled = false,
  className = "",
}: HoldButtonProps) {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);
  const triggeredRef = useRef(false);

  function stopHold() {
    setHolding(false);
    setProgress(0);
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  function startHold() {
    if (disabled) return;
    triggeredRef.current = false;
    setHolding(true);
    startRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startRef.current;
      const ratio = Math.min(elapsed / holdDurationMs, 1);
      setProgress(ratio);

      if (ratio >= 1 && !triggeredRef.current) {
        triggeredRef.current = true;
        stopHold();
        void onConfirm();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onPointerDown={startHold}
      onPointerUp={stopHold}
      onPointerLeave={stopHold}
      onPointerCancel={stopHold}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          if (!holding) startHold();
        }
      }}
      onKeyUp={stopHold}
      className={cn(
        "relative inline-flex select-none cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-xl border-2 border-stage-950/75 bg-white px-3.5 py-2 text-xs font-black text-red-600 transition-transform active:scale-95 disabled:cursor-not-allowed disabled:opacity-50",
        holding && "shadow-[4px_4px_0px_rgba(30,32,48,0.15)]",
        className
      )}
    >
      <span
        aria-hidden="true"
        style={{ width: `${Math.round(progress * 100)}%` }}
        className="pointer-events-none absolute inset-y-0 left-0 bg-red-500 transition-none"
      />
      <span
        className={cn(
          "relative z-10 inline-flex items-center gap-1.5 transition-colors",
          progress > 0.45 ? "text-white" : "text-red-600"
        )}
      >
        <Trash2 className="h-3.5 w-3.5" />
        <span>{holding ? holdingLabel : label}</span>
      </span>
    </button>
  );
}
