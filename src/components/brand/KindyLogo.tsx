"use client";

import React from "react";
import { KindyIcon } from "@/components/brand/KindyIcon";

export interface KindyLogoProps {
  /** Preset size for the horizontal lockup (defaults to 'md') */
  size?: "sm" | "md" | "lg";
  /** Optional explicit override for the Smiling Squircle pixel size */
  iconSize?: number;
  /** Optional extra classes on the lockup wrapper */
  className?: string;
}

const SIZE_MAP = {
  sm: { icon: 28, text: "text-[24px]", gap: "gap-2.5" },
  md: { icon: 38, text: "text-[34px]", gap: "gap-3" },
  lg: { icon: 48, text: "text-[42px]", gap: "gap-3.5" },
} as const;

/**
 * Official locked "kindy" horizontal brand lockup:
 * Smiling Squircle icon paired with lowercase Plus Jakarta Sans ExtraBold "kindy"
 * featuring a four-point Soft Coral (#FB7185) sparkle star replacing the dot on "i".
 */
export const KindyLogo: React.FC<KindyLogoProps> = ({
  size = "md",
  iconSize,
  className = "",
}) => {
  const preset = SIZE_MAP[size];
  const resolvedIconSize = iconSize ?? preset.icon;

  return (
    <span
      className={`inline-flex items-center ${preset.gap} select-none whitespace-nowrap shrink-0 ${className}`}
      aria-label="kindy"
    >
      <KindyIcon
        size={resolvedIconSize}
        className="drop-shadow-[0_2px_4px_rgba(35,33,30,0.08)]"
        title="kindy smiling squircle logo"
      />
      <span
        className={`inline-flex items-baseline font-extrabold tracking-[-0.04em] leading-none text-[#23211E] ${preset.text}`}
      >
        <span>k</span>
        <span className="relative inline-block">
          <span aria-hidden="true">ı</span>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="pointer-events-none absolute left-1/2 -translate-x-1/2 -top-[0.1em] w-[0.44em] h-[0.44em]"
            fill="none"
          >
            <path
              d="M12 1.5C13.3 8.4 15.6 10.7 22.5 12C15.6 13.3 13.3 15.6 12 22.5C10.7 15.6 8.4 13.3 1.5 12C8.4 10.7 10.7 8.4 12 1.5Z"
              fill="#FB7185"
            />
          </svg>
        </span>
        <span>ndy</span>
      </span>
    </span>
  );
};
