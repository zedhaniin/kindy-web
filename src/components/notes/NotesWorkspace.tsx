"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Edit3,
  Eye,
  EyeOff,
  FolderPlus,
  Loader2,
  Pin,
  PinOff,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { MoodPeekMonster } from "@/components/mascot/MoodPeekMonster";
import { SwipeNoteRow } from "@/components/notes/SwipeNoteRow";
import { DocumentFolderCard } from "@/components/ui/DocumentFolderCard";
import { KindySelect } from "@/components/ui/KindyFormControls";
import { KindyPageHeader } from "@/components/ui/KindyPageHeader";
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
  updatedAt: string;
}

const FOLDER_TOKENS = [
  {
    token: "brand-pastel",
    label: "Biru",
    css: "var(--brand-pastel)",
    backHex: "#2F8AC4",
    flapHex: "#8CCBF0",
    borderHex: "#2674A6",
    lipHex: "#1A5982",
  },
  {
    token: "mood-calm-bg",
    label: "Sage",
    css: "var(--mood-calm-bg)",
    backHex: "#389166",
    flapHex: "#C6E8D6",
    borderHex: "#2E7B55",
    lipHex: "#205E3F",
  },
  {
    token: "mood-happy-bg",
    label: "Mentega",
    css: "var(--mood-happy-bg)",
    backHex: "#D99B00",
    flapHex: "#FEE88C",
    borderHex: "#B8860B",
    lipHex: "#8F6600",
  },
  {
    token: "mood-energized-bg",
    label: "Persik",
    css: "var(--mood-energized-bg)",
    backHex: "#C97538",
    flapHex: "#FED6B8",
    borderHex: "#B5642B",
    lipHex: "#8C4A1B",
  },
  {
    token: "mood-sad-bg",
    label: "Kabut",
    css: "var(--mood-sad-bg)",
    backHex: "#55779E",
    flapHex: "#D6E2EE",
    borderHex: "#446285",
    lipHex: "#324A66",
  },
] as const;

function tokenMeta(token: string) {
  return FOLDER_TOKENS.find((t) => t.token === token) ?? FOLDER_TOKENS[0];
}

function tokenToCss(token: string): string {
  return tokenMeta(token).css;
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
      const res = await fetch(
        editingId ? `/api/notes/${editingId}` : "/api/notes",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: title.trim(),
            content: content.trim(),
            folderId: folderId || null,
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
    <div className="space-y-6">
      <KindyPageHeader
        eyebrow="catatan privat"
        title="Notes"
        subtitle="Catatan privat bebas tanpa AI—simpan isi pikiran atau hal penting ke folder pilihanmu."
        actions={
          <button
            type="button"
            onClick={() => void handleToggleHidePreview()}
            aria-pressed={hidePreview}
            className={cn(
              "inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-bold",
              hidePreview ? "duo-btn-butter" : "duo-btn-secondary"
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
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Warm Paper Editor */}
        <form
          onSubmit={handleSaveNote}
          className="duo-card space-y-4 rounded-[28px] p-5 lg:col-span-5"
        >
          <div className="flex items-center justify-between gap-2 border-b-2 border-[#FED6B8] pb-2.5">
            <h2 className="font-[family-name:var(--font-fredoka)] text-base font-bold text-[#0F2033]">
              {editingId ? "Edit Catatan" : "Tulis Catatan Baru"}
            </h2>

            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setTitle("");
                  setContent("");
                }}
                className="cursor-pointer text-xs font-bold text-[#006BA0] hover:underline"
              >
                Batal Edit
              </button>
            )}
          </div>

          <input
            type="text"
            required
            maxLength={160}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Judul catatan..."
            className="duo-input w-full px-4 py-2.5 text-sm font-bold"
          />

          <textarea
            required
            rows={7}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Tulis isi pikiran atau hal penting di sini..."
            className="duo-input w-full resize-none p-4 text-sm leading-relaxed"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <KindySelect
              value={folderId}
              onChange={setFolderId}
              ariaLabel="Pilih folder catatan"
              className="min-w-[165px]"
              options={[
                { value: "", label: "Tanpa Folder" },
                ...folders.map((f) => ({ value: f.id, label: f.name })),
              ]}
            />

            <button
              type="submit"
              disabled={saving}
              className="duo-btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold disabled:opacity-60"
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

        {/* Right: Photo-1 Layered Folder Grid + Search + Notes List */}
        <div className="space-y-4 lg:col-span-7">
          {/* Folder Cards & Search Panel */}
          <div className="duo-card space-y-4 rounded-[28px] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-[family-name:var(--font-fredoka)] text-sm font-bold text-[#0F2033]">
                Folder Catatan
              </p>

              <button
                type="button"
                onClick={() => setShowFolderForm((p) => !p)}
                className="duo-btn-butter inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold"
              >
                <FolderPlus className="h-3.5 w-3.5 text-[#0F2033]" />
                <span>{showFolderForm ? "Tutup" : "+ Folder"}</span>
              </button>
            </div>

            {showFolderForm && (
              <form
                onSubmit={handleCreateFolder}
                className="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-[#DCE6F0] bg-[#F3F7FB] p-3"
              >
                <input
                  type="text"
                  required
                  maxLength={50}
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder="Nama folder baru..."
                  className="duo-input min-w-[150px] flex-1 rounded-full px-3.5 py-1.5 text-xs font-medium"
                />
                <div className="flex items-center gap-1.5">
                  {FOLDER_TOKENS.map((t) => (
                    <button
                      key={t.token}
                      type="button"
                      onClick={() => setNewFolderColor(t.token)}
                      style={{ backgroundColor: t.css }}
                      aria-label={`Warna ${t.label}`}
                      className={cn(
                        "h-6 w-6 cursor-pointer rounded-full border-2 border-[#7A94AC]",
                        newFolderColor === t.token
                          ? "ring-2 ring-[#006BA0] ring-offset-1"
                          : "opacity-80 hover:opacity-100"
                      )}
                    />
                  ))}
                </div>
                <button
                  type="submit"
                  className="duo-btn-primary cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold"
                >
                  Buat
                </button>
              </form>
            )}

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <DocumentFolderCard
                compact
                variant="soft"
                backHex="#006BA0"
                flapHex="#8CCBF0"
                borderHex="#005580"
                lipHex="#004266"
                sheetCount={notes.length >= 3 ? 3 : notes.length === 2 ? 2 : 1}
                selected={folderFilter === "all"}
                onClick={() => setFolderFilter("all")}
              >
                <p className="truncate font-[family-name:var(--font-fredoka)] text-sm font-bold text-[#0F2033]">
                  Semua
                </p>
                <p className="font-mono text-[11px] font-bold tabular-nums text-[#0F2033]/75">
                  {notes.length}
                </p>
              </DocumentFolderCard>

              {folders.map((f) => {
                const meta = tokenMeta(f.colorToken);
                const count = notes.filter((n) => n.folderId === f.id).length;
                return (
                  <DocumentFolderCard
                    key={f.id}
                    compact
                    variant="soft"
                    backHex={meta.backHex}
                    flapHex={meta.flapHex}
                    borderHex={meta.borderHex}
                    lipHex={meta.lipHex}
                    sheetCount={count >= 3 ? 3 : count === 2 ? 2 : 1}
                    selected={folderFilter === f.id}
                    onClick={() => setFolderFilter(f.id)}
                    trailing={
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void handleDeleteFolder(f.id);
                        }}
                        aria-label={`Hapus folder ${f.name}`}
                        title="Hapus folder"
                        className="cursor-pointer rounded-full p-1 text-[#0F2033]/65 hover:bg-[#F6C6C6] hover:text-[#942929]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    }
                  >
                    <p className="truncate font-[family-name:var(--font-fredoka)] text-sm font-bold text-[#0F2033]">
                      {f.name}
                    </p>
                    <p className="font-mono text-[11px] font-bold tabular-nums text-[#0F2033]/75">
                      {count}
                    </p>
                  </DocumentFolderCard>
                );
              })}
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#3C5269]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  hidePreview
                    ? "Cari judul catatan..."
                    : "Cari judul atau isi catatan..."
                }
                className="duo-input w-full rounded-full py-2 pl-9 pr-4 text-xs font-medium"
              />
            </div>
          </div>

          {/* Notes Grid */}
          {filteredNotes.length === 0 ? (
            <div className="flex flex-col items-center rounded-[28px] border-2 border-[#D4844A] border-b-[4px] border-b-[#A85B26] bg-[#FED6B8] p-8 text-center">
              <MoodPeekMonster waving outlined size={132} waveArcColor="#006BA0" />
              <p className="mt-3 font-[family-name:var(--font-fredoka)] text-base font-bold text-[#0F2033]">
                Belum ada catatan di sini
              </p>
              <p className="mt-1 text-xs font-medium text-[#0F2033]/80">
                Tulis satu hal kecil atau isi kepala yang mau disimpan hari ini.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="px-1 text-[11px] font-medium text-[#3C5269]">
                Tip: geser kartu ke kiri untuk sematkan/hapus, geser ke kanan untuk edit.
              </p>
              {filteredNotes.map((note) => {
                const folder = folders.find((f) => f.id === note.folderId);
                return (
                  <SwipeNoteRow
                    key={note.id}
                    variant="soft"
                    title={note.title}
                    isPinned={note.isPinned}
                    onEdit={() => startEdit(note)}
                    onTogglePin={() => void handleTogglePin(note)}
                    onDelete={() => void handleDeleteNote(note.id)}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setReadingNote(note)}
                          className="min-w-0 flex-1 cursor-pointer text-left"
                        >
                          <h3 className="truncate font-[family-name:var(--font-fredoka)] text-base font-bold text-[#0F2033] hover:text-[#006BA0]">
                            {note.title}
                          </h3>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleTogglePin(note)}
                          aria-label={note.isPinned ? "Lepas sematan" : "Sematkan"}
                          className="cursor-pointer rounded-full p-1 text-[#3C5269] hover:text-[#006BA0]"
                        >
                          {note.isPinned ? (
                            <Pin className="h-3.5 w-3.5 text-[#006BA0]" />
                          ) : (
                            <PinOff className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>

                      {!hidePreview ? (
                        <p className="mt-1.5 line-clamp-2 whitespace-pre-wrap text-xs leading-relaxed text-[#3C5269]">
                          {note.content}
                        </p>
                      ) : (
                        <p className="mt-1.5 text-[11px] italic text-[#3C5269]/80">
                          Cuplikan disembunyikan — klik judul untuk membaca.
                        </p>
                      )}
                    </div>

                    <div className="mt-2.5 flex items-center justify-between border-t-2 border-[#DCE6F0] pt-2 text-[11px]">
                      <div className="flex items-center gap-1.5 truncate">
                        {folder && (
                          <span
                            style={{
                              backgroundColor: tokenToCss(folder.colorToken),
                            }}
                            className="rounded-full border-[1.5px] border-[#0F2033]/25 px-2.5 py-0.5 font-bold text-[#0F2033]"
                          >
                            {folder.name}
                          </span>
                        )}
                        <span className="font-mono font-semibold text-[#3C5269] tabular-nums">
                          {note.updatedAt.slice(0, 10)}
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => startEdit(note)}
                          aria-label={`Edit ${note.title}`}
                          className="cursor-pointer rounded-full p-1 text-[#0F2033] hover:bg-[#FEE88C]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteNote(note.id)}
                          aria-label={`Hapus ${note.title}`}
                          className="cursor-pointer rounded-full p-1 text-[#942929] hover:bg-[#F6C6C6]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </SwipeNoteRow>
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2033]/40 p-4 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="duo-card relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-[28px] p-6"
            >
              <button
                type="button"
                onClick={() => setReadingNote(null)}
                aria-label="Tutup catatan"
                className="duo-btn-secondary absolute right-4 top-4 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full"
              >
                <X className="h-4 w-4" />
              </button>

              <p className="font-mono text-[11px] font-bold text-[#3C5269] tabular-nums">
                {readingNote.updatedAt.slice(0, 10)}
              </p>
              <h2 className="mt-1 pr-8 font-[family-name:var(--font-fredoka)] text-xl font-bold text-[#0F2033]">
                {readingNote.title}
              </h2>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-[#0F2033]">
                {readingNote.content}
              </p>

              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(readingNote)}
                  className="duo-btn-butter cursor-pointer rounded-full px-5 py-2 text-xs font-bold"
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
