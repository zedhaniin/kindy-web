export type RoomTimeTheme = 'morning' | 'afternoon' | 'night';

export interface RoomThemeMeta {
  id: RoomTimeTheme;
  label: string;
  windowSummary: string;
  isDark: boolean;
  wallTop: string;
  wallBottom: string;
  wainscot: string;
  trim: string;
  floorTop: string;
  floorBottom: string;
  floorPlank: string;
  rugOuter: string;
  rugInner: string;
  rugStitch: string;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  windowFrame: string;
  windowInner: string;
  curtainFill: string;
  curtainShadow: string;
  wardrobeBody: string;
  wardrobeDoor: string;
  wardrobeShade: string;
  wardrobeKnob: string;
  lampShade: string;
  lampBase: string;
  lampGlowOpacity: number;
  bedFrame: string;
  bedHeadboard: string;
  bedMattress: string;
  bedBlanket: string;
  bedBlanketCuff: string;
  bedPillow: string;
  beamColor: string;
  beamOpacity: number;
  cloudFill: string;
  cloudOpacity: number;
  sunOpacity: number;
  sunY: number;
  moonOpacity: number;
  starsOpacity: number;
  potFill: string;
  leafFill: string;
  furnitureShadow: string;
}

export const ROOM_THEME_LIST: RoomTimeTheme[] = ['morning', 'afternoon', 'night'];

export const ROOM_THEMES: Record<RoomTimeTheme, RoomThemeMeta> = {
  morning: {
    id: 'morning',
    label: 'Pagi',
    windowSummary: 'Cahaya pagi cerah & awan lembut',
    isDark: false,
    wallTop: '#F4F8FC',
    wallBottom: '#E6F0F8',
    wainscot: '#DCE8F3',
    trim: '#F9FBFD',
    floorTop: '#E7EEF4',
    floorBottom: '#D8E3EE',
    floorPlank: '#CCD9E6',
    rugOuter: '#D7EBF7',
    rugInner: '#E7F4FC',
    rugStitch: '#B4D6EC',
    skyTop: '#9CD6F5',
    skyMid: '#C6E8F8',
    skyBottom: '#EDF8FE',
    windowFrame: '#F8FBFE',
    windowInner: '#DCE8F2',
    curtainFill: '#F7FAFD',
    curtainShadow: '#D4E4F2',
    wardrobeBody: '#EAEFF5',
    wardrobeDoor: '#F5F8FB',
    wardrobeShade: '#CFDCE8',
    wardrobeKnob: '#E5CA7A',
    lampShade: '#F8F5EA',
    lampBase: '#CFDCE7',
    lampGlowOpacity: 0.08,
    bedFrame: '#DCE6F0',
    bedHeadboard: '#E7EFF6',
    bedMattress: '#F8FAFC',
    bedBlanket: '#C6E8D6',
    bedBlanketCuff: '#E4F5EC',
    bedPillow: '#FAFCFE',
    beamColor: '#FFFBE4',
    beamOpacity: 0.42,
    cloudFill: '#FFFFFF',
    cloudOpacity: 0.92,
    sunOpacity: 1,
    sunY: 122,
    moonOpacity: 0,
    starsOpacity: 0,
    potFill: '#E6D6C4',
    leafFill: '#A7D7BE',
    furnitureShadow: '#587896',
  },
  afternoon: {
    id: 'afternoon',
    label: 'Sore',
    windowSummary: 'Langit senja hangat & sinar keemasan',
    isDark: false,
    wallTop: '#F8F1E7',
    wallBottom: '#EFE1D2',
    wainscot: '#E6D6C4',
    trim: '#FBF5EC',
    floorTop: '#EAE0D5',
    floorBottom: '#DDD0C1',
    floorPlank: '#CFC0AF',
    rugOuter: '#EBDCCB',
    rugInner: '#F6ECE0',
    rugStitch: '#D6BFA9',
    skyTop: '#B9D6EC',
    skyMid: '#F5C9B2',
    skyBottom: '#FDE4AF',
    windowFrame: '#FAF3EA',
    windowInner: '#E7D8C8',
    curtainFill: '#FBF2E6',
    curtainShadow: '#E3CCB8',
    wardrobeBody: '#EFE4D8',
    wardrobeDoor: '#F8F0E7',
    wardrobeShade: '#DAC8B6',
    wardrobeKnob: '#E2BA65',
    lampShade: '#FEF1C7',
    lampBase: '#D9C7B5',
    lampGlowOpacity: 0.28,
    bedFrame: '#E2D3C2',
    bedHeadboard: '#ECE0D3',
    bedMattress: '#FAF5EE',
    bedBlanket: '#CEE3D4',
    bedBlanketCuff: '#F6EFE6',
    bedPillow: '#FCF7F0',
    beamColor: '#FEE88C',
    beamOpacity: 0.34,
    cloudFill: '#FFF4E2',
    cloudOpacity: 0,
    sunOpacity: 0.96,
    sunY: 222,
    moonOpacity: 0,
    starsOpacity: 0.14,
    potFill: '#DFC5AC',
    leafFill: '#9FC8AE',
    furnitureShadow: '#7A6351',
  },
  night: {
    id: 'night',
    label: 'Malam',
    windowSummary: 'Bulan sabit tenang & lampu kamar hangat',
    isDark: true,
    wallTop: '#243A54',
    wallBottom: '#1B2E45',
    wainscot: '#17273C',
    trim: '#304968',
    floorTop: '#1E3148',
    floorBottom: '#152437',
    floorPlank: '#121F30',
    rugOuter: '#2B4462',
    rugInner: '#345172',
    rugStitch: '#47688E',
    skyTop: '#0E1C2F',
    skyMid: '#172C47',
    skyBottom: '#233F62',
    windowFrame: '#324B6A',
    windowInner: '#213650',
    curtainFill: '#2E4664',
    curtainShadow: '#20344D',
    wardrobeBody: '#2A415D',
    wardrobeDoor: '#334D6D',
    wardrobeShade: '#1D2F46',
    wardrobeKnob: '#E5CA78',
    lampShade: '#FEF0B4',
    lampBase: '#405B7B',
    lampGlowOpacity: 0.95,
    bedFrame: '#273D58',
    bedHeadboard: '#324C6B',
    bedMattress: '#436082',
    bedBlanket: '#47767D',
    bedBlanketCuff: '#5C8D94',
    bedPillow: '#6E8CA9',
    beamColor: '#A8D2F0',
    beamOpacity: 0.14,
    cloudFill: '#335275',
    cloudOpacity: 0.48,
    sunOpacity: 0,
    sunY: 250,
    moonOpacity: 1,
    starsOpacity: 0.95,
    potFill: '#556C85',
    leafFill: '#5A8D83',
    furnitureShadow: '#0A1524',
  },
};

interface KindyRoomBackdropProps {
  themeId: RoomTimeTheme;
  pointerParallax: { x: number; y: number };
  activeAuraColor: string;
  streakDays: number;
}

export function KindyRoomBackdrop({
  themeId,
  pointerParallax,
  activeAuraColor,
  streakDays,
}: KindyRoomBackdropProps) {
  const theme = ROOM_THEMES[themeId];

  // Calendar palette harmonized across Pagi, Sore, and Malam
  const calPaper = theme.isDark ? '#2D4664' : themeId === 'afternoon' ? '#FFFDF8' : '#FDFEFF';
  const calBackSheet = theme.isDark ? '#21364F' : themeId === 'afternoon' ? '#ECE0D2' : '#DCE8F3';
  const calHeader =
    theme.isDark ? '#4C7BA6' : themeId === 'afternoon' ? '#E9BF7E' : '#8CCBF0';
  const calHeaderText = theme.isDark ? '#F4F8FC' : '#0F2033';
  const calNumberText = theme.isDark ? '#FEE88C' : '#0F2033';
  const calSubText = theme.isDark ? '#B7D2E9' : '#526478';
  const calRing = theme.isDark ? '#C8DFEF' : '#F8FAFC';

  // Harmonized cozy layered bed tokens across Pagi, Sore, and Malam
  const bedWood = theme.isDark ? '#3B516C' : themeId === 'afternoon' ? '#D6B89B' : '#DFCCB8';
  const bedWoodDark = theme.isDark ? '#273A52' : themeId === 'afternoon' ? '#BC9C7D' : '#C4AE97';
  const bedTuftChannel = theme.isDark ? '#3B587A' : themeId === 'afternoon' ? '#F5EAE0' : '#F2F7FB';
  const bedTuftSeam = theme.isDark ? '#253B54' : themeId === 'afternoon' ? '#DECBB8' : '#D2E0EC';
  const bedThrowPillow = theme.isDark ? '#5C6F84' : themeId === 'afternoon' ? '#FBE7B5' : '#FEF2C6';
  const bedThrowStitch = theme.isDark ? '#7B92AA' : themeId === 'afternoon' ? '#DFC180' : '#E3CE85';
  const bedDuvetShade = theme.isDark ? '#345D64' : themeId === 'afternoon' ? '#B3CEBE' : '#A6D4BC';
  const bedDuvetHighlight = theme.isDark ? '#65989F' : themeId === 'afternoon' ? '#E5F2E9' : '#DEF3E7';

  // Subtle multi-plane 2.5D depth parallax (clamped cleanly so no edges ever show)
  const skyShiftX = (-pointerParallax.x * 11).toFixed(2);
  const skyShiftY = (-pointerParallax.y * 6).toFixed(2);
  const wallShiftX = (-pointerParallax.x * 5.5).toFixed(2);
  const wallShiftY = (-pointerParallax.y * 3).toFixed(2);
  const furnShiftX = (-pointerParallax.x * 9).toFixed(2);
  const furnShiftY = (-pointerParallax.y * 4).toFixed(2);
  const rugShiftX = (-pointerParallax.x * 12).toFixed(2);
  const rugShiftY = (-pointerParallax.y * 4.5).toFixed(2);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[27px]"
    >
      <svg
        viewBox="0 0 800 560"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block select-none"
      >
        <defs>
          {/* Bedroom Wall Gradient */}
          <linearGradient id="kr-wall-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={theme.wallTop} className="room-svg-stop" />
            <stop offset="100%" stopColor={theme.wallBottom} className="room-svg-stop" />
          </linearGradient>

          {/* Bedroom Floor Gradient */}
          <linearGradient id="kr-floor-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={theme.floorTop} className="room-svg-stop" />
            <stop offset="100%" stopColor={theme.floorBottom} className="room-svg-stop" />
          </linearGradient>

          {/* Window Outside Sky Gradient */}
          <linearGradient id="kr-sky-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={theme.skyTop} className="room-svg-stop" />
            <stop offset="56%" stopColor={theme.skyMid} className="room-svg-stop" />
            <stop offset="100%" stopColor={theme.skyBottom} className="room-svg-stop" />
          </linearGradient>

          {/* Diagonal Window Light Beam Gradient */}
          <linearGradient id="kr-beam-grad" x1="0.35" y1="0" x2="0.65" y2="1">
            <stop offset="0%" stopColor={theme.beamColor} stopOpacity="0.65" />
            <stop offset="65%" stopColor={theme.beamColor} stopOpacity="0.18" />
            <stop offset="100%" stopColor={theme.beamColor} stopOpacity="0" />
          </linearGradient>

          {/* Warm Night Lamp Radial Pool */}
          <radialGradient id="kr-lamp-pool" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FEE88C" stopOpacity="0.72" />
            <stop offset="42%" stopColor="#FEE88C" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#FEE88C" stopOpacity="0" />
          </radialGradient>

          {/* Soft Sun / Moon Halo */}
          <radialGradient id="kr-celestial-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FEE88C" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#FEE88C" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#FEE88C" stopOpacity="0" />
          </radialGradient>

          {/* Rug Soft Matte Gradient */}
          <radialGradient id="kr-rug-grad" cx="50%" cy="42%" r="60%">
            <stop offset="0%" stopColor={theme.rugInner} />
            <stop offset="100%" stopColor={theme.rugOuter} />
          </radialGradient>

          {/* Subtle Kindy Action Aura Reflected on Room Air */}
          <radialGradient id="kr-action-aura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={activeAuraColor} stopOpacity={theme.isDark ? 0.24 : 0.36} />
            <stop offset="65%" stopColor={activeAuraColor} stopOpacity={theme.isDark ? 0.08 : 0.12} />
            <stop offset="100%" stopColor={activeAuraColor} stopOpacity="0" />
          </radialGradient>

          {/* Window Glass Opening Clip */}
          <clipPath id="kr-window-clip">
            <rect x="288" y="84" width="224" height="190" rx="34" />
          </clipPath>

          {/* Hanging Wall Streak Calendar Clip */}
          <clipPath id="kr-cal-clip">
            <rect x="556" y="148" width="88" height="82" rx="14" />
          </clipPath>

          {/* Soft ambient shadow for furniture */}
          <filter id="kr-soft-drop" x="-15%" y="-15%" width="130%" height="135%">
            <feDropShadow
              dx="0"
              dy="8"
              stdDeviation="8"
              floodColor={theme.furnitureShadow}
              floodOpacity={theme.isDark ? 0.35 : 0.12}
            />
          </filter>
        </defs>

        {/* LAYER 1: Oversized Bedroom Wall & Floor Plane */}
        <g
          style={{
            transform: `translate3d(${wallShiftX}px, ${wallShiftY}px, 0)`,
            transition: 'transform 180ms ease-out',
          }}
        >
          {/* Main Wall */}
          <rect x="-40" y="-30" width="880" height="432" fill="url(#kr-wall-grad)" />

          {/* Soft Lower Wall Wainscoting Panel & Molding */}
          <rect x="-40" y="316" width="880" height="84" fill={theme.wainscot} className="room-svg-fill" />
          <rect x="-40" y="312" width="880" height="7" rx="3" fill={theme.trim} className="room-svg-fill" />

          {/* Soft Bedroom Floor */}
          <rect x="-40" y="396" width="880" height="200" fill="url(#kr-floor-grad)" />
          <rect x="-40" y="394" width="880" height="6" fill={theme.trim} opacity="0.7" className="room-svg-fill" />

          {/* Subtle Floorboard Perspective Lines */}
          <g stroke={theme.floorPlank} strokeWidth="1.4" opacity="0.45">
            <line x1="-20" y1="444" x2="820" y2="444" />
            <line x1="-20" y1="496" x2="820" y2="496" />
            <line x1="-20" y1="548" x2="820" y2="548" />
          </g>

          {/* LAYER 2: Center Cozy Rounded Window (Jendela) */}
          <g>
            {/* Outer Recessed Window Frame */}
            <rect
              x="274"
              y="70"
              width="252"
              height="218"
              rx="42"
              fill={theme.windowInner}
              filter="url(#kr-soft-drop)"
              className="room-svg-fill"
            />

            {/* Clipped Live Outside Sky with Deeper Depth Parallax */}
            <g clipPath="url(#kr-window-clip)">
              <g
                style={{
                  transform: `translate3d(${skyShiftX}px, ${skyShiftY}px, 0)`,
                  transition: 'transform 180ms ease-out',
                }}
              >
                <rect x="260" y="60" width="280" height="240" fill="url(#kr-sky-grad)" />

                {/* Morning / Afternoon Sun */}
                <g
                  style={{
                    transform: `translateY(${theme.sunY}px)`,
                    opacity: theme.sunOpacity,
                    transition: 'transform 700ms cubic-bezier(0.16, 1, 0.3, 1), opacity 600ms ease',
                  }}
                >
                  <circle cx="352" cy="0" r="46" fill="url(#kr-celestial-glow)" />
                  <circle cx="352" cy="0" r="22" fill="#FEE88C" />
                  <circle cx="346" cy="-5" r="8" fill="#FFF8D2" opacity="0.65" />
                </g>

                {/* Calm Night Crescent Moon */}
                <g
                  style={{
                    opacity: theme.moonOpacity,
                    transform: `translateY(${theme.moonOpacity > 0.5 ? 0 : 18}px)`,
                    transition: 'transform 700ms cubic-bezier(0.16, 1, 0.3, 1), opacity 600ms ease',
                  }}
                >
                  <circle cx="446" cy="134" r="44" fill="url(#kr-celestial-glow)" opacity="0.55" />
                  <path
                    d="M 454 114 A 20 20 0 1 0 462 146 A 16 16 0 1 1 454 114 Z"
                    fill="#FEE88C"
                  />
                </g>

                {/* Gently Twinkling Night Stars */}
                <g
                  style={{
                    opacity: theme.starsOpacity,
                    transition: 'opacity 700ms ease',
                  }}
                >
                  <circle cx="322" cy="116" r="2.2" fill="#FFF4BF" className="room-star-twinkle" />
                  <circle cx="366" cy="102" r="1.6" fill="#E6F4FD" className="room-star-twinkle-delay" />
                  <circle cx="404" cy="130" r="2.0" fill="#FEE88C" className="room-star-twinkle" />
                  <circle cx="482" cy="108" r="1.8" fill="#FFF4BF" className="room-star-twinkle-delay" />
                  <circle cx="334" cy="166" r="1.5" fill="#E6F4FD" className="room-star-twinkle-delay" />
                  <circle cx="478" cy="168" r="2.1" fill="#FEE88C" className="room-star-twinkle" />
                  <path
                    d="M 384 156 Q 384 150 390 150 Q 384 150 384 144 Q 384 150 378 150 Q 384 150 384 156 Z"
                    fill="#FEE88C"
                    className="room-star-twinkle"
                  />
                </g>

                {/* Soft Drifting Matte Clouds */}
                <g
                  style={{
                    opacity: theme.cloudOpacity,
                    transition: 'opacity 600ms ease',
                  }}
                >
                  <g className="room-cloud-drift-slow" fill={theme.cloudFill}>
                    <ellipse cx="348" cy="186" rx="34" ry="15" />
                    <circle cx="334" cy="176" r="14" />
                    <circle cx="354" cy="172" r="17" />
                    <circle cx="372" cy="180" r="12" />
                  </g>
                  <g className="room-cloud-drift-mid" fill={theme.cloudFill} opacity="0.86">
                    <ellipse cx="458" cy="212" rx="32" ry="13" />
                    <circle cx="445" cy="204" r="12" />
                    <circle cx="464" cy="200" r="15" />
                    <circle cx="480" cy="208" r="11" />
                  </g>
                </g>

                {/* Distant Soft Pastel Hills at Window Bottom */}
                <path
                  d="M 260 280 Q 338 238 410 264 Q 478 242 540 278 L 540 300 L 260 300 Z"
                  fill={theme.isDark ? '#1A314C' : themeId === 'afternoon' ? '#D9CCB8' : '#C8E6D9'}
                  opacity="0.72"
                  className="room-svg-fill"
                />
              </g>
            </g>

            {/* Window Mullions & Crisp Matte Border */}
            <rect
              x="288"
              y="84"
              width="224"
              height="190"
              rx="34"
              fill="none"
              stroke={theme.windowFrame}
              strokeWidth="12"
              className="room-svg-stroke"
            />
            <line
              x1="400"
              y1="82"
              x2="400"
              y2="274"
              stroke={theme.windowFrame}
              strokeWidth="7"
              className="room-svg-stroke"
            />
            <line
              x1="286"
              y1="194"
              x2="514"
              y2="194"
              stroke={theme.windowFrame}
              strokeWidth="7"
              className="room-svg-stroke"
            />

            {/* Plump Rounded Window Sill */}
            <rect
              x="262"
              y="274"
              width="276"
              height="18"
              rx="9"
              fill={theme.windowFrame}
              filter="url(#kr-soft-drop)"
              className="room-svg-fill"
            />

            {/* Soft Sheer Side Curtains */}
            <path
              d="M 268 74 Q 302 74 306 94 C 304 148 294 198 286 276 L 264 276 C 266 206 264 136 268 74 Z"
              fill={theme.curtainFill}
              opacity="0.9"
              className="room-svg-fill"
            />
            <path
              d="M 284 82 C 284 142 280 206 274 276"
              fill="none"
              stroke={theme.curtainShadow}
              strokeWidth="3"
              strokeLinecap="round"
              opacity="0.65"
            />
            <path
              d="M 532 74 Q 498 74 494 94 C 496 148 506 198 514 276 L 536 276 C 534 206 536 136 532 74 Z"
              fill={theme.curtainFill}
              opacity="0.9"
              className="room-svg-fill"
            />
            <path
              d="M 516 82 C 516 142 520 206 526 276"
              fill="none"
              stroke={theme.curtainShadow}
              strokeWidth="3"
              strokeLinecap="round"
              opacity="0.65"
            />
            {/* Curtain Rod */}
            <rect x="254" y="66" width="292" height="7" rx="3.5" fill={theme.wardrobeShade} className="room-svg-fill" />
            <circle cx="256" cy="69.5" r="6" fill={theme.wardrobeKnob} />
            <circle cx="544" cy="69.5" r="6" fill={theme.wardrobeKnob} />
          </g>

          {/* HANGING WALL STREAK CALENDAR (Compact & Centered Clearly Above the Bed) */}
          <g filter="url(#kr-soft-drop)">
            {/* Wall Peg & Soft Hanging Cord */}
            <path
              d="M 578 150 L 600 136 L 622 150"
              fill="none"
              stroke={theme.wardrobeShade}
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="room-svg-stroke"
            />
            <circle cx="600" cy="136" r="3.6" fill={theme.wardrobeKnob} />

            {/* Stacked Paper Depth Sheet Underneath */}
            <rect
              x="559"
              y="152"
              width="82"
              height="80"
              rx="13"
              fill={calBackSheet}
              className="room-svg-fill"
            />

            {/* Main Soft-Matte Calendar Card */}
            <g clipPath="url(#kr-cal-clip)">
              <rect
                x="556"
                y="148"
                width="88"
                height="82"
                rx="14"
                fill={calPaper}
                className="room-svg-fill"
              />
              {/* Top Header Strip */}
              <rect
                x="556"
                y="148"
                width="88"
                height="22"
                fill={calHeader}
                className="room-svg-fill"
              />
              {/* Subtle Inner Paper Highlight */}
              <rect
                x="556"
                y="170"
                width="88"
                height="1.5"
                fill={theme.isDark ? '#FFFFFF' : '#0F2033'}
                opacity="0.06"
              />
            </g>

            {/* Soft Matte Outer Calendar Rim */}
            <rect
              x="556"
              y="148"
              width="88"
              height="82"
              rx="14"
              fill="none"
              stroke={theme.isDark ? '#426082' : '#D6E2EE'}
              strokeWidth="1.2"
              className="room-svg-stroke"
            />

            {/* Twin Rounded Binder Rings */}
            <rect x="575" y="142" width="6.2" height="12" rx="3.1" fill={calRing} stroke={theme.wardrobeShade} strokeWidth="1" />
            <rect x="618.8" y="142" width="6.2" height="12" rx="3.1" fill={calRing} stroke={theme.wardrobeShade} strokeWidth="1" />

            {/* Header Micro-Label */}
            <text
              x="600"
              y="162.5"
              textAnchor="middle"
              fill={calHeaderText}
              fontSize="8"
              fontWeight="800"
              letterSpacing="1"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              STREAK
            </text>

            {/* Prominent Tabular Streak Day Counter */}
            <text
              x="600"
              y="202"
              textAnchor="middle"
              fill={calNumberText}
              fontSize="30"
              fontWeight="800"
              style={{
                fontFamily: 'var(--font-sans)',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {streakDays}
            </text>

            {/* Clean Day Caption */}
            <text
              x="600"
              y="217"
              textAnchor="middle"
              fill={calSubText}
              fontSize="9"
              fontWeight="600"
              style={{ fontFamily: 'var(--font-sans)' }}
            >
              hari
            </text>
          </g>
        </g>

        {/* LAYER 3: Furniture Plane — Lemari + Lamp (Left) & Kasur (Right) */}
        <g
          style={{
            transform: `translate3d(${furnShiftX}px, ${furnShiftY}px, 0)`,
            transition: 'transform 180ms ease-out',
          }}
        >
          {/* Warm Night Lamp Ambient Glow Behind Lamp & Lemari */}
          <circle
            cx="176"
            cy="132"
            r="165"
            fill="url(#kr-lamp-pool)"
            style={{
              opacity: theme.lampGlowOpacity,
              transition: 'opacity 700ms ease',
            }}
          />

          {/* LEFT: Cozy Rounded Pastel Wardrobe (Lemari) */}
          <g filter="url(#kr-soft-drop)">
            {/* Floor contact shadow */}
            <ellipse
              cx="134"
              cy="428"
              rx="92"
              ry="13"
              fill={theme.furnitureShadow}
              opacity={theme.isDark ? 0.42 : 0.14}
            />
            {/* Rounded stubby wardrobe feet */}
            <rect x="64" y="408" width="22" height="18" rx="9" fill={theme.wardrobeShade} className="room-svg-fill" />
            <rect x="182" y="408" width="22" height="18" rx="9" fill={theme.wardrobeShade} className="room-svg-fill" />

            {/* Main Wardrobe Body */}
            <rect
              x="46"
              y="168"
              width="176"
              height="248"
              rx="24"
              fill={theme.wardrobeBody}
              className="room-svg-fill"
            />
            {/* Top Cornice Cap */}
            <rect
              x="38"
              y="158"
              width="192"
              height="18"
              rx="9"
              fill={theme.wardrobeDoor}
              className="room-svg-fill"
            />

            {/* Twin Rounded Cabinet Doors */}
            <rect
              x="60"
              y="188"
              width="70"
              height="148"
              rx="14"
              fill={theme.wardrobeDoor}
              className="room-svg-fill"
            />
            <rect
              x="138"
              y="188"
              width="70"
              height="148"
              rx="14"
              fill={theme.wardrobeDoor}
              className="room-svg-fill"
            />

            {/* Soft Wooden-Cream Door Knobs */}
            <circle cx="118" cy="264" r="5" fill={theme.wardrobeKnob} />
            <circle cx="150" cy="264" r="5" fill={theme.wardrobeKnob} />

            {/* Lower Wide Drawer */}
            <rect
              x="60"
              y="346"
              width="148"
              height="54"
              rx="14"
              fill={theme.wardrobeDoor}
              className="room-svg-fill"
            />
            <rect x="116" y="369" width="36" height="8" rx="4" fill={theme.wardrobeKnob} />

            {/* Tiny Potted Sprout on Top Left of Lemari */}
            <g>
              <path
                d="M 88 134 C 82 120 70 118 68 126 C 66 133 78 139 88 137 Z"
                fill={theme.leafFill}
                className="room-svg-fill"
              />
              <path
                d="M 92 134 C 98 118 112 117 113 125 C 114 133 102 139 92 137 Z"
                fill={theme.leafFill}
                className="room-svg-fill"
              />
              <path
                d="M 74 136 L 106 136 L 102 158 C 101 160 79 160 78 158 Z"
                fill={theme.potFill}
                className="room-svg-fill"
              />
              <rect x="71" y="133" width="38" height="7" rx="3.5" fill={theme.potFill} className="room-svg-fill" />
            </g>

            {/* Cozy 2.5D Mushroom/Dome Night Lamp on Top Right of Lemari */}
            <g>
              <rect x="166" y="140" width="20" height="19" rx="8" fill={theme.lampBase} className="room-svg-fill" />
              <ellipse cx="176" cy="157" rx="18" ry="4.5" fill={theme.lampBase} className="room-svg-fill" />
              {/* Lamp Dome Shade */}
              <path
                d="M 148 139 C 148 115 160 105 176 105 C 192 105 204 115 204 139 C 204 143 148 143 148 139 Z"
                fill={theme.lampShade}
                className="room-svg-fill"
              />
              {/* Warm Glowing Underside Bulb Hint */}
              <ellipse
                cx="176"
                cy="141"
                rx="18"
                ry="4"
                fill="#FEE88C"
                style={{
                  opacity: 0.25 + theme.lampGlowOpacity * 0.75,
                  transition: 'opacity 600ms ease',
                }}
              />
            </g>
          </g>

          {/* RIGHT: Cozy Plush Bed (Kasur) */}
          <g filter="url(#kr-soft-drop)">
            {/* Floor contact shadow */}
            <ellipse
              cx="666"
              cy="434"
              rx="116"
              ry="14"
              fill={theme.furnitureShadow}
              opacity={theme.isDark ? 0.44 : 0.14}
            />

            {/* UPGRADED COZY LAYERED BED (Stitched Quilted Headboard, 2 Stacked Pillows, Warm Wood Rail & Puffy Draped Duvet) */}

            {/* 1. Quilted Vertical-Channel Cushioned Headboard */}
            <rect
              x="584"
              y="246"
              width="178"
              height="108"
              rx="28"
              fill={bedWood}
              className="room-svg-fill"
            />
            <rect
              x="592"
              y="254"
              width="162"
              height="94"
              rx="22"
              fill={theme.bedHeadboard}
              className="room-svg-fill"
            />
            {/* 4 Plump Stitched Cushion Channels */}
            <rect x="598" y="260" width="35" height="78" rx="14" fill={bedTuftChannel} className="room-svg-fill" />
            <rect x="636" y="260" width="35" height="78" rx="14" fill={bedTuftChannel} className="room-svg-fill" />
            <rect x="674" y="260" width="35" height="78" rx="14" fill={bedTuftChannel} className="room-svg-fill" />
            <rect x="712" y="260" width="35" height="78" rx="14" fill={bedTuftChannel} className="room-svg-fill" />
            {/* Soft Stitched Seam Indents + Top Cushion Highlight */}
            <g stroke={bedTuftSeam} strokeWidth="1.6" strokeLinecap="round" opacity="0.7">
              <line x1="634.5" y1="266" x2="634.5" y2="332" />
              <line x1="672.5" y1="266" x2="672.5" y2="332" />
              <line x1="710.5" y1="266" x2="710.5" y2="332" />
            </g>
            <rect
              x="604"
              y="264"
              width="136"
              height="7"
              rx="3.5"
              fill="#FFFFFF"
              opacity={theme.isDark ? 0.08 : 0.45}
            />

            {/* 2. Stacked Plush Pillows (Back Large Sleeping Pillow + Front Angled Throw Cushion) */}
            {/* Back Large Fluffy Sleeping Pillow */}
            <path
              d="M 622 328 C 618 304 636 290 674 291 C 712 290 732 302 730 326 C 728 340 704 344 674 344 C 642 344 624 340 622 328 Z"
              fill={theme.bedPillow}
              className="room-svg-fill"
            />
            <path
              d="M 642 301 Q 674 296 708 302"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeLinecap="round"
              opacity={theme.isDark ? 0.14 : 0.65}
            />
            {/* Soft Ambient Shadow Between Back and Front Pillow */}
            <ellipse
              cx="638"
              cy="332"
              rx="34"
              ry="12"
              fill={theme.furnitureShadow}
              opacity={theme.isDark ? 0.28 : 0.09}
            />
            {/* Front Angled Cozy Butter-Cream Throw Pillow */}
            <g transform="rotate(-7 624 322)">
              <path
                d="M 590 322 C 588 304 600 296 624 297 C 648 296 660 304 658 322 C 657 336 644 342 624 341 C 604 342 591 336 590 322 Z"
                fill={bedThrowPillow}
                className="room-svg-fill"
              />
              <path
                d="M 603 310 Q 624 306 645 310"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2.4"
                strokeLinecap="round"
                opacity={theme.isDark ? 0.15 : 0.55}
              />
              {/* Tiny Decorative Center Tuft Button on Throw Pillow */}
              <circle cx="624" cy="319" r="2.8" fill={bedThrowStitch} className="room-svg-fill" />
            </g>

            {/* 3. Stubby Rounded Warm Wood Legs */}
            <path
              d="M 564 406 L 584 406 L 581 428 C 580 432 568 432 567 428 Z"
              fill={bedWoodDark}
              className="room-svg-fill"
            />
            <path
              d="M 738 406 L 758 406 L 755 428 C 754 432 742 432 741 428 Z"
              fill={bedWoodDark}
              className="room-svg-fill"
            />

            {/* 4. Warm Rounded Wood Base Frame Rail */}
            <rect
              x="546"
              y="382"
              width="232"
              height="32"
              rx="14"
              fill={bedWood}
              className="room-svg-fill"
            />
            <rect
              x="546"
              y="402"
              width="232"
              height="12"
              rx="6"
              fill={bedWoodDark}
              opacity="0.45"
              className="room-svg-fill"
            />

            {/* 5. Thick Plump Mattress with Soft Piping */}
            <rect
              x="550"
              y="334"
              width="224"
              height="54"
              rx="19"
              fill={theme.bedMattress}
              className="room-svg-fill"
            />
            <line
              x1="560"
              y1="376"
              x2="764"
              y2="376"
              stroke={bedTuftSeam}
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.5"
            />

            {/* 6. Puffy Quilted Sage-Mint Duvet & Soft Hanging Corner Drape */}
            <path
              d="M 544 356 C 544 338 560 330 584 330 L 758 330 C 772 330 780 340 780 356 L 780 398 C 780 410 768 416 752 416 C 722 417 694 413 664 416 C 632 418 604 413 576 417 C 556 419 544 412 544 398 Z"
              fill={theme.bedBlanket}
              className="room-svg-fill"
            />
            {/* Lower Duvet Soft Depth Shade */}
            <path
              d="M 546 392 C 578 396 626 392 666 396 C 708 399 748 394 778 392 L 778 400 C 778 410 766 416 750 416 C 720 417 692 413 664 416 C 632 418 604 413 576 417 C 556 419 546 412 546 398 Z"
              fill={bedDuvetShade}
              opacity="0.58"
              className="room-svg-fill"
            />
            {/* Pillowy Quilted Puff Seams Across Duvet */}
            <g stroke={bedDuvetShade} strokeWidth="2.2" strokeLinecap="round" opacity="0.55" fill="none">
              <path d="M 594 366 Q 664 362 758 366" />
              <path d="M 590 388 Q 666 384 760 388" />
            </g>
            {/* Soft Puff Highlights Above Seams */}
            <g stroke={bedDuvetHighlight} strokeWidth="2.4" strokeLinecap="round" opacity="0.5" fill="none">
              <path d="M 604 358 Q 664 355 746 358" />
              <path d="M 600 380 Q 666 377 748 380" />
            </g>

            {/* Plump Draped Blanket Corner Fold at Front-Left */}
            <path
              d="M 542 356 C 542 342 554 334 574 334 L 594 334 C 588 358 588 388 594 412 C 582 418 564 420 552 414 C 544 410 542 400 542 388 Z"
              fill={bedDuvetShade}
              opacity="0.34"
              className="room-svg-fill"
            />

            {/* 7. Thick Fluffy Folded Top Blanket Cuff */}
            <path
              d="M 546 344 C 546 330 560 322 578 322 L 664 322 C 678 322 686 330 684 342 C 682 352 670 356 654 356 L 568 356 C 554 356 546 352 546 344 Z"
              fill={theme.bedBlanketCuff}
              className="room-svg-fill"
            />
            <path
              d="M 562 331 Q 614 327 668 331"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.8"
              strokeLinecap="round"
              opacity={theme.isDark ? 0.16 : 0.65}
            />
          </g>
        </g>

        {/* LAYER 4: Soft Diagonal Window Sunbeam / Moonlight Rays */}
        <g
          style={{
            opacity: theme.beamOpacity,
            transition: 'opacity 700ms ease',
          }}
        >
          <polygon points="292,88 508,88 648,476 218,476" fill="url(#kr-beam-grad)" />
        </g>

        {/* LAYER 5: Foreground Woven Oval Rug (Anchors Kindy in the Room) */}
        <g
          style={{
            transform: `translate3d(${rugShiftX}px, ${rugShiftY}px, 0)`,
            transition: 'transform 180ms ease-out',
          }}
        >
          <ellipse
            cx="400"
            cy="466"
            rx="212"
            ry="44"
            fill={theme.furnitureShadow}
            opacity={theme.isDark ? 0.34 : 0.1}
          />
          <ellipse cx="400" cy="460" rx="208" ry="42" fill="url(#kr-rug-grad)" />
          <ellipse
            cx="400"
            cy="460"
            rx="178"
            ry="32"
            fill="none"
            stroke={theme.rugStitch}
            strokeWidth="2.5"
            strokeDasharray="10 8"
            opacity="0.72"
          />

          {/* Subtle Kindy Active Mood Aura Blended Gently Over the Rug Center */}
          <ellipse cx="400" cy="434" rx="185" ry="95" fill="url(#kr-action-aura)" />
        </g>
      </svg>
    </div>
  );
}
