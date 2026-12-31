import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface DocumentFolderCardProps {
  /** Deeper back shell & tab ear hex color */
  backHex: string;
  /** Front pocket flap hex color */
  flapHex: string;
  /** Visual variant: "bold" keeps #0F2033 outline+shadow (Landing /), "soft" uses same-hue border & lip (v4.1 inside app) */
  variant?: "bold" | "soft";
  /** Optional same-hue border hex for variant="soft" */
  borderHex?: string;
  /** Optional same-hue 4px bottom lip hex for variant="soft" */
  lipHex?: string;
  /** Optional icon prop retained for caller compatibility */
  icon?: ReactNode;
  /** Retained for caller compatibility */
  sheetCount?: number;
  /** Optional trailing corner slot (e.g. quick action button or delete trigger) */
  trailing?: ReactNode;
  /** Retained for caller compatibility */
  hideDots?: boolean;
  /** Whether this folder is currently selected/active */
  selected?: boolean;
  /** Optional micro-tilt class (respecting prefers-reduced-motion in parent/CSS) */
  tiltClass?: string;
  /** Slightly tighter padding for compact grids */
  compact?: boolean;
  /** Optional navigation target */
  href?: string;
  /** Optional click handler when used as interactive card */
  onClick?: () => void;
  className?: string;
  children: ReactNode;
}

/**
 * Clean 2.5D macOS-inspired Folder Card:
 * smooth top-left curved tab ear, single clean peeking paper strip (#FCFEFF),
 * and soft front pocket flap with zero inner clutter.
 */
export function DocumentFolderCard({
  backHex,
  flapHex,
  variant = "bold",
  borderHex,
  lipHex,
  trailing,
  selected = false,
  tiltClass,
  compact = false,
  href,
  onClick,
  className,
  children,
}: DocumentFolderCardProps) {
  const interactive = Boolean(href || onClick);
  const isSoft = variant === "soft";
  const resolvedBorder = isSoft ? (borderHex ?? backHex) : "#0F2033";
  const resolvedLip = isSoft ? (lipHex ?? resolvedBorder) : "#0F2033";

  const content = (
    <div
      className={cn(
        "group relative flex h-full flex-col transition-all duration-150 select-none",
        interactive &&
          (isSoft
            ? "hover:-translate-y-0.5 active:translate-y-[2px]"
            : "hover:-translate-y-1 active:translate-y-0.5"),
        tiltClass,
        className
      )}
    >
      {/* Top Clean Curved Tab Ear + Seamless Shoulder */}
      <div className="relative z-10 -mb-[2px] flex items-end">
        <div
          style={{
            backgroundColor: backHex,
            borderTopColor: resolvedBorder,
            borderLeftColor: resolvedBorder,
          }}
          className={cn(
            "border-t-2 border-l-2",
            compact
              ? "h-[20px] w-[62px] rounded-tl-[16px]"
              : "h-[24px] w-[78px] rounded-tl-[18px]"
          )}
        />

        <svg
          aria-hidden="true"
          viewBox="0 0 36 24"
          className={cn(
            "-ml-[1px] shrink-0 overflow-visible",
            compact ? "h-[20px] w-7" : "h-[24px] w-8"
          )}
        >
          <path
            d="M 0 1 C 12 1, 16 14, 34 14 L 36 14 L 36 24 L 0 24 Z"
            fill={backHex}
          />
          <path
            d="M 0 1 C 12 1, 16 14, 36 14"
            fill="none"
            stroke={resolvedBorder}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>

        <div
          style={{
            backgroundColor: backHex,
            borderTopColor: resolvedBorder,
            borderRightColor: resolvedBorder,
          }}
          className={cn(
            "-ml-[1px] flex-1 border-t-2 border-r-2",
            compact
              ? "h-[11px] rounded-tr-[14px]"
              : "h-[13px] rounded-tr-[16px]"
          )}
        />
      </div>

      {/* Folder Shell + Single Clean Peeking Paper + Smooth Front Flap */}
      <div
        style={{
          backgroundColor: backHex,
          borderColor: resolvedBorder,
          ...(isSoft
            ? {
                borderBottomWidth: "4px",
                borderBottomColor: resolvedLip,
              }
            : undefined),
        }}
        className={cn(
          "relative flex flex-1 flex-col overflow-hidden rounded-b-[22px] border-2 border-t-0",
          selected &&
            "ring-[3px] ring-[#006BA0] ring-offset-2 ring-offset-[#FBF7F0]",
          !isSoft && "shadow-[0_6px_0_#0F2033]",
          interactive && !isSoft && "group-active:shadow-[0_2px_0_#0F2033]"
        )}
      >
        {/* Single Clean Peeking White Sheet */}
        <div
          aria-hidden="true"
          className={cn(
            "mx-2.5 rounded-t-[10px] bg-[#FCFEFF] transition-transform duration-200 group-hover:-translate-y-0.5",
            compact ? "mt-1.5 h-4.5" : "mt-2 h-5.5"
          )}
        />

        {/* Smooth Front Pocket Overlapping the Paper Edge */}
        <div
          style={{
            backgroundColor: flapHex,
            borderTopColor: isSoft
              ? "rgba(252, 254, 255, 0.78)"
              : resolvedBorder,
          }}
          className={cn(
            "relative z-20 -mt-2 flex flex-1 items-end justify-between gap-2 rounded-t-[14px] border-t-2",
            "bg-[linear-gradient(180deg,rgba(252,254,255,0.22)_0%,rgba(15,32,51,0.03)_100%)]",
            compact ? "px-4 pt-3 pb-3.5" : "px-5 pt-3.5 pb-4.5"
          )}
        >
          <div className="min-w-0 flex-1">{children}</div>
          {trailing && <div className="shrink-0">{trailing}</div>}
        </div>
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block h-full focus:outline-none">
        {content}
      </Link>
    );
  }

  if (onClick) {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={onClick}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onClick();
          }
        }}
        className="block h-full cursor-pointer text-left focus:outline-none"
      >
        {content}
      </div>
    );
  }

  return content;
}
