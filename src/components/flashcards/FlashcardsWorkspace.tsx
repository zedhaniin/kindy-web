"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  CheckCircle2,
  Layers,
  Plus,
  RotateCw,
  Sparkles,
} from "lucide-react";
import { fireKindyConfetti } from "@/components/magicui/Confetti";
import { AnimatedContent } from "@/components/reactbits/AnimatedContent";
import { HoldButton } from "@/components/reactbits/HoldButton";
import { InteractiveList } from "@/components/reactbits/InteractiveList";
import { RubberSegment } from "@/components/reactbits/RubberSegment";
import type { AccentColor } from "@/db/schema";
import { ACCENT_SURFACE } from "@/lib/colors";
import { cn } from "@/lib/utils";

export interface FlashcardDeckItem {
  id: string;
  title: string;
  description: string | null;
  color: AccentColor;
}

export interface FlashcardCardItem {
  id: string;
  deckId: string;
  frontText: string;
  backText: string;
  masteryLevel: number;
}

const DECK_COLORS: Array<{ value: AccentColor; bg: string; label: string }> = [
  { value: "sky", bg: "bg-sky", label: "Biru Langit" },
  { value: "sunny", bg: "bg-sunny", label: "Kuning" },
  { value: "mint", bg: "bg-mint", label: "Mint" },
  { value: "pink", bg: "bg-pink", label: "Pink" },
  { value: "lilac", bg: "bg-peach", label: "Oranye" },
];

export function FlashcardsWorkspace({
  initialDecks,
  initialCards,
}: {
  initialDecks: FlashcardDeckItem[];
  initialCards: FlashcardCardItem[];
}) {
  const router = useRouter();
  const [decks, setDecks] = useState<FlashcardDeckItem[]>(initialDecks);
  const [cards, setCards] = useState<FlashcardCardItem[]>(initialCards);
  const [selectedDeckId, setSelectedDeckId] = useState<string | null>(
    initialDecks[0]?.id ?? null
  );
  const [mode, setMode] = useState<"study" | "manage">("study");

  // Create Deck form
  const [deckTitle, setDeckTitle] = useState("");
  const [deckColor, setDeckColor] = useState<AccentColor>("sky");
  const [creatingDeck, setCreatingDeck] = useState(false);

  // Create Card form
  const [frontText, setFrontText] = useState("");
  const [backText, setBackText] = useState("");
  const [creatingCard, setCreatingCard] = useState(false);

  // Study state
  const [studyIndex, setStudyIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [sessionFinished, setSessionFinished] = useState(false);
  const [sessionBanner, setSessionBanner] = useState<string | null>(null);

  const activeDeck = useMemo(
    () => decks.find((d) => d.id === selectedDeckId) ?? null,
    [decks, selectedDeckId]
  );

  const deckCards = useMemo(
    () => cards.filter((c) => c.deckId === selectedDeckId),
    [cards, selectedDeckId]
  );

  const safeStudyIndex =
    deckCards.length === 0 ? 0 : Math.min(studyIndex, deckCards.length - 1);
  const currentCard = deckCards[safeStudyIndex] ?? null;

  function selectDeck(deckId: string) {
    setSelectedDeckId(deckId);
    setStudyIndex(0);
    setFlipped(false);
    setSessionFinished(false);
    setSessionBanner(null);
  }

  async function handleCreateDeck(e: React.FormEvent) {
    e.preventDefault();
    if (!deckTitle.trim()) return;
    setCreatingDeck(true);
    try {
      const res = await fetch("/api/flashcards/decks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: deckTitle, color: deckColor }),
      });
      const data = await res.json();
      if (res.ok && data.deck) {
        setDecks((prev) => [data.deck, ...prev]);
        setDeckTitle("");
        selectDeck(data.deck.id);
        setMode("manage");
      }
    } finally {
      setCreatingDeck(false);
    }
  }

  async function handleDeleteDeck(deckId: string) {
    await fetch(`/api/flashcards/decks/${deckId}`, { method: "DELETE" });
    const remaining = decks.filter((d) => d.id !== deckId);
    setDecks(remaining);
    setCards((prev) => prev.filter((c) => c.deckId !== deckId));
    if (selectedDeckId === deckId) {
      selectDeck(remaining[0]?.id ?? "");
    }
  }

  async function handleCreateCard(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedDeckId || !frontText.trim() || !backText.trim()) return;
    setCreatingCard(true);
    try {
      const res = await fetch("/api/flashcards/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deckId: selectedDeckId,
          frontText,
          backText,
        }),
      });
      const data = await res.json();
      if (res.ok && data.card) {
        setCards((prev) => [...prev, data.card]);
        setFrontText("");
        setBackText("");
      }
    } finally {
      setCreatingCard(false);
    }
  }

  async function handleDeleteCard(cardId: string) {
    await fetch(`/api/flashcards/cards/${cardId}`, { method: "DELETE" });
    setCards((prev) => prev.filter((c) => c.id !== cardId));
  }

  async function handleRateCard(masteryLevel: number) {
    if (!currentCard || !activeDeck) return;
    setCards((prev) =>
      prev.map((c) =>
        c.id === currentCard.id ? { ...c, masteryLevel } : c
      )
    );

    void fetch(`/api/flashcards/cards/${currentCard.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ masteryLevel }),
    });

    setFlipped(false);

    if (safeStudyIndex + 1 >= deckCards.length) {
      setSessionFinished(true);
      fireKindyConfetti("celebration");
      const res = await fetch("/api/flashcards/session-complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deckTitle: activeDeck.title }),
      });
      const data = await res.json();
      if (data.sparksAwarded > 0) {
        setSessionBanner(
          `Sesi selesai! Kamu dapat +${data.sparksAwarded} Kindness Sparks 🎉`
        );
        router.refresh();
      } else {
        setSessionBanner("Keren! Satu sesi belajar tuntas hari ini ✨");
      }
    } else {
      setStudyIndex((i) => i + 1);
    }
  }

  return (
    <div className="space-y-6">
      <AnimatedContent distance={14}>
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[2rem] border-2 border-stage-950/75 bg-white p-6 shadow-[5px_6px_0px_rgba(30,32,48,0.14)]">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950/75 bg-peach px-3 py-1 font-mono text-[11px] font-black text-stage-950">
              <Layers className="h-3.5 w-3.5" />
              FLASHCARDS
            </span>
            <h1 className="mt-3 font-display text-2xl sm:text-3xl font-black text-stage-950">
              Belajar Pelan-Pelan Sambil Flip Kartu
            </h1>
            <p className="mt-1 text-sm font-semibold text-slate-600">
              Buat deck materi sendiri, balik kartu untuk menguji ingatanmu, dan kumpulin Sparks setelah selesai sesi.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950/75 bg-sunny px-3 py-1.5 font-mono text-xs font-black">
            <Sparkles className="h-3.5 w-3.5" />
            +10 Sparks selesai sesi / hari
          </span>
        </div>
      </AnimatedContent>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Deck List & Create Deck */}
        <div className="space-y-4 lg:col-span-4">
          <form
            onSubmit={handleCreateDeck}
            className="rounded-[2rem] border-2 border-stage-950/75 bg-white p-5 shadow-[5px_6px_0px_rgba(30,32,48,0.14)]"
          >
            <h2 className="font-display text-lg font-black text-stage-950">
              + Deck Baru
            </h2>
            <div className="mt-3 space-y-3">
              <input
                type="text"
                required
                maxLength={140}
                value={deckTitle}
                onChange={(e) => setDeckTitle(e.target.value)}
                placeholder="Misal: Kosakata Jepang / Psikologi..."
                className="w-full rounded-2xl border-2 border-stage-950/75 bg-white px-4 py-2.5 text-sm font-bold focus:border-blue-600 focus:outline-none"
              />
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {DECK_COLORS.map((swatch) => (
                    <button
                      key={swatch.value}
                      type="button"
                      aria-label={swatch.label}
                      onClick={() => setDeckColor(swatch.value)}
                      className={cn(
                        "h-6 w-6 cursor-pointer rounded-full border-2 border-stage-950/75 transition-transform",
                        swatch.bg,
                        deckColor === swatch.value ? "scale-120" : "opacity-75"
                      )}
                    />
                  ))}
                </div>
                <button
                  type="submit"
                  disabled={creatingDeck || !deckTitle.trim()}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-xl border-2 border-stage-950/75 bg-blue-600 px-3.5 py-2 text-xs font-black text-white shadow-[2px_3px_0px_rgba(30,32,48,0.15)] disabled:opacity-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Buat</span>
                </button>
              </div>
            </div>
          </form>

          <div className="space-y-2.5">
            {decks.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-stage-950/25 bg-white p-6 text-center text-xs font-bold text-slate-500">
                Belum ada deck belajar. Yuk buat satu di atas!
              </div>
            ) : (
              decks.map((deck) => {
                const count = cards.filter((c) => c.deckId === deck.id).length;
                const mastered = cards.filter(
                  (c) => c.deckId === deck.id && c.masteryLevel === 2
                ).length;
                const surface = ACCENT_SURFACE[deck.color] ?? ACCENT_SURFACE.sky;
                const selected = deck.id === selectedDeckId;
                return (
                  <div
                    key={deck.id}
                    onClick={() => selectDeck(deck.id)}
                    className={cn(
                      "cursor-pointer rounded-2xl border-2 border-stage-950/75 p-4 transition-all",
                      selected
                        ? `${surface.bg} ${surface.text} shadow-[4px_4px_0px_rgba(30,32,48,0.15)]`
                        : "bg-white text-stage-950 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_rgba(30,32,48,0.15)]"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-base font-black">
                        {deck.title}
                      </h3>
                      <span className="rounded-lg border border-stage-950/75 bg-white px-2 py-0.5 font-mono text-[10px] font-black text-stage-950">
                        {mastered}/{count} paham
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Active Deck Study / Manage */}
        <div className="lg:col-span-8">
          {!activeDeck ? (
            <div className="rounded-[2rem] border-2 border-dashed border-stage-950/25 bg-white p-12 text-center">
              <p className="font-display text-xl font-black text-stage-950">
                Pilih atau buat Deck Flashcard dulu ya! 🃏
              </p>
            </div>
          ) : (
            <div className="space-y-5 rounded-[2rem] border-2 border-stage-950/75 bg-white p-6 shadow-[5px_6px_0px_rgba(30,32,48,0.14)]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-black text-stage-950">
                    {activeDeck.title}
                  </h2>
                  <p className="font-mono text-xs font-bold text-slate-500">
                    {deckCards.length} kartu di deck ini
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <RubberSegment
                    layoutId="flashcard-mode-segment"
                    value={mode}
                    onChange={(val) => {
                      setMode(val);
                      setFlipped(false);
                      setSessionFinished(false);
                    }}
                    options={[
                      { value: "study", label: "🎴 Mode Belajar" },
                      {
                        value: "manage",
                        label: "✏️ Kelola Kartu",
                        count: deckCards.length,
                      },
                    ]}
                  />
                  <HoldButton
                    label="Hapus Deck"
                    holdingLabel="Menghapus..."
                    onConfirm={() => handleDeleteDeck(activeDeck.id)}
                  />
                </div>
              </div>

              {mode === "study" ? (
                deckCards.length === 0 ? (
                  <div className="rounded-2xl border-2 border-dashed border-stage-950/25 bg-slate-50 p-10 text-center">
                    <p className="font-display text-lg font-black text-stage-950">
                      Deck ini belum ada kartunya.
                    </p>
                    <button
                      type="button"
                      onClick={() => setMode("manage")}
                      className="mt-3 cursor-pointer rounded-xl border-2 border-stage-950/75 bg-sunny px-4 py-2 text-xs font-black"
                    >
                      + Tambah Kartu Pertama
                    </button>
                  </div>
                ) : sessionFinished ? (
                  <div className="rounded-3xl border-2 border-stage-950/75 bg-mint p-8 text-center shadow-[4px_4px_0px_rgba(30,32,48,0.15)]">
                    <CheckCircle2 className="mx-auto h-12 w-12 text-stage-950" />
                    <h3 className="mt-3 font-display text-2xl font-black text-stage-950">
                      Yeay! Semua Kartu Selesai Dipelajari 🎉
                    </h3>
                    {sessionBanner && (
                      <p className="mt-2 text-sm font-black text-stage-950">
                        {sessionBanner}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setStudyIndex(0);
                        setFlipped(false);
                        setSessionFinished(false);
                        setSessionBanner(null);
                      }}
                      className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-2xl border-2 border-stage-950/75 bg-white px-5 py-2.5 text-xs font-black shadow-[4px_4px_0px_rgba(30,32,48,0.15)]"
                    >
                      <RotateCw className="h-4 w-4" />
                      <span>Ulangi Sesi</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between font-mono text-xs font-black text-slate-600">
                      <span>
                        Kartu {safeStudyIndex + 1} dari {deckCards.length}
                      </span>
                      <span>Klik kartu untuk membalik!</span>
                    </div>

                    {/* 3D Flip Card Stage */}
                    <div style={{ perspective: 1100 }} className="w-full">
                      <motion.button
                        type="button"
                        onClick={() => setFlipped((f) => !f)}
                        animate={{ rotateY: flipped ? 180 : 0 }}
                        transition={{
                          type: "spring",
                          stiffness: 260,
                          damping: 22,
                        }}
                        style={{ transformStyle: "preserve-3d" }}
                        className="relative h-64 w-full cursor-pointer text-left focus:outline-none"
                      >
                        {/* Front */}
                        <div
                          style={{ backfaceVisibility: "hidden" }}
                          className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl border-2 border-stage-950/75 bg-sunny p-8 text-center shadow-[4px_4px_0px_rgba(30,32,48,0.15)]"
                        >
                          <span className="rounded-lg border-2 border-stage-950/75 bg-white px-2.5 py-0.5 font-mono text-[10px] font-black">
                            DEPAN / PERTANYAAN
                          </span>
                          <p className="mt-4 font-display text-2xl font-black text-stage-950">
                            {currentCard?.frontText}
                          </p>
                        </div>

                        {/* Back */}
                        <div
                          style={{
                            backfaceVisibility: "hidden",
                            transform: "rotateY(180deg)",
                          }}
                          className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl border-2 border-stage-950/75 bg-sky p-8 text-center shadow-[4px_4px_0px_rgba(30,32,48,0.15)]"
                        >
                          <span className="rounded-lg border-2 border-stage-950/75 bg-white px-2.5 py-0.5 font-mono text-[10px] font-black">
                            BELAKANG / JAWABAN
                          </span>
                          <p className="mt-4 font-display text-xl sm:text-2xl font-black text-stage-950">
                            {currentCard?.backText}
                          </p>
                        </div>
                      </motion.button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => void handleRateCard(0)}
                        className="cursor-pointer rounded-2xl border-2 border-stage-950/75 bg-peach px-4 py-3 text-xs sm:text-sm font-black text-stage-950 shadow-[4px_4px_0px_rgba(30,32,48,0.15)] transition-transform active:scale-95"
                      >
                        🔁 Masih Belajar
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleRateCard(2)}
                        className="cursor-pointer rounded-2xl border-2 border-stage-950/75 bg-mint px-4 py-3 text-xs sm:text-sm font-black text-stage-950 shadow-[4px_4px_0px_rgba(30,32,48,0.15)] transition-transform active:scale-95"
                      >
                        ✅ Udah Nempel!
                      </button>
                    </div>
                  </div>
                )
              ) : (
                <div className="space-y-5">
                  <form
                    onSubmit={handleCreateCard}
                    className="grid grid-cols-1 gap-3 rounded-2xl border-2 border-stage-950/75 bg-slate-50 p-4 sm:grid-cols-2"
                  >
                    <input
                      type="text"
                      required
                      value={frontText}
                      onChange={(e) => setFrontText(e.target.value)}
                      placeholder="Sisi Depan (Pertanyaan / Istilah)"
                      className="rounded-xl border-2 border-stage-950/75 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-bold"
                    />
                    <input
                      type="text"
                      required
                      value={backText}
                      onChange={(e) => setBackText(e.target.value)}
                      placeholder="Sisi Belakang (Jawaban / Arti)"
                      className="rounded-xl border-2 border-stage-950/75 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-bold"
                    />
                    <button
                      type="submit"
                      disabled={
                        creatingCard || !frontText.trim() || !backText.trim()
                      }
                      className="sm:col-span-2 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-stage-950/75 bg-blue-600 px-4 py-2.5 text-xs font-black text-white shadow-[2px_3px_0px_rgba(30,32,48,0.15)] disabled:opacity-50"
                    >
                      <Plus className="h-4 w-4" />
                      <span>
                        {creatingCard ? "Menambah..." : "Tambah Kartu ke Deck"}
                      </span>
                    </button>
                  </form>

                  <InteractiveList
                    items={deckCards}
                    keyExtractor={(c) => c.id}
                    renderItem={(card) => (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-stage-950/75 bg-white p-4">
                        <div className="min-w-0 flex-1 space-y-1">
                          <p className="text-sm font-black text-stage-950">
                            Q: {card.frontText}
                          </p>
                          <p className="text-xs font-semibold text-slate-600">
                            A: {card.backText}
                          </p>
                        </div>
                        <HoldButton
                          label="Hapus"
                          holdingLabel="Tahan..."
                          onConfirm={() => handleDeleteCard(card.id)}
                        />
                      </div>
                    )}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
