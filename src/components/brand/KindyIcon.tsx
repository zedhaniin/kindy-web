"use client";

import React, { useId } from "react";

export interface KindyIconProps {
  /** Pixel width and height of the icon (defaults to 48) */
  size?: number;
  /** Optional Tailwind or custom CSS classes */
  className?: string;
  /** Accessible label for standalone icon usage */
  title?: string;
}

/**
 * Official locked "kindy" Smiling Squircle app icon & favicon.
 * Plump Sunny Amber (#FBBF24) squircle with soft-matte pillowy inner shading,
 * thick rounded happy arched eyes (^ ^), tiny rounded 'w' mouth (#23211E),
 * and soft diffused coral blush ovals (#FB7185).
 */
export const KindyIcon: React.FC<KindyIconProps> = ({
  size = 48,
  className = "",
  title = "kindy icon",
}) => {
  const uid = useId().replace(/:/g, "");
  const baseGradId = `kindy-sq-base-${uid}`;
  const topGlowId = `kindy-sq-top-${uid}`;
  const rimShadeId = `kindy-sq-rim-${uid}`;
  const blushLeftId = `kindy-sq-blush-l-${uid}`;
  const blushRightId = `kindy-sq-blush-r-${uid}`;
  const clipId = `kindy-sq-clip-${uid}`;

  // Smooth continuous squircle contour (iOS-style superellipse) in 128x128 space
  const squirclePath =
    "M 64 4 C 107 4, 124 21, 124 64 C 124 107, 107 124, 64 124 C 21 124, 4 107, 4 64 C 4 21, 21 4, 64 4 Z";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none ${className}`}
      role="img"
      aria-label={title}
    >
      <defs>
        {/* Main soft-matte Sunny Amber vertical body tone */}
        <linearGradient
          id={baseGradId}
          x1="64"
          y1="4"
          x2="64"
          y2="124"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFD24C" />
          <stop offset="28%" stopColor="#FBBF24" />
          <stop offset="82%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#EEAC14" />
        </linearGradient>

        {/* Subtle lighter pillow highlight near the top edge */}
        <radialGradient
          id={topGlowId}
          cx="64"
          cy="14"
          r="66"
          fx="64"
          fy="10"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFE680" stopOpacity="0.65" />
          <stop offset="55%" stopColor="#FFD24C" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#FBBF24" stopOpacity="0" />
        </radialGradient>

        {/* Pillowy soft-matte deeper amber edge contour around lower perimeter */}
        <radialGradient
          id={rimShadeId}
          cx="64"
          cy="56"
          r="68"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="72%" stopColor="#E3970D" stopOpacity="0" />
          <stop offset="93%" stopColor="#E3970D" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#D68808" stopOpacity="0.38" />
        </radialGradient>

        {/* Soft diffused Soft Coral (#FB7185) cheek blush gradients */}
        <radialGradient
          id={blushLeftId}
          cx="30"
          cy="78"
          r="19"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FB7185" stopOpacity="0.82" />
          <stop offset="48%" stopColor="#FB7185" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#FB7185" stopOpacity="0" />
        </radialGradient>

        <radialGradient
          id={blushRightId}
          cx="98"
          cy="78"
          r="19"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FB7185" stopOpacity="0.82" />
          <stop offset="48%" stopColor="#FB7185" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#FB7185" stopOpacity="0" />
        </radialGradient>

        <clipPath id={clipId}>
          <path d={squirclePath} />
        </clipPath>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        {/* Plump Sunny Amber squircle base */}
        <path d={squirclePath} fill={`url(#${baseGradId})`} />

        {/* Subtle soft-matte top edge highlight */}
        <rect x="0" y="0" width="128" height="128" fill={`url(#${topGlowId})`} />

        {/* Pillowy soft lower-edge depth */}
        <rect x="0" y="0" width="128" height="128" fill={`url(#${rimShadeId})`} />

        {/* Soft diffused coral blush ovals */}
        <ellipse cx="30" cy="78" rx="19" ry="15" fill={`url(#${blushLeftId})`} />
        <ellipse cx="98" cy="78" rx="19" ry="15" fill={`url(#${blushRightId})`} />

        {/* Thick rounded arched happy eyes (^ ^) in Warm Charcoal (#23211E) */}
        <path
          d="M 31 64.5 C 31 51.5, 49.5 51.5, 49.5 64.5"
          stroke="#23211E"
          strokeWidth="8.6"
          strokeLinecap="round"
        />
        <path
          d="M 78.5 64.5 C 78.5 51.5, 97 51.5, 97 64.5"
          stroke="#23211E"
          strokeWidth="8.6"
          strokeLinecap="round"
        />

        {/* Tiny rounded 'w' mouth in Warm Charcoal (#23211E) */}
        <path
          d="M 50.5 78.5 C 51.5 87.2, 61.8 87.2, 64 80.5 C 66.2 87.2, 76.5 87.2, 77.5 78.5"
          stroke="#23211E"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
};
