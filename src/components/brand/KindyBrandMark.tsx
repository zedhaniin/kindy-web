"use client";

import Image from "next/image";

export function KindyBrandMark({
  size = "md",
  className = "",
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const iconPx = size === "sm" ? 32 : size === "lg" ? 44 : 36;
  const textClass =
    size === "sm"
      ? "text-xl"
      : size === "lg"
        ? "text-2xl"
        : "text-[22px]";

  return (
    <span
      className={`inline-flex items-center gap-2.5 select-none whitespace-nowrap ${className}`}
      aria-label="kindy"
    >
      <span
        style={{ width: iconPx, height: iconPx }}
        className="relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-ui)] bg-[var(--brand-pastel)] p-0.5 shadow-[var(--shadow-neu-up)]"
      >
        <Image
          src="/mascot/monster/hero.webp"
          alt="Kindy"
          width={iconPx}
          height={iconPx}
          className="h-full w-full object-contain"
        />
      </span>
      <span
        className={`font-bold tracking-tight text-text-primary ${textClass}`}
      >
        kindy
      </span>
    </span>
  );
}
