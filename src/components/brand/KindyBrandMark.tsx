"use client";

import { useId } from "react";

export interface KindyLogoProps {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
}

/**
 * Official 2D flat waving Kindy monster logo inside a calm blue circle (#006BA0),
 * paired with lowercase Plus Jakarta Sans wordmark.
 */
export function KindyLogo({
  size = "md",
  showWordmark = true,
  className = "",
}: KindyLogoProps) {
  const uid = useId().replace(/:/g, "");
  const clipId = `kindy-mark-clip-${uid}`;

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
        className="relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-[var(--border-ui)] bg-[#006BA0] shadow-[0_3px_10px_rgba(15,32,51,0.14)]"
      >
        <svg
          width={iconPx}
          height={iconPx}
          viewBox="0 0 120 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="h-full w-full"
        >
          <defs>
            <clipPath id={clipId}>
              <circle cx="60" cy="60" r="58" />
            </clipPath>
          </defs>
          <rect width="120" height="120" fill="#006BA0" />
          <g clipPath={`url(#${clipId})`}>
            <g transform="translate(0 22) scale(0.5)">
              {/* Blunt rounded horns (#FEE88C) */}
              <path
                d="M 67 47 C 57 24, 74 16, 86 30 C 90 36, 88 46, 82 50 Z"
                fill="#FEE88C"
                stroke="#0F2033"
                strokeWidth="3.6"
                strokeLinejoin="round"
              />
              <path
                d="M 173 47 C 183 24, 166 16, 154 30 C 150 36, 152 46, 158 50 Z"
                fill="#FEE88C"
                stroke="#0F2033"
                strokeWidth="3.6"
                strokeLinejoin="round"
              />
              {/* Floating M head crest */}
              <path
                d="M 111 28 C 110 16, 118 13, 121 22 C 123 13, 132 15, 129 28 Z"
                fill="#8CCBF0"
                stroke="#0F2033"
                strokeWidth="3.4"
                strokeLinejoin="round"
              />
              {/* Pear-shaped 2D flat silhouette (#8CCBF0) */}
              <path
                d="M 38 174 C 38 126, 52 74, 74 46 C 88 28, 152 28, 166 46 C 188 74, 202 126, 202 174 Z"
                fill="#8CCBF0"
                stroke="#0F2033"
                strokeWidth="3.8"
                strokeLinejoin="round"
              />
              {/* Wave motion arcs + raised waving left paw + right resting arm */}
              <path
                d="M 16 74 C 12 82, 12 91, 16 98"
                stroke="#C6E8F8"
                strokeWidth="3.2"
                strokeLinecap="round"
                opacity="0.88"
              />
              <path
                d="M 24 68 C 20 75, 20 82, 23 89"
                stroke="#C6E8F8"
                strokeWidth="2.6"
                strokeLinecap="round"
                opacity="0.68"
              />
              <path
                d="M 52 114 C 36 106, 22 92, 28 77 C 33 66, 48 70, 52 84 C 55 93, 56 102, 58 110"
                fill="#8CCBF0"
                stroke="#0F2033"
                strokeWidth="3.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M 193 126 C 214 137, 218 160, 204 170 C 194 176, 184 166, 184 150"
                fill="#8CCBF0"
                stroke="#0F2033"
                strokeWidth="3.6"
                strokeLinejoin="round"
              />
              {/* Forehead scalloped hair wave (#C6E8F8) */}
              <path
                d="M 94 36 Q 120 28 146 36 C 145 47, 138 53, 132 47 C 128 55, 120 55, 115 48 C 109 55, 100 52, 94 36 Z"
                fill="#C6E8F8"
              />
              {/* Belly patch (#C6E8F8) */}
              <path
                d="M 76 174 C 76 140, 94 126, 120 126 C 146 126, 164 140, 164 174 Z"
                fill="#C6E8F8"
              />
              {/* Soft cheeks */}
              <ellipse
                cx="79"
                cy="104"
                rx="10"
                ry="6"
                fill="#F7A6A0"
                opacity="0.36"
              />
              <ellipse
                cx="161"
                cy="104"
                rx="10"
                ry="6"
                fill="#F7A6A0"
                opacity="0.36"
              />
              {/* Friendly arched greeting brows */}
              <path
                d="M 84 74 Q 94 69 103 74"
                stroke="#0F2033"
                strokeWidth="3.4"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M 137 74 Q 146 69 156 74"
                stroke="#0F2033"
                strokeWidth="3.4"
                strokeLinecap="round"
                fill="none"
              />
              {/* Oval navy eyes + sparkle dots */}
              <ellipse cx="94" cy="88" rx="7.2" ry="8" fill="#0F2033" />
              <ellipse cx="146" cy="88" rx="7.2" ry="8" fill="#0F2033" />
              <circle cx="91.5" cy="84.5" r="2.6" fill="#F8FAFC" />
              <circle cx="143.5" cy="84.5" r="2.6" fill="#F8FAFC" />
              {/* Wide ω smile */}
              <path
                d="M 108 102 Q 114 109 120 102 Q 126 109 132 102"
                stroke="#0F2033"
                strokeWidth="3.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </g>
          </g>
        </svg>
      </span>
      {showWordmark && (
        <span
          className={`font-sans font-bold tracking-tight text-text-primary ${textClass}`}
        >
          kindy
        </span>
      )}
    </span>
  );
}

/** Backward-compatible export used across AppShell & internal views */
export const KindyBrandMark = KindyLogo;
