"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Scissors, Sparkles, X } from "lucide-react";

interface ShredderModalProps {
  open: boolean;
  title?: string;
  previewText: string;
  onClose: () => void;
  onShredComplete: () => void | Promise<void>;
}

const STRIP_INDEXES = [0, 1, 2, 3, 4, 5, 6];

export function ShredderModal({
  open,
  title = "Mesin Pelepas Beban",
  previewText,
  onClose,
  onShredComplete,
}: ShredderModalProps) {
  const [shredding, setShredding] = useState(false);
  const [done, setDone] = useState(false);

  async function handleStartShred() {
    if (shredding) return;
    setShredding(true);
    setDone(false);

    setTimeout(async () => {
      await onShredComplete();
      setDone(true);
      setShredding(false);
    }, 1150);
  }

  function handleResetAndClose() {
    setShredding(false);
    setDone(false);
    onClose();
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-stage-950/65 p-4 backdrop-blur-xs"
        >
          <motion.div
            initial={{ scale: 0.9, y: 16 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 16 }}
            className="relative w-full max-w-md rounded-[2rem] border-2 border-stage-950/75 bg-white p-6 shadow-[5px_6px_0px_rgba(30,32,48,0.14)]"
          >
            <button
              type="button"
              onClick={handleResetAndClose}
              aria-label="Tutup shredder"
              className="absolute right-4 top-4 cursor-pointer rounded-xl border-2 border-stage-950/75 bg-white p-1.5 hover:bg-red-500 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950/75 bg-pink px-3 py-1 font-mono text-[11px] font-black text-white">
              <Scissors className="h-3.5 w-3.5" />
              {title}
            </div>

            <h3 className="mt-3 font-display text-2xl font-black text-stage-950">
              {done
                ? "Sudah Dilepaskan 🍃"
                : "Siap hancurin beban ini?"}
            </h3>
            <p className="mt-1 text-xs font-semibold text-slate-600">
              {done
                ? "Pikiran berat itu sudah tercacah dan hilang. Tarik napas pelan ya."
                : "Kertas ini bakal masuk ke mesin penghancur dan nggak disimpan lagi."}
            </p>

            {/* Visual Paper & Shredder Slot */}
            <div className="relative mt-5 flex flex-col items-center overflow-hidden rounded-3xl border-2 border-stage-950/75 bg-slate-50 p-5">
              {!done ? (
                <motion.div
                  animate={
                    shredding
                      ? { y: 95, opacity: 0.15, scaleY: 0.65 }
                      : { y: 0, opacity: 1, scaleY: 1 }
                  }
                  transition={{ duration: 0.85, ease: "easeIn" }}
                  className="w-full rounded-2xl border-2 border-stage-950/75 bg-white p-4 shadow-[4px_4px_0px_rgba(30,32,48,0.15)]"
                >
                  <p className="line-clamp-3 font-handwriting text-lg font-semibold text-stage-950">
                    {previewText || "Isi pikiran yang ingin dilepaskan..."}
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center py-6 text-center"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-stage-950/75 bg-mint">
                    <Sparkles className="h-6 w-6 text-stage-950" />
                  </span>
                  <p className="mt-3 text-sm font-black text-stage-950">
                    Lega rasanya, kan?
                  </p>
                </motion.div>
              )}

              {/* Shredder Machine Head */}
              <div className="relative z-10 mt-3 w-full rounded-2xl border-2 border-stage-950/75 bg-stage-950 px-4 py-2.5 text-center font-mono text-[11px] font-black text-sunny">
                {shredding ? "⚡ SHREDDING..." : "▼ SLOT PENGHANCUR ▼"}
              </div>

              {/* Animated Falling Strips */}
              {shredding && (
                <div className="mt-1 flex h-20 w-full justify-center gap-2 overflow-hidden">
                  {STRIP_INDEXES.map((i) => (
                    <motion.div
                      key={i}
                      initial={{ y: -20, opacity: 0, rotate: 0 }}
                      animate={{
                        y: [0, 70],
                        opacity: [1, 0],
                        rotate: i % 2 === 0 ? 12 : -14,
                      }}
                      transition={{
                        duration: 0.75,
                        delay: i * 0.05,
                        ease: "easeIn",
                      }}
                      className="h-14 w-3 rounded-sm border border-stage-950/75 bg-white"
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              {done ? (
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="cursor-pointer rounded-2xl border-2 border-stage-950/75 bg-blue-600 px-5 py-2.5 text-xs font-black text-white shadow-[4px_4px_0px_rgba(30,32,48,0.15)]"
                >
                  Tutup
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleResetAndClose}
                    disabled={shredding}
                    className="cursor-pointer rounded-2xl border-2 border-stage-950/75 bg-white px-4 py-2.5 text-xs font-black text-stage-950 disabled:opacity-50"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleStartShred()}
                    disabled={shredding}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-stage-950/75 bg-red-500 px-5 py-2.5 text-xs font-black text-white shadow-[4px_4px_0px_rgba(30,32,48,0.15)] transition-transform active:scale-95 disabled:opacity-60"
                  >
                    <Scissors className="h-4 w-4" />
                    <span>{shredding ? "Menghancurkan..." : "Shred Sekarang"}</span>
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
