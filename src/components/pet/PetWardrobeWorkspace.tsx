"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  BedDouble,
  Check,
  CircleAlert,
  Cookie,
  CupSoda,
  Droplets,
  HeartHandshake,
  ListChecks,
  Lock,
  type LucideIcon,
  NotebookPen,
  Pencil,
  Plus,
  RefreshCw,
  Smile,
  Sparkles,
  SquareCheck,
  Timer,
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
  type RoomTimeTheme,
} from "@/components/mascot/KindyRoomBackdrop";
import { AccessorySvg } from "@/components/pet/PetAccessories";
import { CandyProgressBar } from "@/components/ui/CandyProgressBar";
import { IconTile, type IconTileTone } from "@/components/ui/IconTile";
import { KindySealBadge } from "@/components/ui/KindySealBadge";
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

type PetShelfTab = "quests" | "feed" | "wardrobe";
type WardrobeFilter = "all" | "outfit" | "hand" | "head" | "face" | "neck";

const ROOM_SHELF_THEME: Record<
  RoomTimeTheme,
  {
    hudPill: string;
    hudTitle: string;
    hudMuted: string;
    sheetBg: string;
    recessBg: string;
    cardBg: string;
    completedCardBg: string;
    completedTitle: string;
    completedSub: string;
    headingInk: string;
    mutedInk: string;
    xpInk: string;
    tabActive: string;
    tabInactive: string;
    tabDotActive: string;
    tabDotInactive: string;
    timelineBorder: string;
    timelineNode: string;
    arrowIdle: string;
    arrowDone: string;
    lockedCard: string;
    lockedIconBg: string;
    lockedInk: string;
    equippedCard: string;
    equippedIconBg: string;
    equippedBadge: string;
    itemIconBg: string;
    itemSubInk: string;
    emptyTreat: string;
  }
> = {
  morning: {
    hudPill: "bg-[#FCFEFF]/92 shadow-[0_2px_0_rgba(15,32,51,0.08)]",
    hudTitle: "text-[#0F2033]",
    hudMuted: "text-[#3C5269]",
    sheetBg: "bg-[#E5F0F9]",
    recessBg: "bg-[#F3F8FD]",
    cardBg: "bg-[#FCFEFF] text-[#0F2033] shadow-[0_3px_0_rgba(15,32,51,0.06)]",
    completedCardBg: "bg-[#DCF5E5] shadow-[0_3px_0_rgba(22,121,67,0.12)]",
    completedTitle: "text-[#14532D] line-through opacity-85",
    completedSub: "text-[#14532D]",
    headingInk: "text-[#0F2033]",
    mutedInk: "text-[#3C5269]",
    xpInk: "text-[#004E75]",
    tabActive:
      "border-[#00527D] border-b-[4px] border-b-[#003B5A] bg-[#006BA0] text-[#FCFEFF]",
    tabInactive:
      "border-[#BDD5E9] border-b-[4px] border-b-[#9CBEDB] bg-[#FCFEFF] text-[#3C5269] hover:text-[#0F2033]",
    tabDotActive: "bg-[#FFD84D]",
    tabDotInactive: "bg-[#52B3EC]",
    timelineBorder: "border-[#9BBBD6]",
    timelineNode: "border-[#759EC0] bg-[#FCFEFF]",
    arrowIdle:
      "border-[#C8D8E6] border-b-[3px] border-b-[#9DB5CC] bg-[#F3F8FC] text-[#00527D] hover:bg-[#E1F3FE]",
    arrowDone:
      "border-[#167943]/35 border-b-[3px] border-b-[#167943]/55 bg-[#FCFEFF]/80 text-[#14532D] hover:bg-[#FCFEFF]",
    lockedCard: "bg-[#E2EDF7] text-[#3C5269] opacity-80",
    lockedIconBg: "bg-[#D5E5F3]/80",
    lockedInk: "text-[#3C5269]",
    equippedCard:
      "border-2 border-[#006BA0] border-b-[4px] border-b-[#003B5A] bg-[#E1F3FE] text-[#0F2033]",
    equippedIconBg: "bg-[#FCFEFF]",
    equippedBadge: "bg-[#006BA0] text-[#FCFEFF]",
    itemIconBg: "bg-[#EEF5FC]",
    itemSubInk: "text-[#3C5269]",
    emptyTreat: "border border-[#C9DCEF] bg-[#E8F1FA] text-[#3C5269] opacity-75",
  },
  afternoon: {
    hudPill: "bg-[#FFFDF9]/92 shadow-[0_2px_0_rgba(122,99,81,0.10)]",
    hudTitle: "text-[#0F2033]",
    hudMuted: "text-[#5C4934]",
    sheetBg: "bg-[#ECE1D2]",
    recessBg: "bg-[#F9F3EA]",
    cardBg: "bg-[#FFFDF9] text-[#0F2033] shadow-[0_3px_0_rgba(122,99,81,0.09)]",
    completedCardBg: "bg-[#DCF5E5] shadow-[0_3px_0_rgba(22,121,67,0.12)]",
    completedTitle: "text-[#14532D] line-through opacity-85",
    completedSub: "text-[#14532D]",
    headingInk: "text-[#0F2033]",
    mutedInk: "text-[#5C4934]",
    xpInk: "text-[#4A3200]",
    tabActive:
      "border-[#00527D] border-b-[4px] border-b-[#003B5A] bg-[#006BA0] text-[#FCFEFF]",
    tabInactive:
      "border-[#D7C6B1] border-b-[4px] border-b-[#BFA992] bg-[#FFFDF9] text-[#5C4934] hover:text-[#0F2033]",
    tabDotActive: "bg-[#FFD84D]",
    tabDotInactive: "bg-[#52B3EC]",
    timelineBorder: "border-[#BFA992]",
    timelineNode: "border-[#9C856E] bg-[#FFFDF9]",
    arrowIdle:
      "border-[#D7C6B1] border-b-[3px] border-b-[#B8A189] bg-[#F9F3EA] text-[#00527D] hover:bg-[#E1F3FE]",
    arrowDone:
      "border-[#167943]/35 border-b-[3px] border-b-[#167943]/55 bg-[#FCFEFF]/80 text-[#14532D] hover:bg-[#FCFEFF]",
    lockedCard: "bg-[#EFE6DA] text-[#5C4934] opacity-80",
    lockedIconBg: "bg-[#E4D8C7]/75",
    lockedInk: "text-[#5C4934]",
    equippedCard:
      "border-2 border-[#006BA0] border-b-[4px] border-b-[#003B5A] bg-[#E1F3FE] text-[#0F2033]",
    equippedIconBg: "bg-[#FCFEFF]",
    equippedBadge: "bg-[#006BA0] text-[#FCFEFF]",
    itemIconBg: "bg-[#F7EFE4]",
    itemSubInk: "text-[#5C4934]",
    emptyTreat: "border border-[#D9CCB9] bg-[#F2ECE1] text-[#5C4934] opacity-75",
  },
  night: {
    hudPill:
      "border border-[#345072] bg-[#1B2F47]/90 shadow-[0_2px_0_rgba(10,21,36,0.35)]",
    hudTitle: "text-[#F1F7FD]",
    hudMuted: "text-[#BDD4EA]",
    sheetBg: "bg-[#1A2D44]",
    recessBg: "bg-[#223854]",
    cardBg: "bg-[#2A4362] text-[#F1F7FD] shadow-[0_3px_0_rgba(10,21,36,0.28)]",
    completedCardBg: "bg-[#1B4A38] shadow-[0_3px_0_rgba(10,21,36,0.25)]",
    completedTitle: "text-[#DDF8EA] line-through opacity-90",
    completedSub: "text-[#B8F0D2]",
    headingInk: "text-[#F1F7FD]",
    mutedInk: "text-[#BDD4EA]",
    xpInk: "text-[#FEE88C]",
    tabActive:
      "border-[#2891CE] border-b-[4px] border-b-[#196EA3] bg-[#52B3EC] text-[#0F2033]",
    tabInactive:
      "border-[#375478] border-b-[4px] border-b-[#16263A] bg-[#243B57] text-[#D8E7F5] hover:text-[#F1F7FD]",
    tabDotActive: "bg-[#0F2033]",
    tabDotInactive: "bg-[#FFD84D]",
    timelineBorder: "border-[#3F5E82]",
    timelineNode: "border-[#6C92BD] bg-[#1A2D44]",
    arrowIdle:
      "border-[#3E5E82] border-b-[3px] border-b-[#16263A] bg-[#223854] text-[#9ED6F8] hover:bg-[#2E4B6E]",
    arrowDone:
      "border-[#59C18A]/45 border-b-[3px] border-b-[#0F3325] bg-[#245C46] text-[#DDF8EA] hover:bg-[#2B6E54]",
    lockedCard: "bg-[#1E334C] text-[#9AB6D3] opacity-80",
    lockedIconBg: "bg-[#17283D]",
    lockedInk: "text-[#9AB6D3]",
    equippedCard:
      "border-2 border-[#52B3EC] border-b-[4px] border-b-[#196EA3] bg-[#224A6E] text-[#F1F7FD]",
    equippedIconBg: "bg-[#2C5A82]",
    equippedBadge: "bg-[#52B3EC] text-[#0F2033]",
    itemIconBg: "bg-[#223854]",
    itemSubInk: "text-[#BDD4EA]",
    emptyTreat: "border border-[#365375] bg-[#1E334C] text-[#A8C2DC] opacity-80",
  },
};

function getQuestMeta(quest: DailyQuestDto): {
  icon: LucideIcon;
  tone: IconTileTone;
  href: string;
} {
  const key = `${quest.questKey} ${quest.title}`.toLowerCase();
  if (key.includes("mood") || key.includes("cek")) {
    return { icon: Smile, tone: "gold", href: "/calendar" };
  }
  if (key.includes("fokus") || key.includes("focus")) {
    return { icon: Timer, tone: "sky", href: "/focus" };
  }
  if (key.includes("air") || key.includes("minum") || key.includes("water")) {
    return { icon: Droplets, tone: "sky", href: "/wellness" };
  }
  if (key.includes("wellness") || key.includes("habit") || key.includes("olahraga")) {
    return { icon: HeartHandshake, tone: "peach", href: "/wellness" };
  }
  if (key.includes("tambah") || key.includes("add_task")) {
    return { icon: Plus, tone: "mint", href: "/task" };
  }
  if (key.includes("tugas") || key.includes("task")) {
    return { icon: SquareCheck, tone: "lavender", href: "/task" };
  }
  if (key.includes("catat") || key.includes("note")) {
    return { icon: NotebookPen, tone: "mint", href: "/notes" };
  }
  return { icon: Sparkles, tone: "sky", href: "/home" };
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
  const shelfTheme = ROOM_SHELF_THEME[roomTime];

  const [internalPetState, setInternalPetState] =
    useState<PetStreakState>(initialPetState);
  const petState = controlledPetState ?? internalPetState;
  const updatePetState = onPetStateChange ?? setInternalPetState;
  const [petName, setPetName] = useState(initialPetNickname);
  const [renaming, setRenaming] = useState(false);
  const [nameDraft, setNameDraft] = useState(initialPetNickname);
  const [savingName, setSavingName] = useState(false);

  const [activeTab, setActiveTab] = useState<PetShelfTab>("quests");
  const [wardrobeFilter, setWardrobeFilter] = useState<WardrobeFilter>("all");
  const [soundEnabled] = usePetSound();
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
    if (wardrobeFilter === "outfit") return acc.slot === "outfit";
    if (wardrobeFilter === "hand") return acc.slot === "hand";
    if (wardrobeFilter === "head") return acc.slot === "head";
    if (wardrobeFilter === "face") return acc.slot === "face";
    if (wardrobeFilter === "neck") return acc.slot === "neck";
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
      label: "Bekal",
      hasDot: petState.petFoodCount + petState.petDrinkCount > 0,
    },
    { id: "wardrobe", label: "Wardrobe" },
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
      (accSlot === "head" ||
        accSlot === "face" ||
        accSlot === "neck" ||
        accSlot === "outfit" ||
        accSlot === "hand")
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
      className="relative rounded-[32px] shadow-[0_4px_0_rgba(15,32,51,0.06)]"
    >
      {/* 1. Full-Bleed Upper Bedroom Scene (Auto Pagi / Sore / Malam + Invisible Drop Zone) */}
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
          "relative flex min-h-[415px] flex-col justify-between overflow-hidden rounded-t-[32px] p-4 transition-colors duration-500 sm:min-h-[485px] sm:p-6 lg:min-h-[520px]",
          !isHomeCompact && "pb-11 sm:pb-13",
          isHomeCompact && "rounded-[32px]"
        )}
      >
        <KindyRoomBackdrop
          themeId={roomTime}
          pointerParallax={roomGaze}
          activeAuraColor={MONSTER_ACTIONS[activeRigAction].auraColor}
          streakDays={petState.currentStreak}
        />

        {/* Top-Floating Compact HUD inside Upper Bedroom Scene */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5">
          {/* Left: Coral Freeze Hearts + Restore Button when Recoverable */}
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
                  disabled={busyAction}
                  onClick={() => void handleRestoreStreak()}
                  className="duo-btn-gold inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold disabled:opacity-55"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>Pulihkan ({petState.streakBrokenFrom})</span>
                </button>
              )}
          </div>

          {/* Right: Rename Pill + Exclamation Rules Icon */}
          <div className="flex items-center gap-2">
            <div
              className={cn(
                "flex items-center gap-1.5 rounded-full px-3 py-1 backdrop-blur-sm transition-colors duration-500",
                shelfTheme.hudPill
              )}
            >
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
                    className="duo-input w-32 rounded-full px-2.5 py-0.5 text-xs font-bold sm:w-40"
                  />
                  <button
                    type="submit"
                    disabled={savingName || !nameDraft.trim()}
                    aria-label="Simpan nama"
                    className="duo-btn-mint inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full"
                  >
                    <Check className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNameDraft(petName);
                      setRenaming(false);
                    }}
                    aria-label="Batal"
                    className="duo-btn-secondary inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </form>
              ) : (
                <>
                  <h1
                    className={cn(
                      "font-[family-name:var(--font-fredoka)] text-base font-bold tracking-tight sm:text-lg",
                      shelfTheme.hudTitle
                    )}
                  >
                    {petName}
                  </h1>
                  <button
                    type="button"
                    onClick={() => {
                      setNameDraft(petName);
                      setRenaming(true);
                    }}
                    aria-label={`Ubah nama ${petName}`}
                    title={`Ubah nama ${petName}`}
                    className="duo-btn-gold inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setInfoOpen(true)}
              aria-label="Lihat aturan streak"
              title="Aturan Streak"
              className="duo-btn-secondary inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
            >
              <CircleAlert className="h-4 w-4 text-[#006BA0]" strokeWidth={2.4} />
            </button>
          </div>
        </div>

        {/* Bottom-Center: Kindy Seated Cleanly on Room Oval Rug */}
        <div className="relative z-10 mt-auto flex flex-col items-center justify-end pt-8 sm:pt-12">
          <AnimatePresence>
            {actionToast && (
              <motion.span
                initial={{ opacity: 0, y: 8, scale: 0.9 }}
                animate={{ opacity: 1, y: -14, scale: 1.05 }}
                exit={{ opacity: 0, y: -24 }}
                className="pointer-events-none absolute -top-1 z-30 rounded-full border-2 border-[#52B3EC] border-b-[3px] border-b-[#196EA3] bg-[#E1F3FE] px-3.5 py-1 font-mono text-xs font-extrabold text-[#00527D]"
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

      {/* 2. Bottom Section: Clean Level Bar on Home OR Overlapping Two-Tone Warm Sheet in Kamar Kindy */}
      {isHomeCompact ? (
        <div className="mt-3 rounded-[28px] bg-[#FCFEFF] px-4 py-3.5 shadow-[0_3px_0_rgba(15,32,51,0.06)] sm:px-6 sm:py-4">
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
        <div
          className={cn(
            "relative z-20 -mt-5 rounded-[32px] px-4 pb-6 pt-4 transition-colors duration-500 sm:px-6 sm:pt-5",
            shelfTheme.sheetBg
          )}
        >
          {/* Compact Level Seal + Candy XP Bar */}
          <div
            className={cn(
              "mb-3.5 flex items-center gap-3 rounded-2xl px-3.5 py-2.5 shadow-[0_2px_0_rgba(15,32,51,0.05)] transition-colors duration-500 sm:px-4",
              shelfTheme.recessBg
            )}
          >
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
                showValue={false}
                value={petState.petXp}
                max={petState.petXpNeeded}
              />
            </div>
            <span
              className={cn(
                "shrink-0 font-mono text-[11px] font-extrabold tabular-nums",
                shelfTheme.xpInk
              )}
            >
              {petState.petXp} / {petState.petXpNeeded} XP
            </span>
          </div>

          {/* 3 Chunky Tactile Pill Tabs */}
          <div
            role="tablist"
            aria-label="Menu ruang Kindy"
            className="grid grid-cols-3 gap-2"
          >
            {shelfTabs.map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(t.id)}
                  className={cn(
                    "relative flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl border-2 px-2 py-2.5 text-xs font-bold transition-all active:translate-y-[2px] active:border-b-2 sm:px-4",
                    active ? shelfTheme.tabActive : shelfTheme.tabInactive
                  )}
                >
                  {t.id === "quests" && <ListChecks className="h-4 w-4 shrink-0" />}
                  {t.id === "feed" && <Cookie className="h-4 w-4 shrink-0" />}
                  {t.id === "wardrobe" && (
                    <WardrobeHangerIcon className="h-4 w-4 shrink-0" />
                  )}
                  <span className="truncate">{t.label}</span>
                  {t.hasDot && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "h-2 w-2 shrink-0 rounded-full",
                        active ? shelfTheme.tabDotActive : shelfTheme.tabDotInactive
                      )}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Shelf Body */}
          <div className="mt-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p
                className={cn(
                  "font-[family-name:var(--font-fredoka)] text-base font-bold",
                  shelfTheme.headingInk
                )}
              >
                {activeTab === "quests" && "Misi Harian"}
                {activeTab === "feed" && "Bekal Camilan Kindy"}
                {activeTab === "wardrobe" && "Koleksi Wardrobe"}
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
                <span className={cn("text-[11px] font-medium", shelfTheme.mutedInk)}>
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
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#E3B210] border-b-[4px] border-b-[#C48E00] bg-[#FFF6CF] p-3.5">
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
                  <div
                    className={cn(
                      "relative ml-3 space-y-3 border-l-2 border-dashed pl-5 sm:ml-4 sm:pl-6",
                      shelfTheme.timelineBorder
                    )}
                  >
                    {dailyQuests.map((quest) => {
                      const meta = getQuestMeta(quest);
                      return (
                        <div key={quest.id} className="relative">
                          {/* Timeline Axis Node Centered on Dashed Spine */}
                          {quest.completed ? (
                            <span
                              aria-hidden="true"
                              className="absolute -left-[29px] top-1/2 z-10 flex h-4.5 w-4.5 -translate-y-1/2 items-center justify-center rounded-full bg-[#167943] text-[#FCFEFF] shadow-[0_2px_0_#0F5A31] sm:-left-[33px]"
                            >
                              <Check className="h-3 w-3 stroke-[3]" />
                            </span>
                          ) : (
                            <span
                              aria-hidden="true"
                              className={cn(
                                "absolute -left-[28px] top-1/2 z-10 h-3.5 w-3.5 -translate-y-1/2 rounded-full border-2 sm:-left-[32px]",
                                shelfTheme.timelineNode
                              )}
                            />
                          )}

                          <div
                            className={cn(
                              "flex items-center gap-2.5 rounded-[22px] p-3 transition-colors sm:gap-3 sm:p-3.5",
                              quest.completed
                                ? shelfTheme.completedCardBg
                                : shelfTheme.cardBg
                            )}
                          >
                            {quest.completed ? (
                              <KindySealBadge
                                variant="check"
                                tone="mint"
                                size="md"
                                className="shrink-0"
                              />
                            ) : (
                              <IconTile
                                icon={meta.icon}
                                tone={meta.tone}
                                size="lg"
                                className="shrink-0"
                              />
                            )}

                            <div className="min-w-0 flex-1 space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span
                                  className={cn(
                                    "truncate font-[family-name:var(--font-fredoka)] text-sm font-bold sm:text-base",
                                    quest.completed
                                      ? shelfTheme.completedTitle
                                      : shelfTheme.headingInk
                                  )}
                                >
                                  {quest.title}
                                </span>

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
                                      className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#E3B210] bg-[#FFF6CF]"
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

                              <div className="flex items-center gap-2.5">
                                <div className="min-w-0 flex-1">
                                  <CandyProgressBar
                                    tone={quest.completed ? "mint" : "gold"}
                                    height="md"
                                    showValue={false}
                                    value={quest.progress}
                                    max={quest.target}
                                  />
                                </div>
                                <span
                                  className={cn(
                                    "shrink-0 font-mono text-[11px] font-bold tabular-nums",
                                    quest.completed
                                      ? shelfTheme.completedSub
                                      : shelfTheme.mutedInk
                                  )}
                                >
                                  {quest.completed
                                    ? "Selesai"
                                    : `${quest.progress}/${quest.target}`}
                                </span>
                              </div>
                            </div>

                            <Link
                              href={meta.href}
                              aria-label={`Buka halaman untuk ${quest.title}`}
                              className={cn(
                                "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 transition-all active:translate-y-[1px] active:border-b-2",
                                quest.completed
                                  ? shelfTheme.arrowDone
                                  : shelfTheme.arrowIdle
                              )}
                            >
                              <ArrowRight className="h-4 w-4 stroke-[2.4]" />
                            </Link>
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
                  className={cn(
                    "relative rounded-[24px] p-4 shadow-[0_3px_0_rgba(15,32,51,0.06)] transition-colors duration-500 sm:p-5",
                    shelfTheme.recessBg
                  )}
                >
                  <div className="grid grid-cols-2 gap-4 pt-1 sm:grid-cols-3 lg:grid-cols-4">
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
                        "relative flex touch-pan-y flex-col items-center justify-between gap-2.5 rounded-[22px] p-4 text-center transition-all",
                        petState.petFoodCount > 0
                          ? "kindy-tile-press duo-btn-gold cursor-grab active:cursor-grabbing"
                          : cn("cursor-not-allowed", shelfTheme.emptyTreat)
                      )}
                    >
                      <StickerBadge
                        label="+15 XP"
                        tone="gold"
                        tilt={4}
                        className="absolute -top-3 -right-2 z-10 shadow-xs"
                      />
                      <span className="flex h-16 w-full items-center justify-center rounded-2xl bg-[#FCFEFF]/88 p-2">
                        <CookieTreatArt className="h-12 w-12" />
                      </span>
                      <div className="w-full">
                        <p className="font-[family-name:var(--font-fredoka)] text-sm font-bold">
                          Biskuit Bintang
                        </p>
                        <div className="mt-1.5 flex items-center justify-center gap-1.5">
                          <span className="rounded-full border border-[#C48E00]/45 bg-[#FCFEFF] px-2.5 py-0.5 font-mono text-[10px] font-extrabold tabular-nums text-[#4A3200]">
                            x{petState.petFoodCount}
                          </span>
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      draggable={petState.petDrinkCount > 0}
                      onDragStart={(e) => {
                        e.dataTransfer.setData(
                          "application/x-kindy-feed",
                          "drink"
                        );
                        const ghost = document.querySelector<HTMLElement>(
                          '[data-drag-ghost="drink"]'
                        );
                        if (ghost) e.dataTransfer.setDragImage(ghost, 28, 28);
                      }}
                      disabled={busyAction || petState.petDrinkCount <= 0}
                      onClick={() => void handleFeed("drink")}
                      className={cn(
                        "relative flex touch-pan-y flex-col items-center justify-between gap-2.5 rounded-[22px] p-4 text-center transition-all",
                        petState.petDrinkCount > 0
                          ? "kindy-tile-press duo-btn-peach cursor-grab active:cursor-grabbing"
                          : cn("cursor-not-allowed", shelfTheme.emptyTreat)
                      )}
                    >
                      <StickerBadge
                        label="+15 XP"
                        tone="gold"
                        tilt={4}
                        className="absolute -top-3 -right-2 z-10 shadow-xs"
                      />
                      <span className="flex h-16 w-full items-center justify-center rounded-2xl bg-[#FCFEFF]/88 p-2">
                        <MilkTreatArt className="h-12 w-12" />
                      </span>
                      <div className="w-full">
                        <p className="font-[family-name:var(--font-fredoka)] text-sm font-bold">
                          Susu Hangat
                        </p>
                        <div className="mt-1.5 flex items-center justify-center gap-1.5">
                          <span className="rounded-full border border-[#BE6830]/45 bg-[#FCFEFF] px-2.5 py-0.5 font-mono text-[10px] font-extrabold tabular-nums text-[#5C260B]">
                            x{petState.petDrinkCount}
                          </span>
                        </div>
                      </div>
                    </button>
                  </div>
                </motion.div>
              )}

              {activeTab === "wardrobe" && (
                <motion.div
                  key={`wardrobe-${wardrobeFilter}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  className={cn(
                    "rounded-[24px] p-3.5 shadow-[0_3px_0_rgba(15,32,51,0.06)] transition-colors duration-500 sm:p-4",
                    shelfTheme.recessBg
                  )}
                >
                  {/* Tactile Category Filter Pills inside Wardrobe */}
                  <div className="mb-3.5 flex flex-wrap items-center gap-2">
                    {(
                      [
                        { id: "all", label: "Semua" },
                        { id: "outfit", label: "Baju" },
                        { id: "hand", label: "Tangan" },
                        { id: "head", label: "Kepala" },
                        { id: "face", label: "Wajah" },
                        { id: "neck", label: "Leher" },
                      ] as const
                    ).map((pill) => {
                      const isActive = wardrobeFilter === pill.id;
                      return (
                        <button
                          key={pill.id}
                          type="button"
                          onClick={() => setWardrobeFilter(pill.id)}
                          className={cn(
                            "kindy-tile-press cursor-pointer rounded-full px-3.5 py-1 text-[11px] font-bold transition-colors",
                            isActive ? shelfTheme.tabActive : shelfTheme.tabInactive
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
                        (acc.slot === "neck" && equippedAccessories.neck === acc.id) ||
                        (acc.slot === "outfit" &&
                          equippedAccessories.outfit === acc.id) ||
                        (acc.slot === "hand" && equippedAccessories.hand === acc.id);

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
                            "relative flex touch-pan-y flex-col items-center justify-between gap-2 rounded-2xl p-3.5 text-center transition-all",
                            !unlocked
                              ? cn("cursor-not-allowed", shelfTheme.lockedCard)
                              : equipped
                                ? cn(
                                    "cursor-pointer active:translate-y-[1px] active:border-b-2",
                                    shelfTheme.equippedCard
                                  )
                                : cn(
                                    "cursor-grab active:translate-y-[1px] active:cursor-grabbing",
                                    shelfTheme.cardBg
                                  )
                          )}
                        >
                          {equipped && (
                            <span
                              aria-label="Sedang dipakai"
                              className={cn(
                                "absolute top-2 right-2 inline-flex h-5 w-5 items-center justify-center rounded-full",
                                shelfTheme.equippedBadge
                              )}
                            >
                              <Check className="h-3 w-3 stroke-[3]" />
                            </span>
                          )}

                          <span
                            className={cn(
                              "flex h-14 w-full items-center justify-center rounded-2xl p-1",
                              equipped
                                ? shelfTheme.equippedIconBg
                                : unlocked
                                  ? shelfTheme.itemIconBg
                                  : shelfTheme.lockedIconBg
                            )}
                          >
                            {unlocked ? (
                              <AccessorySvg id={acc.id} className="h-10 w-12" />
                            ) : (
                              <Lock className={cn("h-5 w-5", shelfTheme.lockedInk)} />
                            )}
                          </span>

                          <div className="w-full">
                            <p className="truncate font-[family-name:var(--font-fredoka)] text-xs font-bold">
                              {acc.label}
                            </p>
                            <p
                              className={cn(
                                "mt-0.5 font-mono text-[10px] font-bold",
                                shelfTheme.itemSubInk
                              )}
                            >
                              {unlocked
                                ? equipped
                                  ? "Dipakai"
                                  : acc.slot === "outfit"
                                    ? "Baju"
                                    : acc.slot === "hand"
                                      ? "Tangan"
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
              className="kindy-surface-card relative w-full max-w-sm rounded-[28px] bg-[#FCFEFF] p-6 text-left shadow-[0_6px_0_rgba(15,32,51,0.1)]"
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

              <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-[#0F2033]">
                <li className="rounded-2xl bg-[#F2F7FB] p-3">
                  <strong>Beku Aman (1–3 hari):</strong> Kalau libur 1–3 hari,
                  streak membeku aman &amp; belum motong kuota.
                </li>
                <li className="rounded-2xl bg-[#F2F7FB] p-3">
                  <strong>Pulihkan (&gt;3 hari):</strong> Lewat 3 hari baru pecah
                  sementara &amp; bisa dikembalikan lewat tombol <em>Pulihkan</em>.
                </li>
                <li className="rounded-2xl bg-[#F2F7FB] p-3">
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
