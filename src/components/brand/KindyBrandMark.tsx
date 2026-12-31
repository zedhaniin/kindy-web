"use client";

import {
  KindyMonsterFace2D,
  KindyMonsterIcon,
  KindyMonsterMascot2D,
  KindyWordmark2D,
} from "@/components/brand/KindyMonster2DAssets";

export interface KindyLogoProps {
  size?: "sm" | "md" | "lg";
  layout?: "horizontal" | "stacked" | "mascot";
  tone?: "light" | "sky" | "dark";
  showWordmark?: boolean;
  iconSize?: number;
  className?: string;
}

const HORIZONTAL_SIZES = {
  sm: { icon: 34, text: "text-[23px]", gap: "gap-2.5" },
  md: { icon: 42, text: "text-[30px]", gap: "gap-3" },
  lg: { icon: 52, text: "text-[38px]", gap: "gap-3.5" },
} as const;

const STACKED_SIZES = {
  sm: { icon: 80, text: "text-[30px]", gap: "gap-2" },
  md: { icon: 112, text: "text-[40px]", gap: "gap-2.5" },
  lg: { icon: 138, text: "text-[48px]", gap: "gap-3" },
} as const;

const MASCOT_SIZES = {
  sm: { mascot: 68, text: "text-[32px]", gap: "gap-2.5" },
  md: { mascot: 92, text: "text-[44px]", gap: "gap-3" },
  lg: { mascot: 118, text: "text-[54px]", gap: "gap-4" },
} as const;

/**
 * Official lineless flat-2D Monster Kindy brand lockup system (Version B).
 */
export function KindyLogo({
  size = "md",
  layout = "horizontal",
  tone = "light",
  showWordmark = true,
  iconSize,
  className = "",
}: KindyLogoProps) {
  const wordmarkColor =
    tone === "sky" || tone === "dark" ? "text-[#FCFEFF]" : "text-[#0F2033]";

  if (layout === "stacked") {
    const preset = STACKED_SIZES[size];
    return (
      <span
        className={`inline-flex shrink-0 flex-col items-center ${preset.gap} whitespace-nowrap select-none ${className}`}
        aria-label="kindy"
      >
        <KindyMonsterFace2D
          size={iconSize ?? preset.icon}
          mood="curious"
          title="Logo Kindy 2D"
        />
        {showWordmark && (
          <KindyWordmark2D colorClass={wordmarkColor} sizeClass={preset.text} />
        )}
      </span>
    );
  }

  if (layout === "mascot") {
    const preset = MASCOT_SIZES[size];
    return (
      <span
        className={`inline-flex shrink-0 items-center ${preset.gap} whitespace-nowrap select-none ${className}`}
        aria-label="kindy"
      >
        <KindyMonsterMascot2D
          size={iconSize ?? preset.mascot}
          pose="celebrate"
          title="Maskot Kindy 2D"
        />
        {showWordmark && (
          <KindyWordmark2D colorClass={wordmarkColor} sizeClass={preset.text} />
        )}
      </span>
    );
  }

  const preset = HORIZONTAL_SIZES[size];
  const resolvedIconPx = iconSize ?? preset.icon;

  return (
    <span
      className={`inline-flex shrink-0 items-center ${preset.gap} whitespace-nowrap select-none ${className}`}
      aria-label="kindy"
    >
      <KindyMonsterIcon
        size={resolvedIconPx}
        variant={tone === "dark" ? "navy" : "sky"}
        title="Logo Kindy 2D"
      />
      {showWordmark && (
        <KindyWordmark2D colorClass={wordmarkColor} sizeClass={preset.text} />
      )}
    </span>
  );
}

/** Backward-compatible export used across AppShell, Auth & Navbar */
export const KindyBrandMark = KindyLogo;
