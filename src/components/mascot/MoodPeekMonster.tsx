"use client";

import React from "react";
import type { MoodType } from "@/db/schema";
import { MOOD_MAP } from "@/lib/moods";

export interface MoodPeekMonsterProps {
  mood?: MoodType | null;
  /** Horizontal eye-glance offset (-4 to +4) tracking selected option */
  glanceX?: number;
  /** Compact height/width sizing */
  size?: number;
  /** Retained for caller compatibility (now clean lineless flat-2D Monster Kindy) */
  outlined?: boolean;
  /** Cute rounded paws gripping the bottom ledge */
  ledgePaws?: boolean;
  /** Cheerful raised waving arm + welcoming eyes for greeting panels */
  waving?: boolean;
  /** Both arms raised cheerfully + joyful curved eyes for Closing CTA */
  cheering?: boolean;
  /** Full-body sitting pose with plump rounded bottom and stubby feet */
  sitting?: boolean;
  /** Optional override color for waving motion arcs */
  waveArcColor?: string;
  className?: string;
}

/**
 * Canonical lineless flat-2D Kindy Monster SVG (matches KindyMonsterMascot2D):
 * - Outward-curving blunt horns + subtle crescent highlight
 * - 3-lobe fluffy top tuft + 3-lobe scalloped forehead patch
 * - Plump bottom-heavy pear-mochi silhouette + tapered-blunt flipper arms
 * - Glossy #0F2033 oval bead eyes, wide-set peach cheeks, and 7 mood expressions
 */
export const MoodPeekMonster: React.FC<MoodPeekMonsterProps> = ({
  mood = null,
  glanceX = 0,
  size = 210,
  ledgePaws = false,
  waving = false,
  cheering = false,
  sitting = false,
  waveArcColor,
  className = "",
}) => {
  const active = mood ? MOOD_MAP[mood] : null;
  const bodyHex = active?.bodyHex ?? "#8CCBF0";
  const hornHex = active?.hornHex ?? "#FEE88C";
  const bellyHex = active?.bellyHex ?? "#D4F0FD";
  const ink = "#0F2033";
  const browColor = mood ? "rgba(15, 32, 51, 0.34)" : "#5E96C2";
  const cheekOpacity = mood === "happy" || mood === "angry" ? 0.65 : 0.45;

  const gx = Math.max(-4, Math.min(4, glanceX));
  const vbHeight = sitting ? 222 : 178;
  const imgHeight = Math.round(size * (vbHeight / 240));

  return (
    <svg
      width={size}
      height={imgHeight}
      viewBox={`0 0 240 ${vbHeight}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={
        active
          ? `Maskot Kindy ekspresi ${active.label}`
          : waving
            ? "Maskot Kindy melambai menyapa"
            : "Maskot Kindy menyapa"
      }
      className={`select-none ${className}`}
    >
      {/* Subtle ground shadow for sitting full-body pose */}
      {sitting && (
        <ellipse
          cx="120"
          cy="208"
          rx="54"
          ry="7"
          fill="rgba(15, 32, 51, 0.12)"
        />
      )}

      {/* Outward-Curving Blunt Monster Horns + Crescent Highlights */}
      <g className="transition-colors duration-200">
        <path
          d="M 86 52 C 78 36, 66 30, 58 35 C 50 40, 51 56, 63 68 C 72 62, 79 57, 86 52 Z"
          fill={hornHex}
        />
        <path
          d="M 61 39.5 C 64.5 36.5, 71 38, 75.5 45 C 70.5 42.5, 65 43.2, 60.5 47.5 C 59 44.5, 59.3 41.2, 61 39.5 Z"
          fill="#FCFEFF"
          opacity="0.55"
        />

        <path
          d="M 154 52 C 162 36, 174 30, 182 35 C 190 40, 189 56, 177 68 C 168 62, 161 57, 154 52 Z"
          fill={hornHex}
        />
        <path
          d="M 179 39.5 C 175.5 36.5, 169 38, 164.5 45 C 169.5 42.5, 175 43.2, 179.5 47.5 C 181 44.5, 180.7 41.2, 179 39.5 Z"
          fill="#FCFEFF"
          opacity="0.55"
        />
      </g>

      {/* 3-Lobe Fluffy Monster Hair Tuft */}
      <g className="transition-colors duration-200">
        <ellipse
          cx="110"
          cy="35"
          rx="6.6"
          ry="5.2"
          transform="rotate(-24 110 35)"
          fill={bodyHex}
        />
        <ellipse
          cx="130"
          cy="35"
          rx="6.6"
          ry="5.2"
          transform="rotate(24 130 35)"
          fill={bodyHex}
        />
        <ellipse cx="120" cy="28" rx="7.6" ry="10.2" fill={bodyHex} />
      </g>

      {/* Stubby Mochi-Bean Feet Behind Sitting Bottom */}
      {sitting && (
        <g className="transition-colors duration-200">
          <ellipse
            cx="84"
            cy="201"
            rx="18"
            ry="11"
            transform="rotate(-8 84 201)"
            fill={bodyHex}
          />
          <ellipse
            cx="82"
            cy="198"
            rx="10"
            ry="5"
            transform="rotate(-8 82 198)"
            fill={bellyHex}
            opacity="0.5"
          />
          <ellipse
            cx="156"
            cy="201"
            rx="18"
            ry="11"
            transform="rotate(8 156 201)"
            fill={bodyHex}
          />
          <ellipse
            cx="158"
            cy="198"
            rx="10"
            ry="5"
            transform="rotate(8 158 198)"
            fill={bellyHex}
            opacity="0.5"
          />
        </g>
      )}

      {/* Tapered-Blunt Flipper Arms */}
      {cheering ? (
        <g>
          <path
            d="M 58 118 C 36 108, 18 84, 26 70 C 32 58, 50 68, 62 92 C 67 102, 65 113, 58 118 Z"
            fill={bodyHex}
            className="transition-colors duration-200"
          />
          <path
            d="M 182 118 C 204 108, 222 84, 214 70 C 208 58, 190 68, 178 92 C 173 102, 175 113, 182 118 Z"
            fill={bodyHex}
            className="transition-colors duration-200"
          />
          <path
            d="M 38 44 Q 38 50 44 50 Q 38 50 38 56 Q 38 50 32 50 Q 38 50 38 44 Z"
            fill="#FEE88C"
          />
          <path
            d="M 202 52 Q 202 57 207 57 Q 202 57 202 62 Q 202 57 197 57 Q 202 57 202 52 Z"
            fill="#FEE88C"
          />
        </g>
      ) : waving ? (
        <g>
          <path
            d="M 22 76 C 16 86, 17 97, 24 106"
            stroke={waveArcColor ?? "#52B3EC"}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M 13 82 C 9.5 89, 10 97, 14.5 103"
            stroke={waveArcColor ?? "#52B3EC"}
            strokeWidth="3.2"
            strokeLinecap="round"
            opacity="0.58"
          />
          <path
            d="M 58 122 C 38 112, 24 91, 31 79 C 37 68, 52 78, 62 98 C 67 108, 65 117, 58 122 Z"
            fill={bodyHex}
            className="transition-colors duration-200"
          />
          <path
            d="M 183 120 C 201 129, 214 148, 206 161 C 199 171, 184 161, 176 144 C 172 134, 174 123, 183 120 Z"
            fill={bodyHex}
            className="transition-colors duration-200"
          />
        </g>
      ) : !ledgePaws ? (
        <g>
          <path
            d="M 57 120 C 39 129, 26 148, 34 161 C 41 171, 56 161, 64 144 C 68 134, 66 123, 57 120 Z"
            fill={bodyHex}
            className="transition-colors duration-200"
          />
          <path
            d="M 183 120 C 201 129, 214 148, 206 161 C 199 171, 184 161, 176 144 C 172 134, 174 123, 183 120 Z"
            fill={bodyHex}
            className="transition-colors duration-200"
          />
        </g>
      ) : null}

      {/* Plump Bottom-Heavy Pear-Mochi Body */}
      {sitting ? (
        <path
          d="M 120 36
             C 156 36, 177 64, 186 104
             C 194 144, 201 175, 178 192
             C 160 204, 139 204, 120 204
             C 101 204, 80 204, 62 192
             C 39 175, 46 144, 54 104
             C 63 64, 84 36, 120 36 Z"
          fill={bodyHex}
          className="transition-colors duration-200"
        />
      ) : (
        <path
          d="M 120 36
             C 156 36, 177 64, 186 106
             C 192 136, 196 158, 196 176
             L 44 176
             C 44 158, 48 136, 54 106
             C 63 64, 84 36, 120 36 Z"
          fill={bodyHex}
          className="transition-colors duration-200"
        />
      )}

      {/* Subtle Lower Tonal Depth */}
      {sitting && (
        <path
          d="M 52 162 C 60 187, 86 197, 120 197 C 154 197, 180 187, 188 162 C 191 182, 174 204, 120 204 C 66 204, 49 182, 52 162 Z"
          fill="#0F2033"
          opacity="0.06"
        />
      )}

      {/* 3-Lobe Scalloped Ice Forehead Patch */}
      <path
        d="M 86 41 C 96 36.5, 144 36.5, 154 41 L 153 58 C 150 66.5, 139 67, 134.5 60 C 130.5 70, 109.5 70, 105.5 60 C 101 67, 90 66.5, 87 58 Z"
        fill={bellyHex}
        className="transition-colors duration-200"
      />

      {/* Rounded Belly Patch + Scalloped Accent */}
      {sitting ? (
        <>
          <ellipse cx="120" cy="168" rx="48" ry="34" fill={bellyHex} />
          <path
            d="M 86 146 C 95 133, 145 133, 154 146 C 150 155, 138 156, 133.5 148.5 C 129 158.5, 111 158.5, 106.5 148.5 C 102 156, 90 155, 86 146 Z"
            fill="#FCFEFF"
            opacity="0.38"
          />
        </>
      ) : (
        <path
          d="M 72 176 C 72 138, 92 124, 120 124 C 148 124, 168 138, 168 176 Z"
          fill={bellyHex}
          className="transition-colors duration-200"
        />
      )}

      {/* Wide-Set Warm Peach Cheeks */}
      <ellipse
        cx="75"
        cy="108"
        rx="10.5"
        ry="6.2"
        fill={mood === "angry" ? "#FCFEFF" : "#F4B48C"}
        opacity={cheekOpacity}
      />
      <ellipse
        cx="165"
        cy="108"
        rx="10.5"
        ry="6.2"
        fill={mood === "angry" ? "#FCFEFF" : "#F4B48C"}
        opacity={cheekOpacity}
      />

      {/* Canonical Monster Expressions Across 7 Moods */}
      {mood === "happy" && (
        <g transform={`translate(${gx * 0.5} 0)`}>
          <rect
            x="82"
            y="72"
            width="13.5"
            height="5"
            rx="2.5"
            fill={browColor}
            transform="rotate(-14 88.75 74.5)"
          />
          <rect
            x="144.5"
            y="72"
            width="13.5"
            height="5"
            rx="2.5"
            fill={browColor}
            transform="rotate(14 151.25 74.5)"
          />
          <path
            d="M 81 95 Q 90.5 82 100 95"
            stroke={ink}
            strokeWidth="4.8"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 140 95 Q 149.5 82 159 95"
            stroke={ink}
            strokeWidth="4.8"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 108 102 Q 114 109.5 120 103.5 Q 126 109.5 132 102"
            stroke={ink}
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </g>
      )}

      {mood === "calm" && (
        <g transform={`translate(${gx * 0.5} 0)`}>
          <rect
            x="82"
            y="73"
            width="13.5"
            height="5"
            rx="2.5"
            fill={browColor}
            transform="rotate(-8 88.75 75.5)"
          />
          <rect
            x="144.5"
            y="73"
            width="13.5"
            height="5"
            rx="2.5"
            fill={browColor}
            transform="rotate(8 151.25 75.5)"
          />
          <path
            d="M 81 91 Q 90.5 100 100 91"
            stroke={ink}
            strokeWidth="4.4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 140 91 Q 149.5 100 159 91"
            stroke={ink}
            strokeWidth="4.4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 110 104 Q 120 110 130 104"
            stroke={ink}
            strokeWidth="3.8"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      )}

      {mood === "energized" && (
        <g>
          <rect
            x="82"
            y="71"
            width="13.5"
            height="5"
            rx="2.5"
            fill={browColor}
            transform="rotate(-14 88.75 73.5)"
          />
          <rect
            x="144.5"
            y="71"
            width="13.5"
            height="5"
            rx="2.5"
            fill={browColor}
            transform="rotate(14 151.25 73.5)"
          />
          <ellipse cx={90 + gx} cy="93" rx="8.4" ry="10.4" fill={ink} />
          <ellipse cx={90.8 + gx} cy="97.5" rx="4.5" ry="2.6" fill="#1E3C5C" opacity="0.7" />
          <circle cx={86.8 + gx} cy="89" r="2.9" fill="#FCFEFF" />
          <circle cx={93 + gx} cy="97" r="1.2" fill="#D8F0FF" opacity="0.85" />

          <ellipse cx={150 + gx} cy="93" rx="8.4" ry="10.4" fill={ink} />
          <ellipse cx={150.8 + gx} cy="97.5" rx="4.5" ry="2.6" fill="#1E3C5C" opacity="0.7" />
          <circle cx={146.8 + gx} cy="89" r="2.9" fill="#FCFEFF" />
          <circle cx={153 + gx} cy="97" r="1.2" fill="#D8F0FF" opacity="0.85" />

          <path
            d="M 109 101 Q 120 103 131 101 C 131 114, 126 118, 120 118 C 114 118, 109 114, 109 101 Z"
            fill={ink}
          />
          <path
            d="M 113 102 L 116.8 102.2 L 115 106 C 114.6 106.7, 113.7 106.6, 113.4 105.8 Z"
            fill="#FCFEFF"
          />
          <ellipse cx="120" cy="113.5" rx="6" ry="3.3" fill="#F09498" />
        </g>
      )}

      {mood === "neutral" && (
        <g>
          <rect x="82" y="74" width="14" height="4.8" rx="2.4" fill={browColor} />
          <rect x="144" y="74" width="14" height="4.8" rx="2.4" fill={browColor} />
          <ellipse cx={90 + gx} cy="93" rx="8" ry="9.4" fill={ink} />
          <circle cx={87.5 + gx} cy="89.5" r="2.6" fill="#FCFEFF" />
          <ellipse cx={150 + gx} cy="93" rx="8" ry="9.4" fill={ink} />
          <circle cx={147.5 + gx} cy="89.5" r="2.6" fill="#FCFEFF" />
          <path
            d="M 110 104 Q 115 108.5 120 105 Q 125 108.5 130 104"
            stroke={ink}
            strokeWidth="3.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </g>
      )}

      {mood === "sad" && (
        <g>
          <rect
            x="81"
            y="74"
            width="14"
            height="4.8"
            rx="2.4"
            fill={browColor}
            transform="rotate(-18 88 76.4)"
          />
          <rect
            x="145"
            y="74"
            width="14"
            height="4.8"
            rx="2.4"
            fill={browColor}
            transform="rotate(18 152 76.4)"
          />
          <ellipse cx={90 + gx} cy="94" rx="8.2" ry="9.8" fill={ink} />
          <circle cx={87.2 + gx} cy="90" r="2.8" fill="#FCFEFF" />
          <ellipse cx={150 + gx} cy="94" rx="8.2" ry="9.8" fill={ink} />
          <circle cx={147.2 + gx} cy="90" r="2.8" fill="#FCFEFF" />
          <path
            d="M 110 109 Q 120 101 130 109"
            stroke={ink}
            strokeWidth="3.8"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      )}

      {mood === "anxious" && (
        <g>
          <rect
            x="82"
            y="73"
            width="14"
            height="4.8"
            rx="2.4"
            fill={browColor}
            transform="rotate(-14 89 75.4)"
          />
          <rect
            x="144"
            y="73"
            width="14"
            height="4.8"
            rx="2.4"
            fill={browColor}
            transform="rotate(14 151 75.4)"
          />
          <ellipse cx={90 + gx} cy="93.5" rx="8.4" ry="10.2" fill={ink} />
          <circle cx={87.5 + gx} cy="89.5" r="2.8" fill="#FCFEFF" />
          <ellipse cx={150 + gx} cy="93.5" rx="8.4" ry="10.2" fill={ink} />
          <circle cx={147.5 + gx} cy="89.5" r="2.8" fill="#FCFEFF" />
          <path
            d="M 109 106 Q 114.5 101.5 120 106 Q 125.5 110.5 131 106"
            stroke={ink}
            strokeWidth="3.6"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      )}

      {mood === "angry" && (
        <g>
          <rect
            x="82"
            y="74"
            width="14.5"
            height="5"
            rx="2.5"
            fill={ink}
            opacity="0.72"
            transform="rotate(18 89.25 76.5)"
          />
          <rect
            x="143.5"
            y="74"
            width="14.5"
            height="5"
            rx="2.5"
            fill={ink}
            opacity="0.72"
            transform="rotate(-18 150.75 76.5)"
          />
          <ellipse cx={90 + gx} cy="94" rx="7.6" ry="8.8" fill={ink} />
          <circle cx={87.5 + gx} cy="90.8" r="2.4" fill="#FCFEFF" />
          <ellipse cx={150 + gx} cy="94" rx="7.6" ry="8.8" fill={ink} />
          <circle cx={147.5 + gx} cy="90.8" r="2.4" fill="#FCFEFF" />
          <path
            d="M 110 108 Q 120 100 130 108"
            stroke={ink}
            strokeWidth="3.8"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      )}

      {!mood && (
        <g>
          <rect
            x="82"
            y="73"
            width="13.5"
            height="5"
            rx="2.5"
            fill={browColor}
            transform={cheering ? "rotate(-16 88.75 75.5)" : "rotate(-11 88.75 75.5)"}
          />
          <rect
            x="144.5"
            y="73"
            width="13.5"
            height="5"
            rx="2.5"
            fill={browColor}
            transform={cheering ? "rotate(16 151.25 75.5)" : "rotate(11 151.25 75.5)"}
          />

          {cheering ? (
            <>
              <path
                d="M 81 95 Q 90.5 82 100 95"
                stroke={ink}
                strokeWidth="4.8"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M 140 95 Q 149.5 82 159 95"
                stroke={ink}
                strokeWidth="4.8"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M 109 101 Q 120 103 131 101 C 131 114, 126 118, 120 118 C 114 118, 109 114, 109 101 Z"
                fill={ink}
              />
              <path
                d="M 113 102 L 116.8 102.2 L 115 106 C 114.6 106.7, 113.7 106.6, 113.4 105.8 Z"
                fill="#FCFEFF"
              />
              <ellipse cx="120" cy="113.5" rx="6" ry="3.3" fill="#F09498" />
            </>
          ) : waving ? (
            <>
              <ellipse cx={90 + gx} cy="93" rx="8.2" ry="10.2" fill={ink} />
              <ellipse cx={90.8 + gx} cy="97.4" rx="4.5" ry="2.6" fill="#1E3C5C" opacity="0.7" />
              <circle cx={87 + gx} cy="89" r="2.7" fill="#FCFEFF" />
              <path
                d="M 140 95 Q 149.5 84 159 95"
                stroke={ink}
                strokeWidth="4.8"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M 109 101 Q 120 103 131 101 C 131 114, 126 118, 120 118 C 114 118, 109 114, 109 101 Z"
                fill={ink}
              />
              <path
                d="M 113 102 L 116.8 102.2 L 115 106 C 114.6 106.7, 113.7 106.6, 113.4 105.8 Z"
                fill="#FCFEFF"
              />
              <ellipse cx="120" cy="113.5" rx="6" ry="3.3" fill="#F09498" />
            </>
          ) : (
            <>
              <ellipse cx={90 + gx} cy="93" rx="8.2" ry="10.2" fill={ink} />
              <ellipse cx={90.8 + gx} cy="97.4" rx="4.5" ry="2.6" fill="#1E3C5C" opacity="0.7" />
              <circle cx={87 + gx} cy="89" r="2.7" fill="#FCFEFF" />
              <circle cx={93 + gx} cy="97" r="1.15" fill="#D8F0FF" opacity="0.85" />

              <ellipse cx={150 + gx} cy="93" rx="8.2" ry="10.2" fill={ink} />
              <ellipse cx={150.8 + gx} cy="97.4" rx="4.5" ry="2.6" fill="#1E3C5C" opacity="0.7" />
              <circle cx={147 + gx} cy="89" r="2.7" fill="#FCFEFF" />
              <circle cx={153 + gx} cy="97" r="1.15" fill="#D8F0FF" opacity="0.85" />

              <path
                d="M 108 102 Q 114 109.5 120 103.5 Q 126 109.5 132 102"
                stroke={ink}
                strokeWidth="4.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </>
          )}
        </g>
      )}

      {/* Cute Soft Flipper Paws Resting on Edge */}
      {ledgePaws && (
        <g className="transition-colors duration-200">
          <ellipse cx="32" cy="158" rx="18" ry="13" fill={bodyHex} />
          <ellipse cx="208" cy="158" rx="18" ry="13" fill={bodyHex} />
        </g>
      )}
    </svg>
  );
};
