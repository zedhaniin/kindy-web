"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Cookie,
  CupSoda,
  Flame,
  Info,
  Lock,
  RefreshCw,
  Smile,
  Snowflake,
  Sparkles,
  Timer,
  Wind,
  X,
} from "lucide-react";
import { Mascot, type MascotPose } from "@/components/mascot/Mascot";
import { KindySpeechBubble } from "@/components/mascot/KindySpeechBubble";
import type { MoodType } from "@/db/schema";
import { MOOD_MAP } from "@/lib/moods";
import {
  PET_ACCESSORIES,
  type PetAccessorySlot,
  type PetFeedItem,
  type PetStreakState,
} from "@/lib/pet-streak-shared";
import { cn } from "@/lib/utils";

const CHILL_TAP_LINES = [
  "Lagi santai nih, kamu gimana?",
  "Pelan-pelan aja hari ini, aman kok.",
  "Ada misi kecil yang mau dicoba?",
  "Jangan lupa minum air bentar ya.",
  "Makasih udah mampir hari ini!",
];

function AccessoryOverlayGraphic({ id }: { id: string }) {
  if (id === "sparkle_clip") {
    return (
      <svg viewBox="0 0 44 44" className="h-9 w-9 drop-shadow-[0_2px_0_#0F2033]">
        <path
          d="M22 4 L26 16 L38 20 L26 24 L22 36 L18 24 L6 20 L18 16 Z"
          fill="#FEE88C"
          stroke="#0F2033"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <circle cx="22" cy="20" r="3" fill="#0F2033" />
      </svg>
    );
  }
  if (id === "cozy_scarf") {
    return (
      <svg viewBox="0 0 110 42" className="h-9 w-24 drop-shadow-[0_2px_0_#0F2033]">
        <path
          d="M12 12 C32 24, 78 24, 98 12 C102 18, 98 26, 86 28 C64 32, 34 32, 16 26 Z"
          fill="#FED6B8"
          stroke="#0F2033"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M66 24 L78 22 L84 40 L70 39 Z"
          fill="#F6C6C6"
          stroke="#0F2033"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (id === "round_glasses") {
    return (
      <svg viewBox="0 0 110 38" className="h-8 w-24 drop-shadow-[0_2px_0_#0F2033]">
        <circle
          cx="33"
          cy="19"
          r="13"
          fill="#AEE2FA"
          fillOpacity="0.45"
          stroke="#0F2033"
          strokeWidth="3.5"
        />
        <circle
          cx="77"
          cy="19"
          r="13"
          fill="#AEE2FA"
          fillOpacity="0.45"
          stroke="#0F2033"
          strokeWidth="3.5"
        />
        <path
          d="M46 19 C51 15, 59 15, 64 19"
          stroke="#0F2033"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (id === "headphones") {
    return (
      <svg viewBox="0 0 130 68" className="h-14 w-28 drop-shadow-[0_2px_0_#0F2033]">
        <path
          d="M22 46 C22 14, 108 14, 108 46"
          fill="none"
          stroke="#0F2033"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <rect
          x="10"
          y="36"
          width="18"
          height="26"
          rx="9"
          fill="#FEE88C"
          stroke="#0F2033"
          strokeWidth="3"
        />
        <rect
          x="102"
          y="36"
          width="18"
          height="26"
          rx="9"
          fill="#FEE88C"
          stroke="#0F2033"
          strokeWidth="3"
        />
      </svg>
    );
  }
  if (id === "star_badge") {
    return (
      <svg viewBox="0 0 46 46" className="h-9 w-9 drop-shadow-[0_2px_0_#0F2033]">
        <circle
          cx="23"
          cy="23"
          r="17"
          fill="#C6E8D6"
          stroke="#0F2033"
          strokeWidth="3"
        />
        <path
          d="M23 11 L26.5 18.5 L34.5 19.6 L28.6 25.2 L30 33 L23 29.2 L16 33 L17.4 25.2 L11.5 19.6 L19.5 18.5 Z"
          fill="#FEE88C"
          stroke="#0F2033"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  // sun_hat
  return (
    <svg viewBox="0 0 120 56" className="h-11 w-28 drop-shadow-[0_2px_0_#0F2033]">
      <path
        d="M32 36 C34 10, 86 10, 88 36 Z"
        fill="#FEE88C"
        stroke="#0F2033"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M10 38 C32 48, 88 48, 110 38 C98 31, 22 31, 10 38 Z"
        fill="#FED6B8"
        stroke="#0F2033"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M33 32 Q60 36 87 32" stroke="#006BA0" strokeWidth="4" />
    </svg>
  );
}

const HEAD_OFFSET_CLASS: Record<string, string> = {
  sparkle_clip: "top-2 right-6",
  round_glasses: "top-[58px] left-1/2 -translate-x-1/2",
  headphones: "top-1 left-1/2 -translate-x-1/2",
  sun_hat: "-top-3 left-1/2 -translate-x-1/2",
};

const NECK_OFFSET_CLASS: Record<string, string> = {
  cozy_scarf: "bottom-7 left-1/2 -translate-x-1/2",
  star_badge: "bottom-7 right-8",
};

export function PetStreakStage({
  petNickname,
  todayMood,
  affirmationMessage,
  petState,
  onPetStateChange,
  onOpenCheckIn,
  onOpenBreathing,
}: {
  petNickname: string;
  todayMood: MoodType | null;
  affirmationMessage: string;
  petState: PetStreakState;
  onPetStateChange: (next: PetStreakState) => void;
  onOpenCheckIn: () => void;
  onOpenBreathing: () => void;
}) {
  const moodMeta = todayMood ? MOOD_MAP[todayMood] : null;
  const isNegativeToday = Boolean(moodMeta?.isNegative);

  const [tapPose, setTapPose] = useState<MascotPose | null>(null);
  const [bounceKey, setBounceKey] = useState(0);
  const [speechText, setSpeechText] = useState<string>(affirmationMessage);
  const [tapIdx, setTapIdx] = useState(0);
  const [busyAction, setBusyAction] = useState(false);
  const [dragOverZone, setDragOverZone] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);

  const activePose: MascotPose =
    tapPose ?? (isNegativeToday ? "comfort" : "wave");

  const stageColor = moodMeta ? moodMeta.badgeBgVar : "#AEE2FA";
  const xpPercent = Math.min(
    100,
    Math.round((petState.petXp / Math.max(1, petState.petXpNeeded)) * 100)
  );

  function handleDirectTapPet() {
    const cycle: MascotPose[] = ["celebrate", "hero", "wave"];
    const nextPose = cycle[tapIdx % cycle.length];
    const nextLine = CHILL_TAP_LINES[tapIdx % CHILL_TAP_LINES.length];
    setTapIdx((i) => i + 1);
    setTapPose(nextPose);
    setSpeechText(nextLine);
    setBounceKey((k) => k + 1);
  }

  async function handleFeed(item: PetFeedItem) {
    if (busyAction) return;
    setBusyAction(true);
    try {
      const res = await fetch("/api/pet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "feed", item }),
      });
      const data = await res.json();
      if (res.ok && data.petState) {
        onPetStateChange(data.petState);
        setTapPose("celebrate");
        setBounceKey((k) => k + 1);
        setSpeechText(
          data.leveledUp
            ? `Naik ke Level ${data.petState.petLevel}! ${data.reaction}`
            : data.reaction
        );
      } else if (data.message) {
        setSpeechText(data.message);
      }
    } finally {
      setBusyAction(false);
    }
  }

  async function handleEquipAccessory(
    slot: PetAccessorySlot,
    accessoryId: string | null
  ) {
    if (busyAction) return;
    setBusyAction(true);
    try {
      const res = await fetch("/api/pet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "equip", slot, accessoryId }),
      });
      const data = await res.json();
      if (res.ok && data.petState) {
        onPetStateChange(data.petState);
        setBounceKey((k) => k + 1);
        if (accessoryId) {
          setSpeechText(`Pas banget aksesorisnya di ${petNickname}!`);
        }
      } else if (data.message) {
        setSpeechText(data.message);
      }
    } finally {
      setBusyAction(false);
    }
  }

  async function handleRestoreStreak() {
    if (busyAction) return;
    setBusyAction(true);
    try {
      const res = await fetch("/api/pet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "restore_streak" }),
      });
      const data = await res.json();
      if (res.ok && data.petState) {
        onPetStateChange(data.petState);
        setTapPose("celebrate");
        setBounceKey((k) => k + 1);
        if (data.reaction) setSpeechText(data.reaction);
      } else if (data.message) {
        setSpeechText(data.message);
      }
    } finally {
      setBusyAction(false);
    }
  }

  function handleDropOnPet(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragOverZone(false);
    const accId = e.dataTransfer.getData("application/x-kindy-accessory");
    const accSlot = e.dataTransfer.getData(
      "application/x-kindy-slot"
    ) as PetAccessorySlot;
    const feedItem = e.dataTransfer.getData("application/x-kindy-feed");

    if (accId && (accSlot === "head" || accSlot === "neck")) {
      void handleEquipAccessory(accSlot, accId);
      return;
    }
    if (feedItem === "food" || feedItem === "drink") {
      void handleFeed(feedItem);
    }
  }

  return (
    <section
      data-tour="pet-card"
      style={{ backgroundColor: stageColor }}
      className="relative overflow-hidden rounded-[32px] border-2 border-[#0F2033] p-5 shadow-[0_6px_0_#0F2033] transition-colors duration-300 sm:p-7"
    >
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left: Status Pills, Speech Bubble, Level XP, Streak Freeze & Actions */}
        <div className="space-y-4 lg:col-span-6">
          {/* Status Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#0F2033] bg-[#F8FAFC] px-3 py-1 font-mono text-xs font-bold tabular-nums text-[#0F2033] shadow-[0_2px_0_#0F2033]">
              <Flame className="h-3.5 w-3.5 text-[#D97706]" />
              <span>{petState.currentStreak} Hari Streak</span>
            </span>

            {petState.streakStatus === "frozen" && (
              <span className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-[#0F2033] bg-[#C6E8F8] px-3 py-1 text-[11px] font-bold text-[#0F2033]">
                <Snowflake className="h-3.5 w-3.5 text-[#006BA0]" />
                <span>Beku aman (1–3 hari)</span>
              </span>
            )}

            <button
              type="button"
              onClick={() => setInfoOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border-[1.5px] border-[#0F2033] bg-[#FBF7F0] px-2.5 py-1 text-[11px] font-bold text-[#0F2033] hover:bg-[#FEE88C]"
            >
              <Info className="h-3 w-3" />
              <span>Aturan Pet &amp; Streak</span>
            </button>
          </div>

          {/* Streak Restore Banner (>3 missed days, recoverable while monthly quota > 0) */}
          {petState.streakStatus === "broken_recoverable" &&
            petState.streakBrokenFrom > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#0F2033] bg-[#FFFDF8] p-3.5 shadow-[0_3px_0_#0F2033]">
                <div className="text-xs">
                  <p className="font-bold text-[#0F2033]">
                    Streak {petState.streakBrokenFrom} hari sempat pecah karena
                    libur &gt;3 hari.
                  </p>
                  <p className="mt-0.5 text-[#3C5269]">
                    Masih ada {petState.freezeRemaining}/{petState.freezeQuota}{" "}
                    kuota pulihkan bulan ini.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyAction}
                  onClick={() => void handleRestoreStreak()}
                  className="kindy-pill-btn inline-flex cursor-pointer items-center gap-1.5 bg-[#FEE88C] px-4 py-2 text-xs font-bold text-[#0F2033] disabled:opacity-55"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Pulihkan Streak</span>
                </button>
              </div>
            )}

          {/* Speech Bubble */}
          <KindySpeechBubble align="left" className="w-full">
            <p className="text-sm font-bold leading-relaxed text-[#0F2033] sm:text-base">
              “{speechText}”
            </p>
            <p className="mt-1 font-mono text-[11px] font-semibold text-[#3C5269]">
              — {petNickname} · Ketuk maskot buat nyapa
            </p>
          </KindySpeechBubble>

          {/* Level & XP Progress Card */}
          <div className="rounded-[22px] border-2 border-[#0F2033] bg-[#F8FAFC] p-3.5 shadow-[0_3px_0_#0F2033]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-full border-[1.5px] border-[#0F2033] bg-[#FEE88C] px-2.5 py-0.5 font-mono text-xs font-extrabold tabular-nums text-[#0F2033]">
                  Lv {petState.petLevel}
                </span>
                <span className="text-xs font-bold text-[#3C5269]">
                  Kuota Pulih: {petState.freezeRemaining}/
                  {petState.freezeQuota} bln ini
                </span>
              </div>
              <span className="font-mono text-xs font-bold tabular-nums text-[#0F2033]">
                {petState.petXp} / {petState.petXpNeeded} XP
              </span>
            </div>
            <div className="mt-2 h-3 w-full overflow-hidden rounded-full border-[1.5px] border-[#0F2033] bg-[#E4ECF4] p-0.5">
              <div
                style={{ width: `${Math.max(4, xpPercent)}%` }}
                className="h-full rounded-full bg-[#006BA0] transition-all duration-300"
              />
            </div>
          </div>

          {/* Primary Action Pills */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenCheckIn}
              className="kindy-pill-btn inline-flex cursor-pointer items-center gap-1.5 bg-[#0F2033] px-5 py-2.5 text-xs font-bold text-[#FEE88C]"
            >
              <Smile className="h-3.5 w-3.5" />
              <span>{todayMood ? `Mood: ${moodMeta?.label}` : "Cek Mood"}</span>
            </button>

            <Link
              href="/focus"
              className="bento-interactive inline-flex items-center gap-1.5 rounded-full bg-[#F8FAFC] px-4 py-2.5 text-xs font-bold text-[#0F2033]"
            >
              <Timer className="h-3.5 w-3.5 text-[#006BA0]" />
              <span>Mulai Fokus</span>
            </Link>

            {isNegativeToday && (
              <button
                type="button"
                onClick={onOpenBreathing}
                className="bento-interactive inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#C6E8D6] px-4 py-2.5 text-xs font-bold text-[#0F2033]"
              >
                <Wind className="h-3.5 w-3.5 text-[#206B47]" />
                <span>Napas 4-4-4</span>
              </button>
            )}
          </div>
        </div>

        {/* Right: Interactive Pet Dropzone, Feed Inventory, & Drag-Drop Accessories */}
        <div className="flex flex-col items-center gap-3.5 lg:col-span-6">
          {/* Interactive Pet Stage with Dropzone + Overlay Accessories */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverZone(true);
            }}
            onDragLeave={() => setDragOverZone(false)}
            onDrop={handleDropOnPet}
            className={cn(
              "relative flex min-h-[210px] w-full max-w-[300px] flex-col items-center justify-center rounded-[28px] border-2 bg-[#FFFDF8]/75 p-4 transition-all",
              dragOverZone
                ? "scale-[1.02] border-dashed border-[#006BA0] bg-[#F8FAFC] ring-4 ring-[#006BA0]/25"
                : "border-[#0F2033]/25"
            )}
          >
            {/* Tappable Mascot + Animated Bounce */}
            <motion.button
              key={bounceKey}
              type="button"
              onClick={handleDirectTapPet}
              aria-label={`Ketuk ${petNickname} biar menyapa`}
              initial={{ scale: 0.96 }}
              animate={{ scale: [0.96, 1.06, 1] }}
              transition={{ duration: 0.36 }}
              className="relative cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#006BA0]"
            >
              <Mascot pose={activePose} size={172} float priority />

              {/* Head Accessory Overlay */}
              {petState.equippedAccessoryHead && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute z-10",
                    HEAD_OFFSET_CLASS[petState.equippedAccessoryHead] ??
                      "top-1 left-1/2 -translate-x-1/2"
                  )}
                >
                  <AccessoryOverlayGraphic
                    id={petState.equippedAccessoryHead}
                  />
                </span>
              )}

              {/* Neck Accessory Overlay */}
              {petState.equippedAccessoryNeck && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute z-10",
                    NECK_OFFSET_CLASS[petState.equippedAccessoryNeck] ??
                      "bottom-6 left-1/2 -translate-x-1/2"
                  )}
                >
                  <AccessoryOverlayGraphic
                    id={petState.equippedAccessoryNeck}
                  />
                </span>
              )}
            </motion.button>

            {dragOverZone && (
              <span className="mt-1 rounded-full border border-[#0F2033] bg-[#FEE88C] px-3 py-0.5 text-[11px] font-bold text-[#0F2033]">
                Lepas di sini buat dipasang / dikasih!
              </span>
            )}

            {/* Quick Unequip Chips for Worn Accessories */}
            {(petState.equippedAccessoryHead ||
              petState.equippedAccessoryNeck) && (
              <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                {petState.equippedAccessoryHead && (
                  <button
                    type="button"
                    onClick={() => void handleEquipAccessory("head", null)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#0F2033] bg-[#F8FAFC] px-2.5 py-0.5 text-[10px] font-bold text-[#0F2033] hover:bg-[#F6C6C6]"
                  >
                    <span>Lepas Kepala</span>
                    <X className="h-2.5 w-2.5" />
                  </button>
                )}
                {petState.equippedAccessoryNeck && (
                  <button
                    type="button"
                    onClick={() => void handleEquipAccessory("neck", null)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#0F2033] bg-[#F8FAFC] px-2.5 py-0.5 text-[10px] font-bold text-[#0F2033] hover:bg-[#F6C6C6]"
                  >
                    <span>Lepas Leher</span>
                    <X className="h-2.5 w-2.5" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Feed Buttons (Click or Drag onto Pet -> +15 XP) */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              draggable={petState.petFoodCount > 0}
              onDragStart={(e) => {
                e.dataTransfer.setData("application/x-kindy-feed", "food");
              }}
              disabled={busyAction || petState.petFoodCount <= 0}
              onClick={() => void handleFeed("food")}
              className="bento-interactive inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#FED6B8] px-3.5 py-1.5 text-xs font-bold text-[#0F2033] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Cookie className="h-3.5 w-3.5 text-[#94471E]" />
              <span>Camilan</span>
              <span className="rounded-full bg-[#F8FAFC] px-1.5 py-0.5 font-mono text-[10px] tabular-nums">
                x{petState.petFoodCount}
              </span>
            </button>

            <button
              type="button"
              draggable={petState.petDrinkCount > 0}
              onDragStart={(e) => {
                e.dataTransfer.setData("application/x-kindy-feed", "drink");
              }}
              disabled={busyAction || petState.petDrinkCount <= 0}
              onClick={() => void handleFeed("drink")}
              className="bento-interactive inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#C6E8F8] px-3.5 py-1.5 text-xs font-bold text-[#0F2033] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CupSoda className="h-3.5 w-3.5 text-[#006BA0]" />
              <span>Minuman</span>
              <span className="rounded-full bg-[#F8FAFC] px-1.5 py-0.5 font-mono text-[10px] tabular-nums">
                x{petState.petDrinkCount}
              </span>
            </button>
          </div>

          {/* Drag-and-Drop Accessory Drawer (Unlock every 5 levels) */}
          <div className="w-full rounded-[22px] border-2 border-[#0F2033] bg-[#F8FAFC] p-3 shadow-[0_3px_0_#0F2033]">
            <div className="mb-2 flex items-center justify-between text-[11px] font-bold text-[#3C5269]">
              <span className="inline-flex items-center gap-1 text-[#0F2033]">
                <Sparkles className="h-3 w-3 text-[#D97706]" />
                Laci Aksesoris (Drag ke {petNickname})
              </span>
              <span className="font-mono">Lv {petState.petLevel}/50</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6 lg:grid-cols-3">
              {PET_ACCESSORIES.map((acc) => {
                const unlocked = petState.petLevel >= acc.unlockLevel;
                const equipped =
                  petState.equippedAccessoryHead === acc.id ||
                  petState.equippedAccessoryNeck === acc.id;

                return (
                  <button
                    key={acc.id}
                    type="button"
                    draggable={unlocked}
                    onDragStart={(e) => {
                      if (!unlocked) return;
                      e.dataTransfer.setData(
                        "application/x-kindy-accessory",
                        acc.id
                      );
                      e.dataTransfer.setData(
                        "application/x-kindy-slot",
                        acc.slot
                      );
                    }}
                    disabled={!unlocked || busyAction}
                    onClick={() =>
                      unlocked &&
                      void handleEquipAccessory(
                        acc.slot,
                        equipped ? null : acc.id
                      )
                    }
                    title={
                      unlocked
                        ? `Drag atau klik untuk ${equipped ? "lepas" : "pasang"} ${acc.label}`
                        : `Kebuka di Level ${acc.unlockLevel}`
                    }
                    className={cn(
                      "flex flex-col items-center justify-center rounded-xl border-[1.5px] px-1.5 py-2 text-center text-[10px] font-bold transition-all",
                      !unlocked
                        ? "cursor-not-allowed border-[#0F2033]/20 bg-[#E4ECF4] text-[#3C5269]/75"
                        : equipped
                          ? "cursor-pointer border-[#0F2033] bg-[#FEE88C] text-[#0F2033] shadow-[0_2px_0_#0F2033]"
                          : "cursor-grab border-[#0F2033] bg-[#FBF7F0] text-[#0F2033] hover:bg-[#C6E8D6] active:cursor-grabbing"
                    )}
                  >
                    {unlocked ? (
                      <>
                        <span className="line-clamp-1">{acc.label}</span>
                        <span className="mt-0.5 font-mono text-[9px] text-[#3C5269]">
                          {equipped ? "Dipakai" : acc.slot === "head" ? "Kepala" : "Leher"}
                        </span>
                      </>
                    ) : (
                      <>
                        <Lock className="mb-0.5 h-3 w-3" />
                        <span className="font-mono text-[9px]">
                          Lv {acc.unlockLevel}
                        </span>
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Info Modal (Pet Streak & Freeze Rules) */}
      <AnimatePresence>
        {infoOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setInfoOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2033]/50 p-4 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-sm rounded-[28px] border-2 border-[#0F2033] bg-[#FBF7F0] p-6 text-left shadow-[0_6px_0_#0F2033]"
            >
              <button
                type="button"
                onClick={() => setInfoOpen(false)}
                aria-label="Tutup info streak"
                className="bento-interactive absolute right-4 top-4 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#F8FAFC] text-[#0F2033]"
              >
                <X className="h-4 w-4" />
              </button>

              <h3 className="font-[family-name:var(--font-fredoka)] text-xl font-bold text-[#0F2033]">
                {petNickname} · Lv {petState.petLevel}
              </h3>
              <p className="mt-1 text-xs font-medium text-[#3C5269]">
                Rekor terpanjang: {petState.longestStreak} hari
              </p>

              <ul className="mt-4 space-y-2 text-xs leading-relaxed text-[#0F2033]">
                <li className="rounded-xl border border-[#0F2033]/20 bg-[#F8FAFC] p-2.5">
                  <strong>Beku Aman (1–3 hari):</strong> Kalau libur 1–3 hari,
                  streak membeku aman &amp; belum motong kuota.
                </li>
                <li className="rounded-xl border border-[#0F2033]/20 bg-[#F8FAFC] p-2.5">
                  <strong>Pulihkan (&gt;3 hari):</strong> Lewat 3 hari baru pecah
                  sementara &amp; bisa dikembalikan lewat tombol <em>Pulihkan</em>.
                </li>
                <li className="rounded-xl border border-[#0F2033]/20 bg-[#F8FAFC] p-2.5">
                  <strong>Kuota Bulanan by Level:</strong> Lv 1–20 dapat 3×,
                  Lv 21–40 dapat 4×, Lv 41–50 dapat 5× (reset tiap awal bulan).
                </li>
              </ul>

              <Link
                href="/settings"
                onClick={() => setInfoOpen(false)}
                className="bento-interactive mt-4 inline-flex w-full items-center justify-center rounded-full bg-[#FEE88C] py-2.5 text-xs font-bold text-[#0F2033]"
              >
                Ganti Nama Panggilan di Settings
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
