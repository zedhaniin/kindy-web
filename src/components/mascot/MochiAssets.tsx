import type { MoodType } from "@/db/schema";

export function MochiMascotWaving({
  className = "w-56 h-44",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 320 260"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Mochi Cloud Mascot waving"
    >
      <path
        d="M56 58L60 68L70 72L60 76L56 86L52 76L42 72L52 68L56 58Z"
        fill="#FFE853"
        stroke="#1E2030"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M264 46L267 54L275 57L267 60L264 68L261 60L253 57L261 54L264 46Z"
        fill="#FFE853"
        stroke="#1E2030"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle
        cx="248"
        cy="112"
        r="5"
        fill="#FFE853"
        stroke="#1E2030"
        strokeWidth="2"
      />
      <circle
        cx="72"
        cy="126"
        r="4"
        fill="#FFE853"
        stroke="#1E2030"
        strokeWidth="2"
      />
      <rect
        x="122"
        y="196"
        width="22"
        height="28"
        rx="11"
        fill="#FFFDF9"
        stroke="#1E2030"
        strokeWidth="4"
      />
      <rect
        x="176"
        y="196"
        width="22"
        height="28"
        rx="11"
        fill="#FFFDF9"
        stroke="#1E2030"
        strokeWidth="4"
      />
      <path
        d="M74 146C58 148 52 162 60 172C67 180 80 174 86 164"
        fill="#FFFDF9"
        stroke="#1E2030"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M244 134C260 116 274 106 266 96C258 86 244 96 234 114"
        fill="#FFFDF9"
        stroke="#1E2030"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M276 88C281 92 283 98 282 104"
        stroke="#1E2030"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M96 202C70 202 54 182 58 158C44 148 44 122 62 110C62 84 86 64 114 68C128 46 168 42 188 64C214 58 242 74 244 102C264 112 268 142 252 160C258 184 240 202 214 202H96Z"
        fill="#FFFDF9"
        stroke="#1E2030"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <circle cx="132" cy="134" r="7.5" fill="#1E2030" />
      <circle cx="188" cy="134" r="7.5" fill="#1E2030" />
      <circle cx="134.5" cy="131" r="2.2" fill="#FFFDF9" />
      <circle cx="190.5" cy="131" r="2.2" fill="#FFFDF9" />
      <ellipse cx="110" cy="148" rx="10" ry="6" fill="#FF5C97" />
      <ellipse cx="210" cy="148" rx="10" ry="6" fill="#FF5C97" />
      <path
        d="M149 147C154 155 166 155 171 147"
        stroke="#1E2030"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MochiPetIllustration({
  state,
  className = "w-36 h-28",
}: {
  state: "happy" | "hungry" | "sleepy";
  className?: string;
}) {
  if (state === "hungry") {
    return (
      <svg
        viewBox="0 0 180 150"
        className={className}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Mochi Cloud Minta Camilan"
      >
        <rect
          x="64"
          y="114"
          width="16"
          height="20"
          rx="8"
          fill="#FFFDF9"
          stroke="#1E2030"
          strokeWidth="3.5"
        />
        <rect
          x="100"
          y="114"
          width="16"
          height="20"
          rx="8"
          fill="#FFFDF9"
          stroke="#1E2030"
          strokeWidth="3.5"
        />
        <path
          d="M50 118C34 118 24 106 27 91C18 85 18 68 30 61C31 44 46 31 64 34C74 20 100 18 113 32C130 28 148 39 149 57C162 64 164 83 154 95C157 109 145 118 128 118H50Z"
          fill="#FFFDF9"
          stroke="#1E2030"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <circle cx="71" cy="74" r="7" fill="#1E2030" />
        <circle cx="109" cy="74" r="7" fill="#1E2030" />
        <circle cx="73.5" cy="71" r="2.5" fill="#FFFDF9" />
        <circle cx="111.5" cy="71" r="2.5" fill="#FFFDF9" />
        <ellipse cx="56" cy="85" rx="7" ry="4" fill="#FF5C97" />
        <ellipse cx="124" cy="85" rx="7" ry="4" fill="#FF5C97" />
        <ellipse
          cx="90"
          cy="87"
          rx="5"
          ry="4"
          fill="#FF5C97"
          stroke="#1E2030"
          strokeWidth="2.5"
        />
        <circle
          cx="152"
          cy="40"
          r="11"
          fill="#FFE853"
          stroke="#1E2030"
          strokeWidth="2.5"
        />
        <circle cx="149" cy="37" r="1.8" fill="#1E2030" />
        <circle cx="156" cy="41" r="1.8" fill="#1E2030" />
        <circle cx="150" cy="44" r="1.5" fill="#1E2030" />
      </svg>
    );
  }

  if (state === "sleepy") {
    return (
      <svg
        viewBox="0 0 180 150"
        className={className}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Mochi Cloud Istirahat"
      >
        <path
          d="M132 30H144L132 42H144"
          stroke="#1E2030"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M148 18H157L148 27H157"
          stroke="#1E2030"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M46 122C30 122 20 111 23 96C15 89 17 72 30 66C32 50 48 39 66 43C76 30 102 29 114 42C131 39 148 50 148 67C161 73 163 92 153 103C155 115 144 122 128 122H46Z"
          fill="#FFFDF9"
          stroke="#1E2030"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M62 79C65 85 73 85 76 79"
          stroke="#1E2030"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M104 79C107 85 115 85 118 79"
          stroke="#1E2030"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <ellipse cx="56" cy="89" rx="7" ry="4" fill="#FF5C97" opacity="0.75" />
        <ellipse cx="124" cy="89" rx="7" ry="4" fill="#FF5C97" opacity="0.75" />
        <circle cx="90" cy="91" r="3.5" fill="#1E2030" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 180 150"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Mochi Cloud Kenyang & Senang"
    >
      <path
        d="M36 32L39 40L47 43L39 46L36 54L33 46L25 43L33 40L36 32Z"
        fill="#FFE853"
        stroke="#1E2030"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M148 28L150.5 34.5L157 37L150.5 39.5L148 46L145.5 39.5L139 37L145.5 34.5L148 28Z"
        fill="#FFE853"
        stroke="#1E2030"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect
        x="64"
        y="114"
        width="16"
        height="20"
        rx="8"
        fill="#FFFDF9"
        stroke="#1E2030"
        strokeWidth="3.5"
      />
      <rect
        x="100"
        y="114"
        width="16"
        height="20"
        rx="8"
        fill="#FFFDF9"
        stroke="#1E2030"
        strokeWidth="3.5"
      />
      <path
        d="M50 118C34 118 24 106 27 91C18 85 18 68 30 61C31 44 46 31 64 34C74 20 100 18 113 32C130 28 148 39 149 57C162 64 164 83 154 95C157 109 145 118 128 118H50Z"
        fill="#FFFDF9"
        stroke="#1E2030"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d="M55 101C70 107 110 107 125 101C128 105 127 112 122 114C108 119 72 119 58 114C53 112 52 105 55 101Z"
        fill="#FF5C97"
        stroke="#1E2030"
        strokeWidth="2.5"
      />
      <path
        d="M62 74C64.5 67 73.5 67 76 74"
        stroke="#1E2030"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M104 74C106.5 67 115.5 67 118 74"
        stroke="#1E2030"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <ellipse cx="56" cy="83" rx="7" ry="4" fill="#FF5C97" />
      <ellipse cx="124" cy="83" rx="7" ry="4" fill="#FF5C97" />
      <path
        d="M82 82C86 89 94 89 98 82"
        stroke="#1E2030"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MochiEmotionSticker({
  mood,
  className = "w-14 h-14",
}: {
  mood: MoodType | string;
  className?: string;
}) {
  if (mood === "calm") {
    return (
      <svg
        viewBox="0 0 180 160"
        className={className}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Mochi Calm"
      >
        <path
          d="M36 42V26L48 23V39"
          stroke="#1E2030"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle
          cx="33"
          cy="42"
          r="3.5"
          fill="#3FD9FF"
          stroke="#1E2030"
          strokeWidth="2"
        />
        <circle
          cx="45"
          cy="39"
          r="3.5"
          fill="#3FD9FF"
          stroke="#1E2030"
          strokeWidth="2"
        />
        <rect
          x="64"
          y="114"
          width="16"
          height="20"
          rx="8"
          fill="#FFFDF9"
          stroke="#1E2030"
          strokeWidth="2.5"
        />
        <rect
          x="100"
          y="114"
          width="16"
          height="20"
          rx="8"
          fill="#FFFDF9"
          stroke="#1E2030"
          strokeWidth="2.5"
        />
        <path
          d="M52 120C35 120 24 107 28 92C19 85 20 67 33 60C35 43 51 32 68 35C79 22 103 22 114 35C131 32 147 43 149 60C162 67 163 85 154 92C158 107 147 120 130 120H52Z"
          fill="#FFFDF9"
          stroke="#1E2030"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M32 76C32 34 60 18 90 18C120 18 148 34 148 76"
          stroke="#3FD9FF"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          d="M32 76C32 34 60 18 90 18C120 18 148 34 148 76"
          stroke="#1E2030"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <rect
          x="20"
          y="64"
          width="16"
          height="28"
          rx="8"
          fill="#3FD9FF"
          stroke="#1E2030"
          strokeWidth="2.5"
        />
        <rect
          x="144"
          y="64"
          width="16"
          height="28"
          rx="8"
          fill="#3FD9FF"
          stroke="#1E2030"
          strokeWidth="2.5"
        />
        <path
          d="M62 78C65 83 73 83 76 78"
          stroke="#1E2030"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M104 78C107 83 115 83 118 78"
          stroke="#1E2030"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <ellipse cx="56" cy="88" rx="6" ry="3.5" fill="#FF5C97" />
        <ellipse cx="124" cy="88" rx="6" ry="3.5" fill="#FF5C97" />
        <path
          d="M84 87C87 91 93 91 96 87"
          stroke="#1E2030"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (mood === "tired") {
    return (
      <svg
        viewBox="0 0 180 160"
        className={className}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Mochi Tired"
      >
        <path
          d="M84 80C81 74 87 70 84 64"
          stroke="#5B6075"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M96 80C93 74 99 70 96 64"
          stroke="#5B6075"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <ellipse
          cx="64"
          cy="126"
          rx="12"
          ry="8"
          fill="#FFFDF9"
          stroke="#1E2030"
          strokeWidth="2.5"
        />
        <ellipse
          cx="116"
          cy="126"
          rx="12"
          ry="8"
          fill="#FFFDF9"
          stroke="#1E2030"
          strokeWidth="2.5"
        />
        <path
          d="M52 124C35 124 24 111 28 96C19 89 20 71 33 64C35 47 51 36 68 39C79 26 103 26 114 39C131 36 147 47 149 64C162 71 163 89 154 96C158 111 147 124 130 124H52Z"
          fill="#FFFDF9"
          stroke="#1E2030"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <line
          x1="60"
          y1="68"
          x2="76"
          y2="68"
          stroke="#1E2030"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path d="M62 68C62 73 74 73 74 68" fill="#1E2030" />
        <line
          x1="104"
          y1="68"
          x2="120"
          y2="68"
          stroke="#1E2030"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path d="M106 68C106 73 118 73 118 68" fill="#1E2030" />
        <ellipse cx="56" cy="79" rx="6" ry="3.5" fill="#FF5C97" />
        <ellipse cx="124" cy="79" rx="6" ry="3.5" fill="#FF5C97" />
        <rect
          x="74"
          y="88"
          width="32"
          height="28"
          rx="6"
          fill="#38EBA7"
          stroke="#1E2030"
          strokeWidth="2.5"
        />
        <path
          d="M106 94H111C114 94 116 97 116 101C116 105 114 108 111 108H106"
          stroke="#1E2030"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <ellipse
          cx="69"
          cy="102"
          rx="8"
          ry="6"
          fill="#FFFDF9"
          stroke="#1E2030"
          strokeWidth="2.5"
        />
        <ellipse
          cx="111"
          cy="102"
          rx="8"
          ry="6"
          fill="#FFFDF9"
          stroke="#1E2030"
          strokeWidth="2.5"
        />
      </svg>
    );
  }

  if (mood === "sad") {
    return (
      <svg
        viewBox="0 0 180 160"
        className={className}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Mochi Sad"
      >
        <path
          d="M40 84C30 76 30 58 42 51C44 35 58 25 74 28C83 16 103 16 112 28C128 25 142 35 144 51C156 58 156 76 146 84"
          fill="#FFFDF9"
          stroke="#1E2030"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M36 78C56 88 124 88 144 78L152 126C153 133 147 138 140 138H40C33 138 27 133 28 126L36 78Z"
          fill="#60A5FA"
          stroke="#1E2030"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <circle cx="71" cy="58" r="6.5" fill="#1E2030" />
        <circle cx="109" cy="58" r="6.5" fill="#1E2030" />
        <circle cx="73" cy="55.5" r="2.2" fill="#FFFDF9" />
        <circle cx="111" cy="55.5" r="2.2" fill="#FFFDF9" />
        <path
          d="M62 67C62 67 59 73 62 75C65 77 66 72 62 67Z"
          fill="#60A5FA"
          stroke="#1E2030"
          strokeWidth="1.8"
        />
        <path
          d="M118 67C118 67 115 73 118 75C121 77 122 72 118 67Z"
          fill="#60A5FA"
          stroke="#1E2030"
          strokeWidth="1.8"
        />
        <path
          d="M84 72C87 69 93 69 96 72"
          stroke="#1E2030"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M114 96L134 86L138 106L118 112Z"
          fill="#FFFDF9"
          stroke="#1E2030"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (mood === "anxious") {
    return (
      <svg
        viewBox="0 0 180 160"
        className={className}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Mochi Anxious"
      >
        <circle
          cx="90"
          cy="82"
          r="64"
          stroke="#CBD5E1"
          strokeWidth="2"
          strokeDasharray="5 5"
        />
        <path
          d="M52 124C35 124 24 111 28 96C19 89 20 71 33 64C35 47 51 36 68 39C79 26 103 26 114 39C131 36 147 47 149 64C162 71 163 89 154 96C158 111 147 124 130 124H52Z"
          fill="#FFFDF9"
          stroke="#1E2030"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M126 42C126 42 121 50 126 53C131 55 132 49 126 42Z"
          fill="#60A5FA"
          stroke="#1E2030"
          strokeWidth="2"
        />
        <path
          d="M62 56L74 52"
          stroke="#1E2030"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <path
          d="M118 56L106 52"
          stroke="#1E2030"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <circle cx="71" cy="66" r="5.5" fill="#1E2030" />
        <circle cx="109" cy="66" r="5.5" fill="#1E2030" />
        <circle cx="72.5" cy="64" r="1.8" fill="#FFFDF9" />
        <circle cx="110.5" cy="64" r="1.8" fill="#FFFDF9" />
        <circle
          cx="90"
          cy="79"
          r="4"
          fill="#FF5C97"
          stroke="#1E2030"
          strokeWidth="2.2"
        />
        <ellipse
          cx="74"
          cy="116"
          rx="12"
          ry="12"
          fill="#FFFDF9"
          stroke="#1E2030"
          strokeWidth="2.5"
        />
        <ellipse
          cx="106"
          cy="116"
          rx="12"
          ry="12"
          fill="#FFFDF9"
          stroke="#1E2030"
          strokeWidth="2.5"
        />
      </svg>
    );
  }

  if (mood === "angry") {
    return (
      <svg
        viewBox="0 0 180 160"
        className={className}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Mochi Angry"
      >
        <path
          d="M84 22C78 22 75 17 78 13C80 9 86 9 89 12C92 8 99 9 101 13C104 17 100 22 95 22H84Z"
          fill="#FF5C97"
          stroke="#1E2030"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <rect
          x="64"
          y="114"
          width="16"
          height="20"
          rx="8"
          fill="#FFFDF9"
          stroke="#1E2030"
          strokeWidth="2.5"
        />
        <rect
          x="100"
          y="114"
          width="16"
          height="20"
          rx="8"
          fill="#FFFDF9"
          stroke="#1E2030"
          strokeWidth="2.5"
        />
        <path
          d="M52 120C35 120 24 107 28 92C19 85 20 67 33 60C35 43 51 32 68 35C79 22 103 22 114 35C131 32 147 43 149 60C162 67 163 85 154 92C158 107 147 120 130 120H52Z"
          fill="#FFFDF9"
          stroke="#1E2030"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M62 56L76 62"
          stroke="#1E2030"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M118 56L104 62"
          stroke="#1E2030"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <circle cx="71" cy="70" r="5" fill="#1E2030" />
        <circle cx="109" cy="70" r="5" fill="#1E2030" />
        <circle
          cx="55"
          cy="82"
          r="8.5"
          fill="#FF5C97"
          stroke="#1E2030"
          strokeWidth="2"
        />
        <circle
          cx="125"
          cy="82"
          r="8.5"
          fill="#FF5C97"
          stroke="#1E2030"
          strokeWidth="2"
        />
        <path
          d="M84 82C87 79 93 79 96 82"
          stroke="#1E2030"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // Default: Happy
  return (
    <svg
      viewBox="0 0 180 160"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Mochi Happy"
    >
      <path
        d="M32 34L35 42L43 45L35 48L32 56L29 48L21 45L29 42L32 34Z"
        fill="#FFE853"
        stroke="#1E2030"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M148 26L151 34L159 37L151 40L148 48L145 40L137 37L145 34L148 26Z"
        fill="#FFE853"
        stroke="#1E2030"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect
        x="64"
        y="106"
        width="15"
        height="20"
        rx="7.5"
        transform="rotate(14 64 106)"
        fill="#FFFDF9"
        stroke="#1E2030"
        strokeWidth="2.5"
      />
      <rect
        x="102"
        y="106"
        width="15"
        height="20"
        rx="7.5"
        transform="rotate(-14 102 106)"
        fill="#FFFDF9"
        stroke="#1E2030"
        strokeWidth="2.5"
      />
      <path
        d="M40 76C26 64 24 52 33 48C40 45 47 54 50 64"
        fill="#FFFDF9"
        stroke="#1E2030"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M140 76C154 64 156 52 147 48C140 45 133 54 130 64"
        fill="#FFFDF9"
        stroke="#1E2030"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M52 112C35 112 24 99 28 84C19 77 20 59 33 52C35 35 51 24 68 27C79 14 103 14 114 27C131 24 147 35 149 52C162 59 163 77 154 84C158 99 147 112 130 112H52Z"
        fill="#FFFDF9"
        stroke="#1E2030"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M61 68C64 60 73 60 76 68"
        stroke="#1E2030"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M104 68C107 60 116 60 119 68"
        stroke="#1E2030"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <ellipse cx="56" cy="78" rx="6.5" ry="4" fill="#FF5C97" />
      <ellipse cx="124" cy="78" rx="6.5" ry="4" fill="#FF5C97" />
      <path
        d="M77 75C81 87 99 87 103 75Z"
        fill="#FF5C97"
        stroke="#1E2030"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PetTreatIcon({
  item,
  className = "w-10 h-10",
}: {
  item: "milk" | "croissant" | "scarf";
  className?: string;
}) {
  if (item === "milk") {
    return (
      <svg
        viewBox="0 0 80 80"
        className={className}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M24 26L30 14H50L56 26H24Z"
          fill="#FF5C97"
          stroke="#1E2030"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <rect
          x="24"
          y="26"
          width="32"
          height="40"
          rx="4"
          fill="#FFFDF9"
          stroke="#1E2030"
          strokeWidth="2.5"
        />
        <rect
          x="24"
          y="38"
          width="32"
          height="18"
          fill="#FF5C97"
          stroke="#1E2030"
          strokeWidth="2.5"
        />
        <circle
          cx="40"
          cy="47"
          r="4"
          fill="#FFFDF9"
          stroke="#1E2030"
          strokeWidth="2"
        />
        <path
          d="M46 14L50 6L56 6"
          stroke="#1E2030"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (item === "croissant") {
    return (
      <svg
        viewBox="0 0 80 80"
        className={className}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M14 48C14 34 26 24 40 24C54 24 66 34 66 48C66 54 60 56 54 53C46 49 34 49 26 53C20 56 14 54 14 48Z"
          fill="#FFE853"
          stroke="#1E2030"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M31 26L28 51"
          stroke="#1E2030"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M49 26L52 51"
          stroke="#1E2030"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 80 80"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect
        x="16"
        y="20"
        width="48"
        height="16"
        rx="8"
        fill="#38EBA7"
        stroke="#1E2030"
        strokeWidth="2.5"
      />
      <path
        d="M44 36H58V60L51 56L44 60V36Z"
        fill="#38EBA7"
        stroke="#1E2030"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <line
        x1="26"
        y1="22"
        x2="26"
        y2="34"
        stroke="#1E2030"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <line
        x1="36"
        y1="22"
        x2="36"
        y2="34"
        stroke="#1E2030"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
