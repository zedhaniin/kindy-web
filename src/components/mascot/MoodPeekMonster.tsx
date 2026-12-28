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
  /** Crisp 2D ink outline around body, horns, and paws (Plopp sticker look) */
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
 * Interactive SVG Friendly Little Monster peeking from the bottom edge.
 * Supports neutral blue default, 7 mood colors/expressions, crisp 2D outlines,
 * ledge-gripping paws, and cheerful waving greeting pose.
 */
export const MoodPeekMonster: React.FC<MoodPeekMonsterProps> = ({
  mood = null,
  glanceX = 0,
  size = 210,
  outlined = false,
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
  const bellyHex = active?.bellyHex ?? "#C6E8F8";
  const ink = "#0F2033";
  const outlineStroke = outlined ? "#2B4C65" : "none";
  const outlineWidth = outlined ? 3.2 : 0;
  const armStroke = outlined ? outlineStroke : "rgba(15, 32, 51, 0.14)";
  const armStrokeWidth = outlined ? outlineWidth : 1.6;
  const cheekOpacity = mood === "happy" || mood === "angry" ? 0.58 : 0.36;

  const gx = Math.max(-4, Math.min(4, glanceX));
  const vbHeight = sitting ? 220 : 178;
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
          cy="204"
          rx="74"
          ry="11"
          fill="rgba(15, 32, 51, 0.11)"
        />
      )}
      {/* Left & Right Rounded Horns */}
      <path
        d="M 67 47 C 57 24, 74 16, 86 30 C 90 36, 88 46, 82 50 Z"
        fill={hornHex}
        stroke={outlineStroke}
        strokeWidth={outlineWidth}
        strokeLinejoin="round"
        className="transition-colors duration-200"
      />
      <path
        d="M 173 47 C 183 24, 166 16, 154 30 C 150 36, 152 46, 158 50 Z"
        fill={hornHex}
        stroke={outlineStroke}
        strokeWidth={outlineWidth}
        strokeLinejoin="round"
        className="transition-colors duration-200"
      />

      {/* Little top M head tuft */}
      <path
        d="M 111 28 C 110 16, 118 13, 121 22 C 123 13, 132 15, 129 28 Z"
        fill={bodyHex}
        stroke={outlineStroke}
        strokeWidth={outlineWidth}
        strokeLinejoin="round"
        className="transition-colors duration-200"
      />

      {/* Pear-shaped plush body: full rounded sitting bottom or flat peek bottom */}
      {sitting ? (
        <path
          d="M 38 154
             C 38 112, 52 72, 74 46
             C 88 28, 152 28, 166 46
             C 188 72, 202 112, 202 154
             C 202 184, 174 196, 120 196
             C 66 196, 38 184, 38 154 Z"
          fill={bodyHex}
          stroke={outlineStroke}
          strokeWidth={outlineWidth}
          strokeLinejoin="round"
          className="transition-colors duration-200"
        />
      ) : (
        <path
          d="M 38 174
             C 38 126, 52 74, 74 46
             C 88 28, 152 28, 166 46
             C 188 74, 202 126, 202 174 Z"
          fill={bodyHex}
          stroke={outlineStroke}
          strokeWidth={outlineWidth}
          strokeLinejoin="round"
          className="transition-colors duration-200"
        />
      )}

      {/* Arms: cheering (both raised), waving (left raised), or resting */}
      {cheering ? (
        <g>
          <path
            d="M 52 114 C 34 102, 20 84, 28 69 C 34 59, 49 65, 53 81 C 55 91, 56 101, 58 109"
            fill={bodyHex}
            stroke={armStroke}
            strokeWidth={armStrokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-colors duration-200"
          />
          <path
            d="M 188 114 C 206 102, 220 84, 212 69 C 206 59, 191 65, 187 81 C 185 91, 184 101, 182 109"
            fill={bodyHex}
            stroke={armStroke}
            strokeWidth={armStrokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-colors duration-200"
          />
        </g>
      ) : waving ? (
        <g>
          {/* Wave motion arcs */}
          <path
            d="M 16 74 C 12 82, 12 91, 16 98"
            stroke={waveArcColor ?? bellyHex}
            strokeWidth="2.8"
            strokeLinecap="round"
            opacity="0.78"
          />
          <path
            d="M 24 68 C 20 75, 20 82, 23 89"
            stroke={waveArcColor ?? bellyHex}
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.58"
          />
          {/* Raised left waving paw */}
          <path
            d="M 52 114 C 36 106, 22 92, 28 77 C 33 66, 48 70, 52 84 C 55 93, 56 102, 58 110"
            fill={bodyHex}
            stroke={armStroke}
            strokeWidth={armStrokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-colors duration-200"
          />
          {/* Right resting arm */}
          <path
            d="M 193 126 C 214 137, 218 160, 204 170 C 194 176, 184 166, 184 150"
            fill={bodyHex}
            stroke={armStroke}
            strokeWidth={armStrokeWidth}
            strokeLinejoin="round"
            className="transition-colors duration-200"
          />
        </g>
      ) : !ledgePaws ? (
        <g>
          <path
            d="M 47 126 C 26 137, 22 160, 36 170 C 46 176, 56 166, 56 150"
            fill={bodyHex}
            stroke={outlineStroke}
            strokeWidth={outlineWidth}
            strokeLinejoin="round"
            className="transition-colors duration-200"
          />
          <path
            d="M 193 126 C 214 137, 218 160, 204 170 C 194 176, 184 166, 184 150"
            fill={bodyHex}
            stroke={outlineStroke}
            strokeWidth={outlineWidth}
            strokeLinejoin="round"
            className="transition-colors duration-200"
          />
        </g>
      ) : null}

      {/* Forehead scalloped tuft */}
      <path
        d="M 94 36 Q 120 28 146 36 C 145 47, 138 53, 132 47 C 128 55, 120 55, 115 48 C 109 55, 100 52, 94 36 Z"
        fill={bellyHex}
        className="transition-colors duration-200"
      />

      {/* Scalloped chest/belly patch */}
      {sitting ? (
        <path
          d="M 76 176 C 76 140, 94 126, 120 126 C 146 126, 164 140, 164 176 Q 120 188 76 176 Z"
          fill={bellyHex}
          className="transition-colors duration-200"
        />
      ) : (
        <path
          d="M 76 174 C 76 140, 94 126, 120 126 C 146 126, 164 140, 164 174 Z"
          fill={bellyHex}
          className="transition-colors duration-200"
        />
      )}

      {/* Plump stubby sitting feet tucked forward */}
      {sitting && (
        <g>
          <g transform="rotate(-14 74 190)">
            <ellipse
              cx="74"
              cy="190"
              rx="22"
              ry="14"
              fill={bodyHex}
              stroke={armStroke}
              strokeWidth={armStrokeWidth}
              className="transition-colors duration-200"
            />
            <ellipse
              cx="72"
              cy="191"
              rx="10"
              ry="6.5"
              fill={bellyHex}
              opacity="0.88"
            />
          </g>
          <g transform="rotate(14 166 190)">
            <ellipse
              cx="166"
              cy="190"
              rx="22"
              ry="14"
              fill={bodyHex}
              stroke={armStroke}
              strokeWidth={armStrokeWidth}
              className="transition-colors duration-200"
            />
            <ellipse
              cx="168"
              cy="191"
              rx="10"
              ry="6.5"
              fill={bellyHex}
              opacity="0.88"
            />
          </g>
        </g>
      )}

      {/* Soft cheeks */}
      <ellipse
        cx="79"
        cy="104"
        rx="10"
        ry="6"
        fill={mood === "angry" ? "#F8FAFC" : "#F7A6A0"}
        opacity={cheekOpacity}
      />
      <ellipse
        cx="161"
        cy="104"
        rx="10"
        ry="6"
        fill={mood === "angry" ? "#F8FAFC" : "#F7A6A0"}
        opacity={cheekOpacity}
      />

      {/* Facial Expressions per 7 moods */}
      {mood === "happy" && (
        <g transform={`translate(${gx * 0.5} 0)`}>
          <path
            d="M 85 90 Q 94 79 103 90"
            stroke={ink}
            strokeWidth="4.4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 137 90 Q 146 79 155 90"
            stroke={ink}
            strokeWidth="4.4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 109 103 Q 114.5 110 120 103 Q 125.5 110 131 103"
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
            d="M 85 88 Q 94 94 103 88"
            stroke={ink}
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 137 88 Q 146 94 155 88"
            stroke={ink}
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 111 104 Q 120 109 129 104"
            stroke={ink}
            strokeWidth="3.6"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      )}

      {mood === "energized" && (
        <g>
          <path
            d="M 84 72 Q 94 66 104 72"
            stroke={ink}
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 136 72 Q 146 66 156 72"
            stroke={ink}
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx={94 + gx} cy="88" r="8.2" fill={ink} />
          <circle cx={146 + gx} cy="88" r="8.2" fill={ink} />
          <circle cx={91 + gx} cy="84.5" r="2.8" fill="#F8FAFC" />
          <circle cx={143 + gx} cy="84.5" r="2.8" fill="#F8FAFC" />
          <circle cx={96 + gx} cy="90.5" r="1.4" fill="#F8FAFC" />
          <circle cx={148 + gx} cy="90.5" r="1.4" fill="#F8FAFC" />
          <path
            d="M 109 103 Q 120 114 131 103"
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
            d="M 85 77 L 103 78"
            stroke={ink}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M 137 78 L 155 77"
            stroke={ink}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <ellipse cx={94 + gx} cy="89" rx="7" ry="6.2" fill={ink} />
          <ellipse cx={146 + gx} cy="89" rx="7" ry="6.2" fill={ink} />
          <circle cx={92 + gx} cy="86.5" r="2" fill="#F8FAFC" />
          <circle cx={144 + gx} cy="86.5" r="2" fill="#F8FAFC" />
          <line
            x1="112"
            y1="105"
            x2="128"
            y2="105"
            stroke={ink}
            strokeWidth="3.6"
            strokeLinecap="round"
          />
        </g>
      )}

      {mood === "sad" && (
        <g>
          <path
            d="M 83 78 Q 94 77 104 71"
            stroke={ink}
            strokeWidth="3.4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 157 78 Q 146 77 136 71"
            stroke={ink}
            strokeWidth="3.4"
            strokeLinecap="round"
            fill="none"
          />
          <ellipse cx={94 + gx} cy="90" rx="7.2" ry="8" fill={ink} />
          <ellipse cx={146 + gx} cy="90" rx="7.2" ry="8" fill={ink} />
          <circle cx={92 + gx} cy="87" r="2.4" fill="#F8FAFC" />
          <circle cx={144 + gx} cy="87" r="2.4" fill="#F8FAFC" />
          <path
            d="M 111 108 Q 120 101 129 108"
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
            d="M 84 77 Q 94 72 104 77"
            stroke={ink}
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 136 77 Q 146 72 156 77"
            stroke={ink}
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx={94 + gx} cy="89" r="7.5" fill={ink} />
          <circle cx={146 + gx} cy="89" r="7.5" fill={ink} />
          <circle cx={92 + gx} cy="86" r="2.5" fill="#F8FAFC" />
          <circle cx={144 + gx} cy="86" r="2.5" fill="#F8FAFC" />
          <path
            d="M 109 105 Q 114.5 101 120 105 Q 125.5 109 131 105"
            stroke={ink}
            strokeWidth="3.4"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      )}

      {mood === "angry" && (
        <g>
          <path
            d="M 84 73 L 104 81"
            stroke={ink}
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <path
            d="M 156 73 L 136 81"
            stroke={ink}
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <circle cx={94 + gx} cy="90" r="6.8" fill={ink} />
          <circle cx={146 + gx} cy="90" r="6.8" fill={ink} />
          <circle cx={92 + gx} cy="87.5" r="2.1" fill="#F8FAFC" />
          <circle cx={144 + gx} cy="87.5" r="2.1" fill="#F8FAFC" />
          <path
            d="M 111 108 Q 120 100 129 108"
            stroke={ink}
            strokeWidth="3.6"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      )}

      {!mood && (
        <g>
          {cheering ? (
            <>
              <path
                d="M 85 90 Q 94 79 103 90"
                stroke={ink}
                strokeWidth="4.4"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M 137 90 Q 146 79 155 90"
                stroke={ink}
                strokeWidth="4.4"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M 106 101 Q 120 103 134 101 C 134 115, 106 115, 106 101 Z"
                fill={ink}
                stroke={ink}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <ellipse cx="120" cy="109.5" rx="7" ry="3" fill="#F7A6A0" />
            </>
          ) : waving ? (
            <>
              <path
                d="M 84 74 Q 94 69 103 74"
                stroke={ink}
                strokeWidth="3.2"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M 137 74 Q 146 69 156 74"
                stroke={ink}
                strokeWidth="3.2"
                strokeLinecap="round"
                fill="none"
              />
              <ellipse cx={94 + gx} cy="88" rx="7.2" ry="8" fill={ink} />
              <ellipse cx={146 + gx} cy="88" rx="7.2" ry="8" fill={ink} />
              <circle cx={91.5 + gx} cy="84.5" r="2.6" fill="#F8FAFC" />
              <circle cx={143.5 + gx} cy="84.5" r="2.6" fill="#F8FAFC" />
              <path
                d="M 108 102 Q 114 109 120 102 Q 126 109 132 102"
                stroke={ink}
                strokeWidth="3.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </>
          ) : (
            <>
              <path
                d="M 86 76 L 102 76"
                stroke={ink}
                strokeWidth="3"
                strokeLinecap="round"
                opacity="0.72"
              />
              <path
                d="M 138 76 L 154 76"
                stroke={ink}
                strokeWidth="3"
                strokeLinecap="round"
                opacity="0.72"
              />
              <ellipse cx={94 + gx} cy="89" rx="6.8" ry="7.6" fill={ink} />
              <ellipse cx={146 + gx} cy="89" rx="6.8" ry="7.6" fill={ink} />
              <circle cx={91.5 + gx} cy="86" r="2.4" fill="#F8FAFC" />
              <circle cx={143.5 + gx} cy="86" r="2.4" fill="#F8FAFC" />
              <path
                d="M 109 103 Q 114.5 109 120 103 Q 125.5 109 131 103"
                stroke={ink}
                strokeWidth="3.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </>
          )}
        </g>
      )}

      {/* Cute rounded paws gripping the bottom ledge (Photo 1 style) */}
      {ledgePaws && (
        <g>
          <ellipse
            cx="32"
            cy="160"
            rx="18"
            ry="13"
            fill={bodyHex}
            stroke={outlined ? "#2B4C65" : "#0F2033"}
            strokeWidth={outlined ? 3.2 : 2}
            className="transition-colors duration-200"
          />
          <ellipse
            cx="208"
            cy="160"
            rx="18"
            ry="13"
            fill={bodyHex}
            stroke={outlined ? "#2B4C65" : "#0F2033"}
            strokeWidth={outlined ? 3.2 : 2}
            className="transition-colors duration-200"
          />
        </g>
      )}
    </svg>
  );
};
