"use client";

import React, { useId } from "react";
import {
  AccessoryType,
  MOOD_CONFIG,
  MoodTokens,
  MoodType,
  PET_ROSTER,
  PetType,
  PetVariant,
} from "@/lib/kindy-theme";

export interface KindyPetProps {
  /** Selected companion species: 'axolotl' | 'froggy' | 'seal' */
  pet: PetType;
  /** Active emotional state driving colors and facial expression */
  mood: MoodType;
  /** Optional streak accessory (defaults to 'none') */
  accessory?: AccessoryType;
  /** 'full' for dashboard widgets, 'crop' for zoomed bottom-edge Check-In framing */
  variant?: PetVariant;
  /** Optional explicit square pixel size (defaults to responsive fill) */
  size?: number;
  /** Optional extra classes on the outer container */
  className?: string;
}

interface FaceAnchor {
  leftEyeX: number;
  rightEyeX: number;
  eyeY: number;
  mouthX: number;
  mouthY: number;
  leftBlushX: number;
  rightBlushX: number;
  blushY: number;
  eyeRadius: number;
  isFrogBump?: boolean;
}

const FACE_ANCHORS: Record<PetType, FaceAnchor> = {
  axolotl: {
    leftEyeX: 89,
    rightEyeX: 155,
    eyeY: 84,
    mouthX: 122,
    mouthY: 88,
    leftBlushX: 76,
    rightBlushX: 168,
    blushY: 92,
    eyeRadius: 6.5,
  },
  froggy: {
    leftEyeX: 88,
    rightEyeX: 172,
    eyeY: 57,
    mouthX: 130,
    mouthY: 96,
    leftBlushX: 66,
    rightBlushX: 194,
    blushY: 97,
    eyeRadius: 9.2,
    isFrogBump: true,
  },
  seal: {
    leftEyeX: 77,
    rightEyeX: 117,
    eyeY: 85,
    mouthX: 96,
    mouthY: 104,
    leftBlushX: 66,
    rightBlushX: 128,
    blushY: 96,
    eyeRadius: 6.1,
  },
};

const ExpressionLayer: React.FC<{ pet: PetType; mood: MoodTokens }> = ({
  pet,
  mood,
}) => {
  const a = FACE_ANCHORS[pet];
  const r = a.eyeRadius;
  const ink = "#23211E";
  const cream = "#FFFDF9";

  const renderBlush = (opacity = 0.42) => (
    <g opacity={opacity} className="mascot-color-transition">
      <ellipse
        cx={a.leftBlushX}
        cy={a.blushY}
        rx={10.5}
        ry={6}
        fill={mood.blushColor}
      />
      <ellipse
        cx={a.rightBlushX}
        cy={a.blushY}
        rx={10.5}
        ry={6}
        fill={mood.blushColor}
      />
    </g>
  );

  const renderWMouth = (yOffset = 0, scale = 1) => {
    const my = a.mouthY + yOffset;
    const w = 8.5 * scale;
    const h = 4.6 * scale;
    return (
      <path
        d={`M ${a.mouthX - w} ${my - 1} Q ${a.mouthX - w * 0.5} ${my + h} ${a.mouthX} ${my - 0.5} Q ${a.mouthX + w * 0.5} ${my + h} ${a.mouthX + w} ${my - 1}`}
        fill="none"
        stroke={ink}
        strokeWidth={2.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  };

  const renderFrogWhite = (radiusScale = 1.54) =>
    a.isFrogBump ? (
      <g>
        <circle cx={a.leftEyeX} cy={a.eyeY} r={r * radiusScale} fill={cream} />
        <circle cx={a.rightEyeX} cy={a.eyeY} r={r * radiusScale} fill={cream} />
      </g>
    ) : null;

  switch (mood.id) {
    case "happy":
      return (
        <g>
          {renderBlush(0.42)}
          {a.isFrogBump ? (
            <>
              {renderFrogWhite(1.52)}
              <circle cx={a.leftEyeX} cy={a.eyeY} r={r * 1.02} fill={ink} />
              <circle cx={a.rightEyeX} cy={a.eyeY} r={r * 1.02} fill={ink} />
              <circle
                cx={a.leftEyeX - 3.2}
                cy={a.eyeY - 3.2}
                r={3.1}
                fill={cream}
              />
              <circle
                cx={a.leftEyeX + 3.1}
                cy={a.eyeY + 3}
                r={1.4}
                fill={cream}
              />
              <circle
                cx={a.rightEyeX - 3.2}
                cy={a.eyeY - 3.2}
                r={3.1}
                fill={cream}
              />
              <circle
                cx={a.rightEyeX + 3.1}
                cy={a.eyeY + 3}
                r={1.4}
                fill={cream}
              />
            </>
          ) : (
            <>
              <circle cx={a.leftEyeX} cy={a.eyeY} r={r} fill={ink} />
              <circle cx={a.rightEyeX} cy={a.eyeY} r={r} fill={ink} />
              <circle
                cx={a.leftEyeX - r * 0.34}
                cy={a.eyeY - r * 0.34}
                r={r * 0.34}
                fill={cream}
              />
              <circle
                cx={a.rightEyeX - r * 0.34}
                cy={a.eyeY - r * 0.34}
                r={r * 0.34}
                fill={cream}
              />
            </>
          )}
          {renderWMouth(0, pet === "seal" ? 0.92 : 1)}
        </g>
      );

    case "calm":
      return (
        <g>
          {renderBlush(0.28)}
          {renderFrogWhite(1.48)}
          <path
            d={`M ${a.leftEyeX - r * 1.15} ${a.eyeY + 1} Q ${a.leftEyeX} ${a.eyeY - r * 1.05} ${a.leftEyeX + r * 1.15} ${a.eyeY + 1}`}
            fill="none"
            stroke={ink}
            strokeWidth={3.1}
            strokeLinecap="round"
          />
          <path
            d={`M ${a.rightEyeX - r * 1.15} ${a.eyeY + 1} Q ${a.rightEyeX} ${a.eyeY - r * 1.05} ${a.rightEyeX + r * 1.15} ${a.eyeY + 1}`}
            fill="none"
            stroke={ink}
            strokeWidth={3.1}
            strokeLinecap="round"
          />
          {renderWMouth(0.5, 0.85)}
        </g>
      );

    case "tired":
      return (
        <g>
          {/* High-contrast #FFFDF9 sclera & soft highlight rims for Tired (#7C5E53) */}
          {a.isFrogBump ? (
            renderFrogWhite(1.52)
          ) : (
            <g>
              <circle
                cx={a.leftEyeX}
                cy={a.eyeY}
                r={r * 1.32}
                fill={cream}
                fillOpacity={0.28}
              />
              <circle
                cx={a.rightEyeX}
                cy={a.eyeY}
                r={r * 1.32}
                fill={cream}
                fillOpacity={0.28}
              />
              <path
                d={`M ${a.leftEyeX - r * 1.2} ${a.eyeY - 0.5} A ${r * 1.2} ${r * 1.2} 0 0 0 ${a.leftEyeX + r * 1.2} ${a.eyeY - 0.5} Z`}
                fill={cream}
              />
              <path
                d={`M ${a.rightEyeX - r * 1.2} ${a.eyeY - 0.5} A ${r * 1.2} ${r * 1.2} 0 0 0 ${a.rightEyeX + r * 1.2} ${a.eyeY - 0.5} Z`}
                fill={cream}
              />
            </g>
          )}

          <path
            d={`M ${a.leftEyeX - r * 0.85} ${a.eyeY - 0.5} A ${r * 0.85} ${r * 0.85} 0 0 0 ${a.leftEyeX + r * 0.85} ${a.eyeY - 0.5} Z`}
            fill={ink}
          />
          <path
            d={`M ${a.rightEyeX - r * 0.85} ${a.eyeY - 0.5} A ${r * 0.85} ${r * 0.85} 0 0 0 ${a.rightEyeX + r * 0.85} ${a.eyeY - 0.5} Z`}
            fill={ink}
          />
          <circle
            cx={a.leftEyeX - r * 0.28}
            cy={a.eyeY + r * 0.26}
            r={1.35}
            fill={cream}
          />
          <circle
            cx={a.rightEyeX - r * 0.28}
            cy={a.eyeY + r * 0.26}
            r={1.35}
            fill={cream}
          />

          {/* Drooping sleepy lids with delicate cream highlight rim */}
          <line
            x1={a.leftEyeX - r * 1.3}
            y1={a.eyeY - 2}
            x2={a.leftEyeX + r * 1.3}
            y2={a.eyeY - 0.5}
            stroke={cream}
            strokeOpacity={0.68}
            strokeWidth={1.8}
            strokeLinecap="round"
          />
          <line
            x1={a.rightEyeX - r * 1.3}
            y1={a.eyeY - 0.5}
            x2={a.rightEyeX + r * 1.3}
            y2={a.eyeY - 2}
            stroke={cream}
            strokeOpacity={0.68}
            strokeWidth={1.8}
            strokeLinecap="round"
          />
          <line
            x1={a.leftEyeX - r * 1.3}
            y1={a.eyeY - 0.5}
            x2={a.leftEyeX + r * 1.3}
            y2={a.eyeY + 1}
            stroke={ink}
            strokeWidth={2.9}
            strokeLinecap="round"
          />
          <line
            x1={a.rightEyeX - r * 1.3}
            y1={a.eyeY + 1}
            x2={a.rightEyeX + r * 1.3}
            y2={a.eyeY - 0.5}
            stroke={ink}
            strokeWidth={2.9}
            strokeLinecap="round"
          />

          <ellipse
            cx={a.mouthX}
            cy={a.mouthY + 1.5}
            rx={4.8}
            ry={3.4}
            fill={ink}
            stroke={cream}
            strokeOpacity={0.55}
            strokeWidth={1.4}
          />
        </g>
      );

    case "sad":
      return (
        <g>
          {/* High-contrast #FFFDF9 sclera, dewy catchlights & subtle tear highlight for Sad (#446FA0) */}
          <circle
            cx={a.leftEyeX}
            cy={a.eyeY}
            r={a.isFrogBump ? r * 1.54 : r * 1.36}
            fill={cream}
          />
          <circle
            cx={a.rightEyeX}
            cy={a.eyeY}
            r={a.isFrogBump ? r * 1.54 : r * 1.36}
            fill={cream}
          />

          <circle
            cx={a.leftEyeX + 0.6}
            cy={a.eyeY + 0.7}
            r={r * 0.94}
            fill={ink}
          />
          <circle
            cx={a.rightEyeX - 0.6}
            cy={a.eyeY + 0.7}
            r={r * 0.94}
            fill={ink}
          />

          <circle
            cx={a.leftEyeX - r * 0.28}
            cy={a.eyeY - r * 0.28}
            r={r * 0.34}
            fill={cream}
          />
          <circle
            cx={a.leftEyeX + r * 0.34}
            cy={a.eyeY + r * 0.34}
            r={r * 0.16}
            fill={cream}
          />
          <circle
            cx={a.rightEyeX - r * 0.42}
            cy={a.eyeY - r * 0.28}
            r={r * 0.34}
            fill={cream}
          />
          <circle
            cx={a.rightEyeX + r * 0.22}
            cy={a.eyeY + r * 0.34}
            r={r * 0.16}
            fill={cream}
          />

          <path
            d={`M ${a.leftEyeX - r * 1.1} ${a.eyeY - r * 1.65} Q ${a.leftEyeX} ${a.eyeY - r * 1.8} ${a.leftEyeX + r * 0.9} ${a.eyeY - r * 2.15}`}
            fill="none"
            stroke={cream}
            strokeOpacity={0.85}
            strokeWidth={2.4}
            strokeLinecap="round"
          />
          <path
            d={`M ${a.rightEyeX + r * 1.1} ${a.eyeY - r * 1.65} Q ${a.rightEyeX} ${a.eyeY - r * 1.8} ${a.rightEyeX - r * 0.9} ${a.eyeY - r * 2.15}`}
            fill="none"
            stroke={cream}
            strokeOpacity={0.85}
            strokeWidth={2.4}
            strokeLinecap="round"
          />

          {/* Subtle glossy teardrop with cream highlight */}
          <path
            d={`M ${a.rightEyeX + r * 0.9} ${a.eyeY + r * 1.1} C ${a.rightEyeX + r * 1.45} ${a.eyeY + r * 1.9}, ${a.rightEyeX + r * 1.25} ${a.eyeY + r * 2.5}, ${a.rightEyeX + r * 0.9} ${a.eyeY + r * 2.5} C ${a.rightEyeX + r * 0.55} ${a.eyeY + r * 2.5}, ${a.rightEyeX + r * 0.35} ${a.eyeY + r * 1.9}, ${a.rightEyeX + r * 0.9} ${a.eyeY + r * 1.1} Z`}
            fill="#DCE9F5"
            stroke={cream}
            strokeWidth={1.15}
          />
          <circle
            cx={a.rightEyeX + r * 0.78}
            cy={a.eyeY + r * 1.95}
            r={0.95}
            fill={cream}
          />

          <path
            d={`M ${a.mouthX - 7.5} ${a.mouthY + 3.5} Q ${a.mouthX} ${a.mouthY - 2.6} ${a.mouthX + 7.5} ${a.mouthY + 3.5}`}
            fill="none"
            stroke={cream}
            strokeOpacity={0.45}
            strokeWidth={4.6}
            strokeLinecap="round"
          />
          <path
            d={`M ${a.mouthX - 7.5} ${a.mouthY + 3.5} Q ${a.mouthX} ${a.mouthY - 2.6} ${a.mouthX + 7.5} ${a.mouthY + 3.5}`}
            fill="none"
            stroke={ink}
            strokeWidth={2.8}
            strokeLinecap="round"
          />
        </g>
      );

    case "anxious":
      return (
        <g>
          <circle
            cx={a.leftEyeX}
            cy={a.eyeY}
            r={a.isFrogBump ? r * 1.56 : r * 1.42}
            fill={cream}
          />
          <circle
            cx={a.rightEyeX}
            cy={a.eyeY}
            r={a.isFrogBump ? r * 1.56 : r * 1.42}
            fill={cream}
          />

          <circle cx={a.leftEyeX} cy={a.eyeY} r={r * 0.65} fill={ink} />
          <circle cx={a.rightEyeX} cy={a.eyeY} r={r * 0.65} fill={ink} />
          <circle
            cx={a.leftEyeX - 1.3}
            cy={a.eyeY - 1.4}
            r={1.4}
            fill={cream}
          />
          <circle
            cx={a.rightEyeX - 1.3}
            cy={a.eyeY - 1.4}
            r={1.4}
            fill={cream}
          />

          <path
            d={`M ${a.rightEyeX + r * 2.1} ${a.eyeY - r * 1.1} C ${a.rightEyeX + r * 2.6} ${a.eyeY - r * 0.3}, ${a.rightEyeX + r * 2.45} ${a.eyeY + r * 0.3}, ${a.rightEyeX + r * 2.1} ${a.eyeY + r * 0.3} C ${a.rightEyeX + r * 1.75} ${a.eyeY + r * 0.3}, ${a.rightEyeX + r * 1.6} ${a.eyeY - r * 0.3}, ${a.rightEyeX + r * 2.1} ${a.eyeY - r * 1.1} Z`}
            fill="#DCE9F5"
            stroke={cream}
            strokeWidth={1.1}
          />

          <path
            d={`M ${a.mouthX - 8.5} ${a.mouthY + 1} Q ${a.mouthX - 4.2} ${a.mouthY - 3} ${a.mouthX} ${a.mouthY + 1} Q ${a.mouthX + 4.2} ${a.mouthY + 5} ${a.mouthX + 8.5} ${a.mouthY + 1}`}
            fill="none"
            stroke={ink}
            strokeWidth={2.7}
            strokeLinecap="round"
          />
        </g>
      );

    case "angry":
      return (
        <g>
          {renderBlush(0.36)}
          <circle
            cx={a.leftEyeX}
            cy={a.eyeY + 0.8}
            r={a.isFrogBump ? r * 1.46 : r * 1.24}
            fill={cream}
          />
          <circle
            cx={a.rightEyeX}
            cy={a.eyeY + 0.8}
            r={a.isFrogBump ? r * 1.46 : r * 1.24}
            fill={cream}
          />
          <circle
            cx={a.leftEyeX + 0.8}
            cy={a.eyeY + 1.2}
            r={r * 0.78}
            fill={ink}
          />
          <circle
            cx={a.rightEyeX - 0.8}
            cy={a.eyeY + 1.2}
            r={r * 0.78}
            fill={ink}
          />
          <circle
            cx={a.leftEyeX - 0.8}
            cy={a.eyeY - 0.5}
            r={1.4}
            fill={cream}
          />
          <circle
            cx={a.rightEyeX - 2.2}
            cy={a.eyeY - 0.5}
            r={1.4}
            fill={cream}
          />

          <path
            d={`M ${a.leftEyeX - r * 1.35} ${a.eyeY - r * 1.1} L ${a.leftEyeX + r * 1.1} ${a.eyeY - r * 0.35}`}
            stroke={ink}
            strokeWidth={3.3}
            strokeLinecap="round"
          />
          <path
            d={`M ${a.rightEyeX + r * 1.35} ${a.eyeY - r * 1.1} L ${a.rightEyeX - r * 1.1} ${a.eyeY - r * 0.35}`}
            stroke={ink}
            strokeWidth={3.3}
            strokeLinecap="round"
          />

          <path
            d={`M ${a.mouthX - 7.5} ${a.mouthY + 3.2} Q ${a.mouthX} ${a.mouthY - 3} ${a.mouthX + 7.5} ${a.mouthY + 3.2}`}
            fill="none"
            stroke={ink}
            strokeWidth={3}
            strokeLinecap="round"
          />
        </g>
      );
  }
};

const AccessoryLayer: React.FC<{ pet: PetType; accessory: AccessoryType }> = ({
  pet,
  accessory,
}) => {
  if (accessory === "none") return null;

  const a = FACE_ANCHORS[pet];

  /* Soft Coral (#FB7185) Four-Point Sparkle Clip */
  if (accessory === "clip") {
    const pos: Record<
      PetType,
      { x: number; y: number; rot: number; scale: number }
    > = {
      axolotl: { x: 56, y: 55, rot: -16, scale: 0.96 },
      froggy: { x: 65, y: 40, rot: -18, scale: 0.94 },
      seal: { x: 75, y: 54, rot: -20, scale: 0.96 },
    };
    const { x, y, rot, scale } = pos[pet];

    return (
      <g
        className="accessory-enter"
        transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}
      >
        <rect
          x="-15"
          y="-2.8"
          width="30"
          height="5.6"
          rx="2.8"
          fill="#FFFDF9"
          stroke="#7A2435"
          strokeWidth="1.6"
        />
        <path
          d="M 0 -15 C 2.2 -4.8, 4.8 -2.2, 15 0 C 4.8 2.2, 2.2 4.8, 0 15 C -2.2 4.8, -4.8 2.2, -15 0 C -4.8 -2.2, -2.2 -4.8, 0 -15 Z"
          fill="#FB7185"
          stroke="#7A2435"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="-2.2" cy="-2.2" r="2" fill="#FFFDF9" fillOpacity={0.85} />
      </g>
    );
  }

  /* Cozy Scarf — cleanly visible in both full & crop variants */
  if (accessory === "scarf") {
    const cfg: Record<
      PetType,
      { cx: number; yBase: number; widthHalf: number; tailLen: number }
    > = {
      axolotl: { cx: 122, yBase: 112, widthHalf: 44, tailLen: 24 },
      froggy: { cx: 130, yBase: 118, widthHalf: 58, tailLen: 26 },
      seal: { cx: 105, yBase: 124, widthHalf: 48, tailLen: 23 },
    };
    const { cx, yBase, widthHalf, tailLen } = cfg[pet];

    return (
      <g className="accessory-enter">
        <path
          d={`M ${cx + widthHalf * 0.42} ${yBase + 6} L ${cx + widthHalf * 0.66} ${yBase + tailLen} Q ${cx + widthHalf * 0.54} ${yBase + tailLen + 6} ${cx + widthHalf * 0.34} ${yBase + tailLen + 1} L ${cx + widthHalf * 0.16} ${yBase + 8} Z`}
          fill="#E1566E"
          stroke="#7A2435"
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
        <path
          d={`M ${cx + widthHalf * 0.28} ${yBase + tailLen - 7} L ${cx + widthHalf * 0.58} ${yBase + tailLen - 5}`}
          stroke="#FFFDF9"
          strokeWidth={3.4}
          strokeLinecap="round"
        />
        <path
          d={`M ${cx - widthHalf} ${yBase - 4} Q ${cx} ${yBase + 13} ${cx + widthHalf} ${yBase - 4} C ${cx + widthHalf + 3} ${yBase + 5}, ${cx + widthHalf - 4} ${yBase + 15}, ${cx + widthHalf - 11} ${yBase + 17} Q ${cx} ${yBase + 30} ${cx - widthHalf + 11} ${yBase + 17} C ${cx - widthHalf + 4} ${yBase + 15}, ${cx - widthHalf - 3} ${yBase + 5}, ${cx - widthHalf} ${yBase - 4} Z`}
          fill="#FB7185"
          stroke="#7A2435"
          strokeWidth={2.4}
          strokeLinejoin="round"
        />
        <path
          d={`M ${cx - widthHalf + 13} ${yBase + 7} Q ${cx} ${yBase + 19} ${cx + widthHalf - 13} ${yBase + 7}`}
          fill="none"
          stroke="#FFFDF9"
          strokeOpacity={0.9}
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray="9 9"
        />
      </g>
    );
  }

  /* Round Glasses */
  if (accessory === "glasses") {
    const lensR = pet === "froggy" ? 18 : pet === "seal" ? 13 : 13.8;
    return (
      <g className="accessory-enter">
        <circle
          cx={a.leftEyeX}
          cy={a.eyeY}
          r={lensR}
          fill="#FFFDF9"
          fillOpacity={0.24}
        />
        <circle
          cx={a.rightEyeX}
          cy={a.eyeY}
          r={lensR}
          fill="#FFFDF9"
          fillOpacity={0.24}
        />
        <circle
          cx={a.leftEyeX}
          cy={a.eyeY}
          r={lensR}
          fill="none"
          stroke="#23211E"
          strokeWidth={2.9}
        />
        <circle
          cx={a.rightEyeX}
          cy={a.eyeY}
          r={lensR}
          fill="none"
          stroke="#23211E"
          strokeWidth={2.9}
        />
        <path
          d={`M ${a.leftEyeX + lensR} ${a.eyeY - 1} Q ${(a.leftEyeX + a.rightEyeX) / 2} ${a.eyeY - 5} ${a.rightEyeX - lensR} ${a.eyeY - 1}`}
          fill="none"
          stroke="#23211E"
          strokeWidth={2.9}
          strokeLinecap="round"
        />
        <line
          x1={a.leftEyeX - lensR}
          y1={a.eyeY - 1}
          x2={a.leftEyeX - lensR - 8}
          y2={a.eyeY - 3}
          stroke="#23211E"
          strokeWidth={2.5}
          strokeLinecap="round"
        />
        <line
          x1={a.rightEyeX + lensR}
          y1={a.eyeY - 1}
          x2={a.rightEyeX + lensR + 8}
          y2={a.eyeY - 3}
          stroke="#23211E"
          strokeWidth={2.5}
          strokeLinecap="round"
        />
      </g>
    );
  }

  /* Headphones — elevated & widened clearance on BOTH Axolotl (frills) and Froggy (eye bumps) */
  if (accessory === "headphones") {
    if (pet === "axolotl") {
      return (
        <g className="accessory-enter">
          <path
            d="M 70 49 C 68 18, 92 10, 122 10 C 152 10, 176 18, 174 49"
            fill="none"
            stroke="#FFFDF9"
            strokeWidth={8.8}
            strokeLinecap="round"
          />
          <path
            d="M 70 49 C 68 18, 92 10, 122 10 C 152 10, 176 18, 174 49"
            fill="none"
            stroke="#7A6E65"
            strokeOpacity={0.45}
            strokeWidth={2}
            strokeLinecap="round"
          />
          <g transform="translate(70 49) rotate(-32)">
            <rect
              x="-5"
              y="-14"
              width="12"
              height="28"
              rx="6"
              fill="#FB7185"
              stroke="#7A2435"
              strokeWidth="2"
            />
            <rect
              x="-9.5"
              y="-10.5"
              width="8.5"
              height="21"
              rx="4.25"
              fill="#FFFDF9"
              stroke="#7A6E65"
              strokeWidth="1.8"
            />
          </g>
          <g transform="translate(174 49) rotate(32)">
            <rect
              x="-7"
              y="-14"
              width="12"
              height="28"
              rx="6"
              fill="#FB7185"
              stroke="#7A2435"
              strokeWidth="2"
            />
            <rect
              x="1"
              y="-10.5"
              width="8.5"
              height="21"
              rx="4.25"
              fill="#FFFDF9"
              stroke="#7A6E65"
              strokeWidth="1.8"
            />
          </g>
        </g>
      );
    }

    if (pet === "froggy") {
      return (
        <g className="accessory-enter">
          <path
            d="M 46 86 C 40 30, 68 12, 130 12 C 192 12, 220 30, 214 86"
            fill="none"
            stroke="#FFFDF9"
            strokeWidth={9}
            strokeLinecap="round"
          />
          <path
            d="M 46 86 C 40 30, 68 12, 130 12 C 192 12, 220 30, 214 86"
            fill="none"
            stroke="#7A6E65"
            strokeOpacity={0.42}
            strokeWidth={2}
            strokeLinecap="round"
          />
          <rect
            x="41"
            y="79"
            width="13"
            height="32"
            rx="6.5"
            fill="#FB7185"
            stroke="#7A2435"
            strokeWidth="2"
          />
          <rect
            x="36"
            y="83"
            width="9"
            height="24"
            rx="4.5"
            fill="#FFFDF9"
            stroke="#7A6E65"
            strokeWidth="1.8"
          />
          <rect
            x="206"
            y="79"
            width="13"
            height="32"
            rx="6.5"
            fill="#FB7185"
            stroke="#7A2435"
            strokeWidth="2"
          />
          <rect
            x="215"
            y="83"
            width="9"
            height="24"
            rx="4.5"
            fill="#FFFDF9"
            stroke="#7A6E65"
            strokeWidth="1.8"
          />
        </g>
      );
    }

    return (
      <g className="accessory-enter">
        <path
          d="M 58 74 C 54 40, 76 28, 102 28 C 128 28, 150 40, 146 74"
          fill="none"
          stroke="#FFFDF9"
          strokeWidth={8.8}
          strokeLinecap="round"
        />
        <path
          d="M 58 74 C 54 40, 76 28, 102 28 C 128 28, 150 40, 146 74"
          fill="none"
          stroke="#7A6E65"
          strokeOpacity={0.42}
          strokeWidth={2}
          strokeLinecap="round"
        />
        <rect
          x="51"
          y="68"
          width="13"
          height="31"
          rx="6.5"
          fill="#FB7185"
          stroke="#7A2435"
          strokeWidth="2"
        />
        <rect
          x="46"
          y="72"
          width="9"
          height="23"
          rx="4.5"
          fill="#FFFDF9"
          stroke="#7A6E65"
          strokeWidth="1.8"
        />
        <rect
          x="140"
          y="68"
          width="13"
          height="31"
          rx="6.5"
          fill="#FB7185"
          stroke="#7A2435"
          strokeWidth="2"
        />
        <rect
          x="149"
          y="72"
          width="9"
          height="23"
          rx="4.5"
          fill="#FFFDF9"
          stroke="#7A6E65"
          strokeWidth="1.8"
        />
      </g>
    );
  }

  /* Yuzu Citrus */
  if (accessory === "citrus") {
    const pos: Record<PetType, { cx: number; cy: number; r: number }> = {
      axolotl: { cx: 122, cy: 21, r: 13.5 },
      froggy: { cx: 130, cy: 49, r: 13.5 },
      seal: { cx: 102, cy: 34, r: 15.5 },
    };
    const { cx, cy, r } = pos[pet];

    return (
      <g className="accessory-enter">
        <ellipse
          cx={cx}
          cy={cy}
          rx={r * 1.12}
          ry={r * 0.92}
          fill="#FBBF24"
          stroke="#7A4E0B"
          strokeWidth={2.3}
        />
        <path
          d={`M ${cx - r * 0.92} ${cy + 2} A ${r * 0.98} ${r * 0.8} 0 0 0 ${cx + r * 0.92} ${cy + 2} A ${r * 1.2} ${r * 0.55} 0 0 1 ${cx - r * 0.92} ${cy + 2} Z`}
          fill="#F59E0B"
          fillOpacity={0.48}
        />
        <path
          d={`M ${cx} ${cy - r * 0.88} Q ${cx + 1} ${cy - r * 1.24} ${cx + 3} ${cy - r * 1.36}`}
          fill="none"
          stroke="#3E5C3A"
          strokeWidth={2.4}
          strokeLinecap="round"
        />
        <path
          d={`M ${cx + 2} ${cy - r * 1.06} C ${cx + 10} ${cy - r * 1.48}, ${cx + 17} ${cy - r * 1.12}, ${cx + 13.5} ${cy - r * 0.76} C ${cx + 9.5} ${cy - r * 0.54}, ${cx + 4} ${cy - r * 0.78}, ${cx + 2} ${cy - r * 1.06} Z`}
          fill="#34A867"
          stroke="#1D5E3A"
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
      </g>
    );
  }

  return null;
};

/**
 * Unified KindyPet component supporting all 3 locked pets
 * ('axolotl' | 'froggy' | 'seal'), 6 dynamic moods, 5 streak accessories,
 * and both 'full' (widget) and 'crop' (Check-In Crop) framing variants.
 */
export const KindyPet: React.FC<KindyPetProps> = ({
  pet,
  mood,
  accessory = "none",
  variant = "full",
  size,
  className = "",
}) => {
  const uid = useId().replace(/:/g, "");
  const matteGradId = `kindy-pet-matte-${pet}-${uid}`;
  const tokens = MOOD_CONFIG[mood];
  const petMeta = PET_ROSTER[pet];
  const line = tokens.outlineColor;

  const wrapperStyle = size ? { width: size, height: size } : undefined;
  const framingClass =
    variant === "crop" ? petMeta.cropTransformClass : "scale-100 translate-y-1";

  return (
    <div
      style={wrapperStyle}
      className={`stage-frame-transition inline-flex items-center justify-center ${
        size ? "" : "w-full h-full"
      } ${framingClass} ${className}`}
    >
      <svg
        viewBox="0 0 260 220"
        className="w-full h-full overflow-visible select-none"
        role="img"
        aria-label={`${petMeta.name} feeling ${tokens.label.toLowerCase()}`}
      >
        <defs>
          <linearGradient id={matteGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop
              offset="0%"
              stopColor={tokens.matteTopColor}
              className="mascot-color-transition"
            />
            <stop
              offset="100%"
              stopColor={tokens.matteBottomColor}
              className="mascot-color-transition"
            />
          </linearGradient>
        </defs>

        {/* Subtle grounded contact shadow */}
        <ellipse
          cx={pet === "seal" ? 136 : pet === "axolotl" ? 134 : 130}
          cy={196}
          rx={pet === "axolotl" ? 76 : 74}
          ry="8.5"
          fill="#23211E"
          fillOpacity="0.09"
        />

        {/* 01. AXOLOTL */}
        {pet === "axolotl" && (
          <g strokeLinecap="round" strokeLinejoin="round">
            <path
              d="M 154 154
                 C 178 152, 200 137, 219 142
                 C 233 146, 232 167, 214 177
                 C 196 187, 173 186, 152 180 Z"
              fill={`url(#${matteGradId})`}
              stroke={line}
              strokeWidth="3.2"
            />
            <path
              d="M 164 162
                 C 182 159, 200 148, 214 151
                 C 223 153, 222 165, 209 171
                 C 194 178, 178 178, 161 174 Z"
              fill={tokens.patchColor}
              stroke={line}
              strokeOpacity="0.42"
              strokeWidth="1.8"
              className="mascot-color-transition"
            />

            <path
              d="M 86 104
                 C 77 123, 71 146, 74 167
                 C 77 184, 97 192, 122 192
                 C 147 192, 167 184, 170 167
                 C 173 146, 167 123, 158 104 Z"
              fill={`url(#${matteGradId})`}
              stroke={line}
              strokeWidth="3.2"
            />

            <ellipse
              cx="122"
              cy="152"
              rx="32"
              ry="32"
              fill={tokens.patchColor}
              className="mascot-color-transition"
            />

            <path
              d="M 75 178
                 C 71 184, 74 191, 81 191
                 C 84 195, 91 196, 95 192
                 C 100 195, 108 192, 108 185
                 C 108 178, 99 173, 89 173
                 C 82 173, 77 175, 75 178 Z"
              fill={`url(#${matteGradId})`}
              stroke={line}
              strokeWidth="3"
            />
            <path
              d="M 85 186 L 83 190 M 94 187 L 94 191"
              stroke={line}
              strokeOpacity="0.6"
              strokeWidth="1.9"
            />

            <path
              d="M 169 178
                 C 173 184, 170 191, 163 191
                 C 160 195, 153 196, 149 192
                 C 144 195, 136 192, 136 185
                 C 136 178, 145 173, 155 173
                 C 162 173, 167 175, 169 178 Z"
              fill={`url(#${matteGradId})`}
              stroke={line}
              strokeWidth="3"
            />
            <path
              d="M 159 186 L 161 190 M 150 187 L 150 191"
              stroke={line}
              strokeOpacity="0.6"
              strokeWidth="1.9"
            />

            <path
              d="M 81 120
                 C 89 122, 99 129, 104 137
                 C 108 139, 108 144, 103 145
                 C 103 149, 98 151, 95 148
                 C 91 151, 86 148, 86 144
                 C 80 140, 76 135, 74 129"
              fill={`url(#${matteGradId})`}
              stroke={line}
              strokeWidth="3"
            />
            <path
              d="M 163 120
                 C 155 122, 145 129, 140 137
                 C 136 139, 136 144, 141 145
                 C 141 149, 146 151, 149 148
                 C 153 151, 158 148, 158 144
                 C 164 140, 168 135, 170 129"
              fill={`url(#${matteGradId})`}
              stroke={line}
              strokeWidth="3"
            />

            <path
              d="M 73 54
                 C 57 41, 36 44, 38 58
                 C 39 65, 45 68, 50 70
                 C 31 72, 26 86, 37 94
                 C 43 98, 50 97, 54 96
                 C 41 104, 44 116, 59 116
                 C 67 116, 73 111, 78 106 Z"
              fill={tokens.accentShadeColor}
              stroke={line}
              strokeWidth="3.2"
              className="mascot-color-transition"
            />
            <path
              d="M 65 72 Q 56 82 65 93"
              fill="none"
              stroke={line}
              strokeOpacity="0.5"
              strokeWidth="2.3"
            />

            <path
              d="M 171 54
                 C 187 41, 208 44, 206 58
                 C 205 65, 199 68, 194 70
                 C 213 72, 218 86, 207 94
                 C 201 98, 194 97, 190 96
                 C 203 104, 200 116, 185 116
                 C 177 116, 171 111, 166 106 Z"
              fill={tokens.accentShadeColor}
              stroke={line}
              strokeWidth="3.2"
              className="mascot-color-transition"
            />
            <path
              d="M 179 72 Q 188 82 179 93"
              fill="none"
              stroke={line}
              strokeOpacity="0.5"
              strokeWidth="2.3"
            />

            <path
              d="M 62 79
                 C 62 46, 86 32, 122 32
                 C 158 32, 182 46, 182 79
                 C 182 105, 160 118, 122 118
                 C 84 118, 62 105, 62 79 Z"
              fill={`url(#${matteGradId})`}
              stroke={line}
              strokeWidth="3.2"
            />
          </g>
        )}

        {/* 02. PLAYFUL FROGGY */}
        {pet === "froggy" && (
          <g strokeLinecap="round" strokeLinejoin="round">
            <path
              d="M 74 140 C 50 138, 42 156, 52 175 C 58 184, 72 186, 84 182"
              fill={`url(#${matteGradId})`}
              stroke={line}
              strokeWidth="3.2"
            />
            <path
              d="M 53 176 C 42 177, 38 183, 45 186 C 41 190, 48 194, 56 190 C 58 195, 66 194, 69 187 L 76 184"
              fill={`url(#${matteGradId})`}
              stroke={line}
              strokeWidth="3"
            />
            <path
              d="M 186 140 C 210 138, 218 156, 208 175 C 202 184, 188 186, 176 182"
              fill={`url(#${matteGradId})`}
              stroke={line}
              strokeWidth="3.2"
            />
            <path
              d="M 207 176 C 218 177, 222 183, 215 186 C 219 190, 212 194, 204 190 C 202 195, 194 194, 191 187 L 184 184"
              fill={`url(#${matteGradId})`}
              stroke={line}
              strokeWidth="3"
            />

            <path
              d="M 67 61
                 C 67 42, 77 32, 90 32
                 C 103 32, 111 42, 114 54
                 Q 130 51, 146 54
                 C 149 42, 157 32, 170 32
                 C 183 32, 193 42, 193 61
                 C 209 73, 216 90, 210 105
                 C 205 117, 194 123, 186 126
                 C 192 145, 188 168, 174 180
                 C 162 190, 147 192, 130 192
                 C 113 192, 98 190, 86 180
                 C 72 168, 68 145, 74 126
                 C 66 123, 55 117, 50 105
                 C 44 90, 51 73, 67 61 Z"
              fill={`url(#${matteGradId})`}
              stroke={line}
              strokeWidth="3.2"
            />

            <ellipse
              cx="130"
              cy="151"
              rx="40"
              ry="30"
              fill={tokens.patchColor}
              className="mascot-color-transition"
            />

            <path
              d="M 88 134 C 89 152, 95 168, 102 178 C 96 182, 96 189, 102 188 C 103 194, 110 194, 112 188 C 117 191, 122 186, 117 180 C 112 172, 108 158, 108 140"
              fill={`url(#${matteGradId})`}
              stroke={line}
              strokeWidth="3"
            />
            <path
              d="M 172 134 C 171 152, 165 168, 158 178 C 164 182, 164 189, 158 188 C 157 194, 150 194, 148 188 C 143 191, 138 186, 143 180 C 148 172, 152 158, 152 140"
              fill={`url(#${matteGradId})`}
              stroke={line}
              strokeWidth="3"
            />
          </g>
        )}

        {/* 03. CHUBBY SEAL */}
        {pet === "seal" && (
          <g strokeLinecap="round" strokeLinejoin="round">
            <path
              d="M 76 154 C 55 157, 46 168, 55 178 C 63 185, 81 183, 92 175 Z"
              fill={tokens.accentShadeColor}
              stroke={line}
              strokeWidth="3.1"
              className="mascot-color-transition"
            />

            <path
              d="M 186 154
                 C 205 140, 224 142, 222 156
                 C 221 160, 217 162, 213 163
                 C 225 167, 225 181, 207 183
                 C 194 184, 182 177, 176 171 Z"
              fill={tokens.accentShadeColor}
              stroke={line}
              strokeWidth="3.1"
              className="mascot-color-transition"
            />

            <path
              d="M 55 96
                 C 55 62, 76 44, 106 44
                 C 132 44, 147 59, 154 78
                 C 178 90, 198 115, 198 148
                 C 198 175, 174 189, 134 189
                 C 96 189, 68 178, 63 152
                 C 60 135, 55 117, 55 96 Z"
              fill={`url(#${matteGradId})`}
              stroke={line}
              strokeWidth="3.2"
            />

            <path
              d="M 65 119 C 78 122, 97 132, 108 152 C 115 165, 114 179, 106 184 C 82 181, 67 168, 64 148 C 63 137, 63 127, 65 119 Z"
              fill={tokens.patchColor}
              fillOpacity="0.65"
              className="mascot-color-transition"
            />

            <path
              d="M 118 142
                 C 138 145, 153 161, 146 177
                 C 140 189, 116 190, 102 180
                 C 95 174, 98 160, 108 153"
              fill={`url(#${matteGradId})`}
              stroke={line}
              strokeWidth="3.1"
            />
            <path
              d="M 118 178 L 114 185 M 130 179 L 128 186"
              stroke={line}
              strokeOpacity="0.72"
              strokeWidth="2.2"
            />

            <ellipse
              cx="96"
              cy="101"
              rx="21"
              ry="13.5"
              fill={tokens.patchColor}
              className="mascot-color-transition"
            />
            <ellipse cx="96" cy="95" rx="5.8" ry="4" fill="#23211E" />
            <ellipse
              cx="94.2"
              cy="93.9"
              rx="1.9"
              ry="0.9"
              fill="#FFFDF9"
              fillOpacity="0.62"
            />

            <g fill="none" stroke={line} strokeOpacity="0.72" strokeWidth="2.1">
              <path d="M 75 97 Q 58 93 46 97" />
              <path d="M 74 103 Q 56 103 44 109" />
              <path d="M 76 108 Q 61 112 51 119" />
              <path d="M 117 97 Q 134 93 146 97" />
              <path d="M 118 103 Q 136 103 148 109" />
              <path d="M 116 108 Q 131 112 141 119" />
            </g>
          </g>
        )}

        {/* Dynamic Mood Expression Layer */}
        <ExpressionLayer pet={pet} mood={tokens} />

        {/* Dynamic Streak Accessory Layer */}
        <AccessoryLayer pet={pet} accessory={accessory} />
      </svg>
    </div>
  );
};
