"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  BedDouble,
  Check,
  Pencil,
  RefreshCw,
  Trophy,
  X,
} from "lucide-react";
import {
  InteractivePetMonster,
  usePetSound,
} from "@/components/mascot/InteractivePetMonster";
import {
  KindyRoomBackdrop,
  ROOM_THEMES,
  StreakHeartsBar,
  useAutoRoomTimeTheme,
} from "@/components/mascot/KindyRoomBackdrop";
import { KindySpeechBubble } from "@/components/mascot/KindySpeechBubble";
import { CandyProgressBar } from "@/components/ui/CandyProgressBar";
import { KindySealBadge } from "@/components/ui/KindySealBadge";
import type { MoodType } from "@/db/schema";
import {
  MONSTER_ACTIONS,
  type MonsterActionId,
  type TapActionId,
} from "@/lib/monsterRigEngine";
import type { PetStreakState } from "@/lib/pet-streak-shared";

export function PetStreakStage({
  username,
  petNickname,
  todayMood,
  petState,
  onPetStateChange,
  onPetRenamed,
}: {
  username: string;
  petNickname: string;
  todayMood: MoodType | null;
  petState: PetStreakState;
  onPetStateChange: (next: PetStreakState) => void;
  onPetRenamed?: (nextName: string) => void;
}) {
  void todayMood;
  const shouldReduceMotion = useReducedMotion();

  const [petName, setPetName] = useState(petNickname);
  const [renaming, setRenaming] = useState(false);
  const [nameDraft, setNameDraft] = useState(petNickname);
  const [savingName, setSavingName] = useState(false);

  const [soundEnabled] = usePetSound();
  const roomTime = useAutoRoomTimeTheme();
  const currentRoom = ROOM_THEMES[roomTime];
  const isNight = currentRoom.isDark;

  const stageRef = useRef<HTMLDivElement>(null);
  const [roomGaze, setRoomGaze] = useState({ x: 0, y: 0 });
  const [activeRigAction, setActiveRigAction] =
    useState<MonsterActionId>("idle");

  const [bubbleMessage, setBubbleMessage] = useState<string | null>(null);
  const bubbleTimerRef = useRef<number | null>(null);
  const [busyRestore, setBusyRestore] = useState(false);

  useEffect(() => {
    return () => {
      if (bubbleTimerRef.current !== null) {
        window.clearTimeout(bubbleTimerRef.current);
      }
    };
  }, []);

  function showTemporarySpeech(msg: string) {
    setBubbleMessage(msg);
    if (bubbleTimerRef.current !== null) {
      window.clearTimeout(bubbleTimerRef.current);
    }
    bubbleTimerRef.current = window.setTimeout(() => {
      setBubbleMessage(null);
      bubbleTimerRef.current = null;
    }, 2800);
  }

  function handleRoomPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const normX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const normY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setRoomGaze({
      x: Math.max(-1, Math.min(1, normX)),
      y: Math.max(-1, Math.min(1, normY)),
    });
  }

  function handleTapReaction(action: TapActionId) {
    if (action === "tap_hop") {
      showTemporarySpeech("Asyik! Lompat Lompatt!");
    } else if (action === "tap_wave") {
      showTemporarySpeech(`Haii @${username}! Siap nemenin aktivitasmu hari ini.`);
    } else {
      showTemporarySpeech("Hehehe geli tauu!");
    }
  }

  async function handleSaveRename(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = nameDraft.trim();
    if (!cleaned || savingName) return;
    setSavingName(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ petNickname: cleaned }),
      });
      if (res.ok) {
        setPetName(cleaned);
        onPetRenamed?.(cleaned);
        setRenaming(false);
        showTemporarySpeech(`Yey! Sekarang panggil aku ${cleaned} ya.`);
      }
    } finally {
      setSavingName(false);
    }
  }

  async function handleRestoreStreak() {
    if (busyRestore) return;
    setBusyRestore(true);
    try {
      const res = await fetch("/api/pet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "restore_streak" }),
      });
      const data = await res.json();
      if (res.ok && data.petState) {
        onPetStateChange(data.petState);
        if (data.reaction) showTemporarySpeech(data.reaction);
      } else if (data.message) {
        showTemporarySpeech(data.message);
      }
    } finally {
      setBusyRestore(false);
    }
  }

  return (
    <section data-tour="pet-card" className="relative">
      {/* 1. Edge-to-Edge Rounded-[32px] Full-Bleed Bedroom Hero Stage */}
      <div
        ref={stageRef}
        onPointerMove={handleRoomPointerMove}
        onPointerLeave={() => setRoomGaze({ x: 0, y: 0 })}
        className="relative flex min-h-[340px] flex-col justify-between overflow-hidden rounded-[32px] p-4 pb-11 shadow-[0_4px_0_rgba(15,32,51,0.06)] sm:min-h-[420px] sm:p-6 sm:pb-12 lg:min-h-[450px]"
      >
        <KindyRoomBackdrop
          themeId={roomTime}
          pointerParallax={roomGaze}
          activeAuraColor={MONSTER_ACTIONS[activeRigAction].auraColor}
          streakDays={petState.currentStreak}
        />

        {/* Top Row Inside Stage: Coral Freeze Hearts (Left) + Rename Pill Only (Right) */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <StreakHeartsBar
              remaining={petState.freezeRemaining}
              quota={petState.freezeQuota}
              isFrozen={petState.streakStatus === "frozen"}
              isNight={isNight}
            />

            {petState.streakStatus === "broken_recoverable" &&
              petState.streakBrokenFrom > 0 && (
                <button
                  type="button"
                  disabled={busyRestore}
                  onClick={() => void handleRestoreStreak()}
                  className="duo-btn-gold inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold disabled:opacity-55"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>Pulihkan ({petState.streakBrokenFrom})</span>
                </button>
              )}
          </div>

          <div className="flex items-center">
            {renaming ? (
              <form
                onSubmit={handleSaveRename}
                className="flex items-center gap-1.5 rounded-full bg-[#FCFEFF]/95 px-2.5 py-1 shadow-[0_2px_0_rgba(15,32,51,0.08)]"
              >
                <input
                  type="text"
                  required
                  maxLength={40}
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  autoFocus
                  aria-label="Nama baru pet"
                  className="duo-input w-28 rounded-full px-2.5 py-0.5 text-xs font-bold sm:w-36"
                />
                <button
                  type="submit"
                  disabled={savingName || !nameDraft.trim()}
                  aria-label="Simpan nama pet"
                  className="duo-btn-mint inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full disabled:opacity-50"
                >
                  <Check className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNameDraft(petName);
                    setRenaming(false);
                  }}
                  aria-label="Batal rename"
                  className="duo-btn-secondary inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </form>
            ) : (
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FCFEFF]/90 py-1 pl-3 pr-1.5 shadow-[0_2px_0_rgba(15,32,51,0.06)] backdrop-blur-xs">
                <span className="font-[family-name:var(--font-fredoka)] text-sm font-bold text-[#0F2033]">
                  {petName}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setNameDraft(petName);
                    setRenaming(true);
                  }}
                  aria-label={`Ubah nama ${petName}`}
                  title="Ganti nama pet"
                  className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-[#EAF1F7] text-[#3C5269] transition-colors hover:bg-[#E1F3FE] hover:text-[#00527D]"
                >
                  <Pencil className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Center: Big Interactive Kindy + Temporary Speech Bubble */}
        <div className="relative z-10 mt-auto flex flex-col items-center justify-end pt-8 sm:pt-12">
          <div className="relative flex flex-col items-center">
            <AnimatePresence>
              {bubbleMessage && (
                <motion.div
                  key={bubbleMessage}
                  initial={
                    shouldReduceMotion
                      ? false
                      : { opacity: 0, y: 8, scale: 0.94 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={
                    shouldReduceMotion
                      ? undefined
                      : { opacity: 0, y: -4, scale: 0.96 }
                  }
                  transition={{ type: "spring", stiffness: 320, damping: 24 }}
                  className="pointer-events-none absolute -top-11 z-20 w-max max-w-[260px] sm:-top-13"
                >
                  <KindySpeechBubble variant="soft" align="center">
                    <p className="text-center text-xs font-bold leading-snug text-[#0F2033]">
                      {bubbleMessage}
                    </p>
                  </KindySpeechBubble>
                </motion.div>
              )}
            </AnimatePresence>

            <InteractivePetMonster
              petName={petName}
              equippedHead={petState.equippedAccessoryHead}
              equippedNeck={petState.equippedAccessoryNeck}
              soundEnabled={soundEnabled}
              externalPointerGaze={roomGaze}
              onTapAction={handleTapReaction}
              onActionChange={setActiveRigAction}
              className="h-[214px] w-[228px] translate-y-2 sm:h-[260px] sm:w-[276px]"
            />
          </div>
        </div>
      </div>

      {/* 2. Overlapping Floating Status Strip (-mt-7 cutting cleanly across bottom edge of room) */}
      <div className="relative z-20 -mt-7 mx-3 sm:mx-5">
        <div className="kindy-surface-card flex flex-col gap-3 rounded-3xl px-4 py-3.5 shadow-[0_4px_0_rgba(15,32,51,0.08)] sm:flex-row sm:items-center sm:gap-5 sm:px-6 sm:py-4">
          {/* Left: Gold Level Seal (48px) + Bold "Level" Label */}
          <div className="flex shrink-0 items-center gap-2.5">
            <KindySealBadge
              variant="level"
              tone="gold"
              size="md"
              value={petState.petLevel}
              label={`Level ${petState.petLevel}`}
            />
            <span className="font-[family-name:var(--font-fredoka)] text-lg font-bold tracking-tight text-[#0F2033] sm:text-xl">
              Level
            </span>
          </div>

          <span
            aria-hidden="true"
            className="hidden h-10 w-[1.5px] shrink-0 bg-[#E6EEF5] sm:block"
          />

          {/* Middle: Pure XP Candy Progress Bar + XP Count */}
          <div className="min-w-0 flex-1">
            <CandyProgressBar
              tone="gold"
              height="lg"
              label="XP"
              showValue={false}
              value={petState.petXp}
              max={petState.petXpNeeded}
              rewardSlot={
                <span className="inline-flex items-center gap-2">
                  <span className="font-mono text-[11px] font-extrabold tabular-nums text-[#3C5269]">
                    {petState.petXp}/{petState.petXpNeeded} XP
                  </span>
                  <span
                    title="Hadiah aksesoris tiap kelipatan 5 level"
                    className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#E3B210] bg-[#FFF3BF] text-[#4A3200]"
                  >
                    <Trophy className="h-3.5 w-3.5" strokeWidth={2.4} />
                  </span>
                </span>
              }
            />
          </div>

          {/* Right: Kamar Kindy Button Beside Level/XP Bar */}
          <Link
            href="/pet"
            className="duo-btn-primary inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold"
          >
            <BedDouble className="h-3.5 w-3.5" />
            <span>Kamar {petName}</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
