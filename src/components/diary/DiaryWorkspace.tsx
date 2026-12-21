"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Archive,
  ArchiveRestore,
  BookHeart,
  Calendar,
  Dices,
  Edit3,
  FolderPlus,
  Lock,
  Plus,
  Scissors,
  Sparkles,
  Tag,
  X,
} from "lucide-react";
import { fireKindyConfetti } from "@/components/magicui/Confetti";
import { KindyPet } from "@/components/pets/KindyPet";
import { AnimatedContent } from "@/components/reactbits/AnimatedContent";
import { FuseButton } from "@/components/reactbits/FuseButton";
import { HoldButton } from "@/components/reactbits/HoldButton";
import { InteractiveList } from "@/components/reactbits/InteractiveList";
import { RubberSegment } from "@/components/reactbits/RubberSegment";
import { ShredderModal } from "@/components/reactbits/Shredder";
import { SwipeRow } from "@/components/reactbits/SwipeRow";
import type { AccentColor, MoodType, PaperTheme } from "@/db/schema";
import { ACCENT_SURFACE, MOOD_OPTIONS } from "@/lib/colors";
import type { PetType } from "@/lib/kindy-theme";
import { cn } from "@/lib/utils";

export interface DiaryFolderItem {
  id: string;
  name: string;
  color: AccentColor;
}

export interface DiaryItem {
  id: string;
  folderId: string | null;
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

const FOLDER_COLORS: Array<{ value: AccentColor; bg: string; label: string }> = [
  { value: "pink", bg: "bg-pink", label: "Pink" },
  { value: "sunny", bg: "bg-sunny", label: "Kuning" },
  { value: "mint", bg: "bg-mint", label: "Mint" },
  { value: "sky", bg: "bg-sky", label: "Biru Langit" },
  { value: "lilac", bg: "bg-peach", label: "Oranye" },
  { value: "purple", bg: "bg-blue-600", label: "Biru" },
];

function getJakartaMonthKey(iso: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
  })
    .format(new Date(iso))
    .slice(0, 7);
}

function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split("-").map(Number);
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    month: "long",
    year: "numeric",
  }).format(new Date(Date.UTC(y, m - 1, 15)));
}

export function DiaryWorkspace({
  petType = "axolotl",
  initialDiaries,
  initialFolders,
}: {
  petType?: PetType;
  initialDiaries: DiaryItem[];
  initialFolders: DiaryFolderItem[];
}) {
  const router = useRouter();
  const [diaries, setDiaries] = useState<DiaryItem[]>(initialDiaries);
  const [folders, setFolders] = useState<DiaryFolderItem[]>(initialFolders);

  const [tab, setTab] = useState<"active" | "archived">("active");
  const [folderFilter, setFolderFilter] = useState<string>("all");
  const [monthFilter, setMonthFilter] = useState<string>("all");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialDiaries.find((d) => !d.isArchived)?.id ?? null
  );

  // Editor State
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [moodTag, setMoodTag] = useState<MoodType>("calm");
  const [paperTheme, setPaperTheme] = useState<PaperTheme>("clean");
  const [editorFolderId, setEditorFolderId] = useState<string | null>(null);
  const [promptIdx, setPromptIdx] = useState(0);

  // Create Folder Inline
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [newFolderColor, setNewFolderColor] = useState<AccentColor>("pink");
  const [creatingFolder, setCreatingFolder] = useState(false);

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

  const folderMap = useMemo(() => {
    const map = new Map<string, DiaryFolderItem>();
    for (const f of folders) map.set(f.id, f);
    return map;
  }, [folders]);

  const monthOptions = useMemo(() => {
    const keys = new Set<string>();
    for (const d of diaries) {
      keys.add(getJakartaMonthKey(d.createdAt));
    }
    return Array.from(keys).sort((a, b) => b.localeCompare(a));
  }, [diaries]);

  const activeCount = useMemo(
    () => diaries.filter((d) => !d.isArchived).length,
    [diaries]
  );
  const archivedCount = useMemo(
    () => diaries.filter((d) => d.isArchived).length,
    [diaries]
  );

  const filteredDiaries = useMemo(() => {
    const list = diaries.filter((d) => {
      const matchesTab = tab === "archived" ? d.isArchived : !d.isArchived;
      if (!matchesTab) return false;

      if (folderFilter === "none" && d.folderId !== null) return false;
      if (
        folderFilter !== "all" &&
        folderFilter !== "none" &&
        d.folderId !== folderFilter
      ) {
        return false;
      }

      if (
        monthFilter !== "all" &&
        getJakartaMonthKey(d.createdAt) !== monthFilter
      ) {
        return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      const diff =
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return sortOrder === "newest" ? -diff : diff;
    });
  }, [diaries, tab, folderFilter, monthFilter, sortOrder]);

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
    setEditorFolderId(null);
  }

  function loadIntoEditor(item: DiaryItem) {
    setEditingId(item.id);
    setTitle(item.title);
    setContent(item.content);
    setMoodTag(item.moodTag);
    setPaperTheme(item.paperTheme);
    setEditorFolderId(item.folderId);
  }

  async function handleCreateFolder(e: React.FormEvent) {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    setCreatingFolder(true);
    try {
      const res = await fetch("/api/diary-folders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newFolderName,
          color: newFolderColor,
        }),
      });
      const data = await res.json();
      if (res.ok && data.folder) {
        setFolders((prev) =>
          [...prev, data.folder].sort((a, b) => a.name.localeCompare(b.name))
        );
        setEditorFolderId(data.folder.id);
        setNewFolderName("");
        setShowNewFolder(false);
        showToast(`Topik "${data.folder.name}" ditambahkan 🏷️`);
      }
    } finally {
      setCreatingFolder(false);
    }
  }

  async function handleDeleteFolder(id: string) {
    await fetch(`/api/diary-folders/${id}`, { method: "DELETE" });
    setFolders((prev) => prev.filter((f) => f.id !== id));
    setDiaries((prev) =>
      prev.map((d) => (d.folderId === id ? { ...d, folderId: null } : d))
    );
    if (folderFilter === id) setFolderFilter("all");
    if (editorFolderId === id) setEditorFolderId(null);
    showToast("Folder topik dihapus (catatan tetap aman!).");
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
          body: JSON.stringify({
            title,
            content,
            moodTag,
            paperTheme,
            folderId: editorFolderId,
          }),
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
          body: JSON.stringify({
            title,
            content,
            moodTag,
            paperTheme,
            folderId: editorFolderId,
          }),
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
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[2rem] border-2 border-stage-950/75 bg-white p-6 shadow-[5px_6px_0px_rgba(30,32,48,0.14)]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950/75 bg-pink px-3 py-1 font-mono text-[11px] font-black text-white">
                <BookHeart className="h-3.5 w-3.5" />
                PRIVATE DIARY
              </span>
              <span className="inline-flex items-center gap-1 rounded-xl border-2 border-stage-950/75 bg-mint-soft px-2.5 py-1 font-mono text-[10px] font-black text-stage-950">
                <Lock className="h-3 w-3" />
                PRIVAT • TANPA AI
              </span>
            </div>
            <h1 className="mt-3 font-display text-2xl sm:text-3xl font-black text-stage-950">
              Ruang Cerita Amanmu
            </h1>
            <p className="mt-1 text-sm font-semibold text-slate-600">
              Kelompokkan ceritamu dengan topik buatan sendiri atau lihat lagi berdasarkan bulan—tanpa ada AI yang membaca.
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
            className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border-2 border-stage-950/75 bg-sunny px-4 py-2.5 text-xs font-black text-stage-950 shadow-[3px_4px_0px_rgba(30,32,48,0.15)] transition-all hover:-translate-y-0.5 hover:shadow-[4px_5px_0px_rgba(30,32,48,0.16)]"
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
          className="rounded-2xl border-2 border-stage-950/75 bg-sunny px-4 py-3 text-xs sm:text-sm font-black text-stage-950 shadow-[4px_4px_0px_rgba(30,32,48,0.15)]"
        >
          {toastMsg}
        </motion.div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Distraction-Free Diary Editor */}
        <AnimatedContent delay={0.05} className="lg:col-span-7">
          <div className="rounded-[2rem] border-2 border-stage-950/75 bg-white p-6 shadow-[5px_6px_0px_rgba(30,32,48,0.14)]">
            <form onSubmit={handleSave}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-black uppercase tracking-wider text-stage-950">
                  {editingId ? "✏️ Edit Catatan" : "📝 Tulis Cerita Baru"}
                </span>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetEditor}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-xl border-2 border-stage-950/75 bg-surface-variant px-3 py-1 text-xs font-black"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Buat Baru</span>
                  </button>
                )}
              </div>

              {/* Gentle Writing Prompt */}
              <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border-2 border-stage-950/75 bg-sky-soft px-4 py-3">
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
                  className="shrink-0 cursor-pointer rounded-xl border-2 border-stage-950/75 bg-white p-2 hover:bg-sunny"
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
                  className="w-full rounded-2xl border-2 border-stage-950/75 bg-white px-4 py-3 font-display text-base font-black text-stage-950 placeholder:text-slate-400 focus:border-blue-600 focus:shadow-[3px_3px_0px_rgba(37,99,235,0.22)] focus:outline-none"
                />

                {/* Topic Folder Selector */}
                <div className="space-y-2 rounded-2xl border-2 border-stage-950/20 bg-surface-variant p-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] font-black uppercase text-slate-600">
                      <Tag className="h-3 w-3" />
                      Topik / Folder Cerita
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowNewFolder((v) => !v)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-stage-950/75 bg-white px-2.5 py-1 text-[11px] font-black hover:bg-sunny"
                    >
                      <FolderPlus className="h-3 w-3" />
                      <span>{showNewFolder ? "Tutup" : "+ Buat Topik"}</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditorFolderId(null)}
                      className={cn(
                        "cursor-pointer rounded-xl border-2 px-2.5 py-1 text-[11px] font-black",
                        editorFolderId === null
                          ? "border-stage-950/75 bg-white shadow-[2px_2px_0px_rgba(30,32,48,0.14)]"
                          : "border-transparent bg-white/60 text-slate-600"
                      )}
                    >
                      Tanpa Topik
                    </button>
                    {folders.map((folder) => {
                      const surf =
                        ACCENT_SURFACE[folder.color] ?? ACCENT_SURFACE.pink;
                      const active = editorFolderId === folder.id;
                      return (
                        <button
                          key={folder.id}
                          type="button"
                          onClick={() => setEditorFolderId(folder.id)}
                          className={cn(
                            "cursor-pointer rounded-xl border-2 px-2.5 py-1 text-[11px] font-black transition-all",
                            active
                              ? `border-stage-950/75 ${surf.bg} ${surf.text} shadow-[2px_2px_0px_rgba(30,32,48,0.14)]`
                              : "border-stage-950/30 bg-white text-stage-950 hover:border-stage-950/75"
                          )}
                        >
                          {folder.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Kindy Mood Tag & Paper Theme Selectors */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {MOOD_OPTIONS.map((m) => (
                      <button
                        key={m.value}
                        type="button"
                        onClick={() => setMoodTag(m.value)}
                        className={cn(
                          "inline-flex cursor-pointer items-center gap-1 rounded-xl border-2 border-stage-950/75 px-2.5 py-1 text-[11px] font-black transition-all",
                          moodTag === m.value
                            ? "bg-[#FBBF24] text-[#23211E] shadow-[2px_2px_0px_rgba(30,32,48,0.15)]"
                            : "bg-white text-stage-950 hover:bg-surface-variant"
                        )}
                      >
                        <KindyPet
                          pet={petType}
                          mood={m.value}
                          variant="crop"
                          size={20}
                        />
                        <span>{m.label}</span>
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1 rounded-xl border-2 border-stage-950/75 bg-surface-variant p-1">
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
                            ? "border border-stage-950/75 bg-white text-stage-950"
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
                  rows={8}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Tuang semuanya di sini... satu kalimat aja juga nggak apa-apa kok."
                  className={cn(
                    "w-full rounded-2xl border-2 border-stage-950/75 bg-warm-paper p-4 leading-8 text-stage-950 placeholder:text-slate-400 focus:border-blue-600 focus:shadow-[4px_4px_0px_rgba(37,99,235,0.22)] focus:outline-none",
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
                  className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border-2 border-stage-950/75 bg-blue-600 px-6 py-3 text-xs sm:text-sm font-black text-white shadow-[3px_4px_0px_rgba(30,32,48,0.15)] transition-all hover:-translate-y-0.5 hover:shadow-[4px_5px_0px_rgba(30,32,48,0.16)] active:translate-0 disabled:cursor-not-allowed disabled:opacity-50"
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

            {/* Inline Create Topic Folder Form */}
            <AnimatePresence>
              {showNewFolder && (
                <motion.form
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  onSubmit={handleCreateFolder}
                  className="mt-4 overflow-hidden rounded-2xl border-2 border-stage-950/75 bg-sunny-soft p-4"
                >
                  <p className="font-mono text-[11px] font-black uppercase text-stage-950">
                    Buat Topik Diary Baru
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={newFolderName}
                      onChange={(e) => setNewFolderName(e.target.value)}
                      placeholder="Misal: Kerjaan, Keluarga, Self-Care..."
                      className="min-w-[160px] flex-1 rounded-xl border-2 border-stage-950/75 bg-white px-3 py-2 text-xs font-bold focus:outline-none"
                    />
                    <div className="flex items-center gap-1">
                      {FOLDER_COLORS.map((swatch) => (
                        <button
                          key={swatch.value}
                          type="button"
                          aria-label={swatch.label}
                          onClick={() => setNewFolderColor(swatch.value)}
                          className={cn(
                            "h-6 w-6 cursor-pointer rounded-full border-2 border-stage-950/75 transition-transform",
                            swatch.bg,
                            newFolderColor === swatch.value
                              ? "scale-120"
                              : "opacity-75"
                          )}
                        />
                      ))}
                    </div>
                    <button
                      type="submit"
                      disabled={creatingFolder || !newFolderName.trim()}
                      className="cursor-pointer rounded-xl border-2 border-stage-950/75 bg-blue-600 px-3.5 py-2 text-xs font-black text-white disabled:opacity-50"
                    >
                      {creatingFolder ? "Menambah..." : "Simpan Topik"}
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </AnimatedContent>

        {/* Right: List + Topic/Month Filter + Detail */}
        <AnimatedContent delay={0.1} className="lg:col-span-5 space-y-5">
          <div className="rounded-[2rem] border-2 border-stage-950/75 bg-white p-5 shadow-[5px_6px_0px_rgba(30,32,48,0.14)]">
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

            {/* Filter by Topic & Month + Sort Order */}
            <div className="mt-4 space-y-2.5 rounded-2xl border-2 border-stage-950/15 bg-surface-variant p-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setFolderFilter("all")}
                  className={cn(
                    "cursor-pointer rounded-lg border px-2 py-1 text-[10px] font-black",
                    folderFilter === "all"
                      ? "border-stage-950/75 bg-blue-600 text-white"
                      : "border-stage-950/20 bg-white text-stage-950"
                  )}
                >
                  Semua Topik
                </button>
                <button
                  type="button"
                  onClick={() => setFolderFilter("none")}
                  className={cn(
                    "cursor-pointer rounded-lg border px-2 py-1 text-[10px] font-black",
                    folderFilter === "none"
                      ? "border-stage-950/75 bg-blue-600 text-white"
                      : "border-stage-950/20 bg-white text-stage-950"
                  )}
                >
                  Tanpa Topik
                </button>
                {folders.map((folder) => {
                  const active = folderFilter === folder.id;
                  const surf =
                    ACCENT_SURFACE[folder.color] ?? ACCENT_SURFACE.pink;
                  return (
                    <span
                      key={folder.id}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-black",
                        active
                          ? `border-stage-950/75 ${surf.bg} ${surf.text}`
                          : "border-stage-950/20 bg-white text-stage-950"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => setFolderFilter(folder.id)}
                        className="cursor-pointer"
                      >
                        {folder.name}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteFolder(folder.id)}
                        title={`Hapus topik ${folder.name}`}
                        className="cursor-pointer opacity-60 hover:opacity-100"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-slate-500" />
                  <select
                    aria-label="Filter bulan"
                    value={monthFilter}
                    onChange={(e) => setMonthFilter(e.target.value)}
                    className="rounded-xl border border-stage-950/40 bg-white px-2.5 py-1 text-[11px] font-black text-stage-950 focus:outline-none"
                  >
                    <option value="all">Semua Bulan</option>
                    {monthOptions.map((m) => (
                      <option key={m} value={m}>
                        {formatMonthLabel(m)}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setSortOrder((s) => (s === "newest" ? "oldest" : "newest"))
                  }
                  className="cursor-pointer rounded-xl border border-stage-950/40 bg-white px-2.5 py-1 font-mono text-[10px] font-black text-stage-950 hover:bg-sunny"
                >
                  {sortOrder === "newest" ? "↓ Terbaru" : "↑ Terlama"}
                </button>
              </div>
            </div>

            <div className="mt-4 max-h-[380px] overflow-y-auto pr-1">
              <InteractiveList
                items={filteredDiaries}
                keyExtractor={(item) => item.id}
                emptyState={
                  <div className="rounded-2xl border-2 border-dashed border-stage-950/25 bg-surface-variant p-6 text-center">
                    <p className="text-sm font-black text-stage-950">
                      {tab === "archived"
                        ? "Belum ada catatan di arsip."
                        : "Belum ada catatan di filter ini."}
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
                  const folder = item.folderId
                    ? folderMap.get(item.folderId)
                    : null;
                  const folderSurf = folder
                    ? (ACCENT_SURFACE[folder.color] ?? ACCENT_SURFACE.pink)
                    : null;
                  const isSelected = selectedDiary?.id === item.id;

                  return (
                    <SwipeRow
                      isArchived={item.isArchived}
                      onSwipeAction={() => void handleToggleArchive(item)}
                    >
                      <div
                        onClick={() => setSelectedId(item.id)}
                        className={cn(
                          "cursor-pointer rounded-2xl border-2 border-stage-950/75 p-4 transition-colors",
                          isSelected
                            ? "bg-sunny-soft shadow-[3px_3px_0px_rgba(30,32,48,0.14)]"
                            : "bg-white hover:bg-surface-variant/60"
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="inline-flex items-center gap-1 rounded-lg border border-stage-950/60 bg-white px-2 py-0.5 text-[10px] font-black">
                                <KindyPet
                                  pet={petType}
                                  mood={item.moodTag}
                                  variant="crop"
                                  size={18}
                                />
                                <span>{moodMeta?.label ?? item.moodTag}</span>
                              </span>
                              {folder && folderSurf && (
                                <span
                                  className={cn(
                                    "rounded-lg border border-stage-950/60 px-2 py-0.5 text-[10px] font-black",
                                    folderSurf.bg,
                                    folderSurf.text
                                  )}
                                >
                                  {folder.name}
                                </span>
                              )}
                            </div>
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
                            className="shrink-0 cursor-pointer rounded-xl border-2 border-stage-950/75 bg-white p-1.5 hover:bg-peach-soft"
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
            <div className="rounded-[2rem] border-2 border-stage-950/75 bg-white p-5 shadow-[5px_6px_0px_rgba(30,32,48,0.14)]">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-lg font-black text-stage-950">
                  {selectedDiary.title}
                </h3>
                <button
                  type="button"
                  onClick={() => loadIntoEditor(selectedDiary)}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border-2 border-stage-950/75 bg-sky-soft px-3 py-1.5 text-xs font-black"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
              </div>
              <p
                className={cn(
                  "mt-3 whitespace-pre-wrap rounded-2xl border border-stage-950/15 bg-warm-paper p-4 text-stage-950",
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
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-stage-950/75 bg-pink px-3.5 py-2 text-xs font-black text-white transition-transform active:scale-95"
                >
                  <Scissors className="h-3.5 w-3.5" />
                  <span>Shred &amp; Lepaskan</span>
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
            className="fixed bottom-24 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-2xl border-2 border-stage-950/75 bg-stage-950 px-4 py-2.5 text-xs font-bold text-white shadow-[5px_5px_0px_rgba(37,99,235,0.25)]"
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
