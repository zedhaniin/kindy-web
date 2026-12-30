"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Cookie,
  CupSoda,
  Info,
  ListChecks,
  Lock,
  Pencil,
  RefreshCw,
  Snowflake,
  Trophy,
  X,
} from "lucide-react";
import { Mascot, type MascotPose } from "@/components/mascot/Mascot";
import { MoodPeekMonster } from "@/components/mascot/MoodPeekMonster";
import {
  AccessorySvg,
  HEAD_OFFSET_CLASS,
  NECK_OFFSET_CLASS,
} from "@/components/pet/PetAccessories";
import type { MoodType } from "@/db/schema";
import { MOOD_MAP } from "@/lib/moods";
import {
  PET_ACCESSORIES,
  type DailyQuestDto,
  type PetAccessorySlot,
  type PetFeedItem,
  type PetStreakState,
} from "@/lib/pet-streak-shared";
import { cn } from "@/lib/utils";

type PetViewMode = "quests" | "wardrobe";
type WardrobeTab = "all" | "head" | "neck";

/** Custom SVG Coat Hanger icon for Wardrobe switcher */
function WardrobeHangerIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className ?? "h-5 w-5"}
    >
      <path d="M12 7a2.2 2.2 0 1 0-2-3.1" />
      <path d="M12 7v2l8.2 5.4a1.6 1.6 0 0 1-.9 2.9H4.7a1.6 1.6 0 0 1-.9-2.9L12 9" />
    </svg>
  );
}

export function PetWardrobeWorkspace({
  username,
  initialPetNickname,
  todayMood,
  initialPetState,
  dailyQuests,
}: {
  username: string;
  initialPetNickname: string;
  todayMood: MoodType | null;
  initialPetState: PetStreakState;
  dailyQuests: DailyQuestDto[];
}) {
  const router = useRouter();
  const moodMeta = todayMood ? MOOD_MAP[todayMood] : null;
  const stageColor = "#EAF6FC";

  const [petState, setPetState] = useState<PetStreakState>(initialPetState);
  const [petName, setPetName] = useState(initialPetNickname);
  const [renaming, setRenaming] = useState(false);
  const [nameDraft, setNameDraft] = useState(initialPetNickname);
  const [savingName, setSavingName] = useState(false);

  const [viewMode, setViewMode] = useState<PetViewMode>("quests");
  const [tab, setTab] = useState<WardrobeTab>("all");
  const [tapPose, setTapPose] = useState<MascotPose | null>(null);
  const [bounceKey, setBounceKey] = useState(0);
  const [tapIdx, setTapIdx] = useState(0);
  const [actionToast, setActionToast] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState(false);
  const [dragOverZone, setDragOverZone] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);

  const activePose: MascotPose =
    tapPose ?? (moodMeta?.isNegative ? "comfort" : "wave");

  const xpPercent = Math.min(
    100,
    Math.round((petState.petXp / Math.max(1, petState.petXpNeeded)) * 100)
  );
  const completedQuestsCount = dailyQuests.filter((q) => q.completed).length;

  const filteredAccessories = PET_ACCESSORIES.filter((acc) => {
    if (tab === "head") return acc.slot === "head";
    if (tab === "neck") return acc.slot === "neck";
    return true;
  });

  function showToast(label: string) {
    setActionToast(label);
    window.setTimeout(() => {
      setActionToast((curr) => (curr === label ? null : curr));
    }, 1800);
  }

  function handleDirectTapPet() {
    const cycle: MascotPose[] = ["celebrate", "hero", "wave"];
    setTapIdx((i) => i + 1);
    setTapPose(cycle[tapIdx % cycle.length]);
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
        setRenaming(false);
        setBounceKey((k) => k + 1);
        showToast(`Nama diubah ke ${cleaned}`);
        router.refresh();
      }
    } finally {
      setSavingName(false);
    }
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
        setPetState(data.petState);
        setTapPose("celebrate");
        setBounceKey((k) => k + 1);
        showToast(
          data.leveledUp
            ? `Naik Level ${data.petState.petLevel}! (+${data.xpGain ?? 15} XP)`
            : `+${data.xpGain ?? 15} XP`
        );
        router.refresh();
      } else if (data.message) {
        showToast(data.message);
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
        setPetState(data.petState);
        setBounceKey((k) => k + 1);
        showToast(accessoryId ? "Outfit terpasang!" : "Disimpan ke lemari");
        router.refresh();
      } else if (data.message) {
        showToast(data.message);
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
        setPetState(data.petState);
        setTapPose("celebrate");
        setBounceKey((k) => k + 1);
        showToast("Streak berhasil dipulihkan!");
        router.refresh();
      } else if (data.message) {
        showToast(data.message);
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
    <div className="duo-card overflow-hidden rounded-[32px]">
      {/* 1A. Mobile Slim Pet Strip (< lg, below floating pill navbar) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#DCE6F0] bg-[#FFFDF8] px-4 py-2.5 lg:hidden">
        <div className="min-w-0">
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
                className="duo-input w-32 rounded-full px-3 py-0.5 text-xs font-bold"
              />
              <button
                type="submit"
                disabled={savingName || !nameDraft.trim()}
                aria-label="Simpan nama"
                className="duo-btn-mint inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full"
              >
                <Check className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setNameDraft(petName);
                  setRenaming(false);
                }}
                aria-label="Batal"
                className="duo-btn-secondary inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </form>
          ) : (
            <div className="flex items-center gap-2">
              <span className="font-[family-name:var(--font-fredoka)] text-lg font-bold tracking-tight text-[#0F2033]">
                {petName}
              </span>
              <button
                type="button"
                onClick={() => {
                  setNameDraft(petName);
                  setRenaming(true);
                }}
                aria-label={`Ubah nama ${petName}`}
                className="duo-btn-butter inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full"
              >
                <Pencil className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] font-bold text-[#3C5269]">
            Pulih {petState.freezeRemaining}/{petState.freezeQuota}
          </span>
          <button
            type="button"
            onClick={() => setInfoOpen(true)}
            aria-label="Info aturan streak"
            className="duo-btn-secondary inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold"
          >
            <Info className="h-3 w-3 text-[#006BA0]" />
            <span>Aturan</span>
          </button>
        </div>
      </div>

      {/* 1B. Desktop Colored Top Banner Card (lg+) */}
      <header className="hidden border-b-2 border-[#004E75] bg-[#006BA0] px-6 pt-5 pb-4 text-[#F8FAFC] lg:block">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Left: Mini Emblem + Pet Name & Rename */}
          <div className="flex min-w-0 items-center gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#CFA019] bg-[#FEE88C]">
              <MoodPeekMonster outlined size={36} className="-mb-1.5" />
            </span>

            <div className="min-w-0">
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
                    className="duo-input w-32 rounded-full px-3 py-0.5 text-xs font-bold sm:w-40"
                  />
                  <button
                    type="submit"
                    disabled={savingName || !nameDraft.trim()}
                    aria-label="Simpan nama"
                    className="duo-btn-mint inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNameDraft(petName);
                      setRenaming(false);
                    }}
                    aria-label="Batal"
                    className="duo-btn-secondary inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </form>
              ) : (
                <div className="flex items-center gap-2">
                  <h1 className="truncate font-[family-name:var(--font-fredoka)] text-xl font-bold leading-none tracking-tight text-[#F8FAFC] sm:text-2xl">
                    {petName}
                  </h1>
                  <button
                    type="button"
                    onClick={() => {
                      setNameDraft(petName);
                      setRenaming(true);
                    }}
                    aria-label={`Ubah nama ${petName}`}
                    className="duo-btn-secondary inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
              <p className="mt-0.5 font-mono text-[11px] font-bold text-[#C6E8F8]">
                @{username} · Ruang Pet
              </p>
            </div>
          </div>

          {/* Right: Aturan + Back to Home */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setInfoOpen(true)}
              aria-label="Info aturan streak"
              className="duo-btn-secondary inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full sm:w-auto sm:gap-1.5 sm:px-3.5"
            >
              <Info className="h-4 w-4 text-[#006BA0]" />
              <span className="hidden text-xs font-bold sm:inline">Aturan</span>
            </button>

            <Link
              href="/home"
              className="duo-btn-butter inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Home</span>
            </Link>
          </div>
        </div>

        {/* Embedded Level + XP Progress Bar */}
        <div className="mt-3.5 border-t border-[#C6E8F8]/30 pt-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
            <div className="flex items-center gap-2">
              <span className="rounded-full border-2 border-[#CFA019] bg-[#FEE88C] px-2.5 py-0.5 font-mono text-[11px] font-extrabold tabular-nums text-[#0F2033]">
                Lv {petState.petLevel}
              </span>
              <span className="font-mono text-[11px] text-[#C6E8F8]">
                Kuota Pulih {petState.freezeRemaining}/{petState.freezeQuota}
              </span>
            </div>

            <span className="font-mono text-[11px] font-extrabold tabular-nums text-[#F8FAFC]">
              {petState.petXp} / {petState.petXpNeeded} XP
            </span>
          </div>

          <div className="mt-2 h-3 w-full overflow-hidden rounded-full border-2 border-[#004E75] bg-[#FFFDF8] p-0.5">
            <div
              style={{ width: `${Math.max(6, xpPercent)}%` }}
              className="h-full rounded-full bg-[#FEE88C] transition-all duration-300"
            />
          </div>
        </div>
      </header>

      {/* 2. Clean Polos Pet Stage (Q4: no hills, clouds, or sun) */}
      <section
        style={{ backgroundColor: stageColor }}
        className="relative overflow-hidden border-b-2 border-[#DCE6F0] transition-colors duration-300"
      >
        {/* Interactive Foreground: Mobile 2-col flanking top + Centered Kindy below | Desktop 1 row */}
        <div className="relative z-10 grid grid-cols-2 items-start gap-3 px-4 pt-4 pb-5 sm:grid-cols-12 sm:items-center sm:px-6 sm:pt-5 sm:pb-6">
          {/* Left Flank: Calendar-Shaped Streak Card + Rekor */}
          <div className="col-span-1 flex flex-col items-start gap-2 sm:col-span-3 sm:order-1">
            <div className="duo-card w-[92px] overflow-hidden rounded-2xl text-center sm:w-[104px]">
              <div className="flex items-center justify-center gap-4 border-b-2 border-[#D47A7A] bg-[#F6C6C6] py-1">
                <span className="h-2 w-2 rounded-full border border-[#AC5252] bg-[#FFFDF8]" />
                <span className="h-2 w-2 rounded-full border border-[#AC5252] bg-[#FFFDF8]" />
              </div>
              <div className="px-2 py-1.5 sm:py-2">
                <p className="font-[family-name:var(--font-titan)] text-2xl leading-none tabular-nums text-[#0F2033] sm:text-3xl">
                  {petState.currentStreak}
                </p>
                <p className="mt-1 text-[9px] font-extrabold uppercase tracking-wider text-[#3C5269] sm:text-[10px]">
                  Hari Streak
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full border-2 border-[#DCE6F0] border-b-[3px] border-b-[#C4D4E4] bg-[#FFFDF8] px-2.5 py-0.5 font-mono text-[10px] font-extrabold tabular-nums text-[#0F2033] sm:text-[11px]">
                <Trophy className="h-3 w-3 text-[#006BA0]" />
                <span>Rekor {petState.longestStreak}</span>
              </span>

              {petState.streakStatus === "frozen" && (
                <span className="inline-flex items-center gap-1 rounded-full border-2 border-[#4BA3D6] border-b-[3px] border-b-[#2E86B8] bg-[#E4F5FE] px-2.5 py-0.5 text-[10px] font-bold text-[#0F2033]">
                  <Snowflake className="h-3 w-3 text-[#006BA0]" />
                  <span>Beku</span>
                </span>
              )}

              {moodMeta && (
                <span
                  style={{
                    backgroundColor: moodMeta.badgeBgVar,
                    borderColor: moodMeta.softBorderHex,
                    borderBottomColor: moodMeta.softLipHex,
                  }}
                  className="inline-flex items-center rounded-full border-2 border-b-[3px] px-2.5 py-0.5 text-[10px] font-bold text-[#0F2033]"
                >
                  Mood: {moodMeta.label}
                </span>
              )}
            </div>
          </div>

          {/* Right Flank: Bekal Pet Only (Draggable & Clickable) */}
          <div className="col-span-1 flex flex-col items-end gap-1.5 sm:col-span-3 sm:order-3">
            <span className="rounded-full border border-[#C4D4E4] bg-[#FFFDF8]/90 px-2.5 py-0.5 font-mono text-[9px] font-extrabold uppercase tracking-wider text-[#3C5269] sm:text-[10px]">
              Bekal · +15 XP
            </span>
            <div className="flex flex-col items-stretch gap-1.5">
              <button
                type="button"
                draggable={petState.petFoodCount > 0}
                onDragStart={(e) =>
                  e.dataTransfer.setData("application/x-kindy-feed", "food")
                }
                disabled={busyAction || petState.petFoodCount <= 0}
                onClick={() => void handleFeed("food")}
                title="Klik atau drag Camilan ke pet (+15 XP)"
                className="duo-btn-peach inline-flex cursor-pointer items-center justify-between gap-2 rounded-2xl px-3 py-1.5 text-[11px] font-bold disabled:cursor-not-allowed disabled:opacity-50 sm:px-3.5 sm:py-2 sm:text-xs"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Cookie className="h-3.5 w-3.5 text-[#94471E]" />
                  <span>Camilan</span>
                </span>
                <span className="rounded-full border border-[#D4844A] bg-[#FFFDF8] px-1.5 py-0.5 font-mono text-[10px] font-extrabold tabular-nums">
                  x{petState.petFoodCount}
                </span>
              </button>

              <button
                type="button"
                draggable={petState.petDrinkCount > 0}
                onDragStart={(e) =>
                  e.dataTransfer.setData("application/x-kindy-feed", "drink")
                }
                disabled={busyAction || petState.petDrinkCount <= 0}
                onClick={() => void handleFeed("drink")}
                title="Klik atau drag Minuman ke pet (+15 XP)"
                className="duo-btn-secondary inline-flex cursor-pointer items-center justify-between gap-2 rounded-2xl px-3 py-1.5 text-[11px] font-bold disabled:cursor-not-allowed disabled:opacity-50 sm:px-3.5 sm:py-2 sm:text-xs"
              >
                <span className="inline-flex items-center gap-1.5">
                  <CupSoda className="h-3.5 w-3.5 text-[#006BA0]" />
                  <span>Minuman</span>
                </span>
                <span className="rounded-full border border-[#C4D4E4] bg-[#E4F5FE] px-1.5 py-0.5 font-mono text-[10px] font-extrabold tabular-nums">
                  x{petState.petDrinkCount}
                </span>
              </button>
            </div>
          </div>

          {/* Center: Clean Centered Kindy */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverZone(true);
            }}
            onDragLeave={() => setDragOverZone(false)}
            onDrop={handleDropOnPet}
            className="relative col-span-2 -mt-2 flex flex-col items-center justify-end sm:col-span-6 sm:order-2 sm:mt-0"
          >
            <AnimatePresence>
              {actionToast && (
                <motion.span
                  initial={{ opacity: 0, y: 8, scale: 0.9 }}
                  animate={{ opacity: 1, y: -14, scale: 1.05 }}
                  exit={{ opacity: 0, y: -24 }}
                  className="pointer-events-none absolute -top-2 z-30 rounded-full border-2 border-[#CFA019] border-b-[3px] border-b-[#A87E00] bg-[#FEE88C] px-3.5 py-1 font-mono text-xs font-extrabold text-[#0F2033]"
                >
                  {actionToast}
                </motion.span>
              )}
            </AnimatePresence>

            <div
              className={cn(
                "flex flex-col items-center rounded-full p-2 transition-all",
                dragOverZone &&
                  "bg-[#FFFDF8]/75 ring-4 ring-dashed ring-[#006BA0]"
              )}
            >
              <motion.button
                key={bounceKey}
                type="button"
                onClick={handleDirectTapPet}
                aria-label={`Ketuk ${petName}`}
                initial={{ scale: 0.95 }}
                animate={{ scale: [0.95, 1.06, 1] }}
                transition={{ duration: 0.34 }}
                className="relative cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#006BA0]"
              >
                <Mascot
                  pose={activePose}
                  size={180}
                  className="h-[158px] w-[158px] sm:h-[192px] sm:w-[192px]"
                  float
                  priority
                />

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
              <div
                aria-hidden="true"
                className="-mt-3 h-3.5 w-32 rounded-full bg-[#0F2033]/12"
              />
            </div>

            {dragOverZone && (
              <span className="mt-1 rounded-full border-2 border-[#CFA019] bg-[#FEE88C] px-3 py-0.5 text-[11px] font-bold text-[#0F2033]">
                Lepas buat dipakai / dikasih!
              </span>
            )}
          </div>
        </div>
      </section>

      {/* 3. Integrated Cream Lower Sheet: Mode Bar + Misi Harian / Wardrobe */}
      <div className="bg-[#FFFDF8] p-4 sm:p-6">
        {/* Top Mode Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#DCE6F0] pb-4">
          <div className="inline-flex items-center gap-1 rounded-full border-2 border-[#DCE6F0] border-b-[3px] border-b-[#C4D4E4] bg-[#FBF7F0] p-1">
            <button
              type="button"
              onClick={() => setViewMode("quests")}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors",
                viewMode === "quests"
                  ? "bg-[#006BA0] text-[#F8FAFC]"
                  : "text-[#3C5269] hover:text-[#0F2033]"
              )}
            >
              <ListChecks className="h-3.5 w-3.5" />
              <span>Misi Harian</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode("wardrobe")}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors",
                viewMode === "wardrobe"
                  ? "bg-[#006BA0] text-[#F8FAFC]"
                  : "text-[#3C5269] hover:text-[#0F2033]"
              )}
            >
              <WardrobeHangerIcon className="h-4 w-4" />
              <span>Wardrobe</span>
            </button>
          </div>

          {viewMode === "quests" ? (
            <span className="rounded-full border-2 border-[#5DA882] border-b-[3px] border-b-[#3D8561] bg-[#C6E8D6] px-3 py-1 font-mono text-xs font-extrabold tabular-nums text-[#206B47]">
              {completedQuestsCount}/5 Selesai
            </span>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "all", label: "Semua" },
                  { id: "head", label: "Kepala" },
                  { id: "neck", label: "Leher" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={cn(
                    "cursor-pointer rounded-full px-3.5 py-1 text-xs font-bold",
                    tab === t.id ? "duo-btn-butter" : "duo-btn-secondary"
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Deck Content */}
        <AnimatePresence mode="wait">
          {viewMode === "quests" ? (
            <motion.div
              key="quests-deck"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="mt-4 space-y-3"
            >
              {petState.streakStatus === "broken_recoverable" &&
                petState.streakBrokenFrom > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#CFA019] border-b-[4px] border-b-[#A87E00] bg-[#FEE88C] p-3.5">
                    <div className="text-xs">
                      <p className="font-bold text-[#0F2033]">
                        Streak {petState.streakBrokenFrom} hari sempat pecah
                      </p>
                      <p className="text-[11px] text-[#0F2033]/80">
                        Kuota pulihkan bulan ini: {petState.freezeRemaining}/
                        {petState.freezeQuota}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busyAction}
                      onClick={() => void handleRestoreStreak()}
                      className="duo-btn-secondary inline-flex cursor-pointer items-center gap-1 rounded-full px-4 py-1.5 text-xs font-bold"
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>Pulihkan</span>
                    </button>
                  </div>
                )}

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {dailyQuests.map((quest) => {
                  const pct = Math.min(
                    100,
                    Math.round((quest.progress / Math.max(1, quest.target)) * 100)
                  );
                  return (
                    <div
                      key={quest.id}
                      className={cn(
                        "rounded-2xl border-2 border-b-[4px] px-4 py-3 transition-colors",
                        quest.completed
                          ? "border-[#5DA882] border-b-[#3D8561] bg-[#C6E8D6]"
                          : "border-[#E6C555] border-b-[#CFA019] bg-[#FFF8DB]"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className={cn(
                              "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2",
                              quest.completed
                                ? "border-[#3D8561] bg-[#206B47] text-[#FFFDF8]"
                                : "border-[#CFA019] bg-[#FFFDF8]"
                            )}
                          >
                            {quest.completed && <Check className="h-3 w-3" />}
                          </span>
                          <span
                            className={cn(
                              "truncate text-xs font-bold text-[#0F2033]",
                              quest.completed && "line-through opacity-75"
                            )}
                          >
                            {quest.title}
                          </span>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          <span
                            className={cn(
                              "rounded-full border bg-[#FFFDF8] px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums text-[#0F2033]",
                              quest.completed
                                ? "border-[#5DA882]"
                                : "border-[#CFA019]"
                            )}
                          >
                            +{quest.xpReward} XP
                          </span>
                          {quest.rewardItem && (
                            <span
                              title={
                                quest.rewardItem === "food"
                                  ? "Bonus 1 Camilan"
                                  : "Bonus 1 Minuman"
                              }
                              className={cn(
                                "inline-flex h-5 w-5 items-center justify-center rounded-full border bg-[#FFFDF8]",
                                quest.completed
                                  ? "border-[#5DA882]"
                                  : "border-[#CFA019]"
                              )}
                            >
                              {quest.rewardItem === "food" ? (
                                <Cookie className="h-3 w-3 text-[#94471E]" />
                              ) : (
                                <CupSoda className="h-3 w-3 text-[#006BA0]" />
                              )}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-2.5 flex items-center gap-2">
                        <div
                          className={cn(
                            "h-2 flex-1 overflow-hidden rounded-full border bg-[#FFFDF8]",
                            quest.completed
                              ? "border-[#5DA882]"
                              : "border-[#DFC260]"
                          )}
                        >
                          <div
                            style={{ width: `${pct}%` }}
                            className={cn(
                              "h-full rounded-full transition-all duration-300",
                              quest.completed ? "bg-[#206B47]" : "bg-[#006BA0]"
                            )}
                          />
                        </div>
                        <span className="font-mono text-[10px] font-bold tabular-nums text-[#3C5269]">
                          {quest.completed ? (
                            <span className="inline-flex items-center gap-0.5 text-[#206B47]">
                              <CheckCircle2 className="h-3 w-3" />
                              Done
                            </span>
                          ) : (
                            `${quest.progress}/${quest.target}`
                          )}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="wardrobe-deck"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="mt-4 space-y-3"
            >
              <p className="text-xs font-medium text-[#3C5269]">
                Seret item langsung ke badan {petName} di atas atau klik untuk pasang/lepas.
              </p>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {filteredAccessories.map((acc) => {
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
                      className={cn(
                        "flex flex-col items-center justify-between gap-2 rounded-[24px] p-3.5 text-center transition-all",
                        !unlocked
                          ? "cursor-not-allowed border-2 border-[#DCE6F0] bg-[#EBF1F6] text-[#3C5269]"
                          : equipped
                            ? "duo-btn-butter cursor-pointer"
                            : "duo-card cursor-grab text-[#0F2033] hover:bg-[#F2F7FB] active:translate-y-[2px] active:cursor-grabbing"
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-12 w-full items-center justify-center rounded-2xl border p-1",
                          equipped
                            ? "border-[#CFA019] bg-[#FFFDF8]"
                            : "border-[#DCE6F0] bg-[#FBF7F0]"
                        )}
                      >
                        {unlocked ? (
                          <AccessorySvg id={acc.id} className="h-9 w-12" />
                        ) : (
                          <Lock className="h-5 w-5 text-[#3C5269]" />
                        )}
                      </span>

                      <div className="w-full">
                        <p className="truncate text-xs font-extrabold">
                          {acc.label}
                        </p>
                        <p className="mt-0.5 font-mono text-[10px] font-bold text-[#3C5269]">
                          {unlocked
                            ? equipped
                              ? "Dipakai ✓ (Lepas)"
                              : acc.slot === "head"
                                ? "Slot Kepala"
                                : "Slot Leher"
                            : `Buka di Lv ${acc.unlockLevel}`}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Streak Freeze Info Modal */}
      <AnimatePresence>
        {infoOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setInfoOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2033]/40 p-4 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="duo-card relative w-full max-w-sm rounded-[28px] bg-[#FBF7F0] p-6 text-left"
            >
              <button
                type="button"
                onClick={() => setInfoOpen(false)}
                aria-label="Tutup info"
                className="duo-btn-secondary absolute right-4 top-4 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full"
              >
                <X className="h-4 w-4" />
              </button>

              <h3 className="font-[family-name:var(--font-fredoka)] text-xl font-bold text-[#0F2033]">
                Aturan Streak {petName}
              </h3>
              <p className="mt-1 text-xs font-medium text-[#3C5269]">
                Rekor terpanjangmu: {petState.longestStreak} hari
              </p>

              <ul className="mt-4 space-y-2 text-xs leading-relaxed text-[#0F2033]">
                <li className="rounded-xl border-2 border-[#DCE6F0] border-b-[3px] border-b-[#C4D4E4] bg-[#FFFDF8] p-2.5">
                  <strong>Beku Aman (1–3 hari):</strong> Kalau libur 1–3 hari,
                  streak membeku aman &amp; belum motong kuota.
                </li>
                <li className="rounded-xl border-2 border-[#DCE6F0] border-b-[3px] border-b-[#C4D4E4] bg-[#FFFDF8] p-2.5">
                  <strong>Pulihkan (&gt;3 hari):</strong> Lewat 3 hari baru pecah
                  sementara &amp; bisa dikembalikan lewat tombol <em>Pulihkan</em>.
                </li>
                <li className="rounded-xl border-2 border-[#DCE6F0] border-b-[3px] border-b-[#C4D4E4] bg-[#FFFDF8] p-2.5">
                  <strong>Kuota Bulanan by Level:</strong> Lv 1–20 dapat 3×,
                  Lv 21–40 dapat 4×, Lv 41–50 dapat 5× (reset tiap awal bulan).
                </li>
              </ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
