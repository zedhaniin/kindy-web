"use client";

import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  Edit2,
  Flame,
  Heart,
  RefreshCw,
  Sparkles,
  X,
} from "lucide-react";
import { updateUserPet } from "@/app/actions/pet";
import { fireKindyConfetti } from "@/components/magicui/Confetti";
import { PetTreatIcon } from "@/components/mascot/MochiAssets";
import { KindyPet } from "@/components/pets/KindyPet";
import { PetPickerGrid } from "@/components/pets/PetPickerGrid";
import {
  getDefaultAccessoryForStreak,
  MOOD_CONFIG,
  PET_ROSTER,
  STREAK_ACCESSORY_UNLOCKS,
  type AccessoryType,
  type MoodType,
  type PetType,
} from "@/lib/kindy-theme";
import { getPetProgress, PET_FEED_COST } from "@/lib/pet";
import { cn } from "@/lib/utils";

const emptySubscribe = () => () => {};

function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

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
  initialPetType,
  initialPetXp,
  initialVisualState,
  currentStreak,
  longestStreak,
  sparksBalance: initialBalance,
}: {
  initialPetName: string;
  initialPetType: PetType;
  initialPetXp: number;
  initialVisualState: "happy" | "hungry" | "sleepy";
  currentStreak: number;
  longestStreak: number;
  sparksBalance: number;
}) {
  const router = useRouter();
  const isClient = useIsClient();

  const [petName, setPetName] = useState(initialPetName);
  const [petType, setPetType] = useState<PetType>(initialPetType);
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(initialPetName);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [savingPetType, setSavingPetType] = useState(false);

  const [petXp, setPetXp] = useState(initialPetXp);
  const [visualState, setVisualState] = useState<"happy" | "hungry" | "sleepy">(
    initialVisualState
  );
  const [accessory, setAccessory] = useState<AccessoryType>(() =>
    getDefaultAccessoryForStreak(currentStreak)
  );
  const [balance, setBalance] = useState(initialBalance);
  const [nudgeKey, setNudgeKey] = useState(0);
  const [feeding, setFeeding] = useState(false);
  const [bubble, setBubble] = useState<string | null>(
    initialVisualState === "sleepy"
      ? "Pelan-pelan aja, istirahat yuk..."
      : initialVisualState === "hungry"
        ? "Boleh elus atau kasih camilan? 💛"
        : "Makasih udah nemenin aku hari ini!"
  );

  const progress = getPetProgress(petXp);
  const petMeta = PET_ROSTER[petType];

  // Pet's mood is strictly independent from user's Mood Tracker input
  const resolvedMood: MoodType =
    visualState === "happy"
      ? "happy"
      : visualState === "sleepy"
        ? "tired"
        : "calm";
  const petMoodStatusLabel =
    visualState === "happy"
      ? "Senang & Kenyang"
      : visualState === "sleepy"
        ? "Ngantuk (Malam)"
        : "Santai • Mau Camilan?";
  const moodTokens = MOOD_CONFIG[resolvedMood];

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

  async function handleSwitchPet(nextPet: PetType) {
    if (savingPetType) return;
    const prevPet = petType;
    setPetType(nextPet);
    setSavingPetType(true);
    try {
      const result = await updateUserPet(nextPet);
      if (!result.ok) {
        setPetType(prevPet);
        setBubble(result.error ?? "Gagal mengganti wujud pet.");
        return;
      }
      setNudgeKey((prev) => prev + 1);
      setBubble(`Yeay! Sekarang aku berwujud ${PET_ROSTER[nextPet].name}!`);
      router.refresh();
    } finally {
      setSavingPetType(false);
    }
  }

  async function handlePat() {
    setNudgeKey((prev) => prev + 1);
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
      setNudgeKey((prev) => prev + 1);
      setBubble(data.message);
      fireKindyConfetti(data.leveledUp ? "celebration" : "gentle");
      router.refresh();
    } finally {
      setFeeding(false);
    }
  }

  return (
    <>
      <div className="flex h-full flex-col justify-between gap-3.5">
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

          {/* Pet Name, Species Badge & Switcher */}
          <div className="mt-2.5 flex items-center justify-between gap-2">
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
              <div className="flex min-w-0 items-center gap-1.5">
                <h2 className="truncate font-display text-xl font-black text-stage-950">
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

            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border-2 border-stage-950/75 bg-[#EFECE6] px-2.5 py-1 font-mono text-[10px] font-black text-[#23211E] transition-all hover:bg-[#FBBF24]"
              title={`Wujud saat ini: ${petMeta.name} (klik untuk ganti)`}
            >
              <RefreshCw className="h-3 w-3" />
              <span>{petMeta.name}</span>
            </button>
          </div>

          {/* Pet Interactive Stage (Full Body + Breathing & Streak Gear) */}
          <div
            style={{ backgroundColor: moodTokens.bgColor }}
            className="stage-interactive mt-2.5 flex flex-col items-center rounded-3xl border-2 border-stage-950/75 p-3 transition-colors duration-300"
          >
            <div className="flex w-full items-center justify-between px-1 font-mono text-[9px] font-bold text-[#23211E]/70">
              <span>{petMoodStatusLabel}</span>
              <span>Terbaik: {longestStreak}d</span>
            </div>

            <button
              type="button"
              onClick={() => void handlePat()}
              className="mascot-hover-target mt-1 cursor-pointer focus:outline-none"
              title={`Klik untuk elus ${petName}!`}
              aria-label={`Elus ${petName} (${petMeta.name})`}
            >
              <div
                key={nudgeKey}
                className={cn(
                  "flex items-center justify-center",
                  nudgeKey > 0 ? "mascot-nudge" : "mascot-breathe"
                )}
              >
                <KindyPet
                  pet={petType}
                  mood={resolvedMood}
                  accessory={accessory}
                  variant="full"
                  size={134}
                />
              </div>
            </button>

            <AnimatePresence mode="wait">
              {bubble && (
                <motion.p
                  key={bubble}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-1 rounded-xl border border-stage-950/25 bg-[#FFFDF9] px-3 py-1 text-center text-[11px] font-bold text-[#23211E]"
                >
                  “{bubble}”
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          {/* Streak Gear Quick Selector */}
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            {STREAK_ACCESSORY_UNLOCKS.map((item) => {
              const unlocked = currentStreak >= item.minStreak;
              const active = accessory === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => setAccessory(item.id)}
                  title={
                    unlocked
                      ? `Pasang ${item.label}`
                      : `Terbuka di streak ${item.minStreak} hari`
                  }
                  className={cn(
                    "shrink-0 cursor-pointer rounded-full border px-2.5 py-0.5 font-mono text-[9px] font-black transition-all disabled:cursor-not-allowed disabled:opacity-45",
                    active
                      ? "border-stage-950 bg-[#FBBF24] text-[#23211E]"
                      : "border-stage-950/30 bg-[#EFECE6] text-[#23211E] hover:bg-white"
                  )}
                >
                  {item.label}
                  {!unlocked ? ` (${item.minStreak}d)` : ""}
                </button>
              );
            })}
          </div>

          {/* XP Progress Bar */}
          <div className="mt-2.5 space-y-1">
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
                className="h-full bg-[#FBBF24]"
              />
            </div>
          </div>
        </div>

        {/* Pat + Feed Treats */}
        <div className="space-y-2 border-t-2 border-dashed border-stage-950/15 pt-2.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-black uppercase text-slate-500">
              Camilan (-{PET_FEED_COST} Sparks)
            </span>
            <button
              type="button"
              onClick={() => void handlePat()}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border-2 border-stage-950/75 bg-pink-soft px-2.5 py-1 text-[11px] font-black text-stage-950 transition-transform active:scale-95"
            >
              <Heart className="h-3 w-3 text-[#FB7185]" />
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
                <PetTreatIcon item={treat.id} className="h-7 w-7" />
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

      {/* Pet Species Picker Modal ("Pilih Wujud Kindy-mu") */}
      {isClient &&
        createPortal(
          <AnimatePresence>
            {pickerOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setPickerOpen(false)}
                className="fixed inset-0 z-50 flex items-center justify-center bg-stage-950/60 p-4 backdrop-blur-xs"
              >
                <motion.div
                  initial={{ scale: 0.92, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.92, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[2rem] border-2 border-stage-950/80 bg-[#FAFBFD] p-6 sm:p-7 shadow-[6px_7px_0px_rgba(30,32,48,0.18)]"
                >
                  <button
                    type="button"
                    onClick={() => setPickerOpen(false)}
                    aria-label="Tutup pilihan wujud"
                    className="absolute right-5 top-5 cursor-pointer rounded-xl border-2 border-stage-950/75 bg-white p-1.5 hover:bg-red-500 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>

                  <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950/75 bg-[#FBBF24] px-3 py-1 font-mono text-[11px] font-black text-[#23211E]">
                    <Sparkles className="h-3.5 w-3.5" />
                    PILIH WUJUD KINDY-MU
                  </span>
                  <h3 className="mt-2 font-display text-2xl font-black text-stage-950">
                    Mau Ditemani Siapa Hari Ini?
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm font-semibold text-slate-600">
                    Level, XP, nama, dan streak kamu tetap tersimpan—yang berubah cuma wujud sahabatmu!
                  </p>

                  <div className="mt-5">
                    <PetPickerGrid
                      selectedPet={petType}
                      disabled={savingPetType}
                      onSelectPet={(nextPet) => {
                        void handleSwitchPet(nextPet);
                      }}
                    />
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
