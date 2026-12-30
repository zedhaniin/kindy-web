"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "motion/react";
import {
  Check,
  Flame,
  Pencil,
  RefreshCw,
  Snowflake,
  Sparkles,
  X,
} from "lucide-react";
import { KindySpeechBubble } from "@/components/mascot/KindySpeechBubble";
import { Mascot, type MascotPose } from "@/components/mascot/Mascot";
import {
  AccessorySvg,
  HEAD_OFFSET_CLASS,
  NECK_OFFSET_CLASS,
} from "@/components/pet/PetAccessories";
import type { MoodType } from "@/db/schema";
import { MOOD_MAP } from "@/lib/moods";
import type { PetStreakState } from "@/lib/pet-streak-shared";
import { cn } from "@/lib/utils";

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
  const moodMeta = todayMood ? MOOD_MAP[todayMood] : null;
  const isNegativeToday = Boolean(moodMeta?.isNegative);

  const [petName, setPetName] = useState(petNickname);
  const [renaming, setRenaming] = useState(false);
  const [nameDraft, setNameDraft] = useState(petNickname);
  const [savingName, setSavingName] = useState(false);

  const [tapPose, setTapPose] = useState<MascotPose | null>(null);
  const [bounceKey, setBounceKey] = useState(0);
  const [tapIdx, setTapIdx] = useState(0);
  const [speechText, setSpeechText] = useState(
    `Haloo, gimana kabarnya @${username}?`
  );
  const [busyRestore, setBusyRestore] = useState(false);

  const greetingLines = [
    `Haloo, gimana kabarnya @${username}?`,
    "Pelan-pelan aja hari ini, aman kok!",
    "Siap nemenin kamu beresin aktivitas hari ini.",
    "Jangan lupa minum air bentar ya!",
  ];

  const activePose: MascotPose =
    tapPose ?? (isNegativeToday ? "comfort" : "wave");
  const stageColor = moodMeta ? moodMeta.badgeBgVar : "#AEE2FA";
  const xpPercent = Math.min(
    100,
    Math.round((petState.petXp / Math.max(1, petState.petXpNeeded)) * 100)
  );

  function handleDirectTapPet() {
    const cycle: MascotPose[] = ["celebrate", "hero", "wave"];
    const nextIdx = tapIdx + 1;
    setTapIdx(nextIdx);
    setTapPose(cycle[tapIdx % cycle.length]);
    setSpeechText(greetingLines[nextIdx % greetingLines.length]);
    setBounceKey((k) => k + 1);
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
        setBounceKey((k) => k + 1);
        setSpeechText(`Yey! Sekarang panggil aku ${cleaned} ya.`);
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
        setTapPose("celebrate");
        setBounceKey((k) => k + 1);
        if (data.reaction) setSpeechText(data.reaction);
      } else if (data.message) {
        setSpeechText(data.message);
      }
    } finally {
      setBusyRestore(false);
    }
  }

  return (
    <section
      data-tour="pet-card"
      style={{ backgroundColor: stageColor }}
      className="relative overflow-hidden rounded-[34px] border-2 border-[#0F2033] p-5 shadow-[0_6px_0_#0F2033] transition-colors duration-300 sm:p-7"
    >
      {/* Subtle Light Wash Circles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#F8FAFC]/30"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-10 bottom-12 h-32 w-32 rounded-full bg-[#F8FAFC]/20"
      />

      {/* Top Row: Left Pet Name + Rename | Right Streak Count */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <div>
          {renaming ? (
            <form
              onSubmit={handleSaveRename}
              className="flex items-center gap-1.5"
            >
              <input
                type="text"
                required
                maxLength={40}
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                autoFocus
                aria-label="Nama baru pet"
                className="kindy-input w-36 rounded-full px-3 py-1 text-xs font-bold sm:w-44"
              />
              <button
                type="submit"
                disabled={savingName || !nameDraft.trim()}
                aria-label="Simpan nama pet"
                className="bento-interactive inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#C6E8D6] text-[#0F2033] disabled:opacity-50"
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
                className="bento-interactive inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#F8FAFC] text-[#0F2033]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </form>
          ) : (
            <div className="inline-flex items-center gap-2">
              <span className="font-[family-name:var(--font-fredoka)] text-xl font-bold text-[#0F2033] sm:text-2xl">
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
                className="bento-interactive inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#F8FAFC] text-[#0F2033]"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {petState.streakStatus === "frozen" && (
            <span className="inline-flex items-center gap-1 rounded-full border-2 border-[#0F2033] bg-[#C6E8F8] px-3 py-1 text-[11px] font-bold text-[#0F2033]">
              <Snowflake className="h-3.5 w-3.5 text-[#006BA0]" />
              <span>Beku Aman</span>
            </span>
          )}

          {petState.streakStatus === "broken_recoverable" &&
            petState.streakBrokenFrom > 0 && (
              <button
                type="button"
                disabled={busyRestore}
                onClick={() => void handleRestoreStreak()}
                className="bento-interactive inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#FEE88C] px-3 py-1 text-[11px] font-bold text-[#0F2033] disabled:opacity-55"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Pulihkan ({petState.streakBrokenFrom})</span>
              </button>
            )}

          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0F2033] bg-[#F8FAFC] px-3.5 py-1 font-mono text-xs font-extrabold tabular-nums text-[#0F2033] shadow-[0_3px_0_#0F2033]">
            <Flame className="h-3.5 w-3.5 text-[#D97706]" />
            <span>{petState.currentStreak} Hari</span>
          </span>
        </div>
      </div>

      {/* Center: Speech Bubble + Mascot + Small Wardrobe CTA Button */}
      <div className="relative z-10 mt-4 flex flex-col items-center text-center">
        <KindySpeechBubble align="center" className="max-w-xs sm:max-w-sm">
          <p className="text-xs font-bold leading-relaxed text-[#0F2033] sm:text-sm">
            “{speechText}”
          </p>
        </KindySpeechBubble>

        <motion.button
          key={bounceKey}
          type="button"
          onClick={handleDirectTapPet}
          aria-label={`Ketuk ${petName}`}
          initial={{ scale: 0.95 }}
          animate={{ scale: [0.95, 1.06, 1] }}
          transition={{ duration: 0.34 }}
          className="relative mt-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#006BA0]"
        >
          <Mascot pose={activePose} size={184} float priority />

          {petState.equippedAccessoryHead && (
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute z-20",
                HEAD_OFFSET_CLASS[petState.equippedAccessoryHead] ??
                  "top-[8%] left-[47%] -translate-x-1/2"
              )}
            >
              <AccessorySvg id={petState.equippedAccessoryHead} />
            </span>
          )}

          {petState.equippedAccessoryNeck && (
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute z-20",
                NECK_OFFSET_CLASS[petState.equippedAccessoryNeck] ??
                  "top-[47%] left-[47%] -translate-x-1/2"
              )}
            >
              <AccessorySvg id={petState.equippedAccessoryNeck} />
            </span>
          )}
        </motion.button>

        {/* Soft Ground Shadow */}
        <div
          aria-hidden="true"
          className="-mt-3 h-3.5 w-32 rounded-full bg-[#0F2033]/15"
        />

        {/* Compact Wardrobe CTA Pill (not full width) */}
        <div className="mt-4">
          <Link
            href="/pet"
            className="kindy-pill-btn inline-flex items-center gap-2 bg-[#0F2033] px-5 py-2 text-xs font-bold text-[#FEE88C]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Lemari {petName}</span>
          </Link>
        </div>
      </div>

      {/* Bottom: Level + XP Progress Bar */}
      <div className="relative z-10 mx-auto mt-5 max-w-xl space-y-1.5 rounded-2xl border-2 border-[#0F2033] bg-[#FFFDF8] px-4 py-3 shadow-[0_4px_0_#0F2033]">
        <div className="flex items-center justify-between text-xs font-bold text-[#0F2033]">
          <span className="inline-flex items-center gap-1.5">
            <span className="rounded-full border-[1.5px] border-[#0F2033] bg-[#FEE88C] px-2.5 py-0.5 font-mono text-[11px] font-extrabold tabular-nums">
              Lv {petState.petLevel}
            </span>
            <span className="text-[11px] text-[#3C5269]">
              Level Pet
            </span>
          </span>
          <span className="font-mono text-[11px] font-extrabold tabular-nums text-[#0F2033]">
            {petState.petXp} / {petState.petXpNeeded} XP
          </span>
        </div>

        <div className="h-3 w-full overflow-hidden rounded-full border-2 border-[#0F2033] bg-[#E4ECF4] p-0.5">
          <div
            style={{ width: `${Math.max(5, xpPercent)}%` }}
            className="h-full rounded-full bg-[#006BA0] transition-all duration-300"
          />
        </div>
      </div>
    </section>
  );
}
