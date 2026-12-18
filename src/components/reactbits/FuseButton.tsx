"use client";

import { useEffect } from "react";
import { motion } from "motion/react";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

interface FuseButtonProps {
  onUndo: () => void;
  onExpire: () => void;
  durationMs?: number;
  label?: string;
  className?: string;
}

export function FuseButton({
  onUndo,
  onExpire,
  durationMs = 5000,
  label = "Undo",
  className = "",
}: FuseButtonProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onExpire();
    }, durationMs);
    return () => clearTimeout(timer);
  }, [durationMs, onExpire]);

  return (
    <button
      type="button"
      onClick={onUndo}
      className={cn(
        "relative inline-flex cursor-pointer items-center gap-1.5 overflow-hidden rounded-xl border-2 border-stage-950/75 bg-sunny px-3.5 py-1.5 text-xs font-black text-stage-950 shadow-[2px_3px_0px_rgba(30,32,48,0.15)] transition-transform active:scale-95",
        className
      )}
    >
      <motion.span
        initial={{ scaleX: 1 }}
        animate={{ scaleX: 0 }}
        transition={{ duration: durationMs / 1000, ease: "linear" }}
        style={{ transformOrigin: "left" }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-red-500"
      />
      <RotateCcw className="h-3.5 w-3.5" />
      <span>{label}</span>
    </button>
  );
}
