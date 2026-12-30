import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface DocumentFolderCardProps {
  /** Solid back tab & outer frame hex color (e.g. #006BA0, #D99B00, #206B47) */
  backHex: string;
  /** Front pocket & stepped tab ear pastel hex color (e.g. #C6E8F8, #FEE88C, #C6E8D6) */
  flapHex: string;
  /** Visual variant: "bold" keeps #0F2033 outline+shadow (Landing /), "soft" uses same-hue border & lip (v4.1 inside app) */
  variant?: "bold" | "soft";
  /** Optional same-hue border hex for variant="soft" */
  borderHex?: string;
  /** Optional same-hue 4px bottom lip hex for variant="soft" */
  lipHex?: string;
  /** Icon rendered inside the raised badge on the folder ear */
  icon: ReactNode;
  /** Optional micro-tilt class (respecting prefers-reduced-motion in parent/CSS) */
  tiltClass?: string;
  /** Slightly tighter padding for dashboard metric grids */
  compact?: boolean;
  /** Optional navigation target */
  href?: string;
  /** Optional click handler when used as interactive card */
  onClick?: () => void;
  className?: string;
  children: ReactNode;
}

/**
 * Tactile Document-Folder card matching Kindy v4.0/v4.1:
 * solid back layer, peeking warm-paper sheet, stepped tab ear + smooth S-curve,
 * and front pocket ("bold" for Landing /, "soft" same-hue lip for inside app).
 */
export function DocumentFolderCard({
  backHex,
  flapHex,
  variant = "bold",
  borderHex,
  lipHex,
  icon,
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

  const inner = (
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
        "flex h-full flex-col rounded-[26px] border-2 transition-all duration-150",
        isSoft
          ? cn(
              compact ? "p-2" : "rounded-[28px] p-2.5",
              interactive && "hover:brightness-[0.985] active:translate-y-[2px]"
            )
          : cn(
              "shadow-[0_5px_0_#0F2033]",
              compact ? "p-2" : "rounded-[28px] p-2.5 shadow-[0_6px_0_#0F2033]",
              interactive &&
                "hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-[0_2px_0_#0F2033]"
            ),
        tiltClass,
        className
      )}
    >
      {/* Clean Peeking Inner Paper Sheet */}
      <div
        aria-hidden="true"
        style={{ borderColor: resolvedBorder }}
        className={cn(
          "mx-1.5 rounded-t-[14px] border-2 border-b-0 bg-[#FFFDF8]",
          compact ? "-mb-9 h-11" : "-mb-11 h-14 rounded-t-[16px]"
        )}
      />

      {/* Stepped Folder Tab Ear + Smooth Seamless S-Curve Connector */}
      <div className="relative z-20 -mb-[4px] flex items-end">
        <div
          style={{
            backgroundColor: flapHex,
            borderTopColor: resolvedBorder,
            borderLeftColor: resolvedBorder,
          }}
          className={cn(
            "flex items-center justify-center rounded-tl-[18px] border-t-2 border-l-2 pt-0.5 pb-[2px]",
            compact
              ? "h-[40px] w-[64px] rounded-tl-[16px]"
              : "h-[46px] w-[74px] rounded-tl-[20px]"
          )}
        >
          <span
            style={{
              borderColor: resolvedBorder,
              ...(isSoft ? { borderBottomWidth: "2.5px", borderBottomColor: resolvedLip } : undefined),
            }}
            className={cn(
              "inline-flex items-center justify-center rounded-xl border-[1.5px] bg-[#FFFDF8]",
              !isSoft && "bg-[#F8FAFC] shadow-[0_2px_0_#0F2033]",
              compact ? "h-7 w-7" : "h-8 w-8"
            )}
          >
            {icon}
          </span>
        </div>

        <svg
          aria-hidden="true"
          viewBox="0 0 36 46"
          className={cn(
            "-ml-[1px] shrink-0 overflow-visible",
            compact ? "h-[40px] w-8" : "h-[46px] w-9"
          )}
        >
          <path
            d="M 0 1 C 14 1, 20 43, 36 43 L 36 46 L 0 46 Z"
            fill={flapHex}
          />
          <path
            d="M 0 1 C 14 1, 20 43, 36 43"
            fill="none"
            stroke={resolvedBorder}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Front Folder Pocket */}
      <div
        style={{
          backgroundColor: flapHex,
          borderColor: resolvedBorder,
        }}
        className={cn(
          "relative z-10 flex flex-1 flex-col justify-end rounded-b-[18px] rounded-tr-[18px] border-2",
          compact
            ? "px-4 pt-3 pb-4"
            : "rounded-b-[20px] rounded-tr-[20px] px-5 pt-4 pb-5"
        )}
      >
        {children}
      </div>
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="block h-full rounded-[28px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#006BA0]"
      >
        {inner}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="block h-full w-full cursor-pointer rounded-[28px] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#006BA0]"
      >
        {inner}
      </button>
    );
  }

  return inner;
}
