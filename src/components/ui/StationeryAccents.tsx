import { cn } from "@/lib/utils";

/**
 * Kraft masking-tape decorative tab for stationery cards and mood polaroids.
 */
export function TapeTab({
  tilt = -4,
  tone = "kraft",
  className,
}: {
  tilt?: number;
  tone?: "kraft" | "blue" | "gold";
  className?: string;
}) {
  const bg =
    tone === "blue"
      ? "rgba(140, 203, 240, 0.55)"
      : tone === "gold"
        ? "rgba(255, 216, 77, 0.55)"
        : "rgba(201, 157, 111, 0.52)";

  return (
    <span
      aria-hidden="true"
      style={{
        backgroundColor: bg,
        transform: `rotate(${tilt}deg)`,
      }}
      className={cn(
        "pointer-events-none inline-block h-4 w-14 rounded-[3px] border border-[#0F2033]/10 backdrop-blur-[1px] select-none",
        className
      )}
    />
  );
}

/**
 * Minimal notebook binder ring row for stationery note/journal headers.
 */
export function BinderRings({
  count = 5,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none flex items-center justify-center gap-6 sm:gap-9 select-none",
        className
      )}
    >
      {Array.from({ length: count }).map((_, idx) => (
        <span
          key={idx}
          className="relative flex flex-col items-center"
        >
          <span className="h-5 w-2.5 rounded-full border-2 border-[#B88B5E] bg-[#FAF6EE] shadow-[0_2px_0_rgba(142,102,61,0.3)]" />
          <span className="-mt-1.5 h-2 w-3 rounded-full bg-[#8E663D]/35" />
        </span>
      ))}
    </div>
  );
}

/**
 * Delicate concentric postmark stamp watermark for quiet paper/memory surfaces.
 */
export function PostmarkWatermark({
  label = "KINDY",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 88 88"
      className={cn(
        "pointer-events-none h-20 w-20 text-[#0F2033]/[0.07] select-none",
        className
      )}
    >
      <circle
        cx="44"
        cy="44"
        r="36"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeDasharray="5 4"
      />
      <circle
        cx="44"
        cy="44"
        r="25"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M8 40 Q26 35 44 40 T80 40 M8 49 Q26 44 44 49 T80 49"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <text
        x="44"
        y="46"
        textAnchor="middle"
        fill="currentColor"
        fontSize="10"
        fontWeight="800"
        letterSpacing="2"
      >
        {label.slice(0, 8)}
      </text>
    </svg>
  );
}
