import type { ReactNode } from "react";
import { Check, Flame, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export type KindySealTone = "blue" | "gold" | "mint" | "coral";

export interface KindySealBadgeProps {
  variant?: "check" | "streak" | "level" | "custom";
  tone?: KindySealTone;
  size?: "sm" | "md" | "lg";
  value?: string | number;
  icon?: ReactNode;
  label?: string;
  className?: string;
}

const SEAL_PALETTE: Record<
  KindySealTone,
  {
    fill: string;
    lip: string;
    border: string;
    innerRing: string;
    ink: string;
  }
> = {
  blue: {
    fill: "#52B3EC",
    lip: "#196EA3",
    border: "#2891CE",
    innerRing: "#E1F3FE",
    ink: "#0F2033",
  },
  gold: {
    fill: "#FFD84D",
    lip: "#C48E00",
    border: "#E3B210",
    innerRing: "#FFF6CF",
    ink: "#4A3200",
  },
  mint: {
    fill: "#167943",
    lip: "#0F5A31",
    border: "#116638",
    innerRing: "#DCF5E5",
    ink: "#FCFEFF",
  },
  coral: {
    fill: "#F77979",
    lip: "#B33838",
    border: "#DA5353",
    innerRing: "#FCEAEA",
    ink: "#FCFEFF",
  },
};

const SEAL_SIZES: Record<
  "sm" | "md" | "lg",
  { px: number; iconCls: string; textCls: string }
> = {
  sm: { px: 34, iconCls: "h-4 w-4", textCls: "text-[11px]" },
  md: { px: 48, iconCls: "h-5 w-5", textCls: "text-xs" },
  lg: { px: 60, iconCls: "h-6 w-6", textCls: "text-sm" },
};

/** Generates a smooth 10-scallop SVG rosette path centered at (cx, cy). */
function buildScallopPath(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  lobes = 10
): string {
  const step = (Math.PI * 2) / lobes;
  let path = "";

  for (let i = 0; i < lobes; i++) {
    const startAngle = i * step - Math.PI / 2;
    const midAngle = startAngle + step / 2;
    const endAngle = startAngle + step;

    const x0 = cx + innerR * Math.cos(startAngle);
    const y0 = cy + innerR * Math.sin(startAngle);
    const cxPt = cx + outerR * Math.cos(midAngle);
    const cyPt = cy + outerR * Math.sin(midAngle);
    const x1 = cx + innerR * Math.cos(endAngle);
    const y1 = cy + innerR * Math.sin(endAngle);

    if (i === 0) {
      path += `M ${x0.toFixed(2)} ${y0.toFixed(2)} `;
    }
    path += `Q ${cxPt.toFixed(2)} ${cyPt.toFixed(2)} ${x1.toFixed(2)} ${y1.toFixed(2)} `;
  }

  return `${path}Z`;
}

const SCALLOP_PATH = buildScallopPath(32, 31, 31.5, 24.8, 10);

/**
 * 10-lobe scalloped Kindy stamp seal with tactile same-hue bottom lip.
 */
export function KindySealBadge({
  variant = "check",
  tone,
  size = "md",
  value,
  icon,
  label,
  className,
}: KindySealBadgeProps) {
  const resolvedTone: KindySealTone =
    tone ??
    (variant === "streak" || variant === "level"
      ? "gold"
      : variant === "check"
        ? "mint"
        : "blue");

  const palette = SEAL_PALETTE[resolvedTone];
  const dim = SEAL_SIZES[size];

  const defaultAriaLabel =
    label ??
    (variant === "streak"
      ? `Streak ${value ?? ""}`.trim()
      : variant === "level"
        ? `Level ${value ?? ""}`.trim()
        : variant === "check"
          ? "Selesai"
          : "Lencana Kindy");

  return (
    <span
      role="img"
      aria-label={defaultAriaLabel}
      style={{ width: dim.px, height: dim.px }}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center select-none",
        className
      )}
    >
      <svg
        viewBox="0 0 64 66"
        aria-hidden="true"
        className="absolute inset-0 h-full w-full overflow-visible"
      >
        {/* Tactile Same-Hue Bottom Lip */}
        <path d={SCALLOP_PATH} transform="translate(0, 3.2)" fill={palette.lip} />
        {/* Main Scalloped Seal Body */}
        <path
          d={SCALLOP_PATH}
          fill={palette.fill}
          stroke={palette.border}
          strokeWidth="1.6"
        />
        {/* Inner Stitched Ring */}
        <circle
          cx="32"
          cy="31"
          r="19.5"
          fill="none"
          stroke={palette.innerRing}
          strokeOpacity="0.65"
          strokeWidth="1.6"
          strokeDasharray="3.2 2.6"
        />
      </svg>

      <span
        style={{ color: palette.ink }}
        className="relative z-10 -translate-y-[1px] inline-flex items-center justify-center"
      >
        {icon ? (
          icon
        ) : value !== undefined ? (
          <span
            className={cn(
              "font-mono font-extrabold leading-none tabular-nums",
              dim.textCls
            )}
          >
            {value}
          </span>
        ) : variant === "streak" ? (
          <Flame className={dim.iconCls} strokeWidth={2.5} />
        ) : variant === "level" ? (
          <Sparkles className={dim.iconCls} strokeWidth={2.5} />
        ) : (
          <Check className={dim.iconCls} strokeWidth={3} />
        )}
      </span>
    </span>
  );
}
