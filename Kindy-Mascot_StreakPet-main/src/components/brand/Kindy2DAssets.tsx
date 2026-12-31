import React from 'react';

export type KindyFaceMood = 'icon' | 'curious' | 'smiling';
export type KindyMascotPose = 'idle' | 'wave' | 'celebrate' | 'cozy';

export interface KindyFaceMark2DProps {
  size?: number;
  mood?: KindyFaceMood;
  className?: string;
  title?: string;
}

/**
 * Iconic lineless flat-2D Kindy face mark inspired by bold geometric mascot branding.
 * Translated directly from the 2.5D Kindy model:
 * - Zero dark outlines (pure layered flat tonal geometry)
 * - Twin blunt butter-yellow horns (#FEE88C + #FFF5BE crisp highlight)
 * - 3-lobe top hair tuft + scalloped ice-blue forehead patch
 * - Large expressive dark-navy geometric eyes with crisp white cut-out catchlights
 * - Warm peach flat cheeks and cheerful smile
 */
export const KindyFaceMark2D: React.FC<KindyFaceMark2DProps> = ({
  size = 96,
  mood = 'curious',
  className = '',
  title = 'Ikon Wajah Kindy 2D',
}) => {
  if (mood === 'icon') {
    // Full-bleed edge-to-edge App Icon (Ref 1): zoomed-in iconic Kindy face filling the square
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
        {/* Vibrant Kindy Sky Brand Canvas */}
        <rect width="128" height="128" fill="#52B3EC" />

        {/* Twin Blunt Butter-Yellow Horns (Crisp Flat 2D with Flat Inner Highlight) */}
        <path
          d="M 27 42 C 18 27, 21 12, 32 10 C 43 8.5, 51 19, 49 34 Z"
          fill="#F9D95C"
        />
        <path
          d="M 26.5 29 C 24 21, 26.5 14.5, 32.5 13.8 C 36.5 13.4, 39.5 16.8, 39.5 22.5 C 34.5 20.5, 29.8 23.2, 26.5 29 Z"
          fill="#FFF4BD"
        />

        <path
          d="M 101 42 C 110 27, 107 12, 96 10 C 85 8.5, 77 19, 79 34 Z"
          fill="#F9D95C"
        />
        <path
          d="M 101.5 29 C 104 21, 101.5 14.5, 95.5 13.8 C 91.5 13.4, 88.5 16.8, 88.5 22.5 C 93.5 20.5, 98.2 23.2, 101.5 29 Z"
          fill="#FFF4BD"
        />

        {/* 3-Lobe Crown Hair Tuft */}
        <path
          d="M 50 32 C 47 21, 55 16, 60 22 C 62 12, 70 12, 72 22 C 76 16.5, 83 21.5, 79 32 Z"
          fill="#8CCBF0"
        />

        {/* Zoomed Edge-to-Edge Soft Sky-Blue Face Mask */}
        <path
          d="M 64 24 C 103 24, 126 48, 126 84 C 126 108, 108 119, 86 116 C 75 114.5, 70 112, 64 112 C 58 112, 53 114.5, 42 116 C 20 119, 2 108, 2 84 C 2 48, 25 24, 64 24 Z"
          fill="#8CCBF0"
        />

        {/* Scalloped Ice-Blue Forehead Patch */}
        <path
          d="M 41 30 C 48 25, 80 25, 87 30 C 88 39, 81 44, 75 41.5 C 71 48, 57 48, 53 41.5 C 47 44, 40 39, 41 30 Z"
          fill="#D4F0FD"
        />

        {/* Large Iconic Flat-2D White Sclera + Deep Navy Pupils with Crisp Geometric Notch */}
        <g>
          {/* Left Eye */}
          <ellipse cx="37.5" cy="74" rx="22.5" ry="26" fill="#FFFFFF" />
          <path
            d="M 42.5 55.5 C 50.8 55.5, 55.2 63.2, 55.2 74 C 55.2 84.8, 50.5 92.2, 42.2 92.2 C 33.8 92.2, 29.5 84.8, 29.5 74 C 29.5 71.2, 29.9 68.7, 30.6 66.5 C 34.4 67.2, 38.2 64.4, 39 60.5 C 39.5 58.3, 39 56.6, 38.2 55.8 C 39.5 55.6, 41 55.5, 42.5 55.5 Z"
            fill="#132538"
          />

          {/* Right Eye */}
          <ellipse cx="90.5" cy="74" rx="22.5" ry="26" fill="#FFFFFF" />
          <path
            d="M 88.5 55.5 C 96.8 55.5, 101.2 63.2, 101.2 74 C 101.2 84.8, 96.5 92.2, 88.2 92.2 C 79.8 92.2, 75.5 84.8, 75.5 74 C 75.5 71.2, 75.9 68.7, 76.6 66.5 C 80.4 67.2, 84.2 64.4, 85 60.5 C 85.5 58.3, 85 56.6, 84.2 55.8 C 85.5 55.6, 87 55.5, 88.5 55.5 Z"
            fill="#132538"
          />
        </g>

        {/* Soft Peach Cheek Blushes */}
        <ellipse cx="16.5" cy="98.5" rx="9" ry="5.5" fill="#F5B48A" opacity="0.92" />
        <ellipse cx="111.5" cy="98.5" rx="9" ry="5.5" fill="#F5B48A" opacity="0.92" />

        {/* Friendly Geometric 2D Smile + Warm Coral Tongue Peek */}
        <path
          d="M 52 94.5 C 52 106.5, 76 106.5, 76 94.5 C 76 92.2, 73.8 91, 71 91 L 57 91 C 54.2 91, 52 92.2, 52 94.5 Z"
          fill="#132538"
        />
        <path
          d="M 57.5 101.5 C 60.5 97.5, 67.5 97.5, 70.5 101.5 C 67.5 104.2, 60.5 104.2, 57.5 101.5 Z"
          fill="#F59684"
        />
      </svg>
    );
  }

  // Floating Head Emblem ('curious' for Ref 2 Brand Lockup, 'smiling' for Ref 3 Splash Screen)
  const isSmiling = mood === 'smiling';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 140 124"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none ${className}`}
      role="img"
      aria-label={title}
    >
      {/* Twin Blunt Butter-Yellow Horns */}
      <path
        d="M 35 42 C 26 28, 29 14, 39 12 C 49 10.5, 56 20, 54 34 Z"
        fill="#FEE88C"
      />
      <path
        d="M 34.5 29 C 32.5 22, 34.8 16, 40 15.4 C 43.2 15, 45.8 18, 45.8 23 C 41.5 21.5, 37.5 24, 34.5 29 Z"
        fill="#FFF7CF"
      />

      <path
        d="M 105 42 C 114 28, 111 14, 101 12 C 91 10.5, 84 20, 86 34 Z"
        fill="#FEE88C"
      />
      <path
        d="M 105.5 29 C 107.5 22, 105.2 16, 100 15.4 C 96.8 15, 94.2 18, 94.2 23 C 98.5 21.5, 102.5 24, 105.5 29 Z"
        fill="#FFF7CF"
      />

      {/* 3-Lobe Top Hair Tuft */}
      <path
        d="M 57 32 C 54.5 22, 62 17, 66.5 23 C 68.5 14, 75.5 14, 77.5 23 C 81.5 17.5, 88 22, 84 32 Z"
        fill="#8CCBF0"
      />

      {/* Iconic Rounded Head Silhouette with Plump Cheeks */}
      <path
        d="M 70 25 C 104 25, 124 46, 124 77 C 124 99, 107 110, 88 107 C 79 105.5, 74.5 103.5, 70 103.5 C 65.5 103.5, 61 105.5, 52 107 C 33 110, 16 99, 16 77 C 16 46, 36 25, 70 25 Z"
        fill="#8CCBF0"
      />

      {/* Scalloped Ice-Blue Forehead Patch */}
      <path
        d="M 49 31 C 55 26.5, 85 26.5, 91 31 C 92 39, 85.5 43.5, 80 41.2 C 76.5 47, 63.5 47, 60 41.2 C 54.5 43.5, 48 39, 49 31 Z"
        fill="#D5F0FD"
      />

      {/* Large Geometric Eyes */}
      <g>
        {/* Left Eye */}
        <ellipse cx="47" cy="69" rx="18.5" ry="21.5" fill="#FFFFFF" />
        <path
          d="M 51 54 C 57.8 54, 61.4 60.4, 61.4 69 C 61.4 77.6, 57.6 83.6, 50.8 83.6 C 44 83.6, 40.4 77.6, 40.4 69 C 40.4 66.8, 40.7 64.7, 41.3 63 C 44.4 63.6, 47.4 61.3, 48.1 58.1 C 48.5 56.3, 48.1 54.9, 47.5 54.3 C 48.5 54.1, 49.8 54, 51 54 Z"
          fill="#132538"
        />

        {/* Right Eye */}
        <ellipse cx="93" cy="69" rx="18.5" ry="21.5" fill="#FFFFFF" />
        <path
          d="M 91.5 54 C 98.3 54, 101.9 60.4, 101.9 69 C 101.9 77.6, 98.1 83.6, 91.3 83.6 C 84.5 83.6, 80.9 77.6, 80.9 69 C 80.9 66.8, 81.2 64.7, 81.8 63 C 84.9 63.6, 87.9 61.3, 88.6 58.1 C 89 56.3, 88.6 54.9, 88 54.3 C 89 54.1, 90.3 54, 91.5 54 Z"
          fill="#132538"
        />

        {/* Cheek-Lifted Happy Smile Mask for Splash Screen (Ref 3) */}
        {isSmiling && (
          <>
            <path
              d="M 24 85 C 34 75.5, 52 75.5, 65 86 L 62 103 C 44 108, 25 101, 24 85 Z"
              fill="#8CCBF0"
            />
            <path
              d="M 116 85 C 106 75.5, 88 75.5, 75 86 L 78 103 C 96 108, 115 101, 116 85 Z"
              fill="#8CCBF0"
            />
          </>
        )}
      </g>

      {/* Flat Warm Peach Cheeks */}
      <ellipse
        cx="33"
        cy={isSmiling ? '88' : '90'}
        rx="8.5"
        ry="5"
        fill="#F5B48A"
        opacity="0.92"
      />
      <ellipse
        cx="107"
        cy={isSmiling ? '88' : '90'}
        rx="8.5"
        ry="5"
        fill="#F5B48A"
        opacity="0.92"
      />

      {/* Mouth */}
      {isSmiling ? (
        <g>
          <path
            d="M 59 86.5 C 59 98.5, 81 98.5, 81 86.5 C 81 84.5, 79 83.4, 76.5 83.4 L 63.5 83.4 C 61 83.4, 59 84.5, 59 86.5 Z"
            fill="#132538"
          />
          <path
            d="M 63.8 93 C 66.5 89.2, 73.5 89.2, 76.2 93 C 73.5 95.6, 66.5 95.6, 63.8 93 Z"
            fill="#F59684"
          />
        </g>
      ) : (
        <path
          d="M 61.5 86.5 C 62.4 92, 68.4 92, 70 87.8 C 71.6 92, 77.6 92, 78.5 86.5"
          stroke="#132538"
          strokeWidth="4.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};

export interface KindyMascot2DProps {
  size?: number;
  pose?: KindyMascotPose;
  className?: string;
  title?: string;
}

/**
 * Full-body lineless flat-2D Kindy mascot translated directly from the 2.5D Friendly Little Monster rig.
 * Preserves the exact pear-mochi silhouette, blunt butter-yellow horns, 3-lobe hair tuft,
 * scalloped ice-blue forehead, rounded belly, tapered-blunt flipper arms, and stubby feet
 * in clean, bold geometric flat-2D vector shapes.
 */
export const KindyMascot2D: React.FC<KindyMascot2DProps> = ({
  size = 168,
  pose = 'idle',
  className = '',
  title = 'Maskot Kindy 2D',
}) => {
  const isCelebrate = pose === 'celebrate';
  const isWave = pose === 'wave';
  const isCozy = pose === 'cozy';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 220 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none ${className}`}
      role="img"
      aria-label={title}
    >
      {/* Ground Contact Shadow (flat 2D subtle oval, lighter when jumping) */}
      <ellipse
        cx="110"
        cy="202"
        rx={isCelebrate ? 38 : 50}
        ry={isCelebrate ? 6 : 8}
        fill="#0F2033"
        opacity={isCelebrate ? 0.1 : 0.14}
      />

      <g transform={isCelebrate ? 'translate(0 -12) rotate(-3 110 120)' : undefined}>
        {/* Joyful Butter-Yellow 4-Point Sparkles for Celebrate Pose */}
        {isCelebrate && (
          <g>
            <path
              d="M 38 42 Q 38 49 45 49 Q 38 49 38 56 Q 38 49 31 49 Q 38 49 38 42 Z"
              fill="#FEE88C"
            />
            <path
              d="M 184 52 Q 184 58 190 58 Q 184 58 184 64 Q 184 58 178 58 Q 184 58 184 52 Z"
              fill="#FEE88C"
            />
            <circle cx="172" cy="36" r="3.5" fill="#D4F0FD" />
          </g>
        )}

        {/* Waving Motion Arcs for Wave Pose */}
        {isWave && (
          <g>
            <path
              d="M 27 78 C 22 86, 23 97, 29 104"
              stroke="#52B3EC"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <path
              d="M 18 84 C 15 90, 15.5 97, 19.5 102"
              stroke="#52B3EC"
              strokeWidth="3.6"
              strokeLinecap="round"
              opacity="0.65"
            />
          </g>
        )}

        {/* Cozy Mini Heart Accent for Cozy Pose */}
        {isCozy && (
          <path
            d="M 167 60 C 167 55.5, 173 54.5, 175 58.2 C 177 54.5, 183 55.5, 183 60 C 183 65.5, 175 70, 175 70 C 175 70, 167 65.5, 167 60 Z"
            fill="#F59684"
          />
        )}

        {/* Stubby Rounded Feet (Deeper Sky-Blue Flat 2D) */}
        <g>
          <ellipse
            cx={isCelebrate ? 82 : 84}
            cy={isCelebrate ? 186 : 190}
            rx="16"
            ry="10.5"
            transform={isCelebrate ? 'rotate(22 82 186)' : 'rotate(-6 84 190)'}
            fill="#569FD0"
          />
          <ellipse
            cx={isCelebrate ? 138 : 136}
            cy={isCelebrate ? 184 : 190}
            rx="16"
            ry="10.5"
            transform={isCelebrate ? 'rotate(-24 138 184)' : 'rotate(6 136 190)'}
            fill="#569FD0"
          />
        </g>

        {/* Left Flipper Arm (Tapered-Blunt Organic Shape) */}
        {isCelebrate ? (
          <path
            d="M 60 112 C 42 104, 24 85, 29 73 C 34 62, 50 70, 62 88 C 68 97, 68 107, 60 112 Z"
            fill="#75BCE8"
          />
        ) : isWave ? (
          <path
            d="M 60 116 C 43 108, 28 92, 34 80 C 39 70, 53 78, 63 95 C 68 103, 67 112, 60 116 Z"
            fill="#75BCE8"
          />
        ) : isCozy ? (
          <path
            d="M 62 118 C 50 124, 48 142, 60 148 C 70 153, 81 144, 79 132 C 78 123, 70 115, 62 118 Z"
            fill="#75BCE8"
          />
        ) : (
          <path
            d="M 62 115 C 46 122, 34 138, 41 149 C 47 158, 60 150, 68 136 C 72 128, 70 118, 62 115 Z"
            fill="#75BCE8"
          />
        )}

        {/* Right Flipper Arm (Tapered-Blunt Organic Shape) */}
        {isCelebrate ? (
          <path
            d="M 160 112 C 178 104, 196 85, 191 73 C 186 62, 170 70, 158 88 C 152 97, 152 107, 160 112 Z"
            fill="#75BCE8"
          />
        ) : isCozy ? (
          <path
            d="M 158 118 C 170 124, 172 142, 160 148 C 150 153, 139 144, 141 132 C 142 123, 150 115, 158 118 Z"
            fill="#75BCE8"
          />
        ) : (
          <path
            d="M 158 115 C 174 122, 186 138, 179 149 C 173 158, 160 150, 152 136 C 148 128, 150 118, 158 115 Z"
            fill="#75BCE8"
          />
        )}

        {/* Twin Blunt Butter-Yellow Horns (Exact 2.5D Placement in Flat 2D) */}
        <path
          d="M 73 56 C 63 42, 65 27, 74 24.5 C 83 22, 91 31, 89 47 Z"
          fill="#FEE88C"
        />
        <path
          d="M 72.5 42 C 70.5 34.5, 72.5 29, 76.8 28 C 79.8 27.4, 82.4 30.2, 82.4 35.2 C 78.4 33.8, 75 36.6, 72.5 42 Z"
          fill="#FFF7CF"
        />

        <path
          d="M 147 56 C 157 42, 155 27, 146 24.5 C 137 22, 129 31, 131 47 Z"
          fill="#FEE88C"
        />
        <path
          d="M 147.5 42 C 149.5 34.5, 147.5 29, 143.2 28 C 140.2 27.4, 137.6 30.2, 137.6 35.2 C 141.6 33.8, 145 36.6, 147.5 42 Z"
          fill="#FFF7CF"
        />

        {/* 3-Lobe Top Hair Tuft */}
        <path
          d="M 96 48 C 94 38, 101 34, 106 39.5 C 108 31, 114.5 31, 116 39.5 C 120.5 34.5, 127 39, 123.5 48 Z"
          fill="#8CCBF0"
        />

        {/* Main Pear-Mochi Body Silhouette */}
        <path
          d="M 110 42 C 145 42, 165 68, 169 114 C 173 158, 157 191, 110 191 C 63 191, 47 158, 51 114 C 55 68, 75 42, 110 42 Z"
          fill="#8CCBF0"
        />

        {/* Subtle Flat 2D Bottom Tonal Crescent (Clean Layered Depth, No Gradients) */}
        <path
          d="M 52 146 C 58 174, 80 185, 110 185 C 140 185, 162 174, 168 146 C 169 175, 152 191, 110 191 C 68 191, 51 175, 52 146 Z"
          fill="#73BBE8"
          opacity="0.72"
        />

        {/* Ice-Blue Scalloped Forehead Patch */}
        <path
          d="M 88 47 C 95 43, 125 43, 132 47 C 132.5 55, 126.5 59.5, 121 57 C 117 63, 103 63, 99 57 C 93.5 59.5, 87.5 55, 88 47 Z"
          fill="#D5F0FD"
        />

        {/* Ice-Blue Rounded Belly Patch */}
        <path
          d="M 76 151 C 76 125, 91 114, 110 114 C 129 114, 144 125, 144 151 C 144 173, 130 181, 110 181 C 90 181, 76 173, 76 151 Z"
          fill="#D5F0FD"
        />

        {/* Facial Expression Group */}
        <g>
          {/* Eyes */}
          {isCozy ? (
            <>
              <path
                d="M 76 89 C 79 81, 93 81, 96 89"
                stroke="#132538"
                strokeWidth="5.2"
                strokeLinecap="round"
              />
              <path
                d="M 124 89 C 127 81, 141 81, 144 89"
                stroke="#132538"
                strokeWidth="5.2"
                strokeLinecap="round"
              />
            </>
          ) : (
            <>
              {/* Left Eye */}
              <ellipse cx="86" cy="87" rx="13.5" ry="15.5" fill="#FFFFFF" />
              <path
                d="M 89 76.5 C 94 76.5, 96.8 81, 96.8 87 C 96.8 93, 94 97.5, 89 97.5 C 84 97.5, 81.2 93, 81.2 87 C 81.2 85.4, 81.5 84, 81.9 82.8 C 84.1 83.2, 86.4 81.6, 86.9 79.2 C 87.2 78, 86.9 77, 86.5 76.6 C 87.2 76.5, 88.1 76.5, 89 76.5 Z"
                fill="#132538"
              />

              {/* Right Eye */}
              <ellipse cx="134" cy="87" rx="13.5" ry="15.5" fill="#FFFFFF" />
              <path
                d="M 132.8 76.5 C 137.8 76.5, 140.6 81, 140.6 87 C 140.6 93, 137.8 97.5, 132.8 97.5 C 127.8 97.5, 125 93, 125 87 C 125 85.4, 125.3 84, 125.7 82.8 C 127.9 83.2, 130.2 81.6, 130.7 79.2 C 131 78, 130.7 77, 130.3 76.6 C 131 76.5, 131.9 76.5, 132.8 76.5 Z"
                fill="#132538"
              />

              {/* Joyful Cheek Lift on Celebrate */}
              {isCelebrate && (
                <>
                  <path
                    d="M 70 98 C 77 91, 92 91, 100 99 L 98 108 L 72 108 Z"
                    fill="#8CCBF0"
                  />
                  <path
                    d="M 150 98 C 143 91, 128 91, 120 99 L 122 108 L 148 108 Z"
                    fill="#8CCBF0"
                  />
                </>
              )}
            </>
          )}

          {/* Soft Warm Peach Blushes */}
          <ellipse cx="70" cy="102" rx="8.5" ry="5" fill="#F5B48A" opacity="0.9" />
          <ellipse cx="150" cy="102" rx="8.5" ry="5" fill="#F5B48A" opacity="0.9" />

          {/* Mouth */}
          {isCelebrate || isWave ? (
            <g>
              <path
                d="M 100 98.5 C 100 109.5, 120 109.5, 120 98.5 C 120 96.8, 118.4 96, 116.5 96 L 103.5 96 C 101.6 96, 100 96.8, 100 98.5 Z"
                fill="#132538"
              />
              <path
                d="M 104.2 104.5 C 106.8 101.2, 113.2 101.2, 115.8 104.5 C 113.2 106.8, 106.8 106.8, 104.2 104.5 Z"
                fill="#F59684"
              />
            </g>
          ) : (
            <path
              d="M 102.5 98.5 C 103.5 103.2, 108.5 103.2, 110 99.6 C 111.5 103.2, 116.5 103.2, 117.5 98.5"
              stroke="#132538"
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </g>

        {/* Tucked Cozy Hands Overlap Front of Belly */}
        {isCozy && (
          <>
            <ellipse cx="76" cy="138" rx="11" ry="8.5" transform="rotate(24 76 138)" fill="#8CCBF0" />
            <ellipse cx="144" cy="138" rx="11" ry="8.5" transform="rotate(-24 144 138)" fill="#8CCBF0" />
          </>
        )}
      </g>
    </svg>
  );
};

export interface KindyWordmark2DProps {
  className?: string;
  colorClass?: string;
  sizeClass?: string;
}

/**
 * Clean, confident rounded lowercase "kindy" wordmark echoing modern mascot-first consumer apps.
 */
export const KindyWordmark2D: React.FC<KindyWordmark2DProps> = ({
  className = '',
  colorClass = 'text-[#FFFFFF]',
  sizeClass = 'text-[36px]',
}) => {
  return (
    <span
      className={`inline-flex items-baseline font-extrabold tracking-[-0.045em] leading-none select-none ${colorClass} ${sizeClass} ${className}`}
    >
      kindy
    </span>
  );
};
