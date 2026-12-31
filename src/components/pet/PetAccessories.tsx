import { cn } from "@/lib/utils";

/**
 * Soft-matte 2.5D accessory icon renderer matching Kindy-Mascot_StreakPet-main.
 * Also supports fallback rendering for any legacy IDs if encountered.
 */
export function AccessorySvg({
  id,
  className,
}: {
  id: string;
  className?: string;
}) {
  const cls = cn("shrink-0", className ?? "h-9 w-9");

  if (id === "beanie") {
    return (
      <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
        <circle
          cx="20"
          cy="10"
          r="4.2"
          fill="#FFF7DF"
          stroke="#D5C7A6"
          strokeWidth="1"
        />
        <path
          d="M 8 26 C 8 16 13 11 20 11 C 27 11 32 16 32 26 Z"
          fill="#C6E8D6"
          stroke="#95C5AC"
          strokeWidth="1.2"
        />
        <rect
          x="6.5"
          y="24"
          width="27"
          height="7"
          rx="3.5"
          fill="#EFF7F2"
          stroke="#9ECDB4"
          strokeWidth="1.2"
        />
        <line
          x1="13"
          y1="24.5"
          x2="13"
          y2="30.5"
          stroke="#B6DBC7"
          strokeWidth="1.2"
        />
        <line
          x1="20"
          y1="24.5"
          x2="20"
          y2="30.5"
          stroke="#B6DBC7"
          strokeWidth="1.2"
        />
        <line
          x1="27"
          y1="24.5"
          x2="27"
          y2="30.5"
          stroke="#B6DBC7"
          strokeWidth="1.2"
        />
      </svg>
    );
  }

  if (id === "headphones") {
    return (
      <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
        <path
          d="M 9 23 C 9 12 14 8 20 8 C 26 8 31 12 31 23"
          fill="none"
          stroke="#5C7A96"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <rect
          x="5"
          y="20"
          width="7.5"
          height="12"
          rx="3.8"
          fill="#F8FAFC"
          stroke="#98C8E8"
          strokeWidth="1.4"
        />
        <rect
          x="27.5"
          y="20"
          width="7.5"
          height="12"
          rx="3.8"
          fill="#F8FAFC"
          stroke="#98C8E8"
          strokeWidth="1.4"
        />
        <rect x="11.5" y="21.5" width="2.4" height="9" rx="1.2" fill="#FEE88C" />
        <rect x="26.1" y="21.5" width="2.4" height="9" rx="1.2" fill="#FEE88C" />
      </svg>
    );
  }

  if (id === "beret" || id === "sun_hat") {
    return (
      <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
        <path
          d="M 19 13 Q 19 8 22 8"
          fill="none"
          stroke="#C98F6B"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M 6 24 C 5 16 13 11 22 12 C 30 13 35 19 33 25 C 30 29 10 29 6 24 Z"
          fill="#F5CBB0"
          stroke="#D7A180"
          strokeWidth="1.2"
        />
        <ellipse
          cx="16"
          cy="18"
          rx="5.5"
          ry="2.2"
          transform="rotate(-14 16 18)"
          fill="#FFF5EE"
          opacity="0.55"
        />
      </svg>
    );
  }

  if (id === "crown") {
    return (
      <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
        <path
          d="M 8 28 L 7 15 L 14.5 20.5 L 20 11 L 25.5 20.5 L 33 15 L 32 28 C 32 30 28 31 20 31 C 12 31 8 30 8 28 Z"
          fill="#FEE88C"
          stroke="#DCB84D"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <circle cx="20" cy="24.5" r="2.2" fill="#8CCBF0" />
      </svg>
    );
  }

  if (id === "sprout" || id === "sparkle_clip") {
    return (
      <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
        <path
          d="M 20 32 Q 20 22 20 17"
          fill="none"
          stroke="#6EAA88"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M 19 19 C 11 19 7 13 9 9 C 14 8 19 13 19 19 Z"
          fill="#A9DBBF"
          stroke="#79B493"
          strokeWidth="1.2"
        />
        <path
          d="M 21 18 C 29 18 33 11 30 8 C 25 7 21 12 21 18 Z"
          fill="#C6E8D6"
          stroke="#79B493"
          strokeWidth="1.2"
        />
      </svg>
    );
  }

  if (id === "glasses" || id === "round_glasses") {
    return (
      <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
        <circle
          cx="13"
          cy="21"
          r="6.5"
          fill="#E9F5FC"
          fillOpacity="0.55"
          stroke="#223B54"
          strokeWidth="2.2"
        />
        <circle
          cx="27"
          cy="21"
          r="6.5"
          fill="#E9F5FC"
          fillOpacity="0.55"
          stroke="#223B54"
          strokeWidth="2.2"
        />
        <path
          d="M 19.5 21 Q 20 19.5 20.5 21"
          fill="none"
          stroke="#223B54"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (id === "bandaid") {
    return (
      <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
        <g transform="rotate(-24 20 20)">
          <rect
            x="6"
            y="14"
            width="28"
            height="12"
            rx="6"
            fill="#FBE5CD"
            stroke="#DFBA95"
            strokeWidth="1.3"
          />
          <rect x="15" y="14.5" width="10" height="11" rx="2" fill="#FFF7EE" />
          <circle cx="11" cy="18.5" r="0.9" fill="#CFA47B" />
          <circle cx="11" cy="21.5" r="0.9" fill="#CFA47B" />
          <circle cx="29" cy="18.5" r="0.9" fill="#CFA47B" />
          <circle cx="29" cy="21.5" r="0.9" fill="#CFA47B" />
        </g>
      </svg>
    );
  }

  if (id === "scarf" || id === "cozy_scarf") {
    return (
      <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
        <path
          d="M 24 21 L 31 22 L 32 33 C 32 34.5 25 35 24 33 Z"
          fill="#F5DFC6"
          stroke="#D7B796"
          strokeWidth="1.2"
        />
        <rect
          x="6"
          y="13"
          width="28"
          height="10"
          rx="5"
          fill="#FFF5E8"
          stroke="#D7B796"
          strokeWidth="1.2"
        />
        <line
          x1="14"
          y1="14"
          x2="14"
          y2="22"
          stroke="#E4C6A6"
          strokeWidth="1.6"
        />
        <line
          x1="22"
          y1="14"
          x2="22"
          y2="22"
          stroke="#E4C6A6"
          strokeWidth="1.6"
        />
      </svg>
    );
  }

  if (id === "bowtie") {
    return (
      <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
        <path
          d="M 19 20 L 8 12.5 C 6.5 14 6.5 26 8 27.5 Z"
          fill="#F4B2A6"
          stroke="#D68C7F"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M 21 20 L 32 12.5 C 33.5 14 33.5 26 32 27.5 Z"
          fill="#F4B2A6"
          stroke="#D68C7F"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <rect
          x="16.5"
          y="16"
          width="7"
          height="8"
          rx="3.2"
          fill="#F9CBC2"
          stroke="#D68C7F"
          strokeWidth="1.2"
        />
      </svg>
    );
  }

  // star_necklace / star_badge
  return (
    <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
      <path
        d="M 8 12 Q 20 26 32 12"
        fill="none"
        stroke="#6B8EAE"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M 20 17 C 21.3 17 22.3 21.2 23.4 22.2 C 24.5 23.2 28.4 23 28.6 24.3 C 28.9 25.6 25.4 27.8 25.1 29.2 C 24.8 30.6 26.5 34 25.1 34.6 C 23.7 35.2 21.2 32.1 20 32.1 C 18.8 32.1 16.3 35.2 14.9 34.6 C 13.5 34 15.2 30.6 14.9 29.2 C 14.6 27.8 11.1 25.6 11.4 24.3 C 11.6 23 15.5 23.2 16.6 22.2 C 17.7 21.2 18.7 17 20 17 Z"
        fill="#FEE88C"
        stroke="#DCB74E"
        strokeWidth="1.1"
      />
    </svg>
  );
}
