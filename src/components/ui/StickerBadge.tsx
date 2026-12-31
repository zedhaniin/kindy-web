import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type StickerBadgeTone =
  | "blue"
  | "gold"
  | "mint"
  | "peach"
  | "coral"
  | "cream";

export interface StickerBadgeProps {
  children?: ReactNode;
  label?: string;
  tone?: StickerBadgeTone;
  /** Optional subtle rotation in degrees (e.g. -3 or 2.5) */
  tilt?: number;
  icon?: ReactNode;
  className?: string;
}

const STICKER_PALETTE: Record<
  StickerBadgeTone,
  { bg: string; border: string; lip: string; ink: string }
> = {
  blue: {
    bg: "#E4F5FE",
    border: "#52B3EC",
    lip: "#006BA0",
    ink: "#004E75",
  },
  gold: {
    bg: "#FFF6CF",
    border: "#E2AE14",
    lip: "#C99100",
    ink: "#4A3200",
  },
  mint: {
    bg: "#E6F7EC",
    border: "#32B36B",
    lip: "#1D7F49",
    ink: "#14532D",
  },
  peach: {
    bg: "#FFF0E5",
    border: "#E8925A",
    lip: "#B85F28",
    ink: "#6E2C0B",
  },
  coral: {
    bg: "#FCEAEA",
    border: "#F06A6A",
    lip: "#B94444",
    ink: "#7F1D1D",
  },
  cream: {
    bg: "#FAF6EE",
    border: "#C99D6F",
    lip: "#A3784C",
    ink: "#4A3200",
  },
};

/**
 * Compact sticker pill with tactile same-hue lower lip and optional playful tilt.
 */
export function StickerBadge({
  children,
  label,
  tone = "gold",
  tilt,
  icon,
  className,
}: StickerBadgeProps) {
  const palette = STICKER_PALETTE[tone];

  return (
    <span
      style={{
        backgroundColor: palette.bg,
        color: palette.ink,
        borderColor: palette.border,
        borderBottomColor: palette.lip,
        ...(typeof tilt === "number" ? { transform: `rotate(${tilt}deg)` } : {}),
      }}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-b-[3px] px-2.5 py-0.5 text-[11px] font-bold leading-tight select-none",
        className
      )}
    >
      {icon && <span className="inline-flex shrink-0 items-center">{icon}</span>}
      <span>{label ?? children}</span>
    </span>
  );
}
