import { cn } from "@/lib/utils";

export function AccessorySvg({
  id,
  className,
}: {
  id: string;
  className?: string;
}) {
  if (id === "sparkle_clip") {
    return (
      <svg
        viewBox="0 0 44 44"
        className={cn("drop-shadow-[0_2px_0_#0F2033]", className ?? "h-9 w-9")}
      >
        <path
          d="M22 4 L26 16 L38 20 L26 24 L22 36 L18 24 L6 20 L18 16 Z"
          fill="#FEE88C"
          stroke="#0F2033"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <circle cx="22" cy="20" r="3" fill="#0F2033" />
      </svg>
    );
  }
  if (id === "cozy_scarf") {
    return (
      <svg
        viewBox="0 0 110 44"
        className={cn("drop-shadow-[0_2px_0_#0F2033]", className ?? "h-10 w-24")}
      >
        <path
          d="M12 12 C32 24, 78 24, 98 12 C102 18, 98 26, 86 28 C64 32, 34 32, 16 26 Z"
          fill="#FED6B8"
          stroke="#0F2033"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M66 24 L78 22 L84 40 L70 39 Z"
          fill="#F6C6C6"
          stroke="#0F2033"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (id === "round_glasses") {
    return (
      <svg
        viewBox="0 0 110 38"
        className={cn("drop-shadow-[0_2px_0_#0F2033]", className ?? "h-8 w-24")}
      >
        <circle
          cx="32"
          cy="19"
          r="13"
          fill="#AEE2FA"
          fillOpacity="0.48"
          stroke="#0F2033"
          strokeWidth="3.5"
        />
        <circle
          cx="78"
          cy="19"
          r="13"
          fill="#AEE2FA"
          fillOpacity="0.48"
          stroke="#0F2033"
          strokeWidth="3.5"
        />
        <path
          d="M45 19 C51 15, 59 15, 65 19"
          stroke="#0F2033"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (id === "headphones") {
    return (
      <svg
        viewBox="0 0 130 68"
        className={cn("drop-shadow-[0_2px_0_#0F2033]", className ?? "h-16 w-32")}
      >
        <path
          d="M22 48 C22 14, 108 14, 108 48"
          fill="none"
          stroke="#0F2033"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <rect
          x="9"
          y="36"
          width="19"
          height="26"
          rx="9"
          fill="#FEE88C"
          stroke="#0F2033"
          strokeWidth="3"
        />
        <rect
          x="102"
          y="36"
          width="19"
          height="26"
          rx="9"
          fill="#FEE88C"
          stroke="#0F2033"
          strokeWidth="3"
        />
      </svg>
    );
  }
  if (id === "star_badge") {
    return (
      <svg
        viewBox="0 0 46 46"
        className={cn("drop-shadow-[0_2px_0_#0F2033]", className ?? "h-9 w-9")}
      >
        <circle
          cx="23"
          cy="23"
          r="17"
          fill="#C6E8D6"
          stroke="#0F2033"
          strokeWidth="3"
        />
        <path
          d="M23 11 L26.5 18.5 L34.5 19.6 L28.6 25.2 L30 33 L23 29.2 L16 33 L17.4 25.2 L11.5 19.6 L19.5 18.5 Z"
          fill="#FEE88C"
          stroke="#0F2033"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  // sun_hat
  return (
    <svg
      viewBox="0 0 120 56"
      className={cn("drop-shadow-[0_2px_0_#0F2033]", className ?? "h-12 w-28")}
    >
      <path
        d="M32 36 C34 10, 86 10, 88 36 Z"
        fill="#FEE88C"
        stroke="#0F2033"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M10 38 C32 48, 88 48, 110 38 C98 31, 22 31, 10 38 Z"
        fill="#FED6B8"
        stroke="#0F2033"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M33 32 Q60 36 87 32" stroke="#006BA0" strokeWidth="4" />
    </svg>
  );
}

/** Calibrated percentage anchors matching public/mascot/monster/*.webp silhouette */
export const HEAD_OFFSET_CLASS: Record<string, string> = {
  sparkle_clip: "top-[10%] right-[24%]",
  round_glasses: "top-[30%] left-[47%] -translate-x-1/2",
  headphones: "top-[6%] left-[47%] -translate-x-1/2",
  sun_hat: "-top-[6%] left-[47%] -translate-x-1/2",
};

export const NECK_OFFSET_CLASS: Record<string, string> = {
  cozy_scarf: "top-[47%] left-[47%] -translate-x-1/2",
  star_badge: "top-[52%] right-[26%]",
};
