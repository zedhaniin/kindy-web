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
    bg: "#E4F5FE",
    border: "#7EBCE0",
    lip: "#4BA3D6",
    ink: "#005580",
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
  lavender: {
    bg: "#EFE7F8",
    border: "#A98CD6",
    lip: "#7A5BB0",
    ink: "#4A2E75",
  },
};

const TILE_SIZES: Record<"sm" | "md" | "lg", { box: string; icon: string }> = {
  sm: { box: "h-9 w-9 rounded-xl", icon: "h-4 w-4" },
  md: { box: "h-11 w-11 rounded-2xl", icon: "h-5 w-5" },
  lg: { box: "h-13 w-13 rounded-2xl", icon: "h-6 w-6" },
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
