"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  BedDouble,
  Check,
  Gift,
  Pencil,
  RefreshCw,
  Volume2,
  VolumeX,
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
import { CandyProgressBar } from "@/components/ui/CandyProgressBar";
import { KindySealBadge } from "@/components/ui/KindySealBadge";
import { TapeTab } from "@/components/ui/StationeryAccents";
import type { MoodType } from "@/db/schema";
import {
  MONSTER_ACTIONS,
  type MonsterActionId,
  type TapActionId,
} from "@/lib/monsterRigEngine";
import { MOOD_MAP } from "@/lib/moods";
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
  const moodMeta = todayMood ? MOOD_MAP[todayMood] : null;
  const isNegativeToday = Boolean(moodMeta?.isNegative);

  const [petName, setPetName] = useState(petNickname);
  const [renaming, setRenaming] = useState(false);
  const [nameDraft, setNameDraft] = useState(petNickname);
  const [savingName, setSavingName] = useState(false);

  const [soundEnabled, toggleSound] = usePetSound();
  const roomTime = useAutoRoomTimeTheme();
  const currentRoom = ROOM_THEMES[roomTime];
  const isNight = currentRoom.isDark;

  const stageRef = useRef<HTMLDivElement>(null);
  const [roomGaze, setRoomGaze] = useState({ x: 0, y: 0 });
  const [activeRigAction, setActiveRigAction] =
    useState<MonsterActionId>("idle");

  const [speechText, setSpeechText] = useState(
    isNegativeToday
      ? `Pelan-pelan aja hari ini ya @${username}, aku temenin.`
      : `Haloo, gimana kabarnya @${username}?`
  );
  const [busyRestore, setBusyRestore] = useState(false);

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
      setSpeechText("Hap! Lompat dikit biar makin semangat!");
    } else if (action === "tap_wave") {
      setSpeechText(`Haii @${username}! Siap nemenin aktivitasmu hari ini.`);
    } else {
      setSpeechText("Hehe geli tauu! Jangan lupa minum air bentar ya.");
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
      className="kindy-surface-card relative rounded-3xl"
    >
      {/* Full-bleed Rounded-3xl Living Bedroom Scene (No Heavy Border Frame) */}
      <div
        ref={stageRef}
        onPointerMove={handleRoomPointerMove}
        onPointerLeave={() => setRoomGaze({ x: 0, y: 0 })}
        className="relative flex min-h-[340px] flex-col justify-between overflow-hidden rounded-t-3xl p-4 sm:min-h-[430px] sm:p-6 lg:min-h-[460px]"
      >
        <KindyRoomBackdrop
          themeId={roomTime}
          pointerParallax={roomGaze}
          activeAuraColor={MONSTER_ACTIONS[activeRigAction].auraColor}
          streakDays={petState.currentStreak}
        />

        {/* Top Row: Heart Health Bar (Left) & Borderless White Streak Pill with Gold Seal (Right) */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5">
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

          <div
            aria-label={`Streak aktif ${petState.currentStreak} hari`}
            className="inline-flex items-center gap-2 rounded-full bg-[#FCFEFF]/95 py-1 pl-1.5 pr-3.5 shadow-[0_2px_0_rgba(15,32,51,0.08)] backdrop-blur-xs"
          >
            <KindySealBadge
              variant="streak"
              tone="gold"
              size="sm"
              className="scale-90"
            />
            <div className="flex items-baseline gap-1 leading-none">
              <span className="font-mono text-sm font-extrabold tabular-nums text-[#0F2033]">
                {petState.currentStreak}
              </span>
              <span className="text-[11px] font-bold text-[#3C5269]">hari</span>
            </div>
          </div>
        </div>

        {/* Bottom Center: Interactive 60fps Kindy Anchored Cleanly on Rug */}
        <div className="relative z-10 mt-auto flex flex-col items-center justify-end pt-10 sm:pt-14">
          <InteractivePetMonster
            petName={petName}
            equippedHead={petState.equippedAccessoryHead}
            equippedNeck={petState.equippedAccessoryNeck}
            soundEnabled={soundEnabled}
            externalPointerGaze={roomGaze}
            onTapAction={handleTapReaction}
            onActionChange={setActiveRigAction}
            className="h-[208px] w-[222px] translate-y-2 sm:h-[252px] sm:w-[268px]"
          />
        </div>
      </div>

      {/* Integrated Clean Footer Bar: Pet Name, Speech, Sound, Candy Level XP & Kamar CTA */}
      <div className="relative rounded-b-3xl border-t-[1.5px] border-[#E6EEF5] bg-[#FCFEFF] px-4 py-3.5 sm:px-6 sm:py-4">
        <TapeTab
          tilt={-3}
          tone="kraft"
          className="absolute -top-2 right-10 hidden sm:inline-block"
        />
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="min-w-0 flex-1">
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
                    className="duo-input w-36 rounded-full px-3 py-1 text-xs font-bold sm:w-44"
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
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#0F2033]">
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
                    className="duo-btn-secondary inline-flex h-6.5 w-6.5 cursor-pointer items-center justify-center rounded-full"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                  <span className="truncate text-xs font-medium text-[#3C5269]">
                    “{speechText}”
                  </span>
                </div>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={toggleSound}
                aria-pressed={soundEnabled}
                aria-label={
                  soundEnabled ? "Matikan suara pet" : "Aktifkan suara pet"
                }
                title={soundEnabled ? "Suara pet aktif" : "Suara pet mati"}
                className="duo-btn-secondary inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
              >
                {soundEnabled ? (
                  <Volume2 className="h-4 w-4 text-[#006BA0]" />
                ) : (
                  <VolumeX className="h-4 w-4 text-[#3C5269]" />
                )}
              </button>

              <Link
                href="/pet"
                className="duo-btn-primary inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-bold"
              >
                <BedDouble className="h-3.5 w-3.5" />
                <span>Kamar {petName}</span>
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <KindySealBadge
              variant="level"
              tone="gold"
              size="sm"
              value={petState.petLevel}
              label={`Level ${petState.petLevel}`}
            />
            <div className="min-w-0 flex-1">
              <CandyProgressBar
                tone="gold"
                height="md"
                label={`Level ${petState.petLevel} · Pet XP`}
                value={petState.petXp}
                max={petState.petXpNeeded}
                rewardSlot={
                  <span
                    title="Hadiah aksesoris tiap kelipatan 5 level"
                    className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#FFF6CF] text-[#C99100]"
                  >
                    <Gift className="h-3 w-3" />
                  </span>
                }
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
