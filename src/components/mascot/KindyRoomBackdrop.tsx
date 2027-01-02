"use client";

import { useId, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

export type RoomTimeTheme = "morning" | "afternoon" | "night";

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

export const ROOM_THEME_LIST: RoomTimeTheme[] = [
  "morning",
  "afternoon",
  "night",
];

export const ROOM_THEMES: Record<RoomTimeTheme, RoomThemeMeta> = {
  morning: {
    id: "morning",
    label: "Pagi",
    windowSummary: "Cahaya pagi cerah & awan lembut",
    isDark: false,
    wallTop: "#F4F8FC",
    wallBottom: "#E6F0F8",
    wainscot: "#DCE8F3",
    trim: "#F9FBFD",
    floorTop: "#E7EEF4",
    floorBottom: "#D8E3EE",
    floorPlank: "#CCD9E6",
    rugOuter: "#D7EBF7",
    rugInner: "#E7F4FC",
    rugStitch: "#B4D6EC",
    skyTop: "#9CD6F5",
    skyMid: "#C6E8F8",
    skyBottom: "#EDF8FE",
    windowFrame: "#F8FBFE",
    windowInner: "#DCE8F2",
    curtainFill: "#F7FAFD",
    curtainShadow: "#D4E4F2",
    wardrobeBody: "#EAEFF5",
    wardrobeDoor: "#F5F8FB",
    wardrobeShade: "#CFDCE8",
    wardrobeKnob: "#E5CA7A",
    lampShade: "#F8F5EA",
    lampBase: "#CFDCE7",
    lampGlowOpacity: 0.08,
    bedFrame: "#DCE6F0",
    bedHeadboard: "#E7EFF6",
    bedMattress: "#F8FAFC",
    bedBlanket: "#C6E8D6",
    bedBlanketCuff: "#E4F5EC",
    bedPillow: "#FAFCFE",
    beamColor: "#FFFBE4",
    beamOpacity: 0.42,
    cloudFill: "#FCFEFF",
    cloudOpacity: 0.92,
    sunOpacity: 1,
    sunY: 122,
    moonOpacity: 0,
    starsOpacity: 0,
    potFill: "#E6D6C4",
    leafFill: "#A7D7BE",
    furnitureShadow: "#587896",
  },
  afternoon: {
    id: "afternoon",
    label: "Sore",
    windowSummary: "Langit senja hangat & sinar keemasan",
    isDark: false,
    wallTop: "#F8F1E7",
    wallBottom: "#EFE1D2",
    wainscot: "#E6D6C4",
    trim: "#FBF5EC",
    floorTop: "#EAE0D5",
    floorBottom: "#DDD0C1",
    floorPlank: "#CFC0AF",
    rugOuter: "#EBDCCB",
    rugInner: "#F6ECE0",
    rugStitch: "#D6BFA9",
    skyTop: "#B9D6EC",
    skyMid: "#F5C9B2",
    skyBottom: "#FDE4AF",
    windowFrame: "#FAF3EA",
    windowInner: "#E7D8C8",
    curtainFill: "#FBF2E6",
    curtainShadow: "#E3CCB8",
    wardrobeBody: "#EFE4D8",
    wardrobeDoor: "#F8F0E7",
    wardrobeShade: "#DAC8B6",
    wardrobeKnob: "#E2BA65",
    lampShade: "#FEF1C7",
    lampBase: "#D9C7B5",
    lampGlowOpacity: 0.28,
    bedFrame: "#E2D3C2",
    bedHeadboard: "#ECE0D3",
    bedMattress: "#FAF5EE",
    bedBlanket: "#CEE3D4",
    bedBlanketCuff: "#F6EFE6",
    bedPillow: "#FCF7F0",
    beamColor: "#FEE88C",
    beamOpacity: 0.34,
    cloudFill: "#FFF4E2",
    cloudOpacity: 0,
    sunOpacity: 0.96,
    sunY: 222,
    moonOpacity: 0,
    starsOpacity: 0.14,
    potFill: "#DFC5AC",
    leafFill: "#9FC8AE",
    furnitureShadow: "#7A6351",
  },
  night: {
    id: "night",
    label: "Malam",
    windowSummary: "Bulan sabit tenang & lampu kamar hangat",
    isDark: true,
    wallTop: "#243A54",
    wallBottom: "#1B2E45",
    wainscot: "#17273C",
    trim: "#304968",
    floorTop: "#1E3148",
    floorBottom: "#152437",
    floorPlank: "#121F30",
    rugOuter: "#2B4462",
    rugInner: "#345172",
    rugStitch: "#47688E",
    skyTop: "#0E1C2F",
    skyMid: "#172C47",
    skyBottom: "#233F62",
    windowFrame: "#324B6A",
    windowInner: "#213650",
    curtainFill: "#2E4664",
    curtainShadow: "#20344D",
    wardrobeBody: "#2A415D",
    wardrobeDoor: "#334D6D",
    wardrobeShade: "#1D2F46",
    wardrobeKnob: "#E5CA78",
    lampShade: "#FEF0B4",
    lampBase: "#405B7B",
    lampGlowOpacity: 0.95,
    bedFrame: "#273D58",
    bedHeadboard: "#324C6B",
    bedMattress: "#436082",
    bedBlanket: "#47767D",
    bedBlanketCuff: "#5C8D94",
    bedPillow: "#6E8CA9",
    beamColor: "#A8D2F0",
    beamOpacity: 0.14,
    cloudFill: "#335275",
    cloudOpacity: 0.48,
    sunOpacity: 0,
    sunY: 250,
    moonOpacity: 1,
    starsOpacity: 0.95,
    potFill: "#556C85",
    leafFill: "#5A8D83",
    furnitureShadow: "#0A1524",
  },
};

/** Pagi–Siang (04:00–14:59) -> morning, Sore (15:00–17:59) -> afternoon, Malam -> night */
export function getRoomTimeThemeByHour(hour: number): RoomTimeTheme {
  if (hour >= 4 && hour <= 14) return "morning";
  if (hour >= 15 && hour <= 17) return "afternoon";
  return "night";
}

function getCurrentRoomSnapshot(): RoomTimeTheme {
  return getRoomTimeThemeByHour(new Date().getHours());
}

function subscribeRoomClock(callback: () => void) {
  const timer = window.setInterval(callback, 60_000);
  return () => window.clearInterval(timer);
}

/**
 * Automatically selects morning / afternoon / night theme from local device hour
 * and refreshes every minute with zero SSR mismatch.
 */
export function useAutoRoomTimeTheme(): RoomTimeTheme {
  return useSyncExternalStore(
    subscribeRoomClock,
    getCurrentRoomSnapshot,
    () => "morning"
  );
}

interface KindyRoomBackdropProps {
  themeId: RoomTimeTheme;
  pointerParallax: { x: number; y: number };
  activeAuraColor: string;
  streakDays?: number;
  showWallCalendarTape?: boolean;
  className?: string;
}

export function KindyRoomBackdrop({
  themeId,
  pointerParallax,
  activeAuraColor,
  streakDays = 0,
  showWallCalendarTape = false,
  className,
}: KindyRoomBackdropProps) {
  const uid = useId().replace(/:/g, "");
  const ids = {
    wallGrad: `${uid}-kr-wall-grad`,
    floorGrad: `${uid}-kr-floor-grad`,
    skyGrad: `${uid}-kr-sky-grad`,
    beamGrad: `${uid}-kr-beam-grad`,
    lampPool: `${uid}-kr-lamp-pool`,
    celestialGlow: `${uid}-kr-celestial-glow`,
    rugGrad: `${uid}-kr-rug-grad`,
    actionAura: `${uid}-kr-action-aura`,
    bedHeadGrad: `${uid}-kr-bed-head-grad`,
    bedMattressGrad: `${uid}-kr-bed-mattress-grad`,
    bedDuvetGrad: `${uid}-kr-bed-duvet-grad`,
    windowClip: `${uid}-kr-window-clip`,
    calClip: `${uid}-kr-cal-clip`,
    softDrop: `${uid}-kr-soft-drop`,
  };

  const theme = ROOM_THEMES[themeId];

  // Calendar palette harmonized across Pagi, Sore, and Malam
  const calPaper = theme.isDark
    ? "#2D4664"
    : themeId === "afternoon"
      ? "#FCFAF5"
      : "#FCFEFF";
  const calBackSheet = theme.isDark
    ? "#21364F"
    : themeId === "afternoon"
      ? "#ECE0D2"
      : "#DCE8F3";
  const calHeader = theme.isDark
    ? "#4C7BA6"
    : themeId === "afternoon"
      ? "#E9BF7E"
      : "#8CCBF0";
  const calHeaderText = theme.isDark ? "#F4F8FC" : "#0F2033";
  const calNumberText = theme.isDark ? "#FEE88C" : "#0F2033";
  const calSubText = theme.isDark ? "#B7D2E9" : "#3C5269";
  const calRing = theme.isDark ? "#C8DFEF" : "#F8FAFC";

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
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        className
      )}
    >
      <svg
        viewBox="0 0 800 560"
        preserveAspectRatio="xMidYMid slice"
        className="block h-full w-full select-none"
      >
        <defs>
          <linearGradient id={ids.wallGrad} x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor={theme.wallTop}
              className="room-svg-stop"
            />
            <stop
              offset="100%"
              stopColor={theme.wallBottom}
              className="room-svg-stop"
            />
          </linearGradient>

          <linearGradient id={ids.floorGrad} x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor={theme.floorTop}
              className="room-svg-stop"
            />
            <stop
              offset="100%"
              stopColor={theme.floorBottom}
              className="room-svg-stop"
            />
          </linearGradient>

          <linearGradient id={ids.skyGrad} x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor={theme.skyTop}
              className="room-svg-stop"
            />
            <stop
              offset="56%"
              stopColor={theme.skyMid}
              className="room-svg-stop"
            />
            <stop
              offset="100%"
              stopColor={theme.skyBottom}
              className="room-svg-stop"
            />
          </linearGradient>

          <linearGradient
            id={ids.beamGrad}
            x1="0.35"
            y1="0"
            x2="0.65"
            y2="1"
          >
            <stop offset="0%" stopColor={theme.beamColor} stopOpacity="0.65" />
            <stop offset="65%" stopColor={theme.beamColor} stopOpacity="0.18" />
            <stop offset="100%" stopColor={theme.beamColor} stopOpacity="0" />
          </linearGradient>

          <radialGradient id={ids.lampPool} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FEE88C" stopOpacity="0.72" />
            <stop offset="42%" stopColor="#FEE88C" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#FEE88C" stopOpacity="0" />
          </radialGradient>

          <radialGradient id={ids.celestialGlow} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FEE88C" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#FEE88C" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#FEE88C" stopOpacity="0" />
          </radialGradient>

          <radialGradient id={ids.rugGrad} cx="50%" cy="42%" r="60%">
            <stop offset="0%" stopColor={theme.rugInner} />
            <stop offset="100%" stopColor={theme.rugOuter} />
          </radialGradient>

          <radialGradient id={ids.actionAura} cx="50%" cy="50%" r="50%">
            <stop
              offset="0%"
              stopColor={activeAuraColor}
              stopOpacity={theme.isDark ? 0.24 : 0.36}
            />
            <stop
              offset="65%"
              stopColor={activeAuraColor}
              stopOpacity={theme.isDark ? 0.08 : 0.12}
            />
            <stop offset="100%" stopColor={activeAuraColor} stopOpacity="0" />
          </radialGradient>

          <linearGradient id={ids.bedHeadGrad} x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor={theme.bedHeadboard}
              className="room-svg-stop"
            />
            <stop
              offset="100%"
              stopColor={theme.bedFrame}
              className="room-svg-stop"
            />
          </linearGradient>

          <linearGradient id={ids.bedMattressGrad} x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor={theme.bedMattress}
              className="room-svg-stop"
            />
            <stop
              offset="100%"
              stopColor={theme.bedFrame}
              className="room-svg-stop"
            />
          </linearGradient>

          <linearGradient id={ids.bedDuvetGrad} x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor={theme.bedBlanketCuff}
              className="room-svg-stop"
            />
            <stop
              offset="28%"
              stopColor={theme.bedBlanket}
              className="room-svg-stop"
            />
            <stop
              offset="100%"
              stopColor={theme.bedBlanket}
              className="room-svg-stop"
            />
          </linearGradient>

          <clipPath id={ids.windowClip}>
            <rect x="288" y="84" width="224" height="190" rx="34" />
          </clipPath>

          <clipPath id={ids.calClip}>
            <rect x="636" y="148" width="88" height="82" rx="14" />
          </clipPath>

          <filter
            id={ids.softDrop}
            x="-15%"
            y="-15%"
            width="130%"
            height="135%"
          >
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
            transition: "transform 180ms ease-out",
          }}
        >
          <rect
            x="-40"
            y="-30"
            width="880"
            height="432"
            fill={`url(#${ids.wallGrad})`}
          />

          <rect
            x="-40"
            y="316"
            width="880"
            height="84"
            fill={theme.wainscot}
            className="room-svg-fill"
          />
          <rect
            x="-40"
            y="312"
            width="880"
            height="7"
            rx="3"
            fill={theme.trim}
            className="room-svg-fill"
          />

          <rect
            x="-40"
            y="396"
            width="880"
            height="200"
            fill={`url(#${ids.floorGrad})`}
          />
          <rect
            x="-40"
            y="394"
            width="880"
            height="6"
            fill={theme.trim}
            opacity="0.7"
            className="room-svg-fill"
          />

          <g stroke={theme.floorPlank} strokeWidth="1.4" opacity="0.45">
            <line x1="-20" y1="444" x2="820" y2="444" />
            <line x1="-20" y1="496" x2="820" y2="496" />
            <line x1="-20" y1="548" x2="820" y2="548" />
          </g>

          {/* LAYER 2: Center Cozy Rounded Window */}
          <g>
            <rect
              x="274"
              y="70"
              width="252"
              height="218"
              rx="42"
              fill={theme.windowInner}
              filter={`url(#${ids.softDrop})`}
              className="room-svg-fill"
            />

            <g clipPath={`url(#${ids.windowClip})`}>
              <g
                style={{
                  transform: `translate3d(${skyShiftX}px, ${skyShiftY}px, 0)`,
                  transition: "transform 180ms ease-out",
                }}
              >
                <rect
                  x="260"
                  y="60"
                  width="280"
                  height="240"
                  fill={`url(#${ids.skyGrad})`}
                />

                {/* Morning / Afternoon Sun */}
                <g
                  style={{
                    transform: `translateY(${theme.sunY}px)`,
                    opacity: theme.sunOpacity,
                    transition:
                      "transform 700ms cubic-bezier(0.16, 1, 0.3, 1), opacity 600ms ease",
                  }}
                >
                  <circle
                    cx="352"
                    cy="0"
                    r="46"
                    fill={`url(#${ids.celestialGlow})`}
                  />
                  <circle cx="352" cy="0" r="22" fill="#FEE88C" />
                  <circle cx="346" cy="-5" r="8" fill="#FFF8D2" opacity="0.65" />
                </g>

                {/* Calm Night Crescent Moon */}
                <g
                  style={{
                    opacity: theme.moonOpacity,
                    transform: `translateY(${theme.moonOpacity > 0.5 ? 0 : 18}px)`,
                    transition:
                      "transform 700ms cubic-bezier(0.16, 1, 0.3, 1), opacity 600ms ease",
                  }}
                >
                  <circle
                    cx="446"
                    cy="134"
                    r="44"
                    fill={`url(#${ids.celestialGlow})`}
                    opacity="0.55"
                  />
                  <path
                    d="M 454 114 A 20 20 0 1 0 462 146 A 16 16 0 1 1 454 114 Z"
                    fill="#FEE88C"
                  />
                </g>

                {/* Twinkling Night Stars */}
                <g
                  style={{
                    opacity: theme.starsOpacity,
                    transition: "opacity 700ms ease",
                  }}
                >
                  <circle
                    cx="322"
                    cy="116"
                    r="2.2"
                    fill="#FFF4BF"
                    className="room-star-twinkle"
                  />
                  <circle
                    cx="366"
                    cy="102"
                    r="1.6"
                    fill="#E6F4FD"
                    className="room-star-twinkle-delay"
                  />
                  <circle
                    cx="404"
                    cy="130"
                    r="2.0"
                    fill="#FEE88C"
                    className="room-star-twinkle"
                  />
                  <circle
                    cx="482"
                    cy="108"
                    r="1.8"
                    fill="#FFF4BF"
                    className="room-star-twinkle-delay"
                  />
                  <circle
                    cx="334"
                    cy="166"
                    r="1.5"
                    fill="#E6F4FD"
                    className="room-star-twinkle-delay"
                  />
                  <circle
                    cx="478"
                    cy="168"
                    r="2.1"
                    fill="#FEE88C"
                    className="room-star-twinkle"
                  />
                  <path
                    d="M 384 156 Q 384 150 390 150 Q 384 150 384 144 Q 384 150 378 150 Q 384 150 384 156 Z"
                    fill="#FEE88C"
                    className="room-star-twinkle"
                  />
                </g>

                {/* Drifting Clouds */}
                <g
                  style={{
                    opacity: theme.cloudOpacity,
                    transition: "opacity 600ms ease",
                  }}
                >
                  <g
                    className="room-cloud-drift-slow"
                    fill={theme.cloudFill}
                  >
                    <ellipse cx="348" cy="186" rx="34" ry="15" />
                    <circle cx="334" cy="176" r="14" />
                    <circle cx="354" cy="172" r="17" />
                    <circle cx="372" cy="180" r="12" />
                  </g>
                  <g
                    className="room-cloud-drift-mid"
                    fill={theme.cloudFill}
                    opacity="0.86"
                  >
                    <ellipse cx="458" cy="212" rx="32" ry="13" />
                    <circle cx="445" cy="204" r="12" />
                    <circle cx="464" cy="200" r="15" />
                    <circle cx="480" cy="208" r="11" />
                  </g>
                </g>

                {/* Distant Hills */}
                <path
                  d="M 260 280 Q 338 238 410 264 Q 478 242 540 278 L 540 300 L 260 300 Z"
                  fill={
                    theme.isDark
                      ? "#1A314C"
                      : themeId === "afternoon"
                        ? "#D9CCB8"
                        : "#C8E6D9"
                  }
                  opacity="0.72"
                  className="room-svg-fill"
                />
              </g>
            </g>

            {/* Mullions & Window Sill */}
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

            <rect
              x="262"
              y="274"
              width="276"
              height="18"
              rx="9"
              fill={theme.windowFrame}
              filter={`url(#${ids.softDrop})`}
              className="room-svg-fill"
            />

            {/* Soft Curtains */}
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
            <rect
              x="254"
              y="66"
              width="292"
              height="7"
              rx="3.5"
              fill={theme.wardrobeShade}
              className="room-svg-fill"
            />
            <circle cx="256" cy="69.5" r="6" fill={theme.wardrobeKnob} />
            <circle cx="544" cy="69.5" r="6" fill={theme.wardrobeKnob} />
          </g>

          {/* HANGING WALL STREAK CALENDAR (Centered Above Bed at x=680) */}
          <g filter={`url(#${ids.softDrop})`}>
            <path
              d="M 658 150 L 680 136 L 702 150"
              fill="none"
              stroke={theme.wardrobeShade}
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="room-svg-stroke"
            />
            <circle cx="680" cy="136" r="3.6" fill={theme.wardrobeKnob} />

            <rect
              x="639"
              y="152"
              width="82"
              height="80"
              rx="13"
              fill={calBackSheet}
              className="room-svg-fill"
            />

            <g clipPath={`url(#${ids.calClip})`}>
              <rect
                x="636"
                y="148"
                width="88"
                height="82"
                rx="14"
                fill={calPaper}
                className="room-svg-fill"
              />
              <rect
                x="636"
                y="148"
                width="88"
                height="22"
                fill={calHeader}
                className="room-svg-fill"
              />
              <rect
                x="636"
                y="170"
                width="88"
                height="1.5"
                fill={theme.isDark ? "#FCFEFF" : "#0F2033"}
                opacity="0.06"
              />
            </g>

            <rect
              x="636"
              y="148"
              width="88"
              height="82"
              rx="14"
              fill="none"
              stroke={theme.isDark ? "#426082" : "#D6E2EE"}
              strokeWidth="1.2"
              className="room-svg-stroke"
            />

            <rect
              x="655"
              y="142"
              width="6.2"
              height="12"
              rx="3.1"
              fill={calRing}
              stroke={theme.wardrobeShade}
              strokeWidth="1"
            />
            <rect
              x="698.8"
              y="142"
              width="6.2"
              height="12"
              rx="3.1"
              fill={calRing}
              stroke={theme.wardrobeShade}
              strokeWidth="1"
            />
            {showWallCalendarTape && (
              <rect
                x="656"
                y="141"
                width="48"
                height="13"
                rx="2.5"
                transform="rotate(-3 680 147)"
                fill="#C99D6F"
                opacity="0.72"
              />
            )}

            <text
              x="680"
              y="162.5"
              textAnchor="middle"
              fill={calHeaderText}
              fontSize="8"
              fontWeight="800"
              letterSpacing="1"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              STREAK
            </text>

            <text
              x="680"
              y="202"
              textAnchor="middle"
              fill={calNumberText}
              fontSize="30"
              fontWeight="800"
              style={{
                fontFamily: "var(--font-sans)",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {streakDays}
            </text>

            <text
              x="680"
              y="217"
              textAnchor="middle"
              fill={calSubText}
              fontSize="9"
              fontWeight="600"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              hari
            </text>
          </g>
        </g>

        {/* LAYER 3: Furniture Plane (Wardrobe + Lamp & Plush Bed) */}
        <g
          style={{
            transform: `translate3d(${furnShiftX}px, ${furnShiftY}px, 0)`,
            transition: "transform 180ms ease-out",
          }}
        >
          <circle
            cx="176"
            cy="132"
            r="165"
            fill={`url(#${ids.lampPool})`}
            style={{
              opacity: theme.lampGlowOpacity,
              transition: "opacity 700ms ease",
            }}
          />

          <g filter={`url(#${ids.softDrop})`}>
            <ellipse
              cx="134"
              cy="428"
              rx="92"
              ry="13"
              fill={theme.furnitureShadow}
              opacity={theme.isDark ? 0.42 : 0.14}
            />
            <rect
              x="64"
              y="408"
              width="22"
              height="18"
              rx="9"
              fill={theme.wardrobeShade}
              className="room-svg-fill"
            />
            <rect
              x="182"
              y="408"
              width="22"
              height="18"
              rx="9"
              fill={theme.wardrobeShade}
              className="room-svg-fill"
            />

            <rect
              x="46"
              y="168"
              width="176"
              height="248"
              rx="24"
              fill={theme.wardrobeBody}
              className="room-svg-fill"
            />
            <rect
              x="38"
              y="158"
              width="192"
              height="18"
              rx="9"
              fill={theme.wardrobeDoor}
              className="room-svg-fill"
            />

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

            <circle cx="118" cy="264" r="5" fill={theme.wardrobeKnob} />
            <circle cx="150" cy="264" r="5" fill={theme.wardrobeKnob} />

            <rect
              x="60"
              y="346"
              width="148"
              height="54"
              rx="14"
              fill={theme.wardrobeDoor}
              className="room-svg-fill"
            />
            <rect
              x="116"
              y="369"
              width="36"
              height="8"
              rx="4"
              fill={theme.wardrobeKnob}
            />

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
              <rect
                x="71"
                y="133"
                width="38"
                height="7"
                rx="3.5"
                fill={theme.potFill}
                className="room-svg-fill"
              />
            </g>

            <g>
              <rect
                x="166"
                y="140"
                width="20"
                height="19"
                rx="8"
                fill={theme.lampBase}
                className="room-svg-fill"
              />
              <ellipse
                cx="176"
                cy="157"
                rx="18"
                ry="4.5"
                fill={theme.lampBase}
                className="room-svg-fill"
              />
              <path
                d="M 148 139 C 148 115 160 105 176 105 C 192 105 204 115 204 139 C 204 143 148 143 148 139 Z"
                fill={theme.lampShade}
                className="room-svg-fill"
              />
              <ellipse
                cx="176"
                cy="141"
                rx="18"
                ry="4"
                fill="#FEE88C"
                style={{
                  opacity: 0.25 + theme.lampGlowOpacity * 0.75,
                  transition: "opacity 600ms ease",
                }}
              />
            </g>
          </g>

          {/* RIGHT: Cozy Plush Layered Bed (Kasur) */}
          <g filter={`url(#${ids.softDrop})`}>
            {/* Soft contact shadow on floor */}
            <ellipse
              cx="668"
              cy="434"
              rx="124"
              ry="14"
              fill={theme.furnitureShadow}
              opacity={theme.isDark ? 0.42 : 0.13}
            />

            {/* Sculpted Arch Tufted Headboard */}
            <path
              d="M 594 344 L 594 284 C 594 256 614 244 646 244 L 714 244 C 746 244 766 256 766 284 L 766 344 Z"
              fill={`url(#${ids.bedHeadGrad})`}
            />
            {/* Top Soft Specular Rim on Headboard */}
            <path
              d="M 602 280 C 602 260 618 249 646 249 L 714 249 C 742 249 758 260 758 280"
              fill="none"
              stroke="#FCFEFF"
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity={theme.isDark ? 0.14 : 0.55}
            />
            {/* Recessed Tufted Cushion Inset */}
            <path
              d="M 607 336 L 607 288 C 607 268 621 258 644 258 L 716 258 C 739 258 753 268 753 288 L 753 336 Z"
              fill={theme.bedFrame}
              opacity="0.42"
              className="room-svg-fill"
            />
            {/* Delicate Vertical Tuft Channels + Plush Dimples */}
            <g
              stroke={theme.wardrobeShade}
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.52"
            >
              <line x1="644" y1="268" x2="644" y2="314" />
              <line x1="680" y1="264" x2="680" y2="314" />
              <line x1="716" y1="268" x2="716" y2="314" />
            </g>

            {/* Back Main Fluffy Cloud Pillow */}
            <g transform="rotate(-4 654 313)">
              <path
                d="M 603 317 C 601 296 622 285 654 287 C 686 285 706 296 704 317 C 703 332 681 338 654 338 C 627 338 604 332 603 317 Z"
                fill={theme.bedPillow}
                className="room-svg-fill"
              />
              <ellipse
                cx="642"
                cy="302"
                rx="23"
                ry="6"
                fill="#FCFEFF"
                opacity={theme.isDark ? 0.16 : 0.55}
              />
              <path
                d="M 624 328 Q 654 333 684 328"
                fill="none"
                stroke={theme.bedFrame}
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity="0.45"
              />
            </g>

            {/* Front Accent Bolster Pillow */}
            <g transform="rotate(5 688 323)">
              <rect
                x="653"
                y="309"
                width="70"
                height="26"
                rx="13"
                fill={theme.isDark ? "#4D6D8F" : "#FEE88C"}
                className="room-svg-fill"
              />
              <rect
                x="661"
                y="313"
                width="44"
                height="5"
                rx="2.5"
                fill="#FCFEFF"
                opacity={theme.isDark ? 0.14 : 0.4}
              />
              <circle
                cx="688"
                cy="322"
                r="3.2"
                fill={theme.isDark ? "#8CCBF0" : "#CFA019"}
                opacity="0.6"
              />
            </g>

            {/* Tapered Rounded Wooden Bed Legs */}
            <rect
              x="566"
              y="404"
              width="20"
              height="24"
              rx="9"
              fill={theme.wardrobeShade}
              className="room-svg-fill"
            />
            <rect
              x="744"
              y="404"
              width="20"
              height="24"
              rx="9"
              fill={theme.wardrobeShade}
              className="room-svg-fill"
            />

            {/* Wooden Base Frame with Soft Matte Trim */}
            <rect
              x="550"
              y="370"
              width="230"
              height="44"
              rx="18"
              fill={theme.bedFrame}
              className="room-svg-fill"
            />
            <rect
              x="562"
              y="386"
              width="206"
              height="10"
              rx="5"
              fill={theme.wardrobeShade}
              opacity="0.38"
              className="room-svg-fill"
            />

            {/* Plump Rounded Mattress */}
            <rect
              x="554"
              y="326"
              width="222"
              height="52"
              rx="22"
              fill={`url(#${ids.bedMattressGrad})`}
            />
            <line
              x1="572"
              y1="354"
              x2="760"
              y2="354"
              stroke={theme.wardrobeShade}
              strokeWidth="1.8"
              strokeLinecap="round"
              opacity="0.35"
            />

            {/* Draped Quilted Duvet with Organic Overhanging Fold */}
            <path
              d="M 550 350 C 550 329 568 319 594 319 L 758 319 C 772 319 782 332 782 350 L 782 388 C 782 404 770 412 752 412 L 580 412 C 560 412 550 402 550 388 Z"
              fill={`url(#${ids.bedDuvetGrad})`}
            />
            {/* Soft Side Corner Drape Shade */}
            <path
              d="M 550 374 C 558 394 584 402 612 400 L 764 400 C 776 400 782 394 782 384 L 782 392 C 782 405 770 412 752 412 L 580 412 C 560 412 550 403 550 388 Z"
              fill={theme.furnitureShadow}
              opacity={theme.isDark ? 0.22 : 0.07}
            />
            {/* Delicate Quilted Blanket Stitch Curves */}
            <g
              stroke={theme.bedBlanketCuff}
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.52"
            >
              <path d="M 642 332 Q 638 364 644 394" fill="none" />
              <path d="M 688 332 Q 684 364 690 394" fill="none" />
              <path d="M 734 332 Q 730 364 736 394" fill="none" />
            </g>
            {/* Rolled Plush Blanket Cuff */}
            <path
              d="M 552 336 C 552 323 564 317 584 317 L 636 317 C 647 317 653 324 651 335 C 648 345 634 348 616 346 C 588 344 552 349 552 336 Z"
              fill={theme.bedBlanketCuff}
              className="room-svg-fill"
            />
            <path
              d="M 564 324 L 634 324"
              fill="none"
              stroke="#FCFEFF"
              strokeWidth="2"
              strokeLinecap="round"
              opacity={theme.isDark ? 0.14 : 0.5}
            />
          </g>
        </g>

        {/* LAYER 4: Soft Window Light Rays */}
        <g
          style={{
            opacity: theme.beamOpacity,
            transition: "opacity 700ms ease",
          }}
        >
          <polygon
            points="292,88 508,88 648,476 218,476"
            fill={`url(#${ids.beamGrad})`}
          />
        </g>

        {/* LAYER 5: Woven Oval Rug */}
        <g
          style={{
            transform: `translate3d(${rugShiftX}px, ${rugShiftY}px, 0)`,
            transition: "transform 180ms ease-out",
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
          <ellipse
            cx="400"
            cy="460"
            rx="208"
            ry="42"
            fill={`url(#${ids.rugGrad})`}
          />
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
          <ellipse
            cx="400"
            cy="434"
            rx="185"
            ry="95"
            fill={`url(#${ids.actionAura})`}
          />
        </g>
      </svg>
    </div>
  );
}

/**
 * Bare game-style heart health bar for monthly streak freeze/recovery quota.
 * Renders without any pill wrapper so Kindy's room stays clean and airy.
 */
export function StreakHeartsBar({
  remaining,
  quota,
  isFrozen = false,
  isNight = false,
  className,
}: {
  remaining: number;
  quota: number;
  isFrozen?: boolean;
  isNight?: boolean;
  className?: string;
}) {
  const total = Math.max(1, quota);
  const clamped = Math.max(0, Math.min(total, remaining));

  return (
    <div
      role="img"
      aria-label={`Nyawa streak tersisa ${clamped} dari ${total}${isFrozen ? ", sedang beku aman" : ""}`}
      title={`Nyawa streak bulan ini: ${clamped}/${total}${isFrozen ? " (Beku Aman)" : ""}`}
      className={cn("inline-flex items-center gap-1.5 select-none", className)}
    >
      {Array.from({ length: total }).map((_, i) => {
        const active = i < clamped;
        const fill = active
          ? isFrozen
            ? "#B4E3FC"
            : "#F77979"
          : isNight
            ? "#2A415D"
            : "#E4ECF4";
        const stroke = active
          ? isFrozen
            ? "#52B3EC"
            : "#DA5353"
          : isNight
            ? "#446082"
            : "#C3D1E0";
        return (
          <svg
            key={i}
            viewBox="0 0 24 24"
            className="h-5 w-5 transition-transform duration-200 sm:h-5.5 sm:w-5.5"
            aria-hidden="true"
          >
            <path
              d="M12 20.4 C12 20.4 3.4 14.9 3.4 9.2 C3.4 6.1 5.8 4 8.6 4 C10.3 4 11.4 4.8 12 6 C12.6 4.8 13.7 4 15.4 4 C18.2 4 20.6 6.1 20.6 9.2 C20.6 14.9 12 20.4 12 20.4 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth="1.45"
              strokeLinejoin="round"
            />
            {active && (
              <path
                d="M7.1 7.6 C7.5 6.6 8.3 6.1 9.3 6"
                fill="none"
                stroke="#FCFEFF"
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity="0.72"
              />
            )}
          </svg>
        );
      })}
    </div>
  );
}
