"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  Dices,
  Hand,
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
import { MochiMascotWaving } from "@/components/mascot/MochiAssets";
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

type CarouselPhase = "idle" | "spinning" | "landed" | "revealed";

const GACHA_COST = 30;
const CAROUSEL_SLOTS = 24;
const LANDED_INDEX = 18;
const CARD_WIDTH = 220;
const CARD_GAP = 16;
const CARD_STRIDE = CARD_WIDTH + CARD_GAP; // 236
const HALF_CARD = CARD_WIDTH / 2; // 110

const BACK_THEMES = [
  "bg-blue-600 text-white",
  "bg-sunny text-stage-950",
  "bg-mint text-stage-950",
  "bg-pink text-white",
  "bg-sky text-stage-950",
  "bg-peach text-stage-950",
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

  const [phase, setPhase] = useState<CarouselPhase>("idle");
  const [spinCount, setSpinCount] = useState(0);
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
      const pinDiff =
        Number(Boolean(ub?.isPinned)) - Number(Boolean(ua?.isPinned));
      if (pinDiff !== 0) return pinDiff;
      return Number(Boolean(ub)) - Number(Boolean(ua));
    });
  }, [allCards, unlockMap, albumFilter]);

  async function handleStartCarousel() {
    if (phase === "spinning") return;
    setPullError(null);

    if (balance < GACHA_COST) {
      setPullError(
        `Sparks kamu baru ${balance}. Butuh ${GACHA_COST} Sparks untuk memutar carousel!`
      );
      return;
    }

    setPullResult(null);
    setSpinCount((c) => c + 1);
    setPhase("spinning");

    try {
      const [res] = await Promise.all([
        fetch("/api/cards/gacha", { method: "POST" }),
        new Promise((resolve) => setTimeout(resolve, 2100)),
      ]);
      const data = await res.json();

      if (!res.ok) {
        setPullError(data.message || "Gagal memutar carousel.");
        setPhase("idle");
        return;
      }

      setBalance(data.newBalance);
      setPullResult({
        card: data.card,
        isDuplicate: data.isDuplicate,
        duplicateBonus: data.duplicateBonus,
      });
      // Stop face-down: wait for user click to flip & reveal!
      setPhase("landed");
    } catch {
      setPullError("Gagal terhubung ke server.");
      setPhase("idle");
    }
  }

  function handleRevealCard() {
    if (phase !== "landed" || !pullResult) return;
    setPhase("revealed");

    const { card, isDuplicate, duplicateBonus } = pullResult;

    setUnlocks((prev) => {
      const idx = prev.findIndex((u) => u.cardId === card.id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], count: updated[idx].count + 1 };
        return updated;
      }
      return [
        ...prev,
        {
          cardId: card.id,
          obtainedVia: "gacha",
          isPinned: false,
          count: 1,
        },
      ];
    });

    const nowIso = new Date().toISOString();
    const newEvents: SparkFeedItem[] = [
      {
        id: `gacha-${nowIso}`,
        amount: -GACHA_COST,
        description: `Card Carousel "${card.title}"`,
        createdAt: nowIso,
      },
    ];
    if (isDuplicate && duplicateBonus > 0) {
      newEvents.unshift({
        id: `dup-${nowIso}`,
        amount: duplicateBonus,
        description: `Bonus duplikat "${card.title}"`,
        createdAt: nowIso,
      });
    }
    setHistory((prev) => [...newEvents, ...prev].slice(0, 12));

    fireKindyConfetti(
      card.rarity === "golden_hug" || card.rarity === "sunny_spark"
        ? "celebration"
        : "gentle"
    );
    router.refresh();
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

  const targetOffsetX =
    phase === "idle"
      ? -(2 * CARD_STRIDE + HALF_CARD)
      : -(LANDED_INDEX * CARD_STRIDE + HALF_CARD);

  const landedPinned = pullResult
    ? Boolean(unlockMap.get(pullResult.card.id)?.isPinned)
    : false;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <AnimatedContent distance={14}>
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[2rem] border-2 border-stage-950/75 bg-white p-6 shadow-[5px_6px_0px_rgba(30,32,48,0.14)]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950/75 bg-sunny px-3 py-1 font-mono text-[11px] font-black text-stage-950">
                <Sparkles className="h-3.5 w-3.5" />
                CARDS &amp; CAROUSEL
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950/75 bg-mint-soft px-3 py-1 font-mono text-[11px] font-black text-stage-950">
                <Trophy className="h-3.5 w-3.5" />
                {unlockedCount} / {allCards.length} KOLEKSI
              </span>
            </div>
            <h1 className="mt-3 font-display text-2xl sm:text-3xl font-black text-stage-950">
              Card Carousel &amp; Album Penyemangat
            </h1>
            <p className="mt-1 text-sm font-semibold text-slate-600">
              Putar carousel kartu misteri, tunggu berhenti di slot tengah, lalu klik kartunya buat membuka pesan hangat untukmu!
            </p>
          </div>

          <div className="rounded-2xl border-2 border-stage-950/75 bg-sunny px-5 py-3 text-right shadow-[4px_4px_0px_rgba(30,32,48,0.15)]">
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
          { value: "gacha", label: "🃏 Card Carousel" },
          {
            value: "album",
            label: "📚 Album Koleksi",
            count: unlockedCount,
          },
          { value: "history", label: "⚡ Riwayat Sparks" },
        ]}
      />

      {/* TAB 1: FACE-DOWN CARD CAROUSEL */}
      {tab === "gacha" && (
        <AnimatedContent>
          <div className="rounded-[2.25rem] border-2 border-stage-950/75 bg-white p-6 sm:p-8 shadow-[5px_6px_0px_rgba(30,32,48,0.14)]">
            {/* Drop-Rate & Info Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2 text-[10px] font-black text-stage-950">
                <span className="rounded-lg border border-stage-950/75 bg-sky-soft px-2.5 py-1">
                  Daily Hug 45%
                </span>
                <span className="rounded-lg border border-stage-950/75 bg-mint-soft px-2.5 py-1">
                  Warm Whisper 30%
                </span>
                <span className="rounded-lg border border-stage-950/75 bg-pink-soft px-2.5 py-1">
                  Sunny Spark 17%
                </span>
                <span className="rounded-lg border border-stage-950/75 bg-sunny-soft px-2.5 py-1">
                  Golden Hug ★ 8%
                </span>
              </div>
              <span className="rounded-xl border border-stage-950/40 bg-surface-variant px-3 py-1 font-mono text-[11px] font-black text-stage-950">
                DUPLIKAT: +10 SPARKS BALIK
              </span>
            </div>

            {/* Center Pointer */}
            <div className="mt-6 flex flex-col items-center">
              <span
                className={cn(
                  "rounded-full border-2 border-stage-950/75 px-4 py-1 font-mono text-[11px] font-black transition-colors",
                  phase === "landed"
                    ? "animate-bounce bg-sunny text-stage-950"
                    : phase === "revealed"
                      ? "bg-mint text-stage-950"
                      : "bg-blue-600 text-white"
                )}
              >
                {phase === "spinning"
                  ? "⚡ MEMUTAR CAROUSEL..."
                  : phase === "landed"
                    ? "👆 KLIK KARTU DI TENGAH UNTUK MEMBUKA!"
                    : phase === "revealed"
                      ? "✨ KARTU TERBUKA!"
                      : "▼ SLOT TERPILIH ▼"}
              </span>
            </div>

            {/* Horizontal Face-Down Carousel Viewport */}
            <div className="relative mt-4 h-[330px] w-full overflow-hidden rounded-3xl border-2 border-stage-950/75 bg-surface-variant py-5">
              {/* Center Frame Guide */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-3 left-1/2 z-10 w-[232px] -translate-x-1/2 rounded-[1.75rem] border-2 border-dashed border-blue-600/70"
              />

              <motion.div
                key={spinCount}
                initial={{
                  x:
                    phase === "idle"
                      ? -(2 * CARD_STRIDE + HALF_CARD)
                      : -(2 * CARD_STRIDE + HALF_CARD),
                }}
                animate={{ x: targetOffsetX }}
                transition={
                  phase === "spinning"
                    ? { duration: 2.05, ease: [0.12, 0.88, 0.2, 1] }
                    : { duration: 0.35, ease: "easeOut" }
                }
                className="absolute left-1/2 top-5 flex items-center gap-4"
              >
                {Array.from({ length: CAROUSEL_SLOTS }, (_, idx) => {
                  const isLandedSlot = idx === LANDED_INDEX;
                  const backTheme = BACK_THEMES[idx % BACK_THEMES.length];
                  const isInteractiveLanded =
                    isLandedSlot &&
                    (phase === "landed" || phase === "revealed") &&
                    Boolean(pullResult);

                  if (isInteractiveLanded && pullResult) {
                    const card = pullResult.card;
                    const surface =
                      ACCENT_SURFACE[card.themeColor] ?? ACCENT_SURFACE.sunny;
                    const rarity = RARITY_META[card.rarity];
                    const isFlipped = phase === "revealed";

                    return (
                      <div
                        key={idx}
                        style={{ perspective: 1100 }}
                        className="relative z-20 h-[290px] w-[220px] shrink-0"
                      >
                        <motion.button
                          type="button"
                          onClick={handleRevealCard}
                          disabled={isFlipped}
                          animate={{
                            rotateY: isFlipped ? 180 : 0,
                            scale: phase === "landed" ? [1, 1.03, 1] : 1,
                          }}
                          transition={{
                            rotateY: {
                              duration: 0.62,
                              ease: [0.22, 1, 0.36, 1],
                            },
                            scale:
                              phase === "landed"
                                ? {
                                    duration: 1.2,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                  }
                                : { duration: 0.2 },
                          }}
                          style={{ transformStyle: "preserve-3d" }}
                          className={cn(
                            "relative h-full w-full text-left focus:outline-none",
                            !isFlipped && "cursor-pointer"
                          )}
                        >
                          {/* Card Back (Face-Down Waiting Click) */}
                          <div
                            style={{ backfaceVisibility: "hidden" }}
                            className={cn(
                              "absolute inset-0 flex flex-col items-center justify-between rounded-3xl border-2 border-stage-950/80 p-5 shadow-[5px_6px_0px_rgba(30,32,48,0.18)]",
                              backTheme
                            )}
                          >
                            <span className="rounded-lg border border-stage-950/75 bg-white px-2.5 py-0.5 font-mono text-[10px] font-black text-stage-950">
                              KARTU TERPILIH
                            </span>
                            <div className="flex flex-col items-center gap-2">
                              <Image
                                src="/images/kindy-logo.svg"
                                alt="Kindy"
                                width={64}
                                height={64}
                                className="rounded-2xl border-2 border-stage-950/75 bg-white p-1"
                              />
                              <span className="font-display text-xl font-black">
                                kındy
                              </span>
                            </div>
                            <span className="inline-flex items-center gap-1 rounded-xl border-2 border-stage-950/75 bg-sunny px-3 py-1 text-[11px] font-black text-stage-950">
                              <Hand className="h-3.5 w-3.5" />
                              Klik untuk Buka!
                            </span>
                          </div>

                          {/* Card Front (Revealed after Click) */}
                          <div
                            style={{
                              backfaceVisibility: "hidden",
                              transform: "rotateY(180deg)",
                            }}
                            className={cn(
                              "absolute inset-0 flex flex-col justify-between rounded-3xl border-2 border-stage-950/80 p-4 shadow-[5px_6px_0px_rgba(30,32,48,0.18)]",
                              surface.bg,
                              surface.text
                            )}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span
                                className={cn(
                                  "rounded-lg border border-stage-950/75 px-2 py-0.5 font-mono text-[9px] font-black",
                                  rarity.bg,
                                  rarity.text
                                )}
                              >
                                {rarity.label}
                              </span>
                              <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-stage-950/75 bg-white text-stage-950">
                                <CardIllustration
                                  iconKey={card.iconKey}
                                  className="h-4 w-4"
                                />
                              </span>
                            </div>

                            <div>
                              <h3 className="font-display text-base font-black leading-snug">
                                {card.title}
                              </h3>
                              <p className="mt-1.5 line-clamp-4 text-[11px] font-bold leading-relaxed opacity-95">
                                {card.message}
                              </p>
                            </div>

                            <div className="rounded-xl border border-stage-950/75 bg-warm-paper px-2.5 py-2 text-[10px] font-black text-stage-950">
                              “{card.affirmation}”
                            </div>
                          </div>
                        </motion.button>
                      </div>
                    );
                  }

                  // Regular face-down mystery cards in carousel track
                  return (
                    <div
                      key={idx}
                      className={cn(
                        "flex h-[270px] w-[220px] shrink-0 flex-col items-center justify-between rounded-3xl border-2 border-stage-950/75 p-5 opacity-90 shadow-[3px_4px_0px_rgba(30,32,48,0.12)]",
                        backTheme
                      )}
                    >
                      <span className="font-mono text-[10px] font-black opacity-80">
                        KINDY CARD
                      </span>
                      <div className="flex flex-col items-center gap-2">
                        <Image
                          src="/images/kindy-logo.svg"
                          alt="Kindy"
                          width={56}
                          height={56}
                          className="rounded-2xl border-2 border-stage-950/75 bg-white p-1"
                        />
                        <span className="font-display text-lg font-black">
                          kındy
                        </span>
                      </div>
                      <span className="rounded-lg border border-stage-950/40 bg-white/80 px-2.5 py-0.5 font-mono text-[9px] font-black text-stage-950">
                        MYSTERY
                      </span>
                    </div>
                  );
                })}
              </motion.div>
            </div>

            {pullError && (
              <div className="mt-4 rounded-2xl border-2 border-stage-950/75 bg-red-500 px-4 py-3 text-xs font-black text-white">
                {pullError}
              </div>
            )}

            {/* Revealed Details + Pin / Spin Again */}
            {phase === "revealed" && pullResult && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-3xl border-2 border-stage-950/75 bg-warm-paper p-5"
              >
                <div className="flex items-center gap-3">
                  <MochiMascotWaving className="hidden h-14 w-16 sm:block" />
                  <div>
                    <span
                      className={cn(
                        "inline-block rounded-lg border border-stage-950/75 px-2.5 py-0.5 font-mono text-[10px] font-black",
                        pullResult.isDuplicate
                          ? "bg-sky-soft text-stage-950"
                          : "bg-mint text-stage-950"
                      )}
                    >
                      {pullResult.isDuplicate
                        ? `DUPLIKAT! +${pullResult.duplicateBonus} SPARKS BALIK`
                        : "🎉 KARTU BARU TERBUKA!"}
                    </span>
                    <h2 className="mt-1 font-display text-xl font-black text-stage-950">
                      {pullResult.card.title}
                    </h2>
                    <p className="mt-0.5 max-w-xl text-xs font-semibold text-slate-700">
                      {pullResult.card.message}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => void handleTogglePin(pullResult.card.id)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-stage-950/75 px-4 py-2.5 text-xs font-black transition-all",
                    landedPinned
                      ? "bg-stage-950 text-sunny"
                      : "bg-white text-stage-950 hover:bg-sunny-soft"
                  )}
                >
                  <Pin className="h-4 w-4" />
                  <span>
                    {landedPinned ? "Tersemat di Album" : "Sematkan ke Favorit"}
                  </span>
                </button>
              </motion.div>
            )}

            {/* Primary Spin CTA */}
            <div className="mt-5 flex flex-col items-center gap-2">
              <button
                type="button"
                disabled={phase === "spinning" || phase === "landed"}
                onClick={() => void handleStartCarousel()}
                className="flex w-full max-w-md cursor-pointer items-center justify-center gap-2.5 rounded-2xl border-2 border-stage-950/80 bg-sunny px-6 py-4 font-display text-lg font-black text-stage-950 shadow-[4px_5px_0px_rgba(30,32,48,0.16)] transition-all hover:-translate-y-0.5 hover:shadow-[5px_6px_0px_rgba(30,32,48,0.18)] active:translate-0 active:shadow-none disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Dices
                  className={`h-6 w-6 ${phase === "spinning" ? "animate-spin" : ""}`}
                />
                <span>
                  {phase === "spinning"
                    ? "Carousel Berputar..."
                    : phase === "landed"
                      ? "Klik Kartu Terpilih di Atas Dulu!"
                      : `Putar Carousel (-${GACHA_COST} Sparks)`}
                </span>
              </button>
            </div>
          </div>
        </AnimatedContent>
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
                    className="flex flex-col justify-between rounded-3xl border-2 border-dashed border-stage-950/35 bg-surface-variant p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={cn(
                          "rounded-lg border-2 border-stage-950/75 px-2.5 py-0.5 font-mono text-[10px] font-black",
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
                        Buka lewat Daily Login atau Card Carousel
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
                    "flex flex-col justify-between rounded-3xl border-2 border-stage-950/75 p-5 shadow-[4px_4px_0px_rgba(30,32,48,0.15)]",
                    surface.bg,
                    surface.text
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "rounded-lg border-2 border-stage-950/75 px-2.5 py-0.5 font-mono text-[10px] font-black",
                          rarity.bg,
                          rarity.text
                        )}
                      >
                        {rarity.label}
                      </span>

                      <div className="flex items-center gap-1.5">
                        {unlock.count > 1 && (
                          <span className="rounded-lg border-2 border-stage-950/75 bg-white px-2 py-0.5 font-mono text-[10px] font-black text-stage-950">
                            x{unlock.count}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleTogglePin(card.id)}
                          title={unlock.isPinned ? "Lepas pin" : "Pin favorit"}
                          className={cn(
                            "cursor-pointer rounded-xl border-2 border-stage-950/75 p-1.5 transition-transform active:scale-95",
                            unlock.isPinned
                              ? "bg-stage-950 text-sunny"
                              : "bg-white text-stage-950"
                          )}
                        >
                          <Pin className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-stage-950/75 bg-white text-stage-950">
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

                  <div className="mt-4 rounded-2xl border-2 border-stage-950/75 bg-warm-paper px-3 py-2 text-[11px] font-black text-stage-950">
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
          <div className="rounded-[2rem] border-2 border-stage-950/75 bg-white p-6 shadow-[5px_6px_0px_rgba(30,32,48,0.14)] lg:col-span-7">
            <h2 className="mb-4 font-display text-xl font-black text-stage-950">
              Riwayat Kindness Sparks
            </h2>
            <SparksFeedList items={history} />
          </div>

          <div className="rounded-[2rem] border-2 border-stage-950/75 bg-sunny-soft p-6 shadow-[5px_6px_0px_rgba(30,32,48,0.14)] lg:col-span-5">
            <h2 className="font-display text-xl font-black text-stage-950">
              Cara Kumpulin Sparks ✨
            </h2>
            <ul className="mt-4 space-y-2.5 text-xs font-extrabold text-stage-950">
              <li className="rounded-xl border-2 border-stage-950/75 bg-white px-3.5 py-2.5">
                ☀️ Daily Login + Streak Pet: +10 Sparks / hari
              </li>
              <li className="rounded-xl border-2 border-stage-950/75 bg-white px-3.5 py-2.5">
                ✍️ Menulis Private Diary: +20 Sparks / hari
              </li>
              <li className="rounded-xl border-2 border-stage-950/75 bg-white px-3.5 py-2.5">
                💡 Catat di Notes: +5 Sparks / hari
              </li>
              <li className="rounded-xl border-2 border-stage-950/75 bg-white px-3.5 py-2.5">
                ✅ Selesaikan Pengingat &amp; Wellness: +10 Sparks
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
