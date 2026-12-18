"use client";

import { motion, type PanInfo } from "motion/react";
import { Archive, ArchiveRestore } from "lucide-react";
import { cn } from "@/lib/utils";

interface SwipeRowProps {
  children: React.ReactNode;
  onSwipeAction: () => void;
  isArchived?: boolean;
  className?: string;
}

export function SwipeRow({
  children,
  onSwipeAction,
  isArchived = false,
  className = "",
}: SwipeRowProps) {
  function handleDragEnd(
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) {
    if (info.offset.x < -75 || info.velocity.x < -450) {
      onSwipeAction();
    }
  }

  return (
    <div className={cn("relative overflow-hidden rounded-2xl", className)}>
      {/* Revealed Archive Layer behind row */}
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-0 flex items-center justify-end rounded-2xl border-2 border-stage-950/75 px-5 font-mono text-xs font-black",
          isArchived
            ? "bg-mint text-stage-950"
            : "bg-peach text-stage-950"
        )}
      >
        <span className="inline-flex items-center gap-1.5">
          {isArchived ? (
            <>
              <ArchiveRestore className="h-4 w-4" />
              <span>Pulihkan</span>
            </>
          ) : (
            <>
              <Archive className="h-4 w-4" />
              <span>Arsipkan</span>
            </>
          )}
        </span>
      </div>

      {/* Draggable Foreground */}
      <motion.div
        drag="x"
        dragConstraints={{ left: -110, right: 0 }}
        dragElastic={0.15}
        dragSnapToOrigin
        onDragEnd={handleDragEnd}
        className="relative z-10 touch-pan-y"
      >
        {children}
      </motion.div>
    </div>
  );
}
