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
  className?: string;
}

/**
 * Interactive SVG Friendly Little Monster peeking from the bottom edge.
 * Used in 7-Emotion Check-in (7 dynamic colors & facial expressions)
 * and Auth bottom peek panel without flicker.
 */
export const MoodPeekMonster: React.FC<MoodPeekMonsterProps> = ({
  mood = null,
  glanceX = 0,
  size = 210,
  className = "",
}) => {
  const active = mood ? MOOD_MAP[mood] : null;
  const bodyHex = active?.bodyHex ?? "#8CCBF0";
  const hornHex = active?.hornHex ?? "#FEE88C";
  const bellyHex = active?.bellyHex ?? "#C6E8F8";
  const ink = "#0F2033";
  const cheekOpacity = mood === "happy" || mood === "angry" ? 0.58 : 0.36;

  const gx = Math.max(-4, Math.min(4, glanceX));

  return (
    <svg
      width={size}
      height={Math.round(size * 0.72)}
      viewBox="0 0 240 172"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={
        active
          ? `Maskot Kindy ekspresi ${active.label}`
          : "Maskot Kindy menyapa"
      }
      className={`select-none ${className}`}
    >
      {/* Left & Right Rounded Horns */}
      <path
        d="M 67 45 C 57 22, 74 14, 86 28 C 90 34, 88 44, 82 48 Z"
        fill={hornHex}
        className="transition-colors duration-200"
      />
      <path
        d="M 173 45 C 183 22, 166 14, 154 28 C 150 34, 152 44, 158 48 Z"
        fill={hornHex}
        className="transition-colors duration-200"
      />

      {/* Little top head tuft */}
      <path
        d="M 111 26 C 110 14, 118 11, 121 20 C 123 11, 132 13, 129 26 Z"
        fill={bodyHex}
        className="transition-colors duration-200"
      />

      {/* Pear-shaped plush body peeking up from bottom edge */}
      <path
        d="M 38 172
           C 38 124, 52 72, 74 44
           C 88 26, 152 26, 166 44
           C 188 72, 202 124, 202 172 Z"
        fill={bodyHex}
        className="transition-colors duration-200"
      />

      {/* Left & right stubby arms resting softly */}
      <path
        d="M 47 124 C 26 135, 22 158, 36 168 C 46 174, 56 164, 56 148"
        fill={bodyHex}
        className="transition-colors duration-200"
      />
      <path
        d="M 193 124 C 214 135, 218 158, 204 168 C 194 174, 184 164, 184 148"
        fill={bodyHex}
        className="transition-colors duration-200"
      />

      {/* Forehead scalloped tuft */}
      <path
        d="M 94 34 Q 120 26 146 34 C 145 45, 138 51, 132 45 C 128 53, 120 53, 115 46 C 109 53, 100 50, 94 34 Z"
        fill={bellyHex}
        className="transition-colors duration-200"
      />

      {/* Scalloped chest/belly patch */}
      <path
        d="M 76 172 C 76 138, 94 124, 120 124 C 146 124, 164 138, 164 172 Z"
        fill={bellyHex}
        className="transition-colors duration-200"
      />

      {/* Soft cheeks */}
      <ellipse
        cx="79"
        cy="102"
        rx="10"
        ry="6"
        fill={mood === "angry" ? "#F8FAFC" : "#F7A6A0"}
        opacity={cheekOpacity}
      />
      <ellipse
        cx="161"
        cy="102"
        rx="10"
        ry="6"
        fill={mood === "angry" ? "#F8FAFC" : "#F7A6A0"}
        opacity={cheekOpacity}
      />

      {/* Facial Expressions per 7 moods */}
      {mood === "happy" && (
        <g transform={`translate(${gx * 0.5} 0)`}>
          <path
            d="M 85 88 Q 94 77 103 88"
            stroke={ink}
            strokeWidth="4.4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 137 88 Q 146 77 155 88"
            stroke={ink}
            strokeWidth="4.4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 109 101 Q 114.5 108 120 101 Q 125.5 108 131 101"
            stroke={ink}
            strokeWidth="3.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </g>
      )}

      {mood === "calm" && (
        <g transform={`translate(${gx * 0.5} 0)`}>
          <path
            d="M 85 86 Q 94 92 103 86"
            stroke={ink}
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 137 86 Q 146 92 155 86"
            stroke={ink}
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 111 102 Q 120 107 129 102"
            stroke={ink}
            strokeWidth="3.6"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      )}

      {mood === "energized" && (
        <g>
          {/* Raised brows */}
          <path
            d="M 84 70 Q 94 64 104 70"
            stroke={ink}
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 136 70 Q 146 64 156 70"
            stroke={ink}
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
          {/* Big sparkling eyes */}
          <circle cx={94 + gx} cy="86" r="8.2" fill={ink} />
          <circle cx={146 + gx} cy="86" r="8.2" fill={ink} />
          <circle cx={91 + gx} cy="82.5" r="2.8" fill="#F8FAFC" />
          <circle cx={143 + gx} cy="82.5" r="2.8" fill="#F8FAFC" />
          <circle cx={96 + gx} cy="88.5" r="1.4" fill="#F8FAFC" />
          <circle cx={148 + gx} cy="88.5" r="1.4" fill="#F8FAFC" />
          {/* Cheerful open smile */}
          <path
            d="M 109 101 Q 120 112 131 101"
            stroke={ink}
            strokeWidth="3.8"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      )}

      {mood === "neutral" && (
        <g>
          <path
            d="M 85 75 L 103 76"
            stroke={ink}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M 137 76 L 155 75"
            stroke={ink}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <ellipse cx={94 + gx} cy="87" rx="7" ry="6.2" fill={ink} />
          <ellipse cx={146 + gx} cy="87" rx="7" ry="6.2" fill={ink} />
          <circle cx={92 + gx} cy="84.5" r="2" fill="#F8FAFC" />
          <circle cx={144 + gx} cy="84.5" r="2" fill="#F8FAFC" />
          <line
            x1="112"
            y1="103"
            x2="128"
            y2="103"
            stroke={ink}
            strokeWidth="3.6"
            strokeLinecap="round"
          />
        </g>
      )}

      {mood === "sad" && (
        <g>
          {/* Slanted gentle sad brows */}
          <path
            d="M 83 76 Q 94 75 104 69"
            stroke={ink}
            strokeWidth="3.4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 157 76 Q 146 75 136 69"
            stroke={ink}
            strokeWidth="3.4"
            strokeLinecap="round"
            fill="none"
          />
          <ellipse cx={94 + gx} cy="88" rx="7.2" ry="8" fill={ink} />
          <ellipse cx={146 + gx} cy="88" rx="7.2" ry="8" fill={ink} />
          <circle cx={92 + gx} cy="85" r="2.4" fill="#F8FAFC" />
          <circle cx={144 + gx} cy="85" r="2.4" fill="#F8FAFC" />
          {/* Tiny sad mouth curve */}
          <path
            d="M 111 106 Q 120 99 129 106"
            stroke={ink}
            strokeWidth="3.6"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      )}

      {mood === "anxious" && (
        <g>
          <path
            d="M 84 75 Q 94 70 104 75"
            stroke={ink}
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 136 75 Q 146 70 156 75"
            stroke={ink}
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx={94 + gx} cy="87" r="7.5" fill={ink} />
          <circle cx={146 + gx} cy="87" r="7.5" fill={ink} />
          <circle cx={92 + gx} cy="84" r="2.5" fill="#F8FAFC" />
          <circle cx={144 + gx} cy="84" r="2.5" fill="#F8FAFC" />
          {/* Wavy nervous mouth */}
          <path
            d="M 109 103 Q 114.5 99 120 103 Q 125.5 107 131 103"
            stroke={ink}
            strokeWidth="3.4"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      )}

      {mood === "angry" && (
        <g>
          {/* Cute pouting angled brows (no teeth/fangs) */}
          <path
            d="M 84 71 L 104 79"
            stroke={ink}
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <path
            d="M 156 71 L 136 79"
            stroke={ink}
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <circle cx={94 + gx} cy="88" r="6.8" fill={ink} />
          <circle cx={146 + gx} cy="88" r="6.8" fill={ink} />
          <circle cx={92 + gx} cy="85.5" r="2.1" fill="#F8FAFC" />
          <circle cx={144 + gx} cy="85.5" r="2.1" fill="#F8FAFC" />
          <path
            d="M 111 106 Q 120 98 129 106"
            stroke={ink}
            strokeWidth="3.6"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      )}

      {!mood && (
        <g>
          <path
            d="M 86 74 L 102 74"
            stroke={ink}
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M 138 74 L 154 74"
            stroke={ink}
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.7"
          />
          <ellipse cx={94 + gx} cy="87" rx="6.8" ry="7.6" fill={ink} />
          <ellipse cx={146 + gx} cy="87" rx="6.8" ry="7.6" fill={ink} />
          <circle cx={91.5 + gx} cy="84" r="2.4" fill="#F8FAFC" />
          <circle cx={143.5 + gx} cy="84" r="2.4" fill="#F8FAFC" />
          <path
            d="M 109 101 Q 114.5 107 120 101 Q 125.5 107 131 101"
            stroke={ink}
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </g>
      )}
    </svg>
  );
};
