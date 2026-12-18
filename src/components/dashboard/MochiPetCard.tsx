"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Edit2, Flame, Heart, Sparkles } from "lucide-react";
import { fireKindyConfetti } from "@/components/magicui/Confetti";
import {
  MochiPetIllustration,
  PetTreatIcon,
} from "@/components/mascot/MochiAssets";
import { getPetProgress, PET_FEED_COST } from "@/lib/pet";
import { cn } from "@/lib/utils";

const TREATS: Array<{
  id: "milk" | "croissant" | "scarf";
  label: string;
}> = [
  { id: "milk", label: "Susu Stroberi" },
  { id: "croissant", label: "Croissant" },
  { id: "scarf", label: "Syal Hangat" },
];

export function MochiPetCard({
  initialPetName,
  initialPetXp,
  initialVisualState,
  currentStreak,
  longestStreak,
  sparksBalance: initialBalance,
}: {
  initialPetName: string;
  initialPetXp: number;
  initialVisualState: "happy" | "hungry" | "sleepy";
  currentStreak: number;
  longestStreak: number;
  sparksBalance: number;
}) {
  const router = useRouter();
  const [petName, setPetName] = useState(initialPetName);
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(initialPetName);

  const [petXp, setPetXp] = useState(initialPetXp);
  const [visualState, setVisualState] = useState<"happy" | "hungry" | "sleepy">(
    initialVisualState
  );
  const [balance, setBalance] = useState(initialBalance);
  const [bouncing, setBouncing] = useState(false);
  const [feeding, setFeeding] = useState(false);
  const [bubble, setBubble] = useState<string | null>(
    initialVisualState === "sleepy"
      ? "Pelan-pelan aja, istirahat yuk..."
      : initialVisualState === "hungry"
        ? "Boleh elus atau kasih camilan? 💛"
        : "Makasih udah nemenin aku hari ini!"
  );

  const progress = getPetProgress(petXp);

  async function handleSaveName(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = draftName.trim();
    if (!trimmed) return;
    setEditingName(false);
    setPetName(trimmed);
    await fetch("/api/pet", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ petName: trimmed }),
    });
  }

  async function handlePat() {
    setBouncing(true);
    setTimeout(() => setBouncing(false), 600);
    const res = await fetch("/api/pet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "pat" }),
    });
    const data = await res.json();
    if (res.ok && data.message) {
      setBubble(data.message);
    }
  }

  async function handleFeed(treat: "milk" | "croissant" | "scarf") {
    if (feeding) return;
    setFeeding(true);
    try {
      const res = await fetch("/api/pet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "feed", treat }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBubble(data.message || "Sparks belum cukup nih!");
        return;
      }

      setPetXp(data.petXp);
      setBalance(data.sparksBalance);
      setVisualState("happy");
      setBouncing(true);
      setTimeout(() => setBouncing(false), 700);
      setBubble(data.message);
      fireKindyConfetti(data.leveledUp ? "celebration" : "gentle");
      router.refresh();
    } finally {
      setFeeding(false);
    }
  }

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <div>
        {/* Top Streak & Level Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-xl border-2 border-stage-950/75 bg-peach-soft px-2.5 py-1 font-mono text-[10px] font-black text-stage-950">
            <Flame className="h-3.5 w-3.5 text-red-500" />
            {currentStreak} HARI STREAK
          </span>
          <span className="rounded-xl border-2 border-stage-950/75 bg-mint-soft px-2.5 py-1 font-mono text-[10px] font-black text-stage-950">
            LV {progress.level} • {progress.stageLabel}
          </span>
        </div>

        {/* Pet Name & Rename */}
        <div className="mt-3 flex items-center justify-between gap-2">
          {editingName ? (
            <form
              onSubmit={handleSaveName}
              className="flex flex-1 items-center gap-1.5"
            >
              <input
                type="text"
                maxLength={48}
                autoFocus
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                className="w-full rounded-xl border-2 border-stage-950/75 bg-white px-2.5 py-1 text-sm font-black focus:outline-none"
              />
              <button
                type="submit"
                className="cursor-pointer rounded-xl border-2 border-stage-950/75 bg-mint p-1.5"
              >
                <Check className="h-3.5 w-3.5" />
              </button>
            </form>
          ) : (
            <div className="flex items-center gap-1.5">
              <h2 className="font-display text-xl font-black text-stage-950">
                {petName}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setDraftName(petName);
                  setEditingName(true);
                }}
                aria-label="Ganti nama pet"
                className="cursor-pointer rounded-lg p-1 text-slate-500 hover:bg-surface-variant hover:text-stage-950"
              >
                <Edit2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <span className="font-mono text-[10px] font-bold text-slate-500">
            Terbaik: {longestStreak}d
          </span>
        </div>

        {/* Pet Interactive Stage */}
        <div className="mt-2.5 flex flex-col items-center rounded-3xl border-2 border-stage-950/75 bg-sky-soft/60 p-3">
          <motion.button
            type="button"
            onClick={() => void handlePat()}
            animate={
              bouncing
                ? { scale: [1, 1.12, 0.94, 1.06, 1], y: [0, -10, 0] }
                : { y: [0, -4, 0] }
            }
            transition={
              bouncing
                ? { duration: 0.5 }
                : { duration: 3, repeat: Infinity, ease: "easeInOut" }
            }
            className="cursor-pointer focus:outline-none"
            title="Klik untuk elus Mochi!"
          >
            <MochiPetIllustration
              state={visualState}
              className="h-24 w-32"
            />
          </motion.button>

          <AnimatePresence mode="wait">
            {bubble && (
              <motion.p
                key={bubble}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-1 rounded-xl border border-stage-950/20 bg-white px-3 py-1.5 text-center text-[11px] font-bold text-stage-950"
              >
                “{bubble}”
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* XP Progress Bar */}
        <div className="mt-3 space-y-1">
          <div className="flex items-center justify-between font-mono text-[10px] font-black text-slate-600">
            <span>Progress Level {progress.level}</span>
            <span>
              {progress.currentLevelXp}/{progress.nextLevelXp} XP
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full border-2 border-stage-950/75 bg-surface-variant">
            <motion.div
              initial={false}
              animate={{ width: `${progress.percent}%` }}
              transition={{ type: "spring", stiffness: 220, damping: 24 }}
              className="h-full bg-sunny"
            />
          </div>
        </div>
      </div>

      {/* Pat + Feed Treats */}
      <div className="space-y-2 border-t-2 border-dashed border-stage-950/15 pt-3">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] font-black uppercase text-slate-500">
            Camilan (-{PET_FEED_COST} Sparks)
          </span>
          <button
            type="button"
            onClick={() => void handlePat()}
            className="inline-flex cursor-pointer items-center gap-1 rounded-xl border-2 border-stage-950/75 bg-pink-soft px-2.5 py-1 text-[11px] font-black text-stage-950 transition-transform active:scale-95"
          >
            <Heart className="h-3 w-3 text-pink" />
            <span>Elus</span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {TREATS.map((treat) => (
            <button
              key={treat.id}
              type="button"
              disabled={feeding || balance < PET_FEED_COST}
              onClick={() => void handleFeed(treat.id)}
              title={
                balance < PET_FEED_COST
                  ? `Butuh ${PET_FEED_COST} Sparks`
                  : `Kasih ${treat.label} (+35 XP)`
              }
              className={cn(
                "flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 border-stage-950/75 bg-white p-2 text-center transition-all hover:-translate-y-0.5 hover:bg-sunny-soft hover:shadow-[2px_3px_0px_rgba(30,32,48,0.14)] disabled:cursor-not-allowed disabled:opacity-50"
              )}
            >
              <PetTreatIcon item={treat.id} className="h-8 w-8" />
              <span className="text-[10px] font-black leading-tight text-stage-950">
                {treat.label}
              </span>
            </button>
          ))}
        </div>

        <p className="flex items-center justify-center gap-1 text-[10px] font-bold text-slate-500">
          <Sparkles className="h-3 w-3 text-blue-600" />
          <span>Login harian otomatis tambah streak &amp; Pet XP!</span>
        </p>
      </div>
    </div>
  );
}
