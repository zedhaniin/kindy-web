"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Archive,
  ArchiveRestore,
  BookHeart,
  Dices,
  Edit3,
  Lock,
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
import type { MoodType, PaperTheme } from "@/db/schema";
import { MOOD_OPTIONS } from "@/lib/colors";
import { cn } from "@/lib/utils";

export interface DiaryItem {
  id: string;
  title: string;
  content: string;
  moodTag: MoodType;
  paperTheme: PaperTheme;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

const WRITING_PROMPTS = [
  "Apa satu hal berat yang pengen kamu taruh dulu di sini biar kepalamu lebih ringan?",
  "Kalau perasaanmu hari ini punya cuaca, suasananya lagi kayak apa?",
  "Hal kecil apa hari ini yang bikin kamu ngerasa sedikit lebih baik?",
  "Kalau kamu nggak perlu kuat terus hari ini, apa yang pengen kamu bilang ke diri sendiri?",
  "Ada hal yang pengen kamu ceritain ke seseorang tapi belum siap? Tulis dulu di sini ya.",
];

export function DiaryWorkspace({
  initialDiaries,
}: {
  initialDiaries: DiaryItem[];
}) {
  const router = useRouter();
  const [diaries, setDiaries] = useState<DiaryItem[]>(initialDiaries);
  const [tab, setTab] = useState<"active" | "archived">("active");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialDiaries.find((d) => !d.isArchived)?.id ?? null
  );

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [moodTag, setMoodTag] = useState<MoodType>("calm");
  const [paperTheme, setPaperTheme] = useState<PaperTheme>("clean");
  const [promptIdx, setPromptIdx] = useState(0);

  const [saving, setSaving] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [undoTarget, setUndoTarget] = useState<{
    id: string;
    wasArchived: boolean;
    title: string;
  } | null>(null);

  const [shredTarget, setShredTarget] = useState<{
    mode: "existing" | "free";
    id?: string;
    text: string;
  } | null>(null);

  const activeCount = useMemo(
    () => diaries.filter((d) => !d.isArchived).length,
    [diaries]
  );
  const archivedCount = useMemo(
    () => diaries.filter((d) => d.isArchived).length,
    [diaries]
  );

  const filteredDiaries = useMemo(
    () =>
      diaries.filter((d) =>
        tab === "archived" ? d.isArchived : !d.isArchived
      ),
    [diaries, tab]
  );

  const selectedDiary = useMemo(
    () => diaries.find((d) => d.id === selectedId) ?? null,
    [diaries, selectedId]
  );

  function showToast(msg: string) {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 3600);
  }

  function resetEditor() {
    setEditingId(null);
    setTitle("");
    setContent("");
    setMoodTag("calm");
    setPaperTheme("clean");
  }

  function loadIntoEditor(item: DiaryItem) {
    setEditingId(item.id);
    setTitle(item.title);
    setContent(item.content);
    setMoodTag(item.moodTag);
    setPaperTheme(item.paperTheme);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setSaving(true);

    try {
      if (editingId) {
        const res = await fetch(`/api/diaries/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, content, moodTag, paperTheme }),
        });
        const data = await res.json();
        if (res.ok && data.diary) {
          setDiaries((prev) =>
            prev.map((d) => (d.id === editingId ? data.diary : d))
          );
          setSelectedId(data.diary.id);
          resetEditor();
          showToast("Catatan diary diperbarui ✨");
        }
      } else {
        const res = await fetch("/api/diaries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, content, moodTag, paperTheme }),
        });
        const data = await res.json();
        if (res.ok && data.diary) {
          setDiaries((prev) => [data.diary, ...prev]);
          setSelectedId(data.diary.id);
          setTab("active");
          resetEditor();
          if (data.sparksAwarded > 0) {
            fireKindyConfetti("gentle");
            showToast(
              `Tersimpan! Kamu dapat +${data.sparksAwarded} Kindness Sparks 🎉`
            );
            router.refresh();
          } else {
            showToast("Ceritamu tersimpan aman di ruang privatmu 💛");
          }
        }
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleArchive(item: DiaryItem) {
    const nextArchived = !item.isArchived;
    setDiaries((prev) =>
      prev.map((d) =>
        d.id === item.id ? { ...d, isArchived: nextArchived } : d
      )
    );
    setUndoTarget({
      id: item.id,
      wasArchived: item.isArchived,
      title: item.title,
    });

    await fetch(`/api/diaries/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isArchived: nextArchived }),
    });
  }

  async function handleUndoArchive() {
    if (!undoTarget) return;
    const target = undoTarget;
    setUndoTarget(null);
    setDiaries((prev) =>
      prev.map((d) =>
        d.id === target.id ? { ...d, isArchived: target.wasArchived } : d
      )
    );
    await fetch(`/api/diaries/${target.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isArchived: target.wasArchived }),
    });
  }

  async function handlePermanentDelete(id: string) {
    await fetch(`/api/diaries/${id}`, { method: "DELETE" });
    setDiaries((prev) => prev.filter((d) => d.id !== id));
    if (selectedId === id) setSelectedId(null);
    if (editingId === id) resetEditor();
    showToast("Catatan dihapus permanen.");
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <AnimatedContent distance={14}>
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[2rem] border-2 border-stage-950 bg-white p-6 shadow-[5px_5px_0px_#090514]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950 bg-pink px-3 py-1 font-mono text-[11px] font-black text-white">
                <BookHeart className="h-3.5 w-3.5" />
                PRIVATE DIARY
              </span>
              <span className="inline-flex items-center gap-1 rounded-xl border-2 border-stage-950 bg-mint px-2.5 py-1 font-mono text-[10px] font-black text-stage-950">
                <Lock className="h-3 w-3" />
                PRIVAT • TANPA AI
              </span>
            </div>
            <h1 className="mt-3 font-display text-2xl sm:text-3xl font-black text-stage-950">
              Ruang Cerita Amanmu
            </h1>
            <p className="mt-1 text-sm font-semibold text-slate-600">
              Tulis sejujurnya tanpa takut dihakimi. Cuma kamu yang bisa buka catatan di sini.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              setShredTarget({
                mode: "free",
                text:
                  content.trim() ||
                  "Tulis apa pun di editor, atau langsung hancurkan beban pikiran hari ini.",
              })
            }
            className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border-2 border-stage-950 bg-sunny px-4 py-2.5 text-xs font-black text-stage-950 shadow-[3px_3px_0px_#090514] transition-all hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_#090514]"
          >
            <Scissors className="h-4 w-4" />
            <span>Mode Shred Beban</span>
          </button>
        </div>
      </AnimatedContent>

      {toastMsg && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border-2 border-stage-950 bg-sunny px-4 py-3 text-xs sm:text-sm font-black text-stage-950 shadow-[4px_4px_0px_#090514]"
        >
          {toastMsg}
        </motion.div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Distraction-Free Diary Editor */}
        <AnimatedContent delay={0.05} className="lg:col-span-7">
          <form
            onSubmit={handleSave}
            className="rounded-[2rem] border-2 border-stage-950 bg-white p-6 shadow-[6px_6px_0px_#090514]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-black uppercase tracking-wider text-stage-950">
                {editingId ? "✏️ Edit Catatan" : "📝 Tulis Cerita Baru"}
              </span>
              {editingId && (
                <button
                  type="button"
                  onClick={resetEditor}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-xl border-2 border-stage-950 bg-slate-100 px-3 py-1 text-xs font-black"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Buat Baru</span>
                </button>
              )}
            </div>

            {/* Gentle Writing Prompt */}
            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border-2 border-stage-950 bg-sky/35 px-4 py-3">
              <p className="text-xs font-bold text-stage-950">
                💡 <span className="font-black">Prompt ringan:</span>{" "}
                {WRITING_PROMPTS[promptIdx]}
              </p>
              <button
                type="button"
                onClick={() =>
                  setPromptIdx((i) => (i + 1) % WRITING_PROMPTS.length)
                }
                title="Ganti prompt"
                className="shrink-0 cursor-pointer rounded-xl border-2 border-stage-950 bg-white p-2 hover:bg-sunny"
              >
                <Dices className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <input
                type="text"
                maxLength={180}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Judul singkat (opsional, misal: Hari yang melelahkan...)"
                className="w-full rounded-2xl border-2 border-stage-950 bg-white px-4 py-3 font-display text-base font-black text-stage-950 placeholder:text-slate-400 focus:border-blue-600 focus:shadow-[3px_3px_0px_#2563eb] focus:outline-none"
              />

              {/* Paper Theme & Mood Selectors */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {MOOD_OPTIONS.map((m) => (
                    <button
                      key={m.value}
                      type="button"
                      onClick={() => setMoodTag(m.value)}
                      className={cn(
                        "cursor-pointer rounded-xl border-2 border-stage-950 px-2.5 py-1 text-[11px] font-black transition-all",
                        moodTag === m.value
                          ? `${m.bg} shadow-[2px_2px_0px_#090514]`
                          : "bg-white text-stage-950 hover:bg-slate-50"
                      )}
                    >
                      {m.emoji} {m.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1 rounded-xl border-2 border-stage-950 bg-slate-100 p-1">
                  {(
                    [
                      { id: "clean", label: "Polos" },
                      { id: "lined", label: "Bergaris" },
                      { id: "handwriting", label: "Tulis Tangan" },
                    ] as const
                  ).map((paper) => (
                    <button
                      key={paper.id}
                      type="button"
                      onClick={() => setPaperTheme(paper.id)}
                      className={cn(
                        "cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-black transition-colors",
                        paperTheme === paper.id
                          ? "bg-white text-stage-950 border border-stage-950"
                          : "text-slate-600"
                      )}
                    >
                      {paper.label}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                required
                rows={9}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Tuang semuanya di sini... satu kalimat aja juga nggak apa-apa kok."
                className={cn(
                  "w-full rounded-2xl border-2 border-stage-950 bg-white p-4 leading-8 text-stage-950 placeholder:text-slate-400 focus:border-blue-600 focus:shadow-[4px_4px_0px_#2563eb] focus:outline-none",
                  paperTheme === "lined" && "diary-lined",
                  paperTheme === "handwriting"
                    ? "font-handwriting text-xl font-semibold diary-lined"
                    : "text-sm font-medium"
                )}
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600">
                <Sparkles className="h-4 w-4 text-blue-600" />
                <span>+20 Sparks untuk diary pertamamu hari ini</span>
              </span>

              <button
                type="submit"
                disabled={saving || !content.trim()}
                className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border-2 border-stage-950 bg-blue-600 px-6 py-3 text-xs sm:text-sm font-black text-white shadow-[4px_4px_0px_#090514] transition-all hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_#090514] active:translate-0 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span>
                  {saving
                    ? "Menyimpan..."
                    : editingId
                      ? "Simpan Perubahan"
                      : "Simpan ke Ruang Privat"}
                </span>
              </button>
            </div>
          </form>
        </AnimatedContent>

        {/* Right: List + Detail + SwipeRow / HoldButton / Shredder */}
        <AnimatedContent delay={0.1} className="lg:col-span-5 space-y-5">
          <div className="rounded-[2rem] border-2 border-stage-950 bg-white p-5 shadow-[5px_5px_0px_#090514]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-black text-stage-950">
                Catatanmu
              </h2>
              <RubberSegment
                layoutId="diary-tab-segment"
                value={tab}
                onChange={setTab}
                options={[
                  { value: "active", label: "Aktif", count: activeCount },
                  { value: "archived", label: "Arsip", count: archivedCount },
                ]}
              />
            </div>

            <p className="mt-2 font-mono text-[10px] font-bold text-slate-500">
              Tips: Geser kartu ke kiri (mobile) atau klik ikon arsip untuk menyimpan ke arsip.
            </p>

            <div className="mt-4 max-h-[380px] overflow-y-auto pr-1">
              <InteractiveList
                items={filteredDiaries}
                keyExtractor={(item) => item.id}
                emptyState={
                  <div className="rounded-2xl border-2 border-dashed border-stage-950/25 bg-slate-50 p-6 text-center">
                    <p className="text-sm font-black text-stage-950">
                      {tab === "archived"
                        ? "Belum ada catatan di arsip."
                        : "Belum ada catatan diary di sini."}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-slate-500">
                      Mulai dari satu kalimat kecil di sebelah ya ✨
                    </p>
                  </div>
                }
                renderItem={(item) => {
                  const moodMeta = MOOD_OPTIONS.find(
                    (m) => m.value === item.moodTag
                  );
                  const isSelected = selectedDiary?.id === item.id;
                  return (
                    <SwipeRow
                      isArchived={item.isArchived}
                      onSwipeAction={() => void handleToggleArchive(item)}
                    >
                      <div
                        onClick={() => setSelectedId(item.id)}
                        className={cn(
                          "cursor-pointer rounded-2xl border-2 border-stage-950 p-4 transition-colors",
                          isSelected
                            ? "bg-sunny shadow-[3px_3px_0px_#090514]"
                            : "bg-white hover:bg-slate-50"
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span className="inline-block rounded-lg border border-stage-950 bg-white px-2 py-0.5 text-[10px] font-black">
                              {moodMeta?.emoji} {moodMeta?.label ?? item.moodTag}
                            </span>
                            <h3 className="mt-1.5 truncate font-display text-base font-black text-stage-950">
                              {item.title}
                            </h3>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              void handleToggleArchive(item);
                            }}
                            title={item.isArchived ? "Pulihkan" : "Arsipkan"}
                            className="shrink-0 cursor-pointer rounded-xl border-2 border-stage-950 bg-white p-1.5 hover:bg-peach"
                          >
                            {item.isArchived ? (
                              <ArchiveRestore className="h-3.5 w-3.5" />
                            ) : (
                              <Archive className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>

                        <p className="mt-1.5 line-clamp-2 text-xs font-medium text-slate-700">
                          {item.content}
                        </p>
                        <p className="mt-2 font-mono text-[10px] font-bold text-slate-500">
                          {new Intl.DateTimeFormat("id-ID", {
                            timeZone: "Asia/Jakarta",
                            dateStyle: "medium",
                            timeStyle: "short",
                          }).format(new Date(item.createdAt))}
                        </p>
                      </div>
                    </SwipeRow>
                  );
                }}
              />
            </div>
          </div>

          {/* Selected Entry Reader & Safe Actions */}
          {selectedDiary && (
            <div className="rounded-[2rem] border-2 border-stage-950 bg-white p-5 shadow-[5px_5px_0px_#090514]">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-lg font-black text-stage-950">
                  {selectedDiary.title}
                </h3>
                <button
                  type="button"
                  onClick={() => loadIntoEditor(selectedDiary)}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border-2 border-stage-950 bg-sky px-3 py-1.5 text-xs font-black"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
              </div>
              <p
                className={cn(
                  "mt-3 whitespace-pre-wrap rounded-2xl border-2 border-stage-950/15 bg-slate-50 p-4 text-stage-950",
                  selectedDiary.paperTheme === "handwriting"
                    ? "font-handwriting text-xl font-semibold"
                    : "text-sm font-medium leading-relaxed"
                )}
              >
                {selectedDiary.content}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setShredTarget({
                      mode: "existing",
                      id: selectedDiary.id,
                      text: selectedDiary.content,
                    })
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-stage-950 bg-pink px-3.5 py-2 text-xs font-black text-white transition-transform active:scale-95"
                >
                  <Scissors className="h-3.5 w-3.5" />
                  <span>Shred & Lepaskan</span>
                </button>

                <HoldButton
                  label="Tahan Hapus"
                  holdingLabel="Menghapus..."
                  onConfirm={() => handlePermanentDelete(selectedDiary.id)}
                />
              </div>
            </div>
          )}
        </AnimatedContent>
      </div>

      {/* Floating Archive Undo Toast with FuseButton */}
      <AnimatePresence>
        {undoTarget && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-24 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-2xl border-2 border-stage-950 bg-stage-950 px-4 py-2.5 text-xs font-bold text-white shadow-[5px_5px_0px_#2563eb]"
          >
            <span className="max-w-[190px] truncate">
              {undoTarget.wasArchived ? "Dipulihkan:" : "Diarsipkan:"}{" "}
              {undoTarget.title}
            </span>
            <FuseButton
              durationMs={5000}
              onUndo={() => void handleUndoArchive()}
              onExpire={() => setUndoTarget(null)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Visual Shredder Modal */}
      <ShredderModal
        open={Boolean(shredTarget)}
        previewText={shredTarget?.text ?? ""}
        onClose={() => setShredTarget(null)}
        onShredComplete={async () => {
          if (shredTarget?.mode === "existing" && shredTarget.id) {
            await handlePermanentDelete(shredTarget.id);
          } else {
            setContent("");
            setTitle("");
          }
        }}
      />
    </div>
  );
}
