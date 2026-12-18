"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Archive,
  ArchiveRestore,
  BookHeart,
  CalendarHeart,
  Lightbulb,
  Pin,
  Plus,
  Scissors,
  Sparkles,
} from "lucide-react";
import { fireKindyConfetti } from "@/components/magicui/Confetti";
import { AnimatedContent } from "@/components/reactbits/AnimatedContent";
import { FuseButton } from "@/components/reactbits/FuseButton";
import { HoldButton } from "@/components/reactbits/HoldButton";
import { InteractiveList } from "@/components/reactbits/InteractiveList";
import { RubberSegment } from "@/components/reactbits/RubberSegment";
import { ShredderModal } from "@/components/reactbits/Shredder";
import { SwipeRow } from "@/components/reactbits/SwipeRow";
import type { AccentColor } from "@/db/schema";
import { ACCENT_SURFACE } from "@/lib/colors";
import { cn } from "@/lib/utils";

export interface IdeaItem {
  id: string;
  content: string;
  category: "ide" | "random" | "belajar" | "self_care";
  color: AccentColor;
  isPinned: boolean;
  isArchived: boolean;
  createdAt: string;
}

type IdeaFilter = "all" | "ide" | "random" | "belajar" | "self_care" | "archived";

const IDEA_COLORS: Array<{ value: AccentColor; bg: string; label: string }> = [
  { value: "sunny", bg: "bg-sunny", label: "Kuning" },
  { value: "sky", bg: "bg-sky", label: "Biru Langit" },
  { value: "mint", bg: "bg-mint", label: "Mint" },
  { value: "pink", bg: "bg-pink", label: "Pink" },
  { value: "lilac", bg: "bg-peach", label: "Oranye" },
];

const CATEGORY_LABELS: Record<IdeaItem["category"], string> = {
  ide: "💡 Ide",
  random: "🎲 Random",
  belajar: "📚 Belajar",
  self_care: "🌿 Self-Care",
};

export function IdeasWorkspace({ initialIdeas }: { initialIdeas: IdeaItem[] }) {
  const router = useRouter();
  const [ideas, setIdeas] = useState<IdeaItem[]>(initialIdeas);
  const [filter, setFilter] = useState<IdeaFilter>("all");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<IdeaItem["category"]>("ide");
  const [color, setColor] = useState<AccentColor>("sunny");
  const [saving, setSaving] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [undoTarget, setUndoTarget] = useState<{
    id: string;
    wasArchived: boolean;
  } | null>(null);
  const [shredTarget, setShredTarget] = useState<IdeaItem | null>(null);

  const filteredIdeas = useMemo(() => {
    const list = ideas.filter((item) => {
      if (filter === "archived") return item.isArchived;
      if (item.isArchived) return false;
      if (filter === "all") return true;
      return item.category === filter;
    });
    return [...list].sort((a, b) => Number(b.isPinned) - Number(a.isPinned));
  }, [ideas, filter]);

  function showToast(msg: string) {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 3600);
  }

  async function handleAddIdea(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/ideas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, category, color }),
      });
      const data = await res.json();
      if (res.ok && data.idea) {
        setIdeas((prev) => [data.idea, ...prev]);
        setContent("");
        if (filter === "archived") setFilter("all");
        if (data.sparksAwarded > 0) {
          fireKindyConfetti("gentle");
          showToast(
            `Ide tertangkap! Kamu dapat +${data.sparksAwarded} Sparks ✨`
          );
          router.refresh();
        } else {
          showToast("Ide berhasil disimpan ke papanmu!");
        }
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePin(item: IdeaItem) {
    const nextPinned = !item.isPinned;
    setIdeas((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, isPinned: nextPinned } : i))
    );
    await fetch(`/api/ideas/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPinned: nextPinned }),
    });
  }

  async function handleToggleArchive(item: IdeaItem) {
    const nextArchived = !item.isArchived;
    setIdeas((prev) =>
      prev.map((i) =>
        i.id === item.id ? { ...i, isArchived: nextArchived } : i
      )
    );
    setUndoTarget({ id: item.id, wasArchived: item.isArchived });
    await fetch(`/api/ideas/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isArchived: nextArchived }),
    });
  }

  async function handleUndoArchive() {
    if (!undoTarget) return;
    const target = undoTarget;
    setUndoTarget(null);
    setIdeas((prev) =>
      prev.map((i) =>
        i.id === target.id ? { ...i, isArchived: target.wasArchived } : i
      )
    );
    await fetch(`/api/ideas/${target.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isArchived: target.wasArchived }),
    });
  }

  async function handleDelete(id: string) {
    await fetch(`/api/ideas/${id}`, { method: "DELETE" });
    setIdeas((prev) => prev.filter((i) => i.id !== id));
    showToast("Catatan dihapus permanen.");
  }

  async function handleConvert(item: IdeaItem, target: "diary" | "reminder") {
    const res = await fetch(`/api/ideas/${item.id}/convert`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target }),
    });
    const data = await res.json();
    if (res.ok) {
      showToast(data.message);
    }
  }

  return (
    <div className="space-y-6">
      <AnimatedContent distance={14}>
        <div className="rounded-[2rem] border-2 border-stage-950/75 bg-white p-6 shadow-[5px_6px_0px_rgba(30,32,48,0.14)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950/75 bg-sky px-3 py-1 font-mono text-[11px] font-black text-stage-950">
                <Lightbulb className="h-3.5 w-3.5" />
                IDEA DUMP & NOTES
              </span>
              <h1 className="mt-3 font-display text-2xl sm:text-3xl font-black text-stage-950">
                Tuangin Isi Kepala Sebelum Hilang
              </h1>
              <p className="mt-1 text-sm font-semibold text-slate-600">
                Catat ide random, to-do spontan, atau pikiran yang numpuk—nanti bisa langsung dipindah ke Diary atau Kalender.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950/75 bg-sunny px-3 py-1.5 font-mono text-xs font-black">
              <Sparkles className="h-3.5 w-3.5" />
              +5 Sparks / hari
            </span>
          </div>

          <form onSubmit={handleAddIdea} className="mt-5 space-y-3">
            <textarea
              rows={3}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Lagi kepikiran apa nih? Tulis cepat aja di sini..."
              className="w-full rounded-2xl border-2 border-stage-950/75 bg-white p-4 text-sm font-bold text-stage-950 placeholder:text-slate-400 focus:border-blue-600 focus:shadow-[4px_4px_0px_rgba(37,99,235,0.25)] focus:outline-none"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {(Object.keys(CATEGORY_LABELS) as Array<IdeaItem["category"]>).map(
                  (cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={cn(
                        "cursor-pointer rounded-xl border-2 border-stage-950/75 px-3 py-1.5 text-xs font-black transition-all",
                        category === cat
                          ? "bg-blue-600 text-white shadow-[4px_4px_0px_rgba(30,32,48,0.15)]"
                          : "bg-white text-stage-950 hover:bg-slate-50"
                      )}
                    >
                      {CATEGORY_LABELS[cat]}
                    </button>
                  )
                )}
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  {IDEA_COLORS.map((swatch) => (
                    <button
                      key={swatch.value}
                      type="button"
                      aria-label={swatch.label}
                      onClick={() => setColor(swatch.value)}
                      className={cn(
                        "h-7 w-7 cursor-pointer rounded-full border-2 border-stage-950/75 transition-transform",
                        swatch.bg,
                        color === swatch.value
                          ? "scale-115 shadow-[4px_4px_0px_rgba(30,32,48,0.15)]"
                          : "opacity-75 hover:opacity-100"
                      )}
                    />
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={saving || !content.trim()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-stage-950/75 bg-red-500 px-5 py-2.5 text-xs font-black text-white shadow-[4px_4px_0px_rgba(30,32,48,0.15)] transition-all hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_rgba(30,32,48,0.15)] disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" />
                  <span>{saving ? "Menyimpan..." : "Simpan Cepat"}</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </AnimatedContent>

      {toastMsg && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border-2 border-stage-950/75 bg-sunny px-4 py-3 text-xs sm:text-sm font-black text-stage-950 shadow-[4px_4px_0px_rgba(30,32,48,0.15)]"
        >
          {toastMsg}
        </motion.div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <RubberSegment
          layoutId="ideas-filter-segment"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "Semua" },
            { value: "ide", label: "Ide" },
            { value: "random", label: "Random" },
            { value: "belajar", label: "Belajar" },
            { value: "self_care", label: "Self-Care" },
            { value: "archived", label: "Arsip" },
          ]}
        />
      </div>

      {/* Interactive Ideas List */}
      <InteractiveList
        items={filteredIdeas}
        keyExtractor={(item) => item.id}
        emptyState={
          <div className="rounded-[2rem] border-2 border-dashed border-stage-950/25 bg-white p-10 text-center">
            <p className="font-display text-lg font-black text-stage-950">
              {filter === "archived"
                ? "Arsip Idea Dump masih kosong."
                : "Papan ide masih bersih ✨"}
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-500">
              Catat apa pun yang terlintas di kepalamu di kotak atas ya!
            </p>
          </div>
        }
        renderItem={(item) => {
          const surface = ACCENT_SURFACE[item.color] ?? ACCENT_SURFACE.sunny;
          return (
            <SwipeRow
              isArchived={item.isArchived}
              onSwipeAction={() => void handleToggleArchive(item)}
            >
              <div
                className={cn(
                  "rounded-2xl border-2 border-stage-950/75 p-5 shadow-[4px_4px_0px_rgba(30,32,48,0.15)]",
                  surface.bg,
                  surface.text
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg border-2 border-stage-950/75 bg-white px-2.5 py-0.5 text-[11px] font-black text-stage-950">
                      {CATEGORY_LABELS[item.category]}
                    </span>
                    {item.isPinned && (
                      <span className="rounded-lg border-2 border-stage-950/75 bg-stage-950 px-2 py-0.5 font-mono text-[10px] font-black text-sunny">
                        PINNED
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void handleTogglePin(item)}
                      title={item.isPinned ? "Lepas pin" : "Pin ke atas"}
                      className={cn(
                        "cursor-pointer rounded-xl border-2 border-stage-950/75 p-1.5 transition-transform active:scale-95",
                        item.isPinned
                          ? "bg-stage-950 text-sunny"
                          : "bg-white text-stage-950"
                      )}
                    >
                      <Pin className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleToggleArchive(item)}
                      title={item.isArchived ? "Pulihkan" : "Arsipkan"}
                      className="cursor-pointer rounded-xl border-2 border-stage-950/75 bg-white p-1.5 text-stage-950 hover:bg-slate-100"
                    >
                      {item.isArchived ? (
                        <ArchiveRestore className="h-3.5 w-3.5" />
                      ) : (
                        <Archive className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <p className="mt-3 whitespace-pre-wrap text-sm sm:text-base font-bold leading-relaxed">
                  {item.content}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t-2 border-stage-950/15 pt-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleConvert(item, "diary")}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-xl border-2 border-stage-950/75 bg-white px-2.5 py-1.5 text-[11px] font-black text-stage-950 hover:bg-pink hover:text-white"
                    >
                      <BookHeart className="h-3.5 w-3.5" />
                      <span>→ Jadi Diary</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleConvert(item, "reminder")}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-xl border-2 border-stage-950/75 bg-white px-2.5 py-1.5 text-[11px] font-black text-stage-950 hover:bg-mint"
                    >
                      <CalendarHeart className="h-3.5 w-3.5" />
                      <span>→ Jadi Pengingat</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShredTarget(item)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-xl border-2 border-stage-950/75 bg-white px-2.5 py-1.5 text-[11px] font-black text-stage-950 hover:bg-red-500 hover:text-white"
                    >
                      <Scissors className="h-3.5 w-3.5" />
                      <span>Shred</span>
                    </button>
                    <HoldButton
                      label="Hapus"
                      holdingLabel="Tahan..."
                      onConfirm={() => handleDelete(item.id)}
                    />
                  </div>
                </div>
              </div>
            </SwipeRow>
          );
        }}
      />

      <AnimatePresence>
        {undoTarget && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-24 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-2xl border-2 border-stage-950/75 bg-stage-950 px-4 py-2.5 text-xs font-bold text-white shadow-[4px_4px_0px_rgba(37,99,235,0.25)]"
          >
            <span>
              {undoTarget.wasArchived ? "Ide dipulihkan" : "Ide diarsipkan"}
            </span>
            <FuseButton
              durationMs={5000}
              onUndo={() => void handleUndoArchive()}
              onExpire={() => setUndoTarget(null)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <ShredderModal
        open={Boolean(shredTarget)}
        previewText={shredTarget?.content ?? ""}
        onClose={() => setShredTarget(null)}
        onShredComplete={async () => {
          if (shredTarget) {
            await handleDelete(shredTarget.id);
          }
        }}
      />
    </div>
  );
}
