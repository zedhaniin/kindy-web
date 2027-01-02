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

  if (id === "bucket_hat") {
    return (
      <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
        <path
          d="M 11 22 L 13.5 11.5 C 14 9.8 16.5 9 20 9 C 23.5 9 26 9.8 26.5 11.5 L 29 22 Z"
          fill="#C6E8F8"
          stroke="#88BFE0"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M 5 26 C 6 21.5 12.5 20 20 20 C 27.5 20 34 21.5 35 26 C 35.5 28.5 29 30 20 30 C 11 30 4.5 28.5 5 26 Z"
          fill="#EBF6FD"
          stroke="#88BFE0"
          strokeWidth="1.2"
        />
        <path
          d="M 12 21 Q 20 22.6 28 21"
          fill="none"
          stroke="#88BFE0"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <circle cx="20" cy="15.5" r="2.2" fill="#FCFEFF" />
        <circle cx="17.8" cy="16.2" r="1.6" fill="#FCFEFF" />
        <circle cx="22.2" cy="16.2" r="1.6" fill="#FCFEFF" />
      </svg>
    );
  }

  if (id === "halo_cloud") {
    return (
      <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
        <path
          d="M 11 25 C 7.8 25 6 22.8 6.5 20 C 7 17.6 9.2 16.2 11.5 16.4 C 12.5 12.6 16 10.5 20 11 C 23.6 11.4 26 13.5 26.8 16.3 C 29.8 16.2 33 18 33.4 20.8 C 33.8 23.5 31.4 25 28.6 25 Z"
          fill="#FFFDF5"
          stroke="#D7E2EE"
          strokeWidth="1.3"
        />
        <circle cx="14" cy="30" r="1.7" fill="#FEE88C" />
        <circle cx="25.5" cy="29.5" r="1.5" fill="#8CCBF0" />
      </svg>
    );
  }

  if (id === "star_shades") {
    return (
      <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
        <path
          d="M 12.5 13 L 14.3 17.5 L 19 17.8 L 15.3 20.8 L 16.5 25.4 L 12.5 22.8 L 8.5 25.4 L 9.7 20.8 L 6 17.8 L 10.7 17.5 Z"
          fill="#FEE88C"
          stroke="#D4AE3C"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M 27.5 13 L 29.3 17.5 L 34 17.8 L 30.3 20.8 L 31.5 25.4 L 27.5 22.8 L 23.5 25.4 L 24.7 20.8 L 21 17.8 L 25.7 17.5 Z"
          fill="#FEE88C"
          stroke="#D4AE3C"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M 18 19 Q 20 17.6 22 19"
          fill="none"
          stroke="#D4AE3C"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (id === "heart_stickers") {
    return (
      <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
        <path
          d="M 14.5 26 C 9.5 22 8 18.5 9.6 15.8 C 11 13.6 13.6 14 14.5 16.2 C 15.4 14 18 13.6 19.4 15.8 C 21 18.5 19.5 22 14.5 26 Z"
          fill="#F5A9B8"
          stroke="#DB7E91"
          strokeWidth="1.2"
        />
        <path
          d="M 27.5 28 C 24 25.3 23 23 24.1 21.1 C 25.1 19.6 26.9 19.9 27.5 21.4 C 28.1 19.9 29.9 19.6 30.9 21.1 C 32 23 31 25.3 27.5 28 Z"
          fill="#FEE88C"
          stroke="#D9B443"
          strokeWidth="1.1"
        />
      </svg>
    );
  }

  if (id === "tuxedo") {
    return (
      <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
        <path
          d="M 9 11 L 15 8 L 20 19 L 25 8 L 31 11 L 32 32 L 8 32 Z"
          fill="#1B314A"
          stroke="#0F2033"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <polygon points="15,8 25,8 20,22" fill="#FCFEFF" />
        <polygon points="16.5,11 20,12.5 16.5,14" fill="#0F2033" />
        <polygon points="23.5,11 20,12.5 23.5,14" fill="#0F2033" />
        <circle cx="20" cy="24.5" r="1.2" fill="#FEE88C" />
        <circle cx="20" cy="28.5" r="1.2" fill="#FEE88C" />
      </svg>
    );
  }

  if (id === "dress") {
    return (
      <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
        <path
          d="M 14 9 L 26 9 L 25 18 L 33 32 C 28 33.5 12 33.5 7 32 L 15 18 Z"
          fill="#F9CAD6"
          stroke="#DF9CAE"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M 15 18 Q 20 20 25 18"
          fill="none"
          stroke="#FEE88C"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="20" cy="19" r="2.2" fill="#FEE88C" />
      </svg>
    );
  }

  if (id === "soccer_jersey") {
    return (
      <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
        <path
          d="M 13 8 L 27 8 L 35 14 L 31.5 21 L 28.5 19 L 28.5 32 L 11.5 32 L 11.5 19 L 8.5 21 L 5 14 Z"
          fill="#FCFEFF"
          stroke="#B5C9DC"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <rect x="17.5" y="10" width="5" height="21.5" fill="#77C3F2" />
        <rect x="12" y="12.5" width="3.2" height="19" fill="#77C3F2" />
        <rect x="24.8" y="12.5" width="3.2" height="19" fill="#77C3F2" />
        <path
          d="M 16 8 L 20 12.2 L 24 8"
          fill="none"
          stroke="#172B47"
          strokeWidth="2.1"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <line
          x1="7.5"
          y1="12.4"
          x2="13.2"
          y2="8.8"
          stroke="#172B47"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <line
          x1="32.5"
          y1="12.4"
          x2="26.8"
          y2="8.8"
          stroke="#172B47"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="15.8" cy="16" r="1.4" fill="#172B47" />
        <rect x="18.7" y="14.5" width="2.6" height="3.4" rx="1" fill="#E3BC4B" />
        <rect
          x="23"
          y="14.8"
          width="2.5"
          height="3"
          rx="0.8"
          fill="#172B47"
          stroke="#E3BC4B"
          strokeWidth="0.7"
        />
      </svg>
    );
  }

  if (id === "basketball_jersey") {
    return (
      <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
        <path
          d="M 12 8 L 16 8 L 20 14 L 24 8 L 28 8 L 30 16 L 29.5 32 L 10.5 32 L 10 16 Z"
          fill="#D92638"
          stroke="#A81827"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        <path
          d="M 15.5 8.5 L 20 14.5 L 24.5 8.5"
          fill="none"
          stroke="#FFD22B"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <rect x="10.5" y="17" width="2.3" height="14.5" fill="#FFD22B" />
        <rect x="27.2" y="17" width="2.3" height="14.5" fill="#FFD22B" />
        <text
          x="20"
          y="27"
          textAnchor="middle"
          fill="#FCFEFF"
          fontSize="11.5"
          fontWeight="800"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          2
        </text>
      </svg>
    );
  }

  if (id === "mini_plush") {
    return (
      <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
        <circle
          cx="13.5"
          cy="12"
          r="4"
          fill="#FFF7E4"
          stroke="#DEC9A4"
          strokeWidth="1.2"
        />
        <circle
          cx="26.5"
          cy="12"
          r="4"
          fill="#FFF7E4"
          stroke="#DEC9A4"
          strokeWidth="1.2"
        />
        <ellipse
          cx="20"
          cy="22"
          rx="10.5"
          ry="10"
          fill="#FFF9EC"
          stroke="#DEC9A4"
          strokeWidth="1.2"
        />
        <circle cx="16.5" cy="20.5" r="1.4" fill="#0F2033" />
        <circle cx="23.5" cy="20.5" r="1.4" fill="#0F2033" />
        <ellipse cx="14" cy="23" rx="1.8" ry="1" fill="#F4B2B8" opacity="0.7" />
        <ellipse cx="26" cy="23" rx="1.8" ry="1" fill="#F4B2B8" opacity="0.7" />
        <path
          d="M 18.2 23.2 Q 20 24.8 21.8 23.2"
          fill="none"
          stroke="#0F2033"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (id === "star_wand") {
    return (
      <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
        <line
          x1="10"
          y1="31"
          x2="23"
          y2="18"
          stroke="#D9BA95"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M 25 8.5 L 27.3 13.6 L 32.8 14.1 L 28.6 17.7 L 29.8 23.1 L 25 20.3 L 20.2 23.1 L 21.4 17.7 L 17.2 14.1 L 22.7 13.6 Z"
          fill="#FEE88C"
          stroke="#DAB444"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M 19 22 Q 16 27 18.5 31"
          fill="none"
          stroke="#8CCBF0"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (id === "journal_book") {
    return (
      <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
        <rect
          x="10"
          y="8"
          width="20"
          height="24"
          rx="3.5"
          fill="#8CCBF0"
          stroke="#5E9FC8"
          strokeWidth="1.3"
        />
        <rect x="10" y="8" width="4.5" height="24" rx="2" fill="#6BB3DE" />
        <line
          x1="29.5"
          y1="11"
          x2="29.5"
          y2="29"
          stroke="#FFFDF6"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M 22 15 Q 22 18.5 25.5 18.5 Q 22 18.5 22 22 Q 22 18.5 18.5 18.5 Q 22 18.5 22 15 Z"
          fill="#FEE88C"
        />
        <path d="M 17 32 L 17 36 L 19 34.4 L 21 36 L 21 32 Z" fill="#F4B2A6" />
      </svg>
    );
  }

  if (id === "clover_umbrella") {
    return (
      <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
        <path
          d="M 20 18 L 20 30 C 20 32.5 23.5 32.5 23.5 30"
          fill="none"
          stroke="#C79F7A"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M 7 20 C 7 11.5 13 8 20 8 C 27 8 33 11.5 33 20 C 29.5 18.2 26.5 18.5 24 20 C 21.5 18.2 18.5 18.2 16 20 C 13.5 18.5 10.5 18.2 7 20 Z"
          fill="#C6E8D6"
          stroke="#7EB998"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <line
          x1="20"
          y1="8.5"
          x2="20"
          y2="18.5"
          stroke="#8CC4A5"
          strokeWidth="1.2"
        />
      </svg>
    );
  }

  if (id === "lollipop") {
    return (
      <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
        <line
          x1="20"
          y1="24"
          x2="20"
          y2="35"
          stroke="#DDE6EF"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <circle
          cx="20"
          cy="15.5"
          r="9.5"
          fill="#F8A8BC"
          stroke="#DE7E97"
          strokeWidth="1.2"
        />
        <path
          d="M 20 15.5 C 20 13 23 13 23 15.5 C 23 19 17 19.5 16.5 15.5 C 16 11 24 10 26 14.5"
          fill="none"
          stroke="#FFF7E2"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (id === "ice_cream") {
    return (
      <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
        <polygon
          points="13,20 27,20 20,35"
          fill="#E8BE7D"
          stroke="#C79855"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <circle
          cx="16.5"
          cy="16.5"
          r="5.5"
          fill="#C6E8D6"
          stroke="#90C6A9"
          strokeWidth="1"
        />
        <circle
          cx="23.5"
          cy="16.5"
          r="5.5"
          fill="#FFF7DF"
          stroke="#DEC98B"
          strokeWidth="1"
        />
        <circle
          cx="20"
          cy="12"
          r="5.8"
          fill="#F9B8C8"
          stroke="#DE8EA2"
          strokeWidth="1.1"
        />
        <circle cx="18.5" cy="10.8" r="0.9" fill="#FEE88C" />
        <circle cx="21.8" cy="12.2" r="0.9" fill="#8CCBF0" />
      </svg>
    );
  }

  if (id === "glow_lantern") {
    return (
      <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
        <path
          d="M 16 11 C 16 7.5 24 7.5 24 11"
          fill="none"
          stroke="#6E8BA7"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <rect x="13" y="11" width="14" height="3.2" rx="1.6" fill="#5D7B98" />
        <rect
          x="12"
          y="14"
          width="16"
          height="16"
          rx="6"
          fill="#FFF4C2"
          stroke="#DFBD5B"
          strokeWidth="1.3"
        />
        <circle cx="20" cy="22" r="4.2" fill="#FEE88C" />
        <rect x="13.5" y="29.5" width="13" height="3" rx="1.5" fill="#5D7B98" />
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
