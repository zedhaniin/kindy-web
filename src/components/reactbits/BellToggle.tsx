"use client";

import { motion } from "motion/react";
import { Bell, BellOff } from "lucide-react";
import { cn } from "@/lib/utils";

interface BellToggleProps {
  enabled: boolean;
  onToggle: () => void;
  disabled?: boolean;
  className?: string;
}

export function BellToggle({
  enabled,
  onToggle,
  disabled = false,
  className = "",
}: BellToggleProps) {
  return (
    <motion.button
      type="button"
      disabled={disabled}
      onClick={onToggle}
      whileTap={{ scale: 0.9 }}
      animate={
        enabled
          ? { rotate: [0, -15, 14, -10, 8, 0] }
          : { rotate: 0 }
      }
      transition={{ duration: 0.45 }}
      aria-label={enabled ? "Matikan pengingat" : "Aktifkan pengingat"}
      title={enabled ? "Pengingat Aktif" : "Pengingat Nonaktif"}
      className={cn(
        "inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border-2 border-stage-950/75 transition-colors disabled:opacity-50",
        enabled
          ? "bg-sunny text-stage-950 shadow-[4px_4px_0px_rgba(30,32,48,0.15)]"
          : "bg-slate-100 text-slate-400 hover:text-stage-950",
        className
      )}
    >
      {enabled ? (
        <Bell className="h-4 w-4" />
      ) : (
        <BellOff className="h-4 w-4" />
      )}
    </motion.button>
  );
}
