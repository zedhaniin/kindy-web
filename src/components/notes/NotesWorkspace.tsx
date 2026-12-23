"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Dices,
  Edit3,
  Eye,
  EyeOff,
  FolderPlus,
  Loader2,
  Pin,
  PinOff,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { Mascot } from "@/components/mascot/Mascot";
import { cn } from "@/lib/utils";

export interface NoteFolderDto {
  id: string;
  name: string;
  colorToken: string;
}

export interface NoteDto {
  id: string;
  folderId: string | null;
  title: string;
  content: string;
  isPinned: boolean;
  promptUsed: string | null;
  updatedAt: string;
}

const LIGHT_PROMPTS = [
  "Satu hal kecil yang bikin lega hari ini?",
  "Apa isi kepala yang pengen kamu taruh dulu di sini biar nggak lupa?",
  "Kalau hari ini punya judul bab, kamu mau kasih nama apa?",
  "Hal baik sekecil apa pun yang sempat kamu lihat hari ini?",
  "Apa yang lagi paling kamu butuhin sekarang: istirahat, teman dengar, atau pelan-pelan?",
] as const;

const FOLDER_TOKENS = [
  { token: "brand-pastel", label: "Biru", css: "var(--brand-pastel)" },
  { token: "mood-calm-bg", label: "Sage", css: "var(--mood-calm-bg)" },
  { token: "mood-happy-bg", label: "Mentega", css: "var(--mood-happy-bg)" },
  { token: "mood-energized-bg", label: "Persik", css: "var(--mood-energized-bg)" },
  { token: "mood-sad-bg", label: "Kabut", css: "var(--mood-sad-bg)" },
] as const;

function tokenToCss(token: string): string {
  return (
    FOLDER_TOKENS.find((t) => t.token === token)?.css ?? "var(--brand-pastel)"
  );
}

export function NotesWorkspace({
  initialFolders,
  initialNotes,
  initialHidePreview,
}: {
  initialFolders: NoteFolderDto[];
  initialNotes: NoteDto[];
  initialHidePreview: boolean;
}) {
  const [folders, setFolders] = useState<NoteFolderDto[]>(initialFolders);
  const [notes, setNotes] = useState<NoteDto[]>(initialNotes);
  const [hidePreview, setHidePreview] = useState(initialHidePreview);

  const [folderFilter, setFolderFilter] = useState<string>("all");
  const [search, setSearch] = useState("");

  // Mode: Catatan Bebas vs Prompt Ringan
  const [writeMode, setWriteMode] = useState<"free" | "prompt">("free");
  const [promptIdx, setPromptIdx] = useState(0);

  // Editor state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [folderId, setFolderId] = useState<string>("");
  const [saving, setSaving] = useState(false);

  // New folder inline
  const [showFolderForm, setShowFolderForm] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [newFolderColor, setNewFolderColor] = useState<string>("brand-pastel");

  // Reader modal
  const [readingNote, setReadingNote] = useState<NoteDto | null>(null);

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notes.filter((n) => {
      if (folderFilter !== "all" && n.folderId !== folderFilter) return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        (!hidePreview && n.content.toLowerCase().includes(q))
      );
    });
  }, [notes, folderFilter, search, hidePreview]);

  async function handleToggleHidePreview() {
    const next = !hidePreview;
    setHidePreview(next);
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hideNotesPreview: next }),
    }).catch(() => {});
  }

  async function handleCreateFolder(e: React.FormEvent) {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    const res = await fetch("/api/note-folders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newFolderName.trim(),
        colorToken: newFolderColor,
      }),
    });
    const data = await res.json();
    if (res.ok && data.folder) {
      setFolders((prev) => [...prev, data.folder]);
      setFolderId(data.folder.id);
      setNewFolderName("");
      setShowFolderForm(false);
    }
  }

  async function handleDeleteFolder(id: string) {
    const res = await fetch(`/api/note-folders/${id}`, { method: "DELETE" });
    if (res.ok) {
      setFolders((prev) => prev.filter((f) => f.id !== id));
      setNotes((prev) =>
        prev.map((n) => (n.folderId === id ? { ...n, folderId: null } : n))
      );
      if (folderFilter === id) setFolderFilter("all");
      if (folderId === id) setFolderId("");
    }
  }

  async function handleSaveNote(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !content.trim() || saving) return;
    setSaving(true);
    try {
      const activePrompt =
        writeMode === "prompt" ? LIGHT_PROMPTS[promptIdx] : null;
      const res = await fetch(
        editingId ? `/api/notes/${editingId}` : "/api/notes",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: title.trim(),
            content: content.trim(),
            folderId: folderId || null,
            promptUsed: activePrompt,
          }),
        }
      );
      const data = await res.json();
      if (res.ok && data.note) {
        const saved: NoteDto = data.note;
        setNotes((prev) =>
          editingId
            ? prev.map((n) => (n.id === saved.id ? saved : n))
            : [saved, ...prev]
        );
        setEditingId(null);
        setTitle("");
        setContent("");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePin(note: NoteDto) {
    const nextPinned = !note.isPinned;
    setNotes((prev) =>
      prev
        .map((n) => (n.id === note.id ? { ...n, isPinned: nextPinned } : n))
        .sort((a, b) => Number(b.isPinned) - Number(a.isPinned))
    );
    await fetch(`/api/notes/${note.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPinned: nextPinned }),
    });
  }

  async function handleDeleteNote(id: string) {
    const prev = notes;
    setNotes((curr) => curr.filter((n) => n.id !== id));
    if (readingNote?.id === id) setReadingNote(null);
    const res = await fetch(`/api/notes/${id}`, { method: "DELETE" });
    if (!res.ok) setNotes(prev);
  }

  function startEdit(note: NoteDto) {
    setEditingId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setFolderId(note.folderId ?? "");
    setReadingNote(null);
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
            Notes
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Ruang catat privat tanpa AI—pilih Catatan Bebas atau Prompt Ringan 1 kalimat.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleToggleHidePreview()}
          aria-pressed={hidePreview}
          className={cn(
            "bento-interactive inline-flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-2 text-xs font-semibold",
            hidePreview
              ? "bg-[var(--brand-pastel)] text-text-primary"
              : "text-text-secondary"
          )}
        >
          {hidePreview ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
          <span>
            {hidePreview ? "Cuplikan Disembunyikan" : "Sembunyikan Cuplikan"}
          </span>
        </button>
      </header>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Calm Editor */}
        <form
          onSubmit={handleSaveNote}
          className="bento-card space-y-4 rounded-[28px] p-5 lg:col-span-5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex rounded-full border border-[var(--border-soft)] bg-bg-sunken p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setWriteMode("free")}
                className={cn(
                  "cursor-pointer rounded-full px-3 py-1 transition-colors",
                  writeMode === "free"
                    ? "bg-bg-surface text-text-primary shadow-sm"
                    : "text-text-secondary"
                )}
              >
                Catatan Bebas
              </button>
              <button
                type="button"
                onClick={() => setWriteMode("prompt")}
                className={cn(
                  "cursor-pointer rounded-full px-3 py-1 transition-colors",
                  writeMode === "prompt"
                    ? "bg-bg-surface text-text-primary shadow-sm"
                    : "text-text-secondary"
                )}
              >
                Prompt Ringan
              </button>
            </div>

            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setTitle("");
                  setContent("");
                }}
                className="cursor-pointer text-xs font-semibold text-text-secondary hover:underline"
              >
                Batal Edit
              </button>
            )}
          </div>

          {writeMode === "prompt" && (
            <div className="flex items-start justify-between gap-2 rounded-2xl border border-[var(--border-soft)] bg-[var(--brand-pastel)]/55 p-3.5 text-xs text-text-primary">
              <div className="flex items-start gap-2">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]" />
                <p className="font-medium leading-relaxed">
                  {LIGHT_PROMPTS[promptIdx]}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setPromptIdx((i) => (i + 1) % LIGHT_PROMPTS.length)
                }
                title="Ganti pemantik"
                className="cursor-pointer rounded-lg p-1 text-text-secondary hover:bg-bg-surface"
              >
                <Dices className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <input
            type="text"
            required
            maxLength={160}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Judul catatan..."
            className="w-full rounded-2xl border border-[var(--border-ui)] bg-bg-surface px-4 py-2.5 text-sm font-semibold text-text-primary focus:border-[var(--brand-primary)] focus:outline-none"
          />

          <textarea
            required
            rows={7}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Tulis isi pikiran atau ceritamu dengan tenang di sini..."
            className="w-full resize-none rounded-2xl border border-[var(--border-ui)] bg-bg-surface p-4 text-sm leading-relaxed text-text-primary focus:border-[var(--brand-primary)] focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <select
              value={folderId}
              onChange={(e) => setFolderId(e.target.value)}
              className="rounded-xl border border-[var(--border-ui)] bg-bg-surface px-3 py-2 text-xs text-text-primary"
            >
              <option value="">Tanpa Folder</option>
              {folders.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-[var(--border-ui)] bg-[#0F2033] px-5 py-2.5 text-xs font-semibold text-[#F8FAFC] shadow-[var(--shadow-neu-up)] dark:bg-[#64B8E8] dark:text-[#0F2033]"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
              )}
              <span>{editingId ? "Perbarui Catatan" : "Simpan Catatan"}</span>
            </button>
          </div>
        </form>

        {/* Right: Folders + Search + Notes List */}
        <div className="space-y-4 lg:col-span-7">
          {/* Folder Chips + Add Folder */}
          <div className="bento-card space-y-3 rounded-3xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setFolderFilter("all")}
                  className={cn(
                    "cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold",
                    folderFilter === "all"
                      ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                      : "border-[var(--border-ui)] bg-bg-surface text-text-secondary"
                  )}
                >
                  Semua ({notes.length})
                </button>
                {folders.map((f) => (
                  <div key={f.id} className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setFolderFilter(f.id)}
                      style={
                        folderFilter === f.id
                          ? { backgroundColor: tokenToCss(f.colorToken) }
                          : undefined
                      }
                      className={cn(
                        "cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold text-text-primary",
                        folderFilter === f.id
                          ? "border-[var(--brand-primary)]"
                          : "border-[var(--border-ui)] bg-bg-surface"
                      )}
                    >
                      {f.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteFolder(f.id)}
                      aria-label={`Hapus folder ${f.name}`}
                      className="cursor-pointer rounded-full p-1 text-text-secondary hover:text-[var(--semantic-expense)]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowFolderForm((p) => !p)}
                className="bento-interactive inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-text-primary"
              >
                <FolderPlus className="h-3.5 w-3.5" />
                <span>Folder</span>
              </button>
            </div>

            {showFolderForm && (
              <form
                onSubmit={handleCreateFolder}
                className="flex flex-wrap items-center gap-2 border-t border-[var(--border-soft)] pt-3"
              >
                <input
                  type="text"
                  required
                  maxLength={50}
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder="Nama folder baru..."
                  className="min-w-0 flex-1 rounded-xl border border-[var(--border-ui)] bg-bg-surface px-3 py-1.5 text-xs text-text-primary"
                />
                <div className="flex items-center gap-1">
                  {FOLDER_TOKENS.map((t) => (
                    <button
                      key={t.token}
                      type="button"
                      onClick={() => setNewFolderColor(t.token)}
                      style={{ backgroundColor: t.css }}
                      aria-label={`Warna ${t.label}`}
                      className={cn(
                        "h-6 w-6 cursor-pointer rounded-full border",
                        newFolderColor === t.token
                          ? "border-[var(--brand-primary)] ring-2 ring-[var(--brand-primary)]/40"
                          : "border-[var(--border-ui)]"
                      )}
                    />
                  ))}
                </div>
                <button
                  type="submit"
                  className="bento-interactive cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold text-text-primary"
                >
                  Buat
                </button>
              </form>
            )}

            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-secondary" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  hidePreview
                    ? "Cari judul catatan..."
                    : "Cari judul atau isi catatan..."
                }
                className="w-full rounded-2xl border border-[var(--border-soft)] bg-bg-base py-2 pl-9 pr-4 text-xs text-text-primary focus:border-[var(--brand-primary)] focus:outline-none"
              />
            </div>
          </div>

          {/* Notes Grid */}
          {filteredNotes.length === 0 ? (
            <div className="bento-card flex flex-col items-center rounded-3xl p-8 text-center">
              <Mascot pose="wave" size={108} float />
              <p className="mt-3 text-sm font-bold text-text-primary">
                Belum ada catatan di sini
              </p>
              <p className="mt-1 text-xs text-text-secondary">
                Tulis satu hal kecil atau pakai Prompt Ringan kalau bingung mulai dari mana.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {filteredNotes.map((note) => {
                const folder = folders.find((f) => f.id === note.folderId);
                return (
                  <div
                    key={note.id}
                    className="bento-card flex flex-col justify-between rounded-3xl p-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setReadingNote(note)}
                          className="min-w-0 flex-1 cursor-pointer text-left"
                        >
                          <h3 className="truncate text-sm font-bold text-text-primary hover:text-[var(--brand-primary)]">
                            {note.title}
                          </h3>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleTogglePin(note)}
                          aria-label={note.isPinned ? "Lepas sematan" : "Sematkan"}
                          className="cursor-pointer rounded-lg p-1 text-text-secondary hover:text-[var(--brand-primary)]"
                        >
                          {note.isPinned ? (
                            <Pin className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
                          ) : (
                            <PinOff className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>

                      {!hidePreview ? (
                        <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-xs leading-relaxed text-text-secondary">
                          {note.content}
                        </p>
                      ) : (
                        <p className="mt-2 text-[11px] italic text-text-secondary/80">
                          Cuplikan disembunyikan — klik judul untuk membaca.
                        </p>
                      )}
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-[var(--border-soft)] pt-2.5 text-[11px]">
                      <div className="flex items-center gap-1.5 truncate">
                        {folder && (
                          <span
                            style={{
                              backgroundColor: tokenToCss(folder.colorToken),
                            }}
                            className="rounded-full border border-[var(--border-soft)] px-2 py-0.5 font-semibold text-text-primary"
                          >
                            {folder.name}
                          </span>
                        )}
                        <span className="font-mono text-text-secondary tabular-nums">
                          {note.updatedAt.slice(0, 10)}
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => startEdit(note)}
                          aria-label={`Edit ${note.title}`}
                          className="cursor-pointer rounded-lg p-1 text-text-secondary hover:text-text-primary"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteNote(note.id)}
                          aria-label={`Hapus ${note.title}`}
                          className="cursor-pointer rounded-lg p-1 text-[var(--semantic-expense)]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Note Reader Modal */}
      <AnimatePresence>
        {readingNote && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setReadingNote(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2033]/50 p-4 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bento-card relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[var(--border-ui)] p-6"
            >
              <button
                type="button"
                onClick={() => setReadingNote(null)}
                aria-label="Tutup catatan"
                className="absolute right-4 top-4 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-[var(--border-ui)] bg-bg-surface text-text-secondary"
              >
                <X className="h-4 w-4" />
              </button>

              <p className="font-mono text-[11px] text-text-secondary tabular-nums">
                {readingNote.updatedAt.slice(0, 10)}
              </p>
              <h2 className="mt-1 pr-8 text-xl font-bold text-text-primary">
                {readingNote.title}
              </h2>
              {readingNote.promptUsed && (
                <p className="mt-2 rounded-xl border border-[var(--border-soft)] bg-[var(--brand-pastel)]/50 px-3 py-2 text-xs text-text-primary">
                  Prompt: “{readingNote.promptUsed}”
                </p>
              )}
              <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-text-primary">
                {readingNote.content}
              </p>

              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(readingNote)}
                  className="bento-interactive cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold text-text-primary"
                >
                  Edit Catatan
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
