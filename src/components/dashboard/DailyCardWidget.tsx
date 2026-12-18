"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { Flame, Maximize2, Sparkles, X } from "lucide-react";
import { fireKindyConfetti } from "@/components/magicui/Confetti";
import type { AccentColor, CardRarity } from "@/db/schema";
import { ACCENT_SURFACE, RARITY_META } from "@/lib/colors";
import { cn } from "@/lib/utils";

export interface DailyCardData {
  id: string;
  code: string;
  title: string;
  message: string;
  affirmation: string;
  rarity: CardRarity;
  themeColor: AccentColor;
}

const emptySubscribe = () => () => {};

function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export function DailyCardWidget({
  card,
  isNewToday,
  bonusSparks,
  bonusPetXp = 0,
  currentStreak = 1,
}: {
  card: DailyCardData | null;
  isNewToday: boolean;
  bonusSparks: number;
  bonusPetXp?: number;
  currentStreak?: number;
}) {
  const router = useRouter();
  const isClient = useIsClient();
  const didCelebrateRef = useRef(false);
  const [celebrationSnapshot] = useState({
    isNewToday,
    bonusSparks,
    bonusPetXp,
    currentStreak,
  });
  const [modalOpen, setModalOpen] = useState(isNewToday && Boolean(card));
  const [revealed, setRevealed] = useState(!isNewToday);

  useEffect(() => {
    if (isNewToday && card && !didCelebrateRef.current) {
      didCelebrateRef.current = true;
      const timer = setTimeout(() => {
        setRevealed(true);
        fireKindyConfetti("gentle");
        router.refresh();
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [isNewToday, card, router]);

  if (!card) {
    return (
      <div className="flex h-full flex-col justify-between gap-4">
        <p className="text-sm font-bold text-slate-600">
          Belum ada kartu yang dimuat. Yuk cek halaman Kartu &amp; Carousel!
        </p>
        <Link
          href="/cards"
          className="inline-flex items-center justify-center rounded-2xl border-2 border-stage-950/75 bg-sunny px-4 py-2.5 text-xs font-black"
        >
          Buka Koleksi Kartu
        </Link>
      </div>
    );
  }

  const surface = ACCENT_SURFACE[card.themeColor] ?? ACCENT_SURFACE.sunny;
  const rarity = RARITY_META[card.rarity] ?? RARITY_META.daily_hug;

  return (
    <>
      <div className="flex h-full flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-xl border-2 border-stage-950/75 px-2.5 py-1 font-mono text-[10px] font-black",
                rarity.bg,
                rarity.text
              )}
            >
              <Sparkles className="h-3 w-3" />
              {rarity.label}
            </span>
            <button
              type="button"
              onClick={() => {
                setModalOpen(true);
                setRevealed(true);
              }}
              aria-label="Perbesar kartu hari ini"
              className="cursor-pointer rounded-xl border-2 border-stage-950/75 bg-white p-1.5 text-stage-950 transition-transform hover:-translate-y-0.5 hover:bg-sunny"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Tilted Layered Card Stack */}
          <div className="relative mt-4 pb-1">
            <div
              aria-hidden="true"
              className="absolute inset-x-3 -bottom-1 top-2 -rotate-3 rounded-2xl border-2 border-stage-950/60 bg-sky-soft"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-2 -bottom-0.5 top-1 rotate-2 rounded-2xl border-2 border-stage-950/60 bg-sunny-soft"
            />
            <div
              className={cn(
                "relative rounded-2xl border-2 border-stage-950/75 p-4 shadow-[4px_4px_0px_rgba(30,32,48,0.15)]",
                surface.bg,
                surface.text
              )}
            >
              <p className="font-mono text-[10px] font-black uppercase opacity-80">
                Kartu Penyemangat Hari Ini
              </p>
              <h2 className="mt-1 font-display text-xl font-black leading-snug">
                {card.title}
              </h2>
              <p className="mt-2 text-xs font-bold leading-relaxed opacity-95">
                {card.message}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[11px] font-extrabold text-slate-600">
            “{card.affirmation}”
          </span>
          <Link
            href="/cards"
            className="shrink-0 rounded-xl border-2 border-stage-950/75 bg-white px-3 py-1.5 text-xs font-black text-stage-950 transition-all hover:-translate-y-0.5 hover:bg-sunny hover:shadow-[2px_3px_0px_rgba(30,32,48,0.15)]"
          >
            Carousel →
          </Link>
        </div>
      </div>

      {/* Daily Login Card Reveal Modal (portaled to document.body so BentoCard hover transform never traps fixed positioning) */}
      {isClient &&
        createPortal(
          <AnimatePresence>
            {modalOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setModalOpen(false)}
                className="fixed inset-0 z-50 flex items-center justify-center bg-stage-950/60 p-4 backdrop-blur-xs"
              >
                <motion.div
                  initial={{ scale: 0.86, rotate: -3, opacity: 0 }}
                  animate={{
                    scale: 1,
                    rotate: revealed ? 0 : -2,
                    opacity: 1,
                  }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative w-full max-w-md rounded-[2rem] border-2 border-stage-950/75 bg-white p-6 sm:p-8 shadow-[5px_6px_0px_rgba(30,32,48,0.14)]"
                >
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    aria-label="Tutup kartu"
                    className="absolute right-4 top-4 cursor-pointer rounded-xl border-2 border-stage-950/75 bg-white p-1.5 hover:bg-red-500 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950/75 bg-sunny px-3 py-1 font-mono text-xs font-black text-stage-950">
                      <Sparkles className="h-3.5 w-3.5" />
                      {celebrationSnapshot.isNewToday
                        ? `DAILY LOGIN! +${celebrationSnapshot.bonusSparks} SPARKS`
                        : "KARTU HARI INI"}
                    </span>
                    {celebrationSnapshot.isNewToday &&
                      celebrationSnapshot.bonusPetXp > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-xl border-2 border-stage-950/75 bg-mint-soft px-2.5 py-1 font-mono text-[11px] font-black text-stage-950">
                          <Flame className="h-3.5 w-3.5 text-red-500" />
                          Streak {celebrationSnapshot.currentStreak}d • +
                          {celebrationSnapshot.bonusPetXp} Pet XP
                        </span>
                      )}
                  </div>

                  <div
                    className={cn(
                      "mt-4 rounded-3xl border-2 border-stage-950/75 p-6 shadow-[4px_4px_0px_rgba(30,32,48,0.15)]",
                      surface.bg,
                      surface.text
                    )}
                  >
                    <span
                      className={cn(
                        "inline-block rounded-lg border-2 border-stage-950/75 px-2.5 py-0.5 font-mono text-[10px] font-black",
                        rarity.bg,
                        rarity.text
                      )}
                    >
                      {rarity.label}
                    </span>
                    <h3 className="mt-3 font-display text-2xl sm:text-3xl font-black leading-tight">
                      {card.title}
                    </h3>
                    <p className="mt-3 text-sm sm:text-base font-bold leading-relaxed">
                      {card.message}
                    </p>
                    <div className="mt-5 rounded-2xl border-2 border-stage-950/75 bg-warm-paper px-4 py-3 text-xs font-black text-stage-950">
                      💬 Afirmasi: “{card.affirmation}”
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-end gap-3">
                    <Link
                      href="/cards"
                      onClick={() => setModalOpen(false)}
                      className="rounded-2xl border-2 border-stage-950/75 bg-mint px-4 py-2.5 text-xs font-black text-stage-950 transition-all hover:-translate-y-0.5 hover:shadow-[2px_3px_0px_rgba(30,32,48,0.15)]"
                    >
                      Lihat Album Kartu
                    </Link>
                    <button
                      type="button"
                      onClick={() => setModalOpen(false)}
                      className="cursor-pointer rounded-2xl border-2 border-stage-950/75 bg-blue-600 px-5 py-2.5 text-xs font-black text-white transition-all hover:-translate-y-0.5 hover:shadow-[2px_3px_0px_rgba(30,32,48,0.15)]"
                    >
                      Makasih, Kindy!
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
