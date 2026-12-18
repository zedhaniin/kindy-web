"use client";

import { useState } from "react";
import { motion } from "motion/react";
import type { AccentColor } from "@/db/schema";
import { ACCENT_SURFACE } from "@/lib/colors";
import { cn } from "@/lib/utils";

interface FolderProps {
  name: string;
  color: AccentColor;
  itemCount: number;
  onOpen: () => void;
  className?: string;
}

export function Folder({
  name,
  color,
  itemCount,
  onOpen,
  className = "",
}: FolderProps) {
  const [hovered, setHovered] = useState(false);
  const surface = ACCENT_SURFACE[color] ?? ACCENT_SURFACE.sunny;

  return (
    <button
      type="button"
      onClick={onOpen}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        "group relative flex w-full cursor-pointer flex-col items-start text-left focus:outline-none",
        className
      )}
    >
      {/* Folder Visual */}
      <div className="relative h-32 w-full pt-4">
        {/* Top Folder Tab */}
        <div
          className={cn(
            "absolute left-0 top-0 h-6 w-24 rounded-t-2xl border-2 border-b-0 border-stage-950/75",
            surface.bg
          )}
        />

        {/* Folder Back Plate */}
        <div
          className={cn(
            "relative h-full w-full rounded-b-3xl rounded-tr-3xl border-2 border-stage-950/75 shadow-[4px_4px_0px_rgba(30,32,48,0.15)]",
            surface.bg
          )}
        >
          {/* Peeking Paper Cards (React Bits Folder Fan Effect) */}
          <motion.div
            animate={
              hovered
                ? { y: -14, rotate: -6, x: -4 }
                : { y: -4, rotate: -2, x: 0 }
            }
            transition={{ type: "spring", stiffness: 320, damping: 20 }}
            className="absolute inset-x-4 top-2 h-14 rounded-xl border-2 border-stage-950/75 bg-sky"
          />
          <motion.div
            animate={
              hovered
                ? { y: -18, rotate: 5, x: 4 }
                : { y: -6, rotate: 2, x: 0 }
            }
            transition={{ type: "spring", stiffness: 320, damping: 20 }}
            className="absolute inset-x-4 top-2 h-14 rounded-xl border-2 border-stage-950/75 bg-sunny"
          />
          <motion.div
            animate={hovered ? { y: -22, scale: 1.02 } : { y: -8, scale: 1 }}
            transition={{ type: "spring", stiffness: 320, damping: 20 }}
            className="absolute inset-x-4 top-2 h-14 rounded-xl border-2 border-stage-950/75 bg-white"
          />

          {/* Front Flap */}
          <motion.div
            animate={
              hovered
                ? { skewX: -3, scaleY: 0.94 }
                : { skewX: 0, scaleY: 1 }
            }
            style={{ transformOrigin: "bottom" }}
            transition={{ type: "spring", stiffness: 300, damping: 22 }}
            className={cn(
              "absolute inset-x-0 bottom-0 top-5 flex flex-col justify-between rounded-2xl border-t-2 border-stage-950/75 p-4",
              surface.bg,
              surface.text
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-lg border border-stage-950/75 bg-white px-2 py-0.5 font-mono text-[10px] font-black text-stage-950">
                {itemCount} item
              </span>
            </div>
            <p className="truncate font-display text-base font-black">
              {name}
            </p>
          </motion.div>
        </div>
      </div>
    </button>
  );
}
