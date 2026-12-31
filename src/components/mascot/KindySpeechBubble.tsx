"use client";

import { cn } from "@/lib/utils";

/**
 * Chat speech bubble with downward pointer tail pointing toward Kindy's head.
 * Supports "bold" (Landing/Auth #0F2033 neo-brutalist) and "soft" (v4.1 inside app).
 */
export function KindySpeechBubble({
  children,
  align = "center",
  variant = "bold",
  className = "",
}: {
  children: React.ReactNode;
  align?: "center" | "right" | "left";
  variant?: "bold" | "soft";
  className?: string;
}) {
  const tailPos =
    align === "right"
      ? "left-8"
      : align === "left"
        ? "right-8"
        : "left-1/2 -translate-x-1/2";

  const isSoft = variant === "soft";
  const tailFill = isSoft ? "#FCFEFF" : "var(--bg-surface)";
  const tailStroke = isSoft ? "#C4D4E4" : "var(--border-ui)";

  return (
    <div
      className={cn(
        "relative inline-block rounded-2xl px-4 py-2.5 text-text-primary",
        isSoft
          ? "border-2 border-[#DCE6F0] border-b-[4px] border-b-[#C4D4E4] bg-[#FCFEFF]"
          : "border-2 border-[var(--border-ui)] bg-bg-surface shadow-[3px_4px_0_var(--neo-shadow)]",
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
          fill={tailFill}
          stroke={tailStroke}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <line
          x1="2.5"
          y1="0"
          x2="17.5"
          y2="0"
          stroke={tailFill}
          strokeWidth="3"
        />
      </svg>
    </div>
  );
}
