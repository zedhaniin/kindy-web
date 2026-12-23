"use client";

import Image from "next/image";
import type { MoodType } from "@/db/schema";

export type MascotPose = "hero" | "wave" | "peek" | "comfort" | "celebrate";
export type MascotPetId = "monster";

export interface MascotProps {
  pose?: MascotPose;
  pet?: MascotPetId | string;
  mood?: MoodType;
  size?: number;
  float?: boolean;
  priority?: boolean;
  className?: string;
  alt?: string;
}

/**
 * Transparent static mascot renderer ready for Post-MVP pet expansion via `pet` prop.
 */
export function Mascot({
  pose = "wave",
  pet = "monster",
  size = 160,
  float = false,
  priority = false,
  className = "",
  alt = "Maskot Kindy Friendly Little Monster",
}: MascotProps) {
  const safePet = pet === "monster" ? "monster" : "monster";
  const src = `/mascot/${safePet}/${pose}.webp`;

  return (
    <div
      style={{ width: size, height: pose === "peek" ? Math.round(size * 0.75) : size }}
      className={`relative inline-flex shrink-0 items-center justify-center select-none ${
        float ? "animate-kindy-float" : ""
      } ${className}`}
    >
      <Image
        src={src}
        alt={alt}
        width={size}
        height={pose === "peek" ? Math.round(size * 0.75) : size}
        priority={priority}
        className="h-full w-full object-contain drop-shadow-[0_8px_16px_rgba(15,32,51,0.12)]"
      />
    </div>
  );
}
