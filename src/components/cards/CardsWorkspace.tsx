"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Dices,
  HelpCircle,
  Lock,
  Pin,
  Sparkles,
  Trophy,
} from "lucide-react";
import { CardIllustration } from "@/components/cards/CardIllustration";
import { fireKindyConfetti } from "@/components/magicui/Confetti";
import {
  SparksFeedList,
  type SparkFeedItem,
} from "@/components/magicui/SparksFeedList";
import { AnimatedContent } from "@/components/reactbits/AnimatedContent";
import { RubberSegment } from "@/components/reactbits/RubberSegment";
import type { AccentColor, CardRarity } from "@/db/schema";
import { ACCENT_SURFACE, RARITY_META } from "@/lib/colors";
import { cn } from "@/lib/utils";

export interface EncouragementCardDto {
  id: string;
  code: string;
  title: string;
  message: string;
  affirmation: string;
  rarity: CardRarity;
  themeColor: AccentColor;
  iconKey: string;
}

export interface UserCardUnlockDto {
  cardId: string;
  obtainedVia: "daily" | "gacha";
  isPinned: boolean;
  count: number;
}

type CardsTab = "gacha" | "album" | "history";
type AlbumFilter =
  | "all"
  | "unlocked"
  | "locked"
  | "daily_hug"
  | "warm_whisper"
  | "sunny_spark"
  | "golden_hug";

const GACHA_COST = 30;

const CAPSULE_COLORS = [
  "bg-sunny",
  "bg-pink",
  "bg-sky",
  "bg-mint",
  "bg-red-500",
  "bg-peach",
];

export function CardsWorkspace({
  initialBalance,
  allCards,
  initialUnlocks,
  initialHistory,
}: {
  initialBalance: number;
  allCards: EncouragementCardDto[];
  initialUnlocks: UserCardUnlockDto[];
  initialHistory: SparkFeedItem[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<CardsTab>("gacha");
  const [albumFilter, setAlbumFilter] = useState<AlbumFilter>("all");
  const [balance, setBalance] = useState(initialBalance);
  const [unlocks, setUnlocks] = useState<UserCardUnlockDto[]>(initialUnlocks);
  const [history, setHistory] = useState<SparkFeedItem[]>(initialHistory);

  const [pulling, setPulling] = useState(false);
  const [pullError, setPullError] = useState<string | null>(null);
  const [pullResult, setPullResult] = useState<{
    card: EncouragementCardDto;
    isDuplicate: boolean;
    duplicateBonus: number;
  } | null>(null);

  const unlockMap = useMemo(() => {
    const map = new Map<string, UserCardUnlockDto>();
    for (const u of unlocks) map.set(u.cardId, u);
    return map;
  }, [unlocks]);

  const unlockedCount = unlockMap.size;

  const filteredAlbumCards = useMemo(() => {
    const filtered = allCards.filter((card) => {
      const unlocked = unlockMap.has(card.id);
      if (albumFilter === "unlocked") return unlocked;
      if (albumFilter === "locked") return !unlocked;
      if (
        albumFilter === "daily_hug" ||
        albumFilter === "warm_whisper" ||
        albumFilter === "sunny_spark" ||
        albumFilter === "golden_hug"
      ) {
        return card.rarity === albumFilter;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      const ua = unlockMap.get(a.id);
      const ub = unlockMap.get(b.id);
      const pinDiff = Number(Boolean(ub?.isPinned)) - Number(Boolean(ua?.isPinned));
      if (pinDiff !== 0) return pinDiff;
      return Number(Boolean(ub)) - Number(Boolean(ua));
    });
  }, [allCards, unlockMap, albumFilter]);

  async function handlePullGacha() {
    if (pulling) return;
    setPullError(null);

    if (balance < GACHA_COST) {
      setPullError(
        `Sparks kamu baru ${balance}. Butuh ${GACHA_COST} Sparks untuk 1x Gacha!`
      );
      return;
    }

    setPulling(true);
    setPullResult(null);

    try {
      const [res] = await Promise.all([
        fetch("/api/cards/gacha", { method: "POST" }),
        new Promise((resolve) => setTimeout(resolve, 900)),
      ]);
      const data = await res.json();

      if (!res.ok) {
        setPullError(data.message || "Gagal menarik gacha.");
        setPulling(false);
        return;
      }

      setBalance(data.newBalance);
      setPullResult({
        card: data.card,
        isDuplicate: data.isDuplicate,
        duplicateBonus: data.duplicateBonus,
      });

      setUnlocks((prev) => {
        const idx = prev.findIndex((u) => u.cardId === data.card.id);
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = { ...updated[idx], count: updated[idx].count + 1 };
          return updated;
        }
        return [
          ...prev,
          {
            cardId: data.card.id,
            obtainedVia: "gacha",
            isPinned: false,
            count: 1,
          },
        ];
      });

      const nowIso = new Date().toISOString();
      const newEvents: SparkFeedItem[] = [
        {
          id: `gacha-${Date.now()}`,
          amount: -GACHA_COST,
          description: `Gacha Kartu "${data.card.title}"`,
          createdAt: nowIso,
        },
      ];
      if (data.duplicateBonus > 0) {
        newEvents.unshift({
          id: `dup-${Date.now()}`,
          amount: data.duplicateBonus,
          description: `Bonus duplikat "${data.card.title}"`,
          createdAt: nowIso,
        });
      }
      setHistory((prev) => [...newEvents, ...prev].slice(0, 12));

      fireKindyConfetti(
        data.card.rarity === "golden_hug" || data.card.rarity === "sunny_spark"
          ? "celebration"
          : "gentle"
      );
      router.refresh();
    } catch {
      setPullError("Gagal terhubung ke server.");
    } finally {
      setPulling(false);
    }
  }

  async function handleTogglePin(cardId: string) {
    const current = unlockMap.get(cardId);
    if (!current) return;

    setUnlocks((prev) =>
      prev.map((u) =>
        u.cardId === cardId ? { ...u, isPinned: !u.isPinned } : u
      )
    );

    await fetch(`/api/cards/${cardId}/pin`, { method: "PATCH" });
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <AnimatedContent distance={14}>
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[2rem] border-2 border-stage-950 bg-white p-6 shadow-[5px_5px_0px_#090514]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950 bg-sunny px-3 py-1 font-mono text-[11px] font-black text-stage-950">
                <Sparkles className="h-3.5 w-3.5" />
                CARDS & GACHA
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950 bg-mint px-3 py-1 font-mono text-[11px] font-black text-stage-950">
                <Trophy className="h-3.5 w-3.5" />
                {unlockedCount} / {allCards.length} KOLEKSI
              </span>
            </div>
            <h1 className="mt-3 font-display text-2xl sm:text-3xl font-black text-stage-950">
              Kartu Penyemangat & Mesin Gacha
            </h1>
            <p className="mt-1 text-sm font-semibold text-slate-600">
              Tukarkan Kindness Sparks dari aktivitas harianmu untuk mengoleksi pesan hangat dan afirmasi positif.
            </p>
          </div>

          <div className="rounded-2xl border-2 border-stage-950 bg-sunny px-5 py-3 text-right shadow-[4px_4px_0px_#090514]">
            <p className="font-mono text-[10px] font-black uppercase text-stage-950">
              Saldo Kamu
            </p>
            <p className="font-display text-2xl font-black text-stage-950">
              {balance} Sparks
            </p>
          </div>
        </div>
      </AnimatedContent>

      {/* Main Tab Switcher */}
      <RubberSegment
        layoutId="cards-main-tab"
        value={tab}
        onChange={setTab}
        options={[
          { value: "gacha", label: "🎰 Mesin Gacha" },
          {
            value: "album",
            label: "📚 Album Koleksi",
            count: unlockedCount,
          },
          { value: "history", label: "⚡ Riwayat Sparks" },
        ]}
      />

      {/* TAB 1: GACHA MACHINE */}
      {tab === "gacha" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Machine Box */}
          <AnimatedContent className="lg:col-span-6">
            <div className="rounded-[2.25rem] border-3 border-stage-950 bg-blue-600 p-6 sm:p-8 text-white shadow-[7px_7px_0px_#090514]">
              <div className="flex items-center justify-between">
                <span className="rounded-xl border-2 border-stage-950 bg-sunny px-3 py-1 font-mono text-xs font-black text-stage-950">
                  KINDY CAPSULE DISPENSER
                </span>
                <span className="font-mono text-xs font-black text-white">
                  {GACHA_COST} SPARKS / TARIK
                </span>
              </div>

              {/* Capsule Dome Window */}
              <motion.div
                animate={
                  pulling
                    ? { x: [-4, 4, -4, 4, -2, 2, 0], rotate: [-1, 1, -1, 1, 0] }
                    : { x: 0, rotate: 0 }
                }
                transition={{ duration: 0.55, repeat: pulling ? Infinity : 0 }}
                className="mt-5 flex min-h-[210px] flex-wrap items-center justify-center gap-4 rounded-3xl border-3 border-stage-950 bg-white p-6 shadow-[inset_0_4px_0_rgba(9,5,20,0.08)]"
              >
                {CAPSULE_COLORS.map((bg, i) => (
                  <motion.div
                    key={bg}
                    animate={
                      pulling
                        ? { y: [0, -24, 4, -18, 0], rotate: [0, 180, 360] }
                        : { y: [0, -6, 0] }
                    }
                    transition={{
                      duration: pulling ? 0.5 : 2.2,
                      delay: i * 0.12,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className={cn(
                      "relative flex h-14 w-14 items-center justify-center rounded-full border-3 border-stage-950 shadow-[3px_3px_0px_#090514]",
                      bg
                    )}
                  >
                    <span className="h-1 w-full bg-stage-950" />
                    <span className="absolute h-4 w-4 rounded-full border-2 border-stage-950 bg-white" />
                  </motion.div>
                ))}
              </motion.div>

              {pullError && (
                <div className="mt-4 rounded-2xl border-2 border-stage-950 bg-red-500 px-4 py-3 text-xs font-black text-white">
                  {pullError}
                </div>
              )}

              <button
                type="button"
                disabled={pulling}
                onClick={() => void handlePullGacha()}
                className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl border-3 border-stage-950 bg-sunny px-6 py-4 font-display text-lg font-black text-stage-950 shadow-[5px_5px_0px_#090514] transition-all hover:-translate-y-0.5 hover:shadow-[7px_7px_0px_#090514] active:translate-0 active:shadow-none disabled:cursor-not-allowed disabled:opacity-70"
              >
                <Dices className={`h-6 w-6 ${pulling ? "animate-spin" : ""}`} />
                <span>
                  {pulling
                    ? "Memutar Kapsul..."
                    : `Putar Gacha (-${GACHA_COST} Sparks)`}
                </span>
              </button>

              <div className="mt-4 flex flex-wrap gap-2 text-[10px] font-black text-stage-950">
                <span className="rounded-lg border border-stage-950 bg-sky px-2 py-1">
                  Daily Hug 45%
                </span>
                <span className="rounded-lg border border-stage-950 bg-mint px-2 py-1">
                  Warm Whisper 30%
                </span>
                <span className="rounded-lg border border-stage-950 bg-pink px-2 py-1 text-white">
                  Sunny Spark 17%
                </span>
                <span className="rounded-lg border border-stage-950 bg-sunny px-2 py-1">
                  Golden Hug ★ 8%
                </span>
              </div>
              <p className="mt-2.5 text-xs font-bold text-white/90">
                *Dapat kartu yang sama? Tenang, otomatis jadi bonus +10 Sparks balik!
              </p>
            </div>
          </AnimatedContent>

          {/* Reveal Stage */}
          <AnimatedContent delay={0.06} className="lg:col-span-6">
            <div className="flex h-full flex-col justify-center rounded-[2.25rem] border-2 border-stage-950 bg-white p-6 sm:p-8 shadow-[6px_6px_0px_#090514]">
              <AnimatePresence mode="wait">
                {pullResult ? (
                  <motion.div
                    key={pullResult.card.id + balance}
                    initial={{ rotateY: 90, scale: 0.85, opacity: 0 }}
                    animate={{ rotateY: 0, scale: 1, opacity: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ type: "spring", stiffness: 220, damping: 18 }}
                    className="space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={cn(
                          "rounded-xl border-2 border-stage-950 px-3 py-1 font-mono text-xs font-black",
                          pullResult.isDuplicate
                            ? "bg-sky text-stage-950"
                            : "bg-mint text-stage-950"
                        )}
                      >
                        {pullResult.isDuplicate
                          ? `DUPLIKAT! +${pullResult.duplicateBonus} SPARKS BALIK`
                          : "🎉 KARTU BARU TERBUKA!"}
                      </span>
                      <span
                        className={cn(
                          "rounded-xl border-2 border-stage-950 px-3 py-1 font-mono text-xs font-black",
                          RARITY_META[pullResult.card.rarity].bg,
                          RARITY_META[pullResult.card.rarity].text
                        )}
                      >
                        {RARITY_META[pullResult.card.rarity].label}
                      </span>
                    </div>

                    <div
                      className={cn(
                        "rounded-3xl border-2 border-stage-950 p-6 shadow-[5px_5px_0px_#090514]",
                        ACCENT_SURFACE[pullResult.card.themeColor].bg,
                        ACCENT_SURFACE[pullResult.card.themeColor].text
                      )}
                    >
                      <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-stage-950 bg-white text-stage-950">
                        <CardIllustration iconKey={pullResult.card.iconKey} />
                      </div>
                      <h2 className="mt-4 font-display text-2xl sm:text-3xl font-black">
                        {pullResult.card.title}
                      </h2>
                      <p className="mt-2.5 text-sm sm:text-base font-bold leading-relaxed">
                        {pullResult.card.message}
                      </p>
                      <div className="mt-5 rounded-2xl border-2 border-stage-950 bg-white px-4 py-3 text-xs font-black text-stage-950">
                        💬 Afirmasi: “{pullResult.card.affirmation}”
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty-stage"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center py-10 text-center"
                  >
                    <div className="flex h-20 w-20 items-center justify-center rounded-3xl border-2 border-stage-950 bg-sky shadow-[4px_4px_0px_#090514]">
                      <HelpCircle className="h-10 w-10 text-stage-950" />
                    </div>
                    <h2 className="mt-5 font-display text-2xl font-black text-stage-950">
                      Kartu Apa yang Bakal Kamu Dapat?
                    </h2>
                    <p className="mt-2 max-w-sm text-sm font-semibold text-slate-600">
                      Tekan tombol kuning di sebelah untuk memutar mesin gacha. Setiap kartu menyimpan pengingat kecil buat nemenin harimu!
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </AnimatedContent>
        </div>
      )}

      {/* TAB 2: COLLECTION ALBUM */}
      {tab === "album" && (
        <div className="space-y-5">
          <RubberSegment
            layoutId="album-filter-segment"
            value={albumFilter}
            onChange={setAlbumFilter}
            options={[
              { value: "all", label: "Semua", count: allCards.length },
              { value: "unlocked", label: "Terbuka", count: unlockedCount },
              {
                value: "locked",
                label: "Terkunci",
                count: allCards.length - unlockedCount,
              },
              { value: "daily_hug", label: "Daily Hug" },
              { value: "warm_whisper", label: "Warm Whisper" },
              { value: "sunny_spark", label: "Sunny Spark" },
              { value: "golden_hug", label: "Golden Hug ★" },
            ]}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredAlbumCards.map((card) => {
              const unlock = unlockMap.get(card.id);
              const rarity = RARITY_META[card.rarity];
              const surface = ACCENT_SURFACE[card.themeColor];

              if (!unlock) {
                return (
                  <div
                    key={card.id}
                    className="flex flex-col justify-between rounded-3xl border-2 border-dashed border-stage-950/35 bg-slate-50 p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={cn(
                          "rounded-lg border-2 border-stage-950 px-2.5 py-0.5 font-mono text-[10px] font-black",
                          rarity.bg,
                          rarity.text
                        )}
                      >
                        {rarity.label}
                      </span>
                      <Lock className="h-4 w-4 text-slate-400" />
                    </div>
                    <div className="my-6 text-center">
                      <p className="font-display text-xl font-black text-slate-400">
                        ???
                      </p>
                      <p className="mt-1 text-xs font-bold text-slate-500">
                        Buka lewat Daily Login atau Mesin Gacha
                      </p>
                    </div>
                    <span className="font-mono text-[10px] font-bold text-slate-400">
                      {card.code}
                    </span>
                  </div>
                );
              }

              return (
                <motion.div
                  key={card.id}
                  layout
                  className={cn(
                    "flex flex-col justify-between rounded-3xl border-2 border-stage-950 p-5 shadow-[4px_4px_0px_#090514]",
                    surface.bg,
                    surface.text
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "rounded-lg border-2 border-stage-950 px-2.5 py-0.5 font-mono text-[10px] font-black",
                          rarity.bg,
                          rarity.text
                        )}
                      >
                        {rarity.label}
                      </span>

                      <div className="flex items-center gap-1.5">
                        {unlock.count > 1 && (
                          <span className="rounded-lg border-2 border-stage-950 bg-white px-2 py-0.5 font-mono text-[10px] font-black text-stage-950">
                            x{unlock.count}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleTogglePin(card.id)}
                          title={unlock.isPinned ? "Lepas pin" : "Pin favorit"}
                          className={cn(
                            "cursor-pointer rounded-xl border-2 border-stage-950 p-1.5 transition-transform active:scale-95",
                            unlock.isPinned
                              ? "bg-stage-950 text-sunny"
                              : "bg-white text-stage-950"
                          )}
                        >
                          <Pin className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-stage-950 bg-white text-stage-950">
                      <CardIllustration
                        iconKey={card.iconKey}
                        className="h-5 w-5"
                      />
                    </div>
                    <h3 className="mt-3 font-display text-xl font-black">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-xs font-bold leading-relaxed opacity-95">
                      {card.message}
                    </p>
                  </div>

                  <div className="mt-4 rounded-2xl border-2 border-stage-950 bg-white px-3 py-2 text-[11px] font-black text-stage-950">
                    “{card.affirmation}”
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: SPARKS HISTORY & GUIDE */}
      {tab === "history" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-[2rem] border-2 border-stage-950 bg-white p-6 shadow-[5px_5px_0px_#090514]">
            <h2 className="mb-4 font-display text-xl font-black text-stage-950">
              Riwayat Kindness Sparks
            </h2>
            <SparksFeedList items={history} />
          </div>

          <div className="lg:col-span-5 rounded-[2rem] border-2 border-stage-950 bg-sunny p-6 shadow-[5px_5px_0px_#090514]">
            <h2 className="font-display text-xl font-black text-stage-950">
              Cara Kumpulin Sparks ✨
            </h2>
            <ul className="mt-4 space-y-2.5 text-xs font-extrabold text-stage-950">
              <li className="rounded-xl border-2 border-stage-950 bg-white px-3.5 py-2.5">
                ☀️ Daily Login + Kartu Harian: +10 Sparks / hari
              </li>
              <li className="rounded-xl border-2 border-stage-950 bg-white px-3.5 py-2.5">
                ✍️ Menulis Private Diary: +20 Sparks / hari
              </li>
              <li className="rounded-xl border-2 border-stage-950 bg-white px-3.5 py-2.5">
                💡 Tuang pikiran di Idea Dump: +5 Sparks / hari
              </li>
              <li className="rounded-xl border-2 border-stage-950 bg-white px-3.5 py-2.5">
                ✅ Selesaikan Pengingat & Belajar Flashcard: +10 Sparks
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
