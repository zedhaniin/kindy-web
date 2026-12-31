"use client";

import { useEffect, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface KindyModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  children: ReactNode;
}

/**
 * Tactile Pop-up Modal matching Kindy v4.1 (no pure #FFFFFF / #000000).
 * Handles Escape key, backdrop click, and accessible dialog semantics.
 */
export function KindyModal({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = "max-w-lg",
  children,
}: KindyModalProps) {
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2033]/40 p-4 backdrop-blur-[2px]"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className={cn(
              "relative max-h-[88vh] w-full overflow-y-auto rounded-[28px] border-2 border-[#DCE6F0] border-b-[4px] border-b-[#C4D4E4] bg-[#FCFEFF] p-5 text-[#0F2033] shadow-[0_24px_48px_-14px_rgba(15,32,51,0.28)] sm:p-6",
              maxWidthClass
            )}
          >
            <div className="mb-4 flex items-start justify-between gap-3 border-b-2 border-[#EBF1F6] pb-3">
              <div>
                <h2 className="font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#0F2033]">
                  {title}
                </h2>
                {subtitle && (
                  <p className="mt-0.5 text-xs font-medium text-[#3C5269]">
                    {subtitle}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={`Tutup ${title}`}
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#7A94AC] border-b-[3px] border-b-[#5F7A94] bg-[#FCFEFF] text-[#0F2033] transition-transform hover:bg-[#F3F7FB] active:translate-y-[1px]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
