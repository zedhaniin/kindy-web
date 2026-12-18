"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";

interface SpringCheckProps {
  checked: boolean;
  onToggle: () => void;
  disabled?: boolean;
  label?: string;
  className?: string;
}

export function SpringCheck({
  checked,
  onToggle,
  disabled = false,
  label = "Tandai selesai",
  className = "",
}: SpringCheckProps) {
  return (
    <motion.button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      whileTap={{ scale: 0.85 }}
      animate={checked ? { scale: [1, 1.18, 1] } : { scale: 1 }}
      transition={{ type: "spring", stiffness: 420, damping: 18 }}
      className={cn(
        "flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-xl border-2 border-stage-950/75 transition-colors disabled:opacity-50",
        checked
          ? "bg-mint text-stage-950 shadow-[4px_4px_0px_rgba(30,32,48,0.15)]"
          : "bg-white hover:bg-sunny/50",
        className
      )}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4 fill-none stroke-stage-950"
        strokeWidth={3.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <motion.path
          d="M5 13l4 4L19 7"
          initial={false}
          animate={{
            pathLength: checked ? 1 : 0,
            opacity: checked ? 1 : 0,
          }}
          transition={{ duration: 0.24, ease: "easeOut" }}
        />
      </svg>
    </motion.button>
  );
}
