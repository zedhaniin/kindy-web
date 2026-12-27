"use client";

import { cn } from "@/lib/utils";

/**
 * Soft Neo-Brutalist chat speech bubble with a crisp 2px border and
 * downward pointer tail pointing toward Kindy's head.
 */
export function KindySpeechBubble({
  children,
  align = "center",
  className = "",
}: {
  children: React.ReactNode;
  align?: "center" | "right" | "left";
  className?: string;
}) {
  const tailPos =
    align === "right"
      ? "left-8"
      : align === "left"
        ? "right-8"
        : "left-1/2 -translate-x-1/2";

  return (
    <div
      className={cn(
        "relative inline-block rounded-2xl border-2 border-[var(--border-ui)] bg-bg-surface px-4 py-2.5 text-text-primary shadow-[3px_4px_0_var(--neo-shadow)]",
        className
      )}
    >
      <div className="relative z-10">{children}</div>
      {/* Pointer tail connecting seamlessly to 2px bubble border */}
      <svg
        width="20"
        height="11"
        viewBox="0 0 20 11"
        fill="none"
        aria-hidden="true"
        className={cn("absolute -bottom-[10px]", tailPos)}
      >
        <path
          d="M 2 0 L 9.5 9.5 L 18 0"
          fill="var(--bg-surface)"
          stroke="var(--border-ui)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <line
          x1="2.5"
          y1="0"
          x2="17.5"
          y2="0"
          stroke="var(--bg-surface)"
          strokeWidth="3"
        />
      </svg>
    </div>
  );
}
