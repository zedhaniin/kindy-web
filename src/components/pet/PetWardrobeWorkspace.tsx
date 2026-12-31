"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  BedDouble,
  Check,
  Cookie,
  CupSoda,
  Droplets,
  Glasses,
  HeartHandshake,
  Info,
  ListChecks,
  Lock,
  type LucideIcon,
  NotebookPen,
  Pencil,
  RefreshCw,
  Smile,
  Sparkles,
  SquareCheck,
  Timer,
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
import { AccessorySvg } from "@/components/pet/PetAccessories";
import { CandyProgressBar } from "@/components/ui/CandyProgressBar";
import { IconTile, type IconTileTone } from "@/components/ui/IconTile";
import { KindySealBadge } from "@/components/ui/KindySealBadge";
import { BinderRings, TapeTab } from "@/components/ui/StationeryAccents";
import { StickerBadge } from "@/components/ui/StickerBadge";
import type { MoodType } from "@/db/schema";
import { MONSTER_ACTIONS, type MonsterActionId } from "@/lib/monsterRigEngine";
import { playEquipCue } from "@/lib/monsterSound";
import {
  PET_ACCESSORIES,
  resolveEquippedAccessories,
  type DailyQuestDto,
  type PetAccessorySlot,
  type PetFeedItem,
  type PetStreakState,
} from "@/lib/pet-streak-shared";
import { cn } from "@/lib/utils";

type PetShelfTab = "quests" | "feed" | "all" | "head" | "face" | "neck";

function getQuestMeta(quest: DailyQuestDto): {
  icon: LucideIcon;
  tone: IconTileTone;
} {
  const key = `${quest.questKey} ${quest.title}`.toLowerCase();
  if (key.includes("mood") || key.includes("cek")) {
    return { icon: Smile, tone: "gold" };
  }
  if (key.includes("fokus") || key.includes("focus")) {
    return { icon: Timer, tone: "sky" };
  }
  if (key.includes("air") || key.includes("minum") || key.includes("water")) {
    return { icon: Droplets, tone: "sky" };
  }
  if (key.includes("wellness") || key.includes("habit") || key.includes("olahraga")) {
    return { icon: HeartHandshake, tone: "peach" };
  }
  if (key.includes("tugas") || key.includes("task")) {
    return { icon: SquareCheck, tone: "lavender" };
  }
  if (key.includes("catat") || key.includes("note")) {
    return { icon: NotebookPen, tone: "mint" };
  }
  return { icon: Sparkles, tone: "sky" };
}

/** Custom SVG Coat Hanger icon for Wardrobe tab */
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

/** Custom SVG Hat/Beanie icon matching reference tab bar */
function HeadTabIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className ?? "h-5 w-5"}
    >
      <circle cx="12" cy="5.2" r="2" />
      <path d="M5.5 14.5C5.5 10.6 8.3 7.5 12 7.5s6.5 3.1 6.5 7v1.2H5.5v-1.2Z" />
      <rect x="4" y="16.4" width="16" height="3.2" rx="1.6" />
    </svg>
  );
}

/** Custom SVG Scarf icon matching reference tab bar */
function NeckTabIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className ?? "h-5 w-5"}
    >
      <path d="M4.2 8.2C7.4 11.4 16.6 11.4 19.8 8.2c.9 1 .6 3.2-1.4 4.1-3.8 1.6-9 1.6-12.8 0-2-.9-2.3-3.1-1.4-4.1Z" />
      <path d="M13.4 12.6h3.4l1.5 6.8-3.6-1.4-1.3-5.4Z" />
    </svg>
  );
}

/** Classic Chocolate-Chip Cookie SVG matching Kindy food prop */
function CookieTreatArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className ?? "h-12 w-12"}>
      <path
        d="M 24 6 C 31.5 5.2 39 9.5 41.5 16 C 44 22.5 43.2 30.5 39 36.2 C 34 42 26.5 43.5 19 41.8 C 11.5 40.2 5.8 34.4 5 27 C 4.2 18.8 8.2 10.5 15 7.2 C 18.2 5.8 20.8 6 24 6 Z"
        fill="#DFB065"
        stroke="#9A682B"
        strokeWidth="2.2"
      />
      <ellipse cx="19" cy="17" rx="6.5" ry="3.2" transform="rotate(-22 19 17)" fill="#FFF6DE" opacity="0.45" />
      <ellipse cx="17.5" cy="19" rx="2.7" ry="2.2" fill="#5C3B28" />
      <ellipse cx="29.5" cy="16.5" rx="2.5" ry="2.1" fill="#6C4630" />
      <ellipse cx="32.5" cy="27" rx="2.8" ry="2.3" fill="#5C3B28" />
      <ellipse cx="22.5" cy="28" rx="2.6" ry="2.2" fill="#6C4630" />
      <ellipse cx="14.5" cy="30.5" rx="2.3" ry="2" fill="#5C3B28" />
      <ellipse cx="25.5" cy="35" rx="2.1" ry="1.8" fill="#6C4630" />
    </svg>
  );
}

/** Warm Cloud Milk Ceramic Mug SVG matching Kindy drink prop */
function MilkTreatArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className ?? "h-12 w-12"}>
      <path d="M 18 11 Q 15.5 6.5 19 4" fill="none" stroke="#8CCBF0" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M 27 10 Q 30.5 5.5 26.5 3" fill="none" stroke="#8CCBF0" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M 35 20.5 C 42 20.5 42 32.5 35 32.5" fill="none" stroke="#7EBCE0" strokeWidth="3.8" strokeLinecap="round" />
      <path
        d="M 11 16 L 35 16 L 33.2 35 C 32.6 39.8 28.4 41.5 23 41.5 C 17.6 41.5 13.4 39.8 12.8 35 Z"
        fill="#FCFEFF"
        stroke="#94B5CE"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <ellipse cx="23" cy="16" rx="12" ry="3.4" fill="#F8FAFC" stroke="#94B5CE" strokeWidth="1.8" />
      <ellipse cx="23" cy="16" rx="9" ry="1.9" fill="#FFF4CF" />
      <path d="M 23 24.5 Q 23 28.5 27 28.5 Q 23 28.5 23 32.5 Q 23 28.5 19 28.5 Q 23 28.5 23 24.5 Z" fill="#FEE88C" stroke="#CFA019" strokeWidth="1" />
    </svg>
  );
}

export function PetWardrobeWorkspace({
  username,
  initialPetNickname,
  todayMood,
  initialPetState,
  dailyQuests,
  controlledPetState,
  onPetStateChange,
  dataTour,
  variant = "room",
}: {
  username: string;
  initialPetNickname: string;
  todayMood: MoodType | null;
  initialPetState: PetStreakState;
  dailyQuests: DailyQuestDto[];
  controlledPetState?: PetStreakState;
  onPetStateChange?: (next: PetStreakState) => void;
  dataTour?: string;
  variant?: "home" | "room";
}) {
  const router = useRouter();
  void todayMood;
  void username;
  const isHomeCompact = variant === "home";
  const roomTime = useAutoRoomTimeTheme();
  const currentRoom = ROOM_THEMES[roomTime];
  const isNight = currentRoom.isDark;

  const [internalPetState, setInternalPetState] =
    useState<PetStreakState>(initialPetState);
  const petState = controlledPetState ?? internalPetState;
  const updatePetState = onPetStateChange ?? setInternalPetState;
  const [petName, setPetName] = useState(initialPetNickname);
  const [renaming, setRenaming] = useState(false);
  const [nameDraft, setNameDraft] = useState(initialPetNickname);
  const [savingName, setSavingName] = useState(false);

  const [activeTab, setActiveTab] = useState<PetShelfTab>("quests");
  const [soundEnabled, toggleSound] = usePetSound();
  const roomStageRef = useRef<HTMLElement>(null);
  const [roomGaze, setRoomGaze] = useState({ x: 0, y: 0 });
  const [activeRigAction, setActiveRigAction] =
    useState<MonsterActionId>("idle");
  const [rigAction, setRigAction] = useState<{
    id: MonsterActionId;
    triggerId: number;
  } | null>(null);
  const rigTriggerRef = useRef(0);
  const nextSnackRef = useRef<"eat_biscuit" | "eat_biscuit_cozy">(
    "eat_biscuit"
  );
  const [actionToast, setActionToast] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);

  function triggerRigAction(id: MonsterActionId) {
    rigTriggerRef.current += 1;
    setRigAction({ id, triggerId: rigTriggerRef.current });
  }

  const completedQuestsCount = dailyQuests.filter((q) => q.completed).length;
  const equippedAccessories = resolveEquippedAccessories(
    petState.equippedAccessoryHead,
    petState.equippedAccessoryNeck
  );

  const filteredAccessories = PET_ACCESSORIES.filter((acc) => {
    if (activeTab === "head") return acc.slot === "head";
    if (activeTab === "face") return acc.slot === "face";
    if (activeTab === "neck") return acc.slot === "neck";
    return true;
  });

  const shelfTabs: Array<{
    id: PetShelfTab;
    label: string;
    hasDot?: boolean;
  }> = [
    {
      id: "quests",
      label: "Misi Harian",
      hasDot: completedQuestsCount < dailyQuests.length,
    },
    {
      id: "feed",
      label: "Makanan & Minuman",
      hasDot: petState.petFoodCount + petState.petDrinkCount > 0,
    },
    { id: "all", label: "Semua Wardrobe" },
    { id: "head", label: "Aksesoris Kepala" },
    { id: "face", label: "Aksesoris Wajah" },
    { id: "neck", label: "Aksesoris Leher" },
  ];

  function showToast(label: string) {
    setActionToast(label);
    window.setTimeout(() => {
      setActionToast((curr) => (curr === label ? null : curr));
    }, 2100);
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
        triggerRigAction("tap_wave");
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
        updatePetState(data.petState);
        let feedAnim: MonsterActionId = "drink_milk";
        if (item === "food") {
          feedAnim = nextSnackRef.current;
          nextSnackRef.current =
            nextSnackRef.current === "eat_biscuit"
              ? "eat_biscuit_cozy"
              : "eat_biscuit";
        }
        triggerRigAction(feedAnim);
        showToast(
          data.leveledUp
            ? `Naik Level ${data.petState.petLevel}! (+${data.xpGain ?? 15} XP)`
            : item === "drink"
              ? `Segerr! Susu hangat (+${data.xpGain ?? 15} XP)`
              : feedAnim === "eat_biscuit"
                ? `Nyam! Biskuit bintang renyah (+${data.xpGain ?? 15} XP)`
                : `Enak! Ngemil biskuit santai (+${data.xpGain ?? 15} XP)`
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
        updatePetState(data.petState);
        playEquipCue(Boolean(accessoryId), soundEnabled);
        triggerRigAction(accessoryId ? "tap_hop" : "tap_wave");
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
        updatePetState(data.petState);
        triggerRigAction("tap_hop");
        showToast("Streak berhasil dipulihkan!");
        router.refresh();
      } else if (data.message) {
        showToast(data.message);
      }
    } finally {
      setBusyAction(false);
    }
  }

  function handleDropOnPet(e: React.DragEvent<HTMLElement>) {
    e.preventDefault();
    const accId = e.dataTransfer.getData("application/x-kindy-accessory");
    const accSlot = e.dataTransfer.getData(
      "application/x-kindy-slot"
    ) as PetAccessorySlot;
    const feedItem = e.dataTransfer.getData("application/x-kindy-feed");

    if (
      accId &&
      (accSlot === "head" || accSlot === "face" || accSlot === "neck")
    ) {
      void handleEquipAccessory(accSlot, accId);
      return;
    }
    if (feedItem === "food" || feedItem === "drink") {
      void handleFeed(feedItem);
    }
  }

  return (
    <div
      data-tour={dataTour}
      className="kindy-surface-card relative rounded-[32px]"
    >
      {/* 1. Unified Slim Pet Header (Mobile & Desktop, Matching Clean Room View) */}
      <header className="flex flex-wrap items-center justify-between gap-2 rounded-t-[32px] border-b-[1.5px] border-[#E6EEF5] bg-[#FCFEFF] px-4 py-2.5 sm:px-6 sm:py-3">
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
                className="duo-input w-36 rounded-full px-3 py-0.5 text-xs font-bold sm:w-44"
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
              <h1 className="font-[family-name:var(--font-fredoka)] text-lg font-bold tracking-tight text-[#0F2033] sm:text-xl">
                {petName}
              </h1>
              <button
                type="button"
                onClick={() => {
                  setNameDraft(petName);
                  setRenaming(true);
                }}
                aria-label={`Ubah nama ${petName}`}
                className="duo-btn-butter inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full sm:h-7 sm:w-7"
              >
                <Pencil className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <span className="font-mono text-[10px] font-bold text-[#3C5269] sm:text-xs">
            Pulih {petState.freezeRemaining}/{petState.freezeQuota}
          </span>
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? "Matikan suara pet" : "Aktifkan suara pet"}
            title={soundEnabled ? "Suara pet aktif" : "Suara pet mati"}
            className="duo-btn-secondary inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full sm:h-8 sm:w-8"
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-[#006BA0] sm:h-4 sm:w-4" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-[#3C5269] sm:h-4 sm:w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setInfoOpen(true)}
            aria-label="Info aturan streak"
            className="duo-btn-secondary inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold sm:px-3 sm:py-1.5 sm:text-xs"
          >
            <Info className="h-3 w-3 text-[#006BA0] sm:h-3.5 sm:w-3.5" />
            <span>Aturan</span>
          </button>
        </div>
      </header>

      {/* 2. Living 2.5D Room Stage (Auto Pagi / Sore / Malam, Spacious Room + Invisible Drop) */}
      <section
        ref={roomStageRef}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDropOnPet}
        onPointerMove={(e) => {
          const rect = roomStageRef.current?.getBoundingClientRect();
          if (!rect || rect.width === 0 || rect.height === 0) return;
          const normX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
          const normY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
          setRoomGaze({
            x: Math.max(-1, Math.min(1, normX)),
            y: Math.max(-1, Math.min(1, normY)),
          });
        }}
        onPointerLeave={() => setRoomGaze({ x: 0, y: 0 })}
        className={cn(
          "relative flex min-h-[385px] flex-col justify-between overflow-hidden border-b-2 p-4 transition-colors duration-500 sm:min-h-[465px] sm:p-6 lg:min-h-[505px]",
          isNight ? "border-[#304968]" : "border-[#DCE6F0]"
        )}
      >
        <KindyRoomBackdrop
          themeId={roomTime}
          pointerParallax={roomGaze}
          activeAuraColor={MONSTER_ACTIONS[activeRigAction].auraColor}
          streakDays={petState.currentStreak}
        />

        {/* Top-Left: Bare Heart Health Bar (No Floating Pills in Room) */}
        <div className="relative z-10 flex items-center gap-2.5">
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
                disabled={busyAction}
                onClick={() => void handleRestoreStreak()}
                className="duo-btn-butter inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold disabled:opacity-55"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Pulihkan ({petState.streakBrokenFrom})</span>
              </button>
            )}
        </div>

        {/* Bottom-Center: Kindy Seated Cleanly on Room Oval Rug */}
        <div className="relative z-10 mt-auto flex flex-col items-center justify-end pt-10 sm:pt-14">
          <AnimatePresence>
            {actionToast && (
              <motion.span
                initial={{ opacity: 0, y: 8, scale: 0.9 }}
                animate={{ opacity: 1, y: -14, scale: 1.05 }}
                exit={{ opacity: 0, y: -24 }}
                className="pointer-events-none absolute -top-1 z-30 rounded-full border-2 border-[#52B3EC] border-b-[3px] border-b-[#006BA0] bg-[#E4F5FE] px-3.5 py-1 font-mono text-xs font-extrabold text-[#004E75]"
              >
                {actionToast}
              </motion.span>
            )}
          </AnimatePresence>

          <InteractivePetMonster
            petName={petName}
            equippedHead={petState.equippedAccessoryHead}
            equippedNeck={petState.equippedAccessoryNeck}
            soundEnabled={soundEnabled}
            externalAction={rigAction}
            externalPointerGaze={roomGaze}
            onActionChange={setActiveRigAction}
            className="h-[210px] w-[224px] translate-y-2 sm:h-[258px] sm:w-[274px]"
          />
        </div>
      </section>

      {/* 3. Bottom Section: Clean Level Bar on Home OR Interactive Tab Shelf in Kamar Kindy */}
      {isHomeCompact ? (
        <div className="bg-[#FCFEFF] px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <KindySealBadge
                variant="level"
                tone="gold"
                size="md"
                value={petState.petLevel}
                label={`Level ${petState.petLevel}`}
              />
              <div className="min-w-0 flex-1">
                <CandyProgressBar
                  tone="gold"
                  height="md"
                  label={`Level ${petState.petLevel} · ${petName}`}
                  value={petState.petXp}
                  max={petState.petXpNeeded}
                />
              </div>
            </div>

            <Link
              href="/pet"
              className="duo-btn-primary inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
            >
              <BedDouble className="h-3.5 w-3.5" />
              <span>Kamar {petName}</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="bg-[#FCFEFF] rounded-b-[32px]">
          {/* Stationery Binder Rings Bridging Room & Sheet */}
          <BinderRings count={5} className="relative z-20 -mt-2.5 mb-0.5" />

          {/* Slim Single-Row Level & XP Strip Above Tab Shelf with Kraft Tape Tab */}
          <div className="relative flex items-center gap-3 border-b-[1.5px] border-[#E6EEF5] px-4 py-3 sm:px-6">
            <TapeTab
              tilt={-3}
              tone="kraft"
              className="absolute -top-2 right-8 z-20 hidden sm:inline-block"
            />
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
                height="sm"
                value={petState.petXp}
                max={petState.petXpNeeded}
              />
            </div>
            <span className="shrink-0 font-mono text-[11px] font-extrabold tabular-nums text-[#3C5269]">
              {petState.petXp} / {petState.petXpNeeded} XP
            </span>
          </div>

          {/* Single Icon Tab Strip (Inspired by clean pet shelf reference) */}
        <div
          role="tablist"
          aria-label="Menu ruang Kindy"
          className="grid grid-cols-6 border-b-2 border-[#DCE6F0] px-1 pt-2 sm:px-6"
        >
          {shelfTabs.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={t.label}
                title={t.label}
                onClick={() => setActiveTab(t.id)}
                className={cn(
                  "relative flex cursor-pointer flex-col items-center justify-center py-2.5 transition-colors",
                  active
                    ? "text-[#0F2033]"
                    : "text-[#94A8BE] hover:text-[#3C5269]"
                )}
              >
                <span className="relative inline-flex items-center justify-center">
                  {t.id === "quests" && <ListChecks className="h-5 w-5 sm:h-5.5 sm:w-5.5" />}
                  {t.id === "feed" && <Cookie className="h-5 w-5 sm:h-5.5 sm:w-5.5" />}
                  {t.id === "all" && <WardrobeHangerIcon className="h-5 w-5 sm:h-5.5 sm:w-5.5" />}
                  {t.id === "head" && <HeadTabIcon className="h-5 w-5 sm:h-5.5 sm:w-5.5" />}
                  {t.id === "face" && <Glasses className="h-5 w-5 sm:h-5.5 sm:w-5.5" />}
                  {t.id === "neck" && <NeckTabIcon className="h-5 w-5 sm:h-5.5 sm:w-5.5" />}

                  {t.hasDot && (
                    <span
                      aria-hidden="true"
                      className="absolute -top-1 -right-1.5 h-2 w-2 rounded-full bg-[#52B3EC]"
                    />
                  )}
                </span>

                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-2 h-1 w-7 rounded-full transition-opacity",
                    active ? "bg-[#0F2033] opacity-100" : "opacity-0"
                  )}
                />
              </button>
            );
          })}
        </div>

        {/* Active Shelf Body */}
        <div className="p-4 sm:p-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="font-[family-name:var(--font-fredoka)] text-sm font-bold text-[#0F2033]">
              {activeTab === "quests" && "Misi Harian"}
              {activeTab === "feed" && "Makanan & Minuman"}
              {activeTab === "all" && "Semua Wardrobe"}
              {activeTab === "head" && "Aksesoris Kepala"}
              {activeTab === "face" && "Aksesoris Wajah"}
              {activeTab === "neck" && "Aksesoris Leher & Dada"}
            </p>

            {activeTab === "quests" ? (
              <StickerBadge
                tone={completedQuestsCount === dailyQuests.length ? "mint" : "gold"}
              >
                <span className="font-mono tabular-nums">
                  {completedQuestsCount}/5 Selesai
                </span>
              </StickerBadge>
            ) : (
              <span className="text-[11px] font-medium text-[#3C5269]">
                Tarik ke {petName} atau klik langsung
              </span>
            )}
          </div>

          <AnimatePresence mode="wait">
            {activeTab === "quests" && (
              <motion.div
                key="quests-deck"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="space-y-3"
              >
                {petState.streakStatus === "broken_recoverable" &&
                  petState.streakBrokenFrom > 0 && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#E2AE14] border-b-[4px] border-b-[#C99100] bg-[#FFF6CF] p-3.5">
                      <div className="text-xs">
                        <p className="font-bold text-[#4A3200]">
                          Streak {petState.streakBrokenFrom} hari sempat pecah
                        </p>
                        <p className="text-[11px] text-[#4A3200]/80">
                          Kuota pulihkan bulan ini: {petState.freezeRemaining}/
                          {petState.freezeQuota}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={busyAction}
                        onClick={() => void handleRestoreStreak()}
                        className="duo-btn-gold inline-flex cursor-pointer items-center gap-1 rounded-full px-4 py-1.5 text-xs font-bold"
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span>Pulihkan</span>
                      </button>
                    </div>
                  )}

                {/* Vertical Dashed Quest Timeline */}
                <div className="relative ml-3.5 space-y-3 border-l-2 border-dashed border-[#C7D7E6] pl-5">
                  {dailyQuests.map((quest) => {
                    const meta = getQuestMeta(quest);
                    return (
                      <div key={quest.id} className="relative">
                        {/* Timeline Axis Node */}
                        <span
                          aria-hidden="true"
                          className="absolute -left-[31px] top-4 z-10 flex items-center justify-center"
                        >
                          {quest.completed ? (
                            <KindySealBadge
                              variant="check"
                              tone="mint"
                              size="sm"
                              className="scale-75"
                            />
                          ) : (
                            <span className="h-3.5 w-3.5 rounded-full border-2 border-[#7EBCE0] bg-[#FCFEFF]" />
                          )}
                        </span>

                        <div
                          className={cn(
                            "px-4 py-3.5 transition-colors",
                            quest.completed
                              ? "rounded-3xl border-[1.5px] border-[#A9DFBF] bg-[#E6F7EC]"
                              : "kindy-surface-card"
                          )}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2.5">
                            <div className="flex min-w-0 flex-1 items-center gap-3">
                              <IconTile
                                icon={meta.icon}
                                tone={quest.completed ? "mint" : meta.tone}
                                size="sm"
                              />
                              <span
                                className={cn(
                                  "truncate text-xs font-extrabold text-[#0F2033] sm:text-sm",
                                  quest.completed &&
                                    "text-[#14532D] line-through opacity-80"
                                )}
                              >
                                {quest.title}
                              </span>
                            </div>

                            <div className="flex shrink-0 items-center gap-1.5">
                              <StickerBadge
                                tone={quest.completed ? "mint" : "gold"}
                                label={`+${quest.xpReward} XP`}
                              />
                              {quest.rewardItem && (
                                <span
                                  title={
                                    quest.rewardItem === "food"
                                      ? "Bonus 1 Biskuit Bintang"
                                      : "Bonus 1 Susu Hangat"
                                  }
                                  className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#E2AE14] bg-[#FFF6CF]"
                                >
                                  {quest.rewardItem === "food" ? (
                                    <Cookie className="h-3.5 w-3.5 text-[#4A3200]" />
                                  ) : (
                                    <CupSoda className="h-3.5 w-3.5 text-[#4A3200]" />
                                  )}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="mt-3 flex items-center gap-3 pl-12">
                            <div className="min-w-0 flex-1">
                              <CandyProgressBar
                                tone={quest.completed ? "mint" : "blue"}
                                height="md"
                                showValue={false}
                                value={quest.progress}
                                max={quest.target}
                              />
                            </div>
                            <span className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-[#3C5269]">
                              {quest.completed ? (
                                <span className="font-bold text-[#14532D]">
                                  Selesai
                                </span>
                              ) : (
                                `${quest.progress}/${quest.target}`
                              )}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {activeTab === "feed" && (
              <motion.div
                key="feed-deck"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="grid grid-cols-2 gap-4 pt-2 sm:grid-cols-3 lg:grid-cols-4"
              >
                <button
                  type="button"
                  draggable={petState.petFoodCount > 0}
                  onDragStart={(e) => {
                    e.dataTransfer.setData("application/x-kindy-feed", "food");
                    const ghost = document.querySelector<HTMLElement>(
                      '[data-drag-ghost="food"]'
                    );
                    if (ghost) e.dataTransfer.setDragImage(ghost, 28, 28);
                  }}
                  disabled={busyAction || petState.petFoodCount <= 0}
                  onClick={() => void handleFeed("food")}
                  className={cn(
                    "relative flex flex-col items-center justify-between gap-2.5 rounded-[22px] p-4 text-center transition-all",
                    petState.petFoodCount > 0
                      ? "kindy-tile-press duo-btn-gold cursor-grab active:cursor-grabbing"
                      : "cursor-not-allowed border border-[#DCE6F0] bg-[#F3F7FB] text-[#3C5269] opacity-65"
                  )}
                >
                  <StickerBadge
                    label="+15 XP"
                    tone="gold"
                    tilt={3}
                    className="absolute -top-2.5 -right-1.5 z-10 shadow-xs"
                  />
                  <span className="flex h-16 w-full items-center justify-center rounded-2xl bg-[#FCFEFF]/85 p-2">
                    <CookieTreatArt className="h-12 w-12" />
                  </span>
                  <div className="w-full">
                    <p className="text-xs font-extrabold">Biskuit Bintang</p>
                    <div className="mt-1.5 flex items-center justify-center gap-1.5">
                      <span className="rounded-full border border-[#C99100]/45 bg-[#FCFEFF] px-2.5 py-0.5 font-mono text-[10px] font-extrabold tabular-nums text-[#4A3200]">
                        x{petState.petFoodCount}
                      </span>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  draggable={petState.petDrinkCount > 0}
                  onDragStart={(e) => {
                    e.dataTransfer.setData("application/x-kindy-feed", "drink");
                    const ghost = document.querySelector<HTMLElement>(
                      '[data-drag-ghost="drink"]'
                    );
                    if (ghost) e.dataTransfer.setDragImage(ghost, 28, 28);
                  }}
                  disabled={busyAction || petState.petDrinkCount <= 0}
                  onClick={() => void handleFeed("drink")}
                  className={cn(
                    "relative flex flex-col items-center justify-between gap-2.5 rounded-[22px] p-4 text-center transition-all",
                    petState.petDrinkCount > 0
                      ? "kindy-tile-press duo-btn-peach cursor-grab active:cursor-grabbing"
                      : "cursor-not-allowed border border-[#DCE6F0] bg-[#F3F7FB] text-[#3C5269] opacity-65"
                  )}
                >
                  <StickerBadge
                    label="+15 XP"
                    tone="gold"
                    tilt={3}
                    className="absolute -top-2.5 -right-1.5 z-10 shadow-xs"
                  />
                  <span className="flex h-16 w-full items-center justify-center rounded-2xl bg-[#FCFEFF]/85 p-2">
                    <MilkTreatArt className="h-12 w-12" />
                  </span>
                  <div className="w-full">
                    <p className="text-xs font-extrabold">Susu Hangat</p>
                    <div className="mt-1.5 flex items-center justify-center gap-1.5">
                      <span className="rounded-full border border-[#D48052]/45 bg-[#FCFEFF] px-2.5 py-0.5 font-mono text-[10px] font-extrabold tabular-nums text-[#6E2C0B]">
                        x{petState.petDrinkCount}
                      </span>
                    </div>
                  </div>
                </button>
              </motion.div>
            )}

            {(activeTab === "all" ||
              activeTab === "head" ||
              activeTab === "face" ||
              activeTab === "neck") && (
              <motion.div
                key={`wardrobe-${activeTab}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="rounded-2xl border border-[#DCE6F0] bg-[#FCFEFF] p-3.5 sm:p-4"
              >
                {/* Category Filter Pills inside Wardrobe */}
                <div className="mb-3.5 flex flex-wrap items-center gap-2">
                  {(
                    [
                      { id: "all", label: "Semua" },
                      { id: "head", label: "Kepala" },
                      { id: "face", label: "Wajah" },
                      { id: "neck", label: "Leher" },
                    ] as const
                  ).map((pill) => {
                    const isActive = activeTab === pill.id;
                    return (
                      <button
                        key={pill.id}
                        type="button"
                        onClick={() => setActiveTab(pill.id)}
                        className={cn(
                          "kindy-tile-press cursor-pointer rounded-full px-3.5 py-1 text-[11px] font-bold transition-colors",
                          isActive
                            ? "border-[#005885] border-b-[#004266] bg-[#006BA0] text-[#FCFEFF]"
                            : "border-[#DCE6F0] border-b-[#B8CCE0] bg-[#F3F8FC] text-[#3C5269]"
                        )}
                      >
                        {pill.label}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                  {filteredAccessories.map((acc) => {
                    const unlocked = petState.petLevel >= acc.unlockLevel;
                    const equipped =
                      (acc.slot === "head" && equippedAccessories.head === acc.id) ||
                      (acc.slot === "face" && equippedAccessories.face === acc.id) ||
                      (acc.slot === "neck" && equippedAccessories.neck === acc.id);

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
                          const ghost = document.querySelector<HTMLElement>(
                            `[data-drag-ghost="${acc.id}"]`
                          );
                          if (ghost) e.dataTransfer.setDragImage(ghost, 28, 28);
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
                          "flex flex-col items-center justify-between gap-2 rounded-[22px] p-3.5 text-center transition-all",
                          !unlocked
                            ? "cursor-not-allowed border border-[#DCE6F0] bg-[#F4F7FA] text-[#3C5269] opacity-75"
                            : equipped
                              ? "cursor-pointer border-2 border-[#52B3EC] border-b-[4px] border-b-[#006BA0] bg-[#E4F5FE] text-[#0F2033]"
                              : "cursor-grab border border-[#DCE6F0] bg-[#FCFEFF] text-[#0F2033] shadow-[0_2px_0_rgba(15,32,51,0.04)] hover:bg-[#F7FAFD] active:translate-y-[1px] active:cursor-grabbing"
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-14 w-full items-center justify-center rounded-2xl p-1",
                            equipped
                              ? "border border-[#52B3EC] bg-[#FCFEFF]"
                              : "bg-[#F4F8FC]"
                          )}
                        >
                          {unlocked ? (
                            <AccessorySvg id={acc.id} className="h-10 w-12" />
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
                                ? "Dipakai ✓"
                                : acc.slot === "head"
                                  ? "Kepala"
                                  : acc.slot === "face"
                                    ? "Wajah"
                                    : "Leher"
                              : `Lv ${acc.unlockLevel}`}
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
      </div>
      )}

      {/* Transparent SVG-Only Drag Ghosts so Only the Icon Floats While Dragging */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-[9999px] -left-[9999px] flex items-center bg-transparent"
      >
        <div
          data-drag-ghost="food"
          className="flex h-14 w-14 items-center justify-center bg-transparent"
        >
          <CookieTreatArt className="h-12 w-12" />
        </div>
        <div
          data-drag-ghost="drink"
          className="flex h-14 w-14 items-center justify-center bg-transparent"
        >
          <MilkTreatArt className="h-12 w-12" />
        </div>
        {PET_ACCESSORIES.map((acc) => (
          <div
            key={acc.id}
            data-drag-ghost={acc.id}
            className="flex h-14 w-14 items-center justify-center bg-transparent"
          >
            <AccessorySvg id={acc.id} className="h-12 w-12" />
          </div>
        ))}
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
              className="duo-card relative w-full max-w-sm rounded-[28px] bg-[#FCFEFF] p-6 text-left"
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
                <li className="rounded-xl border-2 border-[#DCE6F0] border-b-[3px] border-b-[#C4D4E4] bg-[#F3F7FB] p-2.5">
                  <strong>Beku Aman (1–3 hari):</strong> Kalau libur 1–3 hari,
                  streak membeku aman &amp; belum motong kuota.
                </li>
                <li className="rounded-xl border-2 border-[#DCE6F0] border-b-[3px] border-b-[#C4D4E4] bg-[#F3F7FB] p-2.5">
                  <strong>Pulihkan (&gt;3 hari):</strong> Lewat 3 hari baru pecah
                  sementara &amp; bisa dikembalikan lewat tombol <em>Pulihkan</em>.
                </li>
                <li className="rounded-xl border-2 border-[#DCE6F0] border-b-[3px] border-b-[#C4D4E4] bg-[#F3F7FB] p-2.5">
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
