"use client";

import type { ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
} from "motion/react";
import { Edit3, Pin, PinOff, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Interactive swipeable note row inspired by ReactBits SwipeRow.
 * Swipe left to reveal Pin & Delete actions; swipe right for quick Edit.
 * Also keeps explicit compact buttons for mouse & keyboard convenience.
 */
export function SwipeNoteRow({
  title,
  isPinned,
  onEdit,
  onTogglePin,
  onDelete,
  children,
  landingStyle = false,
  variant = "bold",
  className,
}: {
  title: string;
  isPinned: boolean;
  onEdit?: () => void;
  onTogglePin: () => void;
  onDelete: () => void;
  children: ReactNode;
  landingStyle?: boolean;
  variant?: "bold" | "soft";
  className?: string;
}) {
  const isSoft = variant === "soft";
  const shouldReduceMotion = useReducedMotion();
  const x = useMotionValue(0);

  const leftTrayOpacity = useTransform(x, [0, 32, 72], [0, 0.75, 1]);
  const rightTrayOpacity = useTransform(x, [-120, -40, 0], [1, 0.85, 0]);

  function resetRow() {
    x.set(0);
  }

  function handleDragEnd(
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) {
    if (shouldReduceMotion) {
      x.set(0);
      return;
    }

    if (info.offset.x > 54 || info.velocity.x > 300) {
      if (onEdit) {
        onEdit();
      } else {
        onTogglePin();
      }
      x.set(0);
      return;
    }

    if (info.offset.x < -56 || info.velocity.x < -300) {
      x.set(-116);
      return;
    }

    x.set(0);
  }

  return (
    <div
      className={cn(
        "relative overflow-hidden",
        isSoft
          ? "rounded-2xl border-2 border-[#DCE6F0] border-b-[4px] border-b-[#C4D4E4] bg-[#E4ECF4]"
          : landingStyle
            ? "rounded-2xl border-[1.5px] border-[#0F2033] bg-[#E4ECF4]"
            : "rounded-2xl border-2 border-[#0F2033] bg-[#E4ECF4] shadow-[0_3px_0_#0F2033]",
        className
      )}
    >
      {/* Left Swipe-Right Quick Action Indicator */}
      {onEdit && (
        <motion.div
          aria-hidden="true"
          style={{ opacity: leftTrayOpacity }}
          className="pointer-events-none absolute inset-y-0 left-0 flex w-24 items-center justify-start bg-[#C6E8F8] pl-4 text-[#0F2033]"
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-bold">
            <Edit3 className="h-4 w-4" />
            <span>Edit</span>
          </span>
        </motion.div>
      )}

      {/* Right Swipe-Left Revealed Action Tray (Pin + Delete) */}
      <motion.div
        style={{ opacity: rightTrayOpacity }}
        className="absolute inset-y-0 right-0 flex w-[116px] items-stretch"
      >
        <button
          type="button"
          onClick={() => {
            onTogglePin();
            resetRow();
          }}
          aria-label={isPinned ? `Lepas sematan ${title}` : `Sematkan ${title}`}
          className="flex flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 bg-[#E4F5FE] text-[10px] font-bold text-[#004E75] transition-colors hover:brightness-95"
        >
          {isPinned ? (
            <PinOff aria-hidden="true" className="h-4 w-4" />
          ) : (
            <Pin aria-hidden="true" className="h-4 w-4" />
          )}
          <span>{isPinned ? "Lepas" : "Semat"}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            resetRow();
            onDelete();
          }}
          aria-label={`Hapus ${title}`}
          className="flex flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 bg-[#F6C6C6] text-[10px] font-bold text-[#942929] transition-colors hover:brightness-95"
        >
          <Trash2 aria-hidden="true" className="h-4 w-4" />
          <span>Hapus</span>
        </button>
      </motion.div>

      {/* Draggable Foreground Row */}
      <motion.div
        drag={shouldReduceMotion ? false : "x"}
        dragDirectionLock
        dragConstraints={{ left: -124, right: onEdit ? 80 : 12 }}
        dragElastic={0.14}
        style={{ x }}
        onDragEnd={handleDragEnd}
        transition={{ type: "spring", stiffness: 360, damping: 32 }}
        className={cn(
          "relative z-10 touch-pan-y select-none cursor-grab active:cursor-grabbing",
          isSoft
            ? "bg-[#FCFEFF] p-4 text-[#0F2033]"
            : landingStyle
              ? "bg-[#F8FAFC] px-3.5 py-2.5 text-[#0F2033]"
              : "bg-bg-surface p-4 text-text-primary"
        )}
      >
        {children}
      </motion.div>
    </div>
  );
}
