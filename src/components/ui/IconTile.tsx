import { isValidElement, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type IconTileTone =
  | "sky"
  | "gold"
  | "mint"
  | "peach"
  | "coral"
  | "lavender";

export interface IconTileProps {
  icon: LucideIcon | ReactNode;
  tone?: IconTileTone;
  size?: "sm" | "md" | "lg";
  pressable?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
  className?: string;
}

const TILE_TONES: Record<
  IconTileTone,
  { bg: string; border: string; lip: string; ink: string }
> = {
  sky: {
    bg: "#E1F3FE",
    border: "#52B3EC",
    lip: "#196EA3",
    ink: "#00527D",
  },
  gold: {
    bg: "#FFF3BF",
    border: "#E3B210",
    lip: "#C48E00",
    ink: "#4A3200",
  },
  mint: {
    bg: "#DCF5E5",
    border: "#167943",
    lip: "#0F5A31",
    ink: "#14532D",
  },
  peach: {
    bg: "#FFEAD9",
    border: "#E0864B",
    lip: "#BE6830",
    ink: "#5C260B",
  },
  coral: {
    bg: "#FCEAEA",
    border: "#DA5353",
    lip: "#B33838",
    ink: "#7F1D1D",
  },
  lavender: {
    bg: "#EFEBFF",
    border: "#9B87F5",
    lip: "#6E59D1",
    ink: "#46329B",
  },
};

const TILE_SIZES: Record<"sm" | "md" | "lg", { box: string; icon: string }> = {
  sm: { box: "h-9 w-9 rounded-xl", icon: "h-4 w-4" },
  md: { box: "h-10 w-10 rounded-2xl", icon: "h-5 w-5" },
  lg: { box: "h-12 w-12 rounded-2xl", icon: "h-6 w-6" },
};

/**
 * Tactile squircle icon tile using pastel semantic fills and crisp thick strokes.
 */
export function IconTile({
  icon,
  tone = "sky",
  size = "md",
  pressable = false,
  onClick,
  ariaLabel,
  className,
}: IconTileProps) {
  const palette = TILE_TONES[tone];
  const dim = TILE_SIZES[size];
  const isLucideComponent =
    !isValidElement(icon) &&
    (typeof icon === "function" ||
      (typeof icon === "object" && icon !== null && "$$typeof" in icon));

  const renderedIcon: ReactNode = isLucideComponent
    ? (() => {
        const IconComp = icon as LucideIcon;
        return (
          <IconComp
            className={dim.icon}
            strokeWidth={2.35}
            aria-hidden="true"
          />
        );
      })()
    : (icon as ReactNode);

  const sharedStyle = {
    backgroundColor: palette.bg,
    color: palette.ink,
    ...(pressable
      ? {
          borderColor: palette.border,
          borderBottomColor: palette.lip,
        }
      : {
          borderColor: palette.border,
        }),
  };

  if (onClick || pressable) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel}
        style={sharedStyle}
        className={cn(
          "kindy-tile-press inline-flex shrink-0 cursor-pointer items-center justify-center",
          dim.box,
          className
        )}
      >
        {renderedIcon}
      </button>
    );
  }

  return (
    <span
      aria-label={ariaLabel}
      aria-hidden={!ariaLabel}
      style={sharedStyle}
      className={cn(
        "inline-flex shrink-0 items-center justify-center border-[1.5px]",
        dim.box,
        className
      )}
    >
      {renderedIcon}
    </span>
  );
}
