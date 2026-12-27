"use client";

import { cn } from "@/lib/utils";

/**
 * Lightweight Plopp-inspired organic background ornaments (2-3 soft dots/circles)
 * using calm pastel and butter tokens while respecting 80/15/5 restraint
 * and prefers-reduced-motion.
 */
export function PloppBackdropShapes({
  variant = "canvas",
  className = "",
}: {
  variant?: "canvas" | "blue" | "sage" | "closing";
  className?: string;
}) {
  if (variant === "blue") {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 overflow-hidden",
          className
        )}
      >
        <span className="absolute -right-12 -top-10 h-44 w-44 rounded-full bg-[#8CCBF0]/18" />
        <span className="animate-kindy-float motion-reduce:animate-none absolute bottom-28 left-8 h-10 w-10 rounded-full bg-[#FEE88C]/22" />
        <span className="absolute bottom-40 right-10 h-6 w-6 rounded-full bg-[#C6E8F8]/25" />
      </div>
    );
  }

  if (variant === "sage") {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 overflow-hidden",
          className
        )}
      >
        <span className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-[#F8FAFC]/35 dark:bg-[#64B8E8]/12" />
        <span className="animate-kindy-float motion-reduce:animate-none absolute bottom-32 right-8 h-12 w-12 rounded-full bg-[#FEE88C]/45 dark:bg-[#FEE88C]/15" />
        <span className="absolute bottom-44 left-12 h-5 w-5 rounded-full bg-[#006BA0]/18" />
      </div>
    );
  }

  if (variant === "closing") {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 overflow-hidden",
          className
        )}
      >
        <span className="absolute -left-10 top-6 h-32 w-32 rounded-full border-2 border-[var(--border-ui)]/15 bg-[var(--brand-pastel)]/75" />
        <span className="animate-kindy-float motion-reduce:animate-none absolute right-8 top-8 h-12 w-12 rounded-full border-2 border-[var(--border-ui)]/25 bg-[var(--accent-butter)]/85" />
        <span className="absolute bottom-6 left-1/4 h-8 w-8 rounded-full border border-[var(--border-ui)]/20 bg-[var(--mood-calm-bg)]/80" />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-0 -z-10 overflow-hidden",
        className
      )}
    >
      <span className="absolute -left-16 top-20 h-64 w-64 rounded-full bg-[var(--brand-pastel)]/50 blur-2xl" />
      <span className="absolute -right-20 top-72 h-72 w-72 rounded-full bg-[var(--mood-calm-bg)]/45 blur-2xl" />
      <span className="animate-kindy-float motion-reduce:animate-none absolute bottom-16 left-12 h-14 w-14 rounded-full border-2 border-[var(--border-ui)]/20 bg-[var(--accent-butter)]/65" />
      <span className="absolute right-12 top-36 hidden h-6 w-6 rounded-full border border-[var(--border-ui)]/20 bg-[var(--brand-pastel)]/70 lg:block" />
    </div>
  );
}
