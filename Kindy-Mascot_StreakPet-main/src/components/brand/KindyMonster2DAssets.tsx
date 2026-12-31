import React from 'react';
import { KindyFaceMood, KindyMascotPose, KindyWordmark2D } from './Kindy2DAssets';

export interface KindyMonsterFace2DProps {
  size?: number;
  mood?: KindyFaceMood;
  className?: string;
  title?: string;
}

/**
 * Version B — Pure Monster Kindy 2D Face Mark.
 * Faithfully translated 1:1 from LittleMonsterRig.tsx (2.5D Kindy) into clean lineless flat-2D:
 * - Unmistakable outward-curving blunt butter-yellow monster horns (NOT vertical ears)
 * - 3-lobe fluffy top tuft (tall center oval + 2 angled side lobes)
 * - Smooth plump pear-dome monster head + 3-lobe scalloped ice-blue forehead patch
 * - Wide-set glossy deep-navy oval eyes (#0F2033) with twin catchlights (NO owl/squirrel sclera rings)
 * - Soft sky-slate angled eyebrow pills (#669BC3)
 * - Wide-set peach blushes & signature wavy 'w' / joyful monster smile
 */
export const KindyMonsterFace2D: React.FC<KindyMonsterFace2DProps> = ({
  size = 96,
  mood = 'curious',
  className = '',
  title = 'Ikon Wajah Monster Kindy 2D',
}) => {
  if (mood === 'icon') {
    // Full-bleed App Icon Close-Up (Ref 1 composition, 100% pure Kindy Monster silhouette)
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
        {/* Vibrant Kindy Sky Canvas */}
        <rect width="128" height="128" fill="#52B3EC" />

        {/* Subtle Lighter Radial Halo (Flat 2D Concentric Circle) */}
        <circle cx="64" cy="76" r="64" fill="#63BCEF" opacity="0.55" />

        {/* Twin Outward-Curving Blunt Butter-Yellow Monster Horns (Exact 2.5D Placement) */}
        <g>
          {/* Left Monster Horn */}
          <path
            d="M 40 36 C 32 20, 20 14, 12 19 C 4 24, 5 40, 17 53 C 26 46, 33 41, 40 36 Z"
            fill="#FEE88C"
          />
          <path
            d="M 15 24 C 19 20, 26 22, 31 30 C 25 27, 19 28, 14 33 C 11.5 29.5, 12 26, 15 24 Z"
            fill="#FFF7CE"
          />

          {/* Right Monster Horn */}
          <path
            d="M 88 36 C 96 20, 108 14, 116 19 C 124 24, 123 40, 111 53 C 102 46, 95 41, 88 36 Z"
            fill="#FEE88C"
          />
          <path
            d="M 113 24 C 109 20, 102 22, 97 30 C 103 27, 109 28, 114 33 C 116.5 29.5, 116 26, 113 24 Z"
            fill="#FFF7CE"
          />
        </g>

        {/* Signature 3-Lobe Fluffy Monster Hair Tuft */}
        <g>
          <ellipse cx="54" cy="24" rx="6.5" ry="5.2" transform="rotate(-24 54 24)" fill="#8CCBF0" />
          <ellipse cx="74" cy="24" rx="6.5" ry="5.2" transform="rotate(24 74 24)" fill="#8CCBF0" />
          <ellipse cx="64" cy="18.5" rx="7.6" ry="10.2" fill="#8CCBF0" />
        </g>

        {/* Plump Full-Bleed Soft Sky-Blue Monster Head Dome */}
        <path
          d="M 64 23 C 100 23, 121 48, 125 89 C 127 109, 124 128, 124 128 L 4 128 C 4 128, 1 109, 3 89 C 7 48, 28 23, 64 23 Z"
          fill="#8CCBF0"
        />

        {/* Signature 3-Lobe Scalloped Ice-Blue Forehead Patch */}
        <path
          d="M 35 27 C 44 23.5, 84 23.5, 93 27 L 92 43 C 89 51, 78 51.5, 74 45 C 71 54.5, 57 54.5, 54 45 C 50 51.5, 39 51, 36 43 Z"
          fill="#D4F0FD"
        />

        {/* Soft Sky-Slate Angled Eyebrow Pills (Canonical Kindy 2.5D) */}
        <rect
          x="27"
          y="56"
          width="15"
          height="5.6"
          rx="2.8"
          fill="#5C95C2"
          transform="rotate(-11 34.5 58.8)"
        />
        <rect
          x="86"
          y="56"
          width="15"
          height="5.6"
          rx="2.8"
          fill="#5C95C2"
          transform="rotate(11 93.5 58.8)"
        />

        {/* Wide-Set Glossy Deep-Navy Monster Bead Eyes (NO Owl/Squirrel White Rings) */}
        <g>
          {/* Left Eye */}
          <ellipse cx="34.5" cy="79" rx="10.2" ry="12.6" fill="#0F2033" />
          <ellipse cx="35.5" cy="84.5" rx="5.5" ry="3.2" fill="#1E3C5C" opacity="0.7" />
          <circle cx="30.8" cy="74" r="3.4" fill="#FFFFFF" />
          <circle cx="38.2" cy="83.6" r="1.4" fill="#D8F0FF" opacity="0.85" />

          {/* Right Eye */}
          <ellipse cx="93.5" cy="79" rx="10.2" ry="12.6" fill="#0F2033" />
          <ellipse cx="94.5" cy="84.5" rx="5.5" ry="3.2" fill="#1E3C5C" opacity="0.7" />
          <circle cx="89.8" cy="74" r="3.4" fill="#FFFFFF" />
          <circle cx="97.2" cy="83.6" r="1.4" fill="#D8F0FF" opacity="0.85" />
        </g>

        {/* Wide-Set Warm Peach Cheek Blushes */}
        <ellipse cx="19" cy="96" rx="10.5" ry="6.2" fill="#F4B48C" opacity="0.85" />
        <ellipse cx="109" cy="96" rx="10.5" ry="6.2" fill="#F4B48C" opacity="0.85" />

        {/* Friendly Little Monster Open Smile + Tiny Cute Fang Peek */}
        <path
          d="M 50 88 Q 64 90.5 78 88 C 78 104, 72 109.5, 64 109.5 C 56 109.5, 50 104, 50 88 Z"
          fill="#0F2033"
        />
        {/* Tiny Cute Rounded Baby-Monster Tooth */}
        <path
          d="M 55.5 89.2 L 60.2 89.5 L 58 94.2 C 57.5 95.1, 56.3 95, 56 94 Z"
          fill="#FFFFFF"
        />
        {/* Soft Coral Tongue */}
        <ellipse cx="64" cy="103.8" rx="7.6" ry="4.2" fill="#F09498" />
      </svg>
    );
  }

  // Floating Monster Head Emblem ('curious' for Ref 2 Stacked Logo, 'smiling' for Ref 3 Splash)
  const isSmiling = mood === 'smiling';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 156 132"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none ${className}`}
      role="img"
      aria-label={title}
    >
      {/* Twin Outward-Curving Blunt Butter-Yellow Monster Horns */}
      <g>
        <path
          d="M 52 38 C 43 22, 30 16, 22 21.5 C 14 27, 15 44, 27 57 C 37 49.5, 45 44, 52 38 Z"
          fill="#FEE88C"
        />
        <path
          d="M 25.5 26 C 29.5 22.5, 36.5 24.5, 41.5 32.5 C 35.5 29.5, 29.5 30.5, 24.5 35.5 C 22.5 32, 23 28.2, 25.5 26 Z"
          fill="#FFF7CE"
        />

        <path
          d="M 104 38 C 113 22, 126 16, 134 21.5 C 142 27, 141 44, 129 57 C 119 49.5, 111 44, 104 38 Z"
          fill="#FEE88C"
        />
        <path
          d="M 130.5 26 C 126.5 22.5, 119.5 24.5, 114.5 32.5 C 120.5 29.5, 126.5 30.5, 131.5 35.5 C 133.5 32, 133 28.2, 130.5 26 Z"
          fill="#FFF7CE"
        />
      </g>

      {/* 3-Lobe Fluffy Monster Top Tuft */}
      <g>
        <ellipse cx="68.5" cy="27" rx="6.2" ry="5" transform="rotate(-24 68.5 27)" fill="#8CCBF0" />
        <ellipse cx="87.5" cy="27" rx="6.2" ry="5" transform="rotate(24 87.5 27)" fill="#8CCBF0" />
        <ellipse cx="78" cy="21" rx="7.2" ry="9.8" fill="#8CCBF0" />
      </g>

      {/* Plump Smooth Rounded-Pear Monster Head Silhouette */}
      <path
        d="M 78 26 C 111 26, 131 50, 134 83 C 137 109, 120 122, 78 122 C 36 122, 19 109, 22 83 C 25 50, 45 26, 78 26 Z"
        fill="#8CCBF0"
      />

      {/* Subtle Flat-2D Bottom Chin Depth Crescent */}
      <path
        d="M 24 96 C 32 111, 52 116, 78 116 C 104 116, 124 111, 132 96 C 129 113, 112 122, 78 122 C 44 122, 27 113, 24 96 Z"
        fill="#75BCE8"
        opacity="0.72"
      />

      {/* 3-Lobe Scalloped Ice-Blue Forehead Patch */}
      <path
        d="M 52 30 C 60 26.8, 96 26.8, 104 30 L 103 44 C 100 51.5, 90 52, 86.5 46 C 83.5 55, 72.5 55, 69.5 46 C 66 52, 56 51.5, 53 44 Z"
        fill="#D5F0FD"
      />

      {/* Soft Sky-Slate Angled Eyebrow Pills */}
      <rect
        x="43"
        y="57"
        width="13.5"
        height="5"
        rx="2.5"
        fill="#5C95C2"
        transform={isSmiling ? 'rotate(-16 49.75 59.5)' : 'rotate(-11 49.75 59.5)'}
      />
      <rect
        x="99.5"
        y="57"
        width="13.5"
        height="5"
        rx="2.5"
        fill="#5C95C2"
        transform={isSmiling ? 'rotate(16 106.25 59.5)' : 'rotate(11 106.25 59.5)'}
      />

      {/* Eyes: Pure Glossy Monster Bead Eyes OR Happy Arched (^ ^) Monster Eyes */}
      {isSmiling ? (
        <g>
          <path
            d="M 41 81 Q 50 67.5 59 81"
            stroke="#0F2033"
            strokeWidth="5.4"
            strokeLinecap="round"
          />
          <path
            d="M 97 81 Q 106 67.5 115 81"
            stroke="#0F2033"
            strokeWidth="5.4"
            strokeLinecap="round"
          />
        </g>
      ) : (
        <g>
          <ellipse cx="50" cy="77.5" rx="8.8" ry="10.8" fill="#0F2033" />
          <ellipse cx="50.8" cy="82.2" rx="4.8" ry="2.8" fill="#1E3C5C" opacity="0.7" />
          <circle cx="46.8" cy="73.2" r="2.9" fill="#FFFFFF" />
          <circle cx="53.2" cy="81.6" r="1.2" fill="#D8F0FF" opacity="0.85" />

          <ellipse cx="106" cy="77.5" rx="8.8" ry="10.8" fill="#0F2033" />
          <ellipse cx="106.8" cy="82.2" rx="4.8" ry="2.8" fill="#1E3C5C" opacity="0.7" />
          <circle cx="102.8" cy="73.2" r="2.9" fill="#FFFFFF" />
          <circle cx="109.2" cy="81.6" r="1.2" fill="#D8F0FF" opacity="0.85" />
        </g>
      )}

      {/* Wide-Set Warm Peach Cheek Blushes */}
      <ellipse cx="36" cy="92.5" rx="9.5" ry="5.6" fill="#F4B48C" opacity="0.82" />
      <ellipse cx="120" cy="92.5" rx="9.5" ry="5.6" fill="#F4B48C" opacity="0.82" />

      {/* Mouth */}
      {isSmiling ? (
        <g>
          <path
            d="M 65.5 85.5 Q 78 87.8 90.5 85.5 C 90.5 99.5, 85 104.5, 78 104.5 C 71 104.5, 65.5 99.5, 65.5 85.5 Z"
            fill="#0F2033"
          />
          <path
            d="M 70.5 86.6 L 74.6 86.8 L 72.7 91 C 72.2 91.8, 71.2 91.7, 70.9 90.8 Z"
            fill="#FFFFFF"
          />
          <ellipse cx="78" cy="99.4" rx="6.6" ry="3.7" fill="#F09498" />
        </g>
      ) : (
        <path
          d="M 65.5 86.5 Q 71.8 94.5 78 87.8 Q 84.2 94.5 90.5 86.5"
          stroke="#0F2033"
          strokeWidth="4.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};

export interface KindyMonsterMascot2DProps {
  size?: number;
  pose?: KindyMascotPose;
  className?: string;
  title?: string;
}

/**
 * Version B — Full-Body Pure Monster Kindy 2D Mascot.
 * Exact 1:1 flat-2D lineless translation of LittleMonsterRig.tsx:
 * - Same bottom-heavy pear-mochi body path & stubby feet
 * - Same outward-curving blunt butter-yellow monster horns + 3-lobe top hair tuft
 * - Same 3-lobe scalloped ice-blue forehead & double-layered scalloped belly patch
 * - Same tapered-blunt organic flipper arms
 * - Same wide-set glossy dark-navy oval eyes, sky-slate eyebrow pills, and monster smiles
 */
export const KindyMonsterMascot2D: React.FC<KindyMonsterMascot2DProps> = ({
  size = 168,
  pose = 'idle',
  className = '',
  title = 'Maskot Monster Kindy 2D',
}) => {
  const isCelebrate = pose === 'celebrate';
  const isWave = pose === 'wave';
  const isCozy = pose === 'cozy';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none ${className}`}
      role="img"
      aria-label={title}
    >
      {/* Soft Flat Ground Shadow (Directly Touching Cute Stubby Feet in Standing Poses) */}
      <ellipse
        cx="120"
        cy={isCelebrate ? 222 : 215.5}
        rx={isCelebrate ? 38 : 52}
        ry={isCelebrate ? 5.2 : 6.5}
        fill="#0F2033"
        opacity={isCelebrate ? 0.1 : 0.14}
      />

      <g transform={isCelebrate ? 'translate(0 -15) rotate(-3 120 124)' : 'translate(0 -8)'}>
        {/* Joyful Butter-Yellow 4-Point Sparkles (Celebrate) */}
        {isCelebrate && (
          <g>
            <path
              d="M 40 46 Q 40 53 47 53 Q 40 53 40 60 Q 40 53 33 53 Q 40 53 40 46 Z"
              fill="#FEE88C"
            />
            <path
              d="M 200 54 Q 200 60 206 60 Q 200 60 200 66 Q 200 60 194 60 Q 200 60 200 54 Z"
              fill="#FEE88C"
            />
            <circle cx="188" cy="36" r="3.6" fill="#D4F0FD" />
          </g>
        )}

        {/* Waving Motion Arcs (Wave) */}
        {isWave && (
          <g>
            <path
              d="M 32 94 C 26 103, 27 114, 34 122"
              stroke="#52B3EC"
              strokeWidth="4.4"
              strokeLinecap="round"
            />
            <path
              d="M 22 100 C 18.5 107, 19 114.5, 23.5 120"
              stroke="#52B3EC"
              strokeWidth="3.6"
              strokeLinecap="round"
              opacity="0.6"
            />
          </g>
        )}

        {/* Cozy Mini Heart (Cozy) */}
        {isCozy && (
          <path
            d="M 180 62 C 180 57.5, 186 56.5, 188 60.2 C 190 56.5, 196 57.5, 196 62 C 196 67.5, 188 72, 188 72 C 188 72, 180 67.5, 180 62 Z"
            fill="#F09498"
          />
        )}

        {/* Adorable Squishy Stubby Mochi-Bean Feet (Peeking Cleanly & Grounded on Shadow) */}
        {isCelebrate ? (
          <g>
            <ellipse
              cx="87"
              cy="211"
              rx="15.5"
              ry="10.2"
              transform="rotate(24 87 211)"
              fill="#5EA3CF"
            />
            <ellipse
              cx="153"
              cy="210"
              rx="15.5"
              ry="10.2"
              transform="rotate(-24 153 210)"
              fill="#5EA3CF"
            />
          </g>
        ) : (
          <g>
            {/* Left Cute Stubby Bean Foot (Bottom Touches World y=215.5) */}
            <ellipse
              cx="88"
              cy="213.5"
              rx="16.5"
              ry="10.2"
              transform="rotate(-8 88 213.5)"
              fill="#5EA3CF"
            />
            <ellipse
              cx="86"
              cy="211"
              rx="9.5"
              ry="4.2"
              transform="rotate(-8 86 211)"
              fill="#7CC0E8"
              opacity="0.55"
            />

            {/* Right Cute Stubby Bean Foot (Bottom Touches World y=215.5) */}
            <ellipse
              cx="152"
              cy="213.5"
              rx="16.5"
              ry="10.2"
              transform="rotate(8 152 213.5)"
              fill="#5EA3CF"
            />
            <ellipse
              cx="154"
              cy="211"
              rx="9.5"
              ry="4.2"
              transform="rotate(8 154 211)"
              fill="#7CC0E8"
              opacity="0.55"
            />
          </g>
        )}

        {/* Left Organic Tapered-Blunt Flipper Arm */}
        {isCelebrate ? (
          <path
            d="M 65 130 C 44 120, 26 98, 32 86 C 38 75, 55 85, 68 106 C 74 116, 73 126, 65 130 Z"
            fill="#76BFE9"
          />
        ) : isWave ? (
          <path
            d="M 65 134 C 46 125, 32 106, 38 94 C 44 84, 58 94, 69 112 C 74 121, 72 130, 65 134 Z"
            fill="#76BFE9"
          />
        ) : isCozy ? (
          <path
            d="M 66 134 C 53 142, 52 162, 65 168 C 76 173, 88 164, 86 150 C 84 140, 75 131, 66 134 Z"
            fill="#76BFE9"
          />
        ) : (
          <path
            d="M 66 130 C 50 138, 37 156, 44 168 C 51 178, 65 168, 73 152 C 77 143, 75 133, 66 130 Z"
            fill="#76BFE9"
          />
        )}

        {/* Right Organic Tapered-Blunt Flipper Arm */}
        {isCelebrate ? (
          <path
            d="M 175 130 C 196 120, 214 98, 208 86 C 202 75, 185 85, 172 106 C 166 116, 167 126, 175 130 Z"
            fill="#76BFE9"
          />
        ) : isCozy ? (
          <path
            d="M 174 134 C 187 142, 188 162, 175 168 C 164 173, 152 164, 154 150 C 156 140, 165 131, 174 134 Z"
            fill="#76BFE9"
          />
        ) : (
          <path
            d="M 174 130 C 190 138, 203 156, 196 168 C 189 178, 175 168, 167 152 C 163 143, 165 133, 174 130 Z"
            fill="#76BFE9"
          />
        )}

        {/* Top 3-Lobe Fluffy Monster Hair Tuft */}
        <g>
          <ellipse cx="111" cy="54" rx="6.2" ry="5" transform="rotate(-24 111 54)" fill="#8CCBF0" />
          <ellipse cx="129" cy="54" rx="6.2" ry="5" transform="rotate(24 129 54)" fill="#8CCBF0" />
          <ellipse cx="120" cy="48" rx="7.2" ry="9.5" fill="#8CCBF0" />
        </g>

        {/* Twin Outward-Curving Blunt Butter-Yellow Monster Horns (Exact 2.5D Curve) */}
        <g>
          <path
            d="M 92 65 C 85 51, 75 46, 68 50.5 C 61 55, 62 69, 72 80 C 80 74, 86 69.5, 92 65 Z"
            fill="#FEE88C"
          />
          <path
            d="M 70.5 54 C 73.5 51.5, 79 53, 83 59.5 C 78.5 57.5, 74 58.2, 70 62 C 68.5 59, 68.8 55.8, 70.5 54 Z"
            fill="#FFF7CE"
          />

          <path
            d="M 148 65 C 155 51, 165 46, 172 50.5 C 179 55, 178 69, 168 80 C 160 74, 154 69.5, 148 65 Z"
            fill="#FEE88C"
          />
          <path
            d="M 169.5 54 C 166.5 51.5, 161 53, 157 59.5 C 161.5 57.5, 166 58.2, 170 62 C 171.5 59, 171.2 55.8, 169.5 54 Z"
            fill="#FFF7CE"
          />
        </g>

        {/* Plump Bottom-Heavy Pear-Mochi Monster Body (1:1 from 2.5D Rig) */}
        <path
          d="M 120 53 C 154 53, 174 79, 182 117 C 190 156, 197 187, 175 203 C 158 214, 138 214, 120 214 C 102 214, 82 214, 65 203 C 43 187, 50 156, 58 117 C 66 79, 86 53, 120 53 Z"
          fill="#8CCBF0"
        />

        {/* Flat 2D Lower Torso Tonal Depth Crescent */}
        <path
          d="M 54 172 C 62 197, 86 207, 120 207 C 154 207, 178 197, 186 172 C 190 192, 174 214, 120 214 C 66 214, 50 192, 54 172 Z"
          fill="#73BBE8"
          opacity="0.72"
        />

        {/* 3-Lobe Scalloped Ice-Blue Forehead Patch */}
        <path
          d="M 88 57 C 98 53, 142 53, 152 57 L 151 73 C 148 81.5, 137 82, 133 75 C 129 85, 111 85, 107 75 C 103 82, 92 81.5, 89 73 Z"
          fill="#D5F0FD"
        />

        {/* Large Rounded Ice-Blue Belly Patch + Scalloped Top Accent */}
        <ellipse cx="120" cy="180" rx="46" ry="38" fill="#C9EAF9" />
        <path
          d="M 88 158 C 96 146, 144 146, 152 158 C 149 167, 137 167.5, 133 160 C 128.5 170.5, 111.5 170.5, 107 160 C 103 167.5, 91 167, 88 158 Z"
          fill="#E3F5FE"
          opacity="0.82"
        />

        {/* Canonical 2.5D Monster Face */}
        <g>
          {/* Soft Sky-Slate Angled Eyebrow Pills */}
          <rect
            x="84"
            y="88"
            width="13"
            height="5"
            rx="2.5"
            fill="#5E96C2"
            transform={isCelebrate ? 'rotate(-16 90.5 90.5)' : 'rotate(-11 90.5 90.5)'}
          />
          <rect
            x="143"
            y="88"
            width="13"
            height="5"
            rx="2.5"
            fill="#5E96C2"
            transform={isCelebrate ? 'rotate(16 149.5 90.5)' : 'rotate(11 149.5 90.5)'}
          />

          {/* Eyes per Pose */}
          {isCelebrate ? (
            /* Happy Arched Eyes (^ ^) */
            <g>
              <path
                d="M 82 110 Q 91 98 100 110"
                stroke="#0F2033"
                strokeWidth="4.8"
                strokeLinecap="round"
              />
              <path
                d="M 140 110 Q 149 98 158 110"
                stroke="#0F2033"
                strokeWidth="4.8"
                strokeLinecap="round"
              />
            </g>
          ) : isCozy ? (
            /* Dreamy Cozy Eyes (u u) */
            <g>
              <path
                d="M 82 106 Q 91 116 100 106"
                stroke="#0F2033"
                strokeWidth="4.6"
                strokeLinecap="round"
              />
              <path
                d="M 140 106 Q 149 116 158 106"
                stroke="#0F2033"
                strokeWidth="4.6"
                strokeLinecap="round"
              />
            </g>
          ) : isWave ? (
            /* Playful Friendly Wink (Left Bead Eye + Right Happy Arch) */
            <g>
              <ellipse cx="91" cy="108" rx="8.2" ry="10.2" fill="#0F2033" />
              <ellipse cx="91.8" cy="112.4" rx="4.5" ry="2.6" fill="#1E3C5C" opacity="0.7" />
              <circle cx="88" cy="104" r="2.7" fill="#FFFFFF" />

              <path
                d="M 140 110 Q 149 99 158 110"
                stroke="#0F2033"
                strokeWidth="4.8"
                strokeLinecap="round"
              />
            </g>
          ) : (
            /* Canonical Glossy Dark-Navy Monster Bead Eyes */
            <g>
              <ellipse cx="91" cy="108" rx="8.2" ry="10.2" fill="#0F2033" />
              <ellipse cx="91.8" cy="112.4" rx="4.5" ry="2.6" fill="#1E3C5C" opacity="0.7" />
              <circle cx="88" cy="104" r="2.7" fill="#FFFFFF" />
              <circle cx="94" cy="112" r="1.15" fill="#D8F0FF" opacity="0.85" />

              <ellipse cx="149" cy="108" rx="8.2" ry="10.2" fill="#0F2033" />
              <ellipse cx="149.8" cy="112.4" rx="4.5" ry="2.6" fill="#1E3C5C" opacity="0.7" />
              <circle cx="146" cy="104" r="2.7" fill="#FFFFFF" />
              <circle cx="152" cy="112" r="1.15" fill="#D8F0FF" opacity="0.85" />
            </g>
          )}

          {/* Wide-Set Warm Peach Cheek Blushes */}
          <ellipse cx="77" cy="122" rx="10" ry="6" fill="#F4B48C" opacity="0.82" />
          <ellipse cx="163" cy="122" rx="10" ry="6" fill="#F4B48C" opacity="0.82" />

          {/* Mouth per Pose */}
          {isCelebrate || isWave ? (
            <g>
              <path
                d="M 109.5 115.5 Q 120 117.5 130.5 115.5 C 130.5 127.5, 126 131.5, 120 131.5 C 114 131.5, 109.5 127.5, 109.5 115.5 Z"
                fill="#0F2033"
              />
              <path
                d="M 113.5 116.4 L 117.2 116.6 L 115.5 120.2 C 115.1 120.9, 114.2 120.8, 113.9 120 Z"
                fill="#FFFFFF"
              />
              <ellipse cx="120" cy="127" rx="5.8" ry="3.2" fill="#F09498" />
            </g>
          ) : (
            <path
              d="M 109 116.5 Q 114.5 123.5 120 117.8 Q 125.5 123.5 131 116.5"
              stroke="#0F2033"
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </g>

        {/* Tucked Cozy Front Paws for Cozy Pose */}
        {isCozy && (
          <>
            <ellipse cx="85" cy="156" rx="12" ry="9" transform="rotate(24 85 156)" fill="#8CCBF0" />
            <ellipse cx="155" cy="156" rx="12" ry="9" transform="rotate(-24 155 156)" fill="#8CCBF0" />
          </>
        )}
      </g>
    </svg>
  );
};

export interface KindyMonsterIconProps {
  size?: number;
  variant?: 'sky' | 'navy' | 'frost';
  className?: string;
  title?: string;
}

export const KindyMonsterIcon: React.FC<KindyMonsterIconProps> = ({
  size = 48,
  variant = 'sky',
  className = '',
  title = 'Ikon Monster Kindy 2D',
}) => {
  const radiusStyle = { borderRadius: Math.round(size * 0.26) };

  if (variant === 'sky') {
    return (
      <span
        style={{ width: size, height: size, ...radiusStyle }}
        className={`inline-flex items-center justify-center overflow-hidden shrink-0 select-none ${className}`}
      >
        <KindyMonsterFace2D size={size} mood="icon" title={title} />
      </span>
    );
  }

  const bgClass = variant === 'navy' ? 'bg-[#0F2033]' : 'bg-[#EAF5FD] border border-[#D6E2EE]';

  return (
    <span
      style={{ width: size, height: size, ...radiusStyle }}
      className={`inline-flex items-center justify-center overflow-hidden shrink-0 select-none ${bgClass} ${className}`}
    >
      <KindyMonsterFace2D size={Math.round(size * 0.86)} mood="curious" title={title} />
    </span>
  );
};

export interface KindyMonsterLogoProps {
  size?: 'sm' | 'md' | 'lg';
  layout?: 'horizontal' | 'stacked' | 'mascot';
  tone?: 'light' | 'sky' | 'dark';
  iconSize?: number;
  className?: string;
}

const MONSTER_STACKED_SIZES = {
  sm: { icon: 80, text: 'text-[30px]', gap: 'gap-2' },
  md: { icon: 112, text: 'text-[40px]', gap: 'gap-2.5' },
  lg: { icon: 138, text: 'text-[48px]', gap: 'gap-3' },
} as const;

const MONSTER_MASCOT_SIZES = {
  sm: { mascot: 68, text: 'text-[32px]', gap: 'gap-2.5' },
  md: { mascot: 92, text: 'text-[44px]', gap: 'gap-3' },
  lg: { mascot: 118, text: 'text-[54px]', gap: 'gap-4' },
} as const;

const MONSTER_HORIZONTAL_SIZES = {
  sm: { icon: 32, text: 'text-[23px]', gap: 'gap-2.5' },
  md: { icon: 42, text: 'text-[31px]', gap: 'gap-3' },
  lg: { icon: 54, text: 'text-[40px]', gap: 'gap-3.5' },
} as const;

export const KindyMonsterLogo: React.FC<KindyMonsterLogoProps> = ({
  size = 'md',
  layout = 'horizontal',
  tone = 'light',
  iconSize,
  className = '',
}) => {
  const wordmarkColor =
    tone === 'sky' || tone === 'dark' ? 'text-[#FFFFFF]' : 'text-[#2997DA]';

  if (layout === 'stacked') {
    const preset = MONSTER_STACKED_SIZES[size];
    return (
      <span
        className={`inline-flex flex-col items-center ${preset.gap} select-none whitespace-nowrap shrink-0 ${className}`}
        aria-label="kindy"
      >
        <KindyMonsterFace2D
          size={iconSize ?? preset.icon}
          mood="curious"
          title="Logo Monster Kindy 2D"
        />
        <KindyWordmark2D colorClass={wordmarkColor} sizeClass={preset.text} />
      </span>
    );
  }

  if (layout === 'mascot') {
    const preset = MONSTER_MASCOT_SIZES[size];
    return (
      <span
        className={`inline-flex items-center ${preset.gap} select-none whitespace-nowrap shrink-0 ${className}`}
        aria-label="kindy"
      >
        <KindyMonsterMascot2D
          size={iconSize ?? preset.mascot}
          pose="celebrate"
          title="Maskot Monster Kindy 2D melompat"
        />
        <KindyWordmark2D colorClass={wordmarkColor} sizeClass={preset.text} />
      </span>
    );
  }

  const preset = MONSTER_HORIZONTAL_SIZES[size];
  return (
    <span
      className={`inline-flex items-center ${preset.gap} select-none whitespace-nowrap shrink-0 ${className}`}
      aria-label="kindy"
    >
      <KindyMonsterIcon
        size={iconSize ?? preset.icon}
        variant={tone === 'dark' ? 'navy' : 'sky'}
        title="Logo Monster Kindy 2D"
      />
      <KindyWordmark2D
        colorClass={tone === 'light' ? 'text-[#0F2033]' : wordmarkColor}
        sizeClass={preset.text}
      />
    </span>
  );
};
