"use client";

import { useMemo, useState } from "react";
import {
  Clock,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  FolderPlus,
  Loader2,
  Pin,
  PinOff,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { MoodPeekMonster } from "@/components/mascot/MoodPeekMonster";
import { KindySelect } from "@/components/ui/KindyFormControls";
import { KindyModal } from "@/components/ui/KindyModal";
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
    label: "Langit",
    cardBg: "#DFF0FC",
    iconBg: "#64B5EE",
    iconInk: "#FCFEFF",
    borderHex: "#52B3EC",
    lipHex: "#006BA0",
    chipBg: "#FCFEFF",
  },
  {
    token: "mood-energized-bg",
    label: "Peach",
    cardBg: "#FBE2DE",
    iconBg: "#D8826B",
    iconInk: "#FCFEFF",
    borderHex: "#E8925A",
    lipHex: "#B85F28",
    chipBg: "#FCFEFF",
  },
  {
    token: "mood-happy-bg",
    label: "Kuning",
    cardBg: "#FDF4C8",
    iconBg: "#DFC046",
    iconInk: "#4A3200",
    borderHex: "#E2AE14",
    lipHex: "#C99100",
    chipBg: "#FCFEFF",
  },
  {
    token: "mood-calm-bg",
    label: "Mint",
    cardBg: "#DCF3E6",
    iconBg: "#35A062",
    iconInk: "#FCFEFF",
    borderHex: "#35A062",
    lipHex: "#1D7F49",
    chipBg: "#FCFEFF",
  },
  {
    token: "mood-sad-bg",
    label: "Lavender",
    cardBg: "#EAE6F7",
    iconBg: "#8D7AC9",
    iconInk: "#FCFEFF",
    borderHex: "#A98CD6",
    lipHex: "#7A5BB0",
    chipBg: "#FCFEFF",
  },
] as const;

const UNASSIGNED_NOTE_PALETTES = [
  FOLDER_TOKENS[2], // Soft Gold
  FOLDER_TOKENS[1], // Soft Peach
  FOLDER_TOKENS[0], // Soft Sky
  FOLDER_TOKENS[3], // Soft Mint
] as const;

type NotesTab = "all" | "pinned" | "recent";
type FoldersTab = "all" | "used";

function tokenMeta(token: string) {
  return FOLDER_TOKENS.find((t) => t.token === token) ?? FOLDER_TOKENS[0];
}

function formatNoteDate(isoOrDate: string): string {
  const datePart = isoOrDate.slice(0, 10);
  const parsed = new Date(`${datePart}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return datePart;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

function formatNoteTimeLabel(isoOrDate: string): string {
  const parsed = new Date(isoOrDate);
  if (Number.isNaN(parsed.getTime())) return isoOrDate.slice(0, 10);
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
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
  const [foldersTab, setFoldersTab] = useState<FoldersTab>("all");
  const [notesTab, setNotesTab] = useState<NotesTab>("all");
  const [search, setSearch] = useState("");

  // Note Create/Edit Modal state
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [folderId, setFolderId] = useState<string>("");
  const [saving, setSaving] = useState(false);

  // New folder modal state
  const [folderModalOpen, setFolderModalOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [newFolderColor, setNewFolderColor] = useState<string>("brand-pastel");
  const [savingFolder, setSavingFolder] = useState(false);

  // Reader modal
  const [readingNote, setReadingNote] = useState<NoteDto | null>(null);

  const visibleFolders = useMemo(() => {
    if (foldersTab === "all") return folders;
    return folders.filter((f) => notes.some((n) => n.folderId === f.id));
  }, [folders, foldersTab, notes]);

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const weekThreshold = sevenDaysAgo.toISOString().slice(0, 10);

    return notes.filter((n) => {
      if (folderFilter !== "all" && n.folderId !== folderFilter) return false;
      if (notesTab === "pinned" && !n.isPinned) return false;
      if (notesTab === "recent" && n.updatedAt.slice(0, 10) < weekThreshold) {
        return false;
      }
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        (!hidePreview && n.content.toLowerCase().includes(q))
      );
    });
  }, [notes, folderFilter, notesTab, search, hidePreview]);

  function openNewNoteModal(defaultFolderId?: string) {
    setEditingId(null);
    setTitle("");
    setContent("");
    setFolderId(
      defaultFolderId ?? (folderFilter !== "all" ? folderFilter : "")
    );
    setNoteModalOpen(true);
  }

  function startEdit(note: NoteDto) {
    setEditingId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setFolderId(note.folderId ?? "");
    setReadingNote(null);
    setNoteModalOpen(true);
  }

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
    if (!newFolderName.trim() || savingFolder) return;
    setSavingFolder(true);
    try {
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
        setFolderModalOpen(false);
      }
    } finally {
      setSavingFolder(false);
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
        setNoteModalOpen(false);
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
    if (readingNote?.id === note.id) {
      setReadingNote({ ...readingNote, isPinned: nextPinned });
    }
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

  return (
    <div className="space-y-6">
      {/* Top Bar: Clean Single-Line Title + Search + Actions */}
      <KindyPageHeader
        eyebrow="catatan privat"
        title="Notes"
        subtitle="Simpan isi pikiran ke folder dan kartu rapi."
        actions={
          <>
            <div className="relative w-full sm:w-44 lg:w-52">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#3C5269]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={hidePreview ? "Cari judul..." : "Cari catatan..."}
                className="duo-input w-full rounded-full py-2 pl-9 pr-4 text-xs font-medium"
              />
            </div>

            <button
              type="button"
              onClick={() => void handleToggleHidePreview()}
              aria-pressed={hidePreview}
              title={
                hidePreview ? "Tampilkan isi catatan" : "Samarkan isi catatan"
              }
              className={cn(
                "inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-bold",
                hidePreview ? "duo-btn-gold" : "duo-btn-secondary"
              )}
            >
              {hidePreview ? (
                <EyeOff className="h-3.5 w-3.5" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
              <span>{hidePreview ? "Disamarkan" : "Privasi"}</span>
            </button>

            <button
              type="button"
              onClick={() => openNewNoteModal()}
              className="duo-btn-primary inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold"
            >
              <Plus className="h-4 w-4" />
              <span>Catatan Baru</span>
            </button>
          </>
        }
      />

      {/* Main White Board Container (Inspired by Clean Reference) */}
      <div className="kindy-surface-card space-y-6 p-5 sm:p-6">
        {/* SECTION 1: Folder Catatan */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#0F2033]">
                Folder Catatan
              </h2>
              <div className="mt-1.5 flex items-center gap-5 text-xs">
                {(
                  [
                    { id: "all", label: "Semua Folder" },
                    { id: "used", label: "Ada Catatan" },
                  ] as const
                ).map((t) => {
                  const active = foldersTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setFoldersTab(t.id)}
                      className={cn(
                        "cursor-pointer border-b-2 pb-1 font-bold transition-colors",
                        active
                          ? "border-[#0F2033] text-[#0F2033]"
                          : "border-transparent text-[#3C5269]/70 hover:text-[#0F2033]"
                      )}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {/* All Notes Folder Card */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => setFolderFilter("all")}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setFolderFilter("all");
                }
              }}
              className={cn(
                "flex min-h-[126px] cursor-pointer flex-col justify-between rounded-[22px] bg-[#E8F3FC] p-4 text-left transition-all",
                folderFilter === "all"
                  ? "border-2 border-[#52B3EC] border-b-[4px] border-b-[#006BA0]"
                  : "border border-[#D5E6F5] hover:-translate-y-0.5"
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#52B3EC] text-[#FCFEFF]">
                  <FileText className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-[#FCFEFF]/80 px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums text-[#006BA0]">
                  All
                </span>
              </div>

              <div>
                <p className="truncate font-[family-name:var(--font-fredoka)] text-base font-bold text-[#0F2033]">
                  Semua Catatan
                </p>
                <p className="mt-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#3C5269]">
                  {notes.length} catatan
                </p>
              </div>
            </div>

            {/* User Custom Folder Cards */}
            {visibleFolders.map((folder) => {
              const meta = tokenMeta(folder.colorToken);
              const count = notes.filter((n) => n.folderId === folder.id).length;
              const selected = folderFilter === folder.id;
              return (
                <div
                  key={folder.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setFolderFilter(folder.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setFolderFilter(folder.id);
                    }
                  }}
                  style={{
                    backgroundColor: meta.cardBg,
                    ...(selected
                      ? {
                          borderColor: meta.borderHex,
                          borderBottomColor: meta.lipHex,
                        }
                      : {}),
                  }}
                  className={cn(
                    "group flex min-h-[126px] cursor-pointer flex-col justify-between rounded-[22px] p-4 text-left transition-all",
                    selected
                      ? "border-2 border-b-[4px]"
                      : "border border-[#0F2033]/6 hover:-translate-y-0.5"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      style={{
                        backgroundColor: meta.iconBg,
                        color: meta.iconInk,
                      }}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl"
                    >
                      <FileText className="h-5 w-5" />
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleDeleteFolder(folder.id);
                      }}
                      aria-label={`Hapus folder ${folder.name}`}
                      title="Hapus folder"
                      className="cursor-pointer rounded-full p-1.5 text-[#3C5269]/75 transition-colors hover:bg-[#FCFEFF]/75 hover:text-[#7F1D1D]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div>
                    <p className="truncate font-[family-name:var(--font-fredoka)] text-base font-bold text-[#0F2033]">
                      {folder.name}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#3C5269]">
                      {count} catatan
                    </p>
                  </div>
                </div>
              );
            })}

            {/* Dashed "Folder Baru" Tile */}
            <button
              type="button"
              onClick={() => setFolderModalOpen(true)}
              className="flex min-h-[126px] cursor-pointer flex-col items-center justify-center gap-2 rounded-[22px] border-2 border-dashed border-[#C4D4E4] bg-[#F8FBFE] p-4 text-[#0F2033] transition-colors hover:border-[#52B3EC] hover:bg-[#E9F6FE]/60"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F2033] text-[#FCFEFF]">
                <FolderPlus className="h-4 w-4" />
              </span>
              <span className="text-xs font-bold">Folder Baru</span>
            </button>
          </div>
        </section>

        {/* Divider */}
        <hr className="border-t-[1.5px] border-[#E6EEF5]" />

        {/* SECTION 2: Catatan Saya (Vertical Pastel Note Cards + Dashed New Note Card) */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#0F2033]">
                Catatan Saya
              </h2>
              <div className="mt-1.5 flex items-center gap-5 text-xs">
                {(
                  [
                    { id: "all", label: "Semua" },
                    { id: "pinned", label: "Disematkan" },
                    { id: "recent", label: "7 Hari Terakhir" },
                  ] as const
                ).map((t) => {
                  const active = notesTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setNotesTab(t.id)}
                      className={cn(
                        "cursor-pointer border-b-2 pb-1 font-bold transition-colors",
                        active
                          ? "border-[#0F2033] text-[#0F2033]"
                          : "border-transparent text-[#3C5269]/70 hover:text-[#0F2033]"
                      )}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <span className="font-mono text-xs font-bold tabular-nums text-[#3C5269]">
              {filteredNotes.length} ditampilkan
            </span>
          </div>

          {filteredNotes.length === 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex min-h-[216px] flex-col items-center justify-center rounded-[24px] border border-[#E6EEF5] bg-[#F8FBFE] p-6 text-center sm:col-span-2 lg:col-span-3">
                <MoodPeekMonster
                  waving
                  outlined
                  size={104}
                  waveArcColor="#006BA0"
                />
                <p className="mt-2 font-[family-name:var(--font-fredoka)] text-base font-bold text-[#0F2033]">
                  Belum ada catatan di sini
                </p>
                <p className="mt-1 text-xs font-medium text-[#3C5269]">
                  Ketuk kartu di samping untuk menulis catatan baru pertamamu.
                </p>
              </div>

              <button
                type="button"
                onClick={() => openNewNoteModal()}
                className="flex min-h-[216px] cursor-pointer flex-col items-center justify-center gap-2.5 rounded-[24px] border-2 border-dashed border-[#C4D4E4] bg-[#F8FBFE] p-5 text-[#0F2033] transition-colors hover:border-[#52B3EC] hover:bg-[#E9F6FE]/60"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F2033] text-[#FCFEFF]">
                  <Edit3 className="h-4 w-4" />
                </span>
                <span className="text-xs font-bold">Catatan Baru</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredNotes.map((note, idx) => {
                const folder = folders.find((f) => f.id === note.folderId);
                const palette = folder
                  ? tokenMeta(folder.colorToken)
                  : UNASSIGNED_NOTE_PALETTES[
                      idx % UNASSIGNED_NOTE_PALETTES.length
                    ];

                return (
                  <article
                    key={note.id}
                    style={{ backgroundColor: palette.cardBg }}
                    className="group relative flex min-h-[228px] flex-col justify-between rounded-[24px] border border-[#0F2033]/6 p-5 text-[#0F2033] transition-transform duration-150 hover:-translate-y-0.5"
                  >
                    <div>
                      {/* Top Metadata Row + Compact Edit & Pin Controls */}
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-mono text-[10px] font-bold tabular-nums text-[#3C5269]">
                          {formatNoteDate(note.updatedAt)}
                        </span>

                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => void handleTogglePin(note)}
                            aria-label={
                              note.isPinned
                                ? `Lepas sematan ${note.title}`
                                : `Sematkan ${note.title}`
                            }
                            title={note.isPinned ? "Lepas sematan" : "Sematkan"}
                            className={cn(
                              "inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg transition-colors",
                              note.isPinned
                                ? "bg-[#FCFEFF] text-[#006BA0]"
                                : "text-[#3C5269]/75 hover:bg-[#FCFEFF]/75 hover:text-[#0F2033]"
                            )}
                          >
                            {note.isPinned ? (
                              <Pin className="h-3.5 w-3.5" />
                            ) : (
                              <PinOff className="h-3.5 w-3.5" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => startEdit(note)}
                            aria-label={`Edit ${note.title}`}
                            title="Edit catatan"
                            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-[#0F2033] text-[#FCFEFF] transition-opacity hover:opacity-85"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleDeleteNote(note.id)}
                            aria-label={`Hapus ${note.title}`}
                            title="Hapus catatan"
                            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[#7F1D1D]/70 transition-colors hover:bg-[#FCEAEA] hover:text-[#7F1D1D]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Note Title */}
                      <button
                        type="button"
                        onClick={() => setReadingNote(note)}
                        className="mt-2.5 block w-full cursor-pointer text-left"
                      >
                        <h3 className="line-clamp-2 font-[family-name:var(--font-fredoka)] text-base font-bold leading-snug text-[#0F2033] hover:underline">
                          {note.title}
                        </h3>
                      </button>

                      {/* Excerpt Body or Privacy Blur */}
                      <button
                        type="button"
                        onClick={() => setReadingNote(note)}
                        className="mt-2 block w-full cursor-pointer text-left"
                      >
                        {!hidePreview ? (
                          <p className="line-clamp-4 whitespace-pre-wrap text-xs leading-relaxed text-[#0F2033]/80">
                            {note.content}
                          </p>
                        ) : (
                          <p className="text-[11px] italic text-[#3C5269]">
                            Cuplikan disamarkan — ketuk kartu untuk membaca.
                          </p>
                        )}
                      </button>
                    </div>

                    {/* Footer Time & Folder Pill */}
                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#0F2033]/10 pt-2.5 text-[10px] font-bold text-[#3C5269]">
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                        <Clock className="h-3 w-3" />
                        <span>{formatNoteTimeLabel(note.updatedAt)}</span>
                      </span>

                      {folder && (
                        <span className="max-w-[110px] truncate rounded-full bg-[#FCFEFF]/80 px-2 py-0.5 text-[10px] text-[#0F2033]">
                          {folder.name}
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}

              {/* Dashed "Catatan Baru" Card */}
              <button
                type="button"
                onClick={() => openNewNoteModal()}
                className="flex min-h-[228px] cursor-pointer flex-col items-center justify-center gap-2.5 rounded-[24px] border-2 border-dashed border-[#C4D4E4] bg-[#F8FBFE] p-5 text-[#0F2033] transition-colors hover:border-[#52B3EC] hover:bg-[#E9F6FE]/60"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F2033] text-[#FCFEFF]">
                  <Edit3 className="h-4 w-4" />
                </span>
                <span className="text-xs font-bold">Catatan Baru</span>
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Add / Edit Note Modal */}
      <KindyModal
        open={noteModalOpen}
        onClose={() => setNoteModalOpen(false)}
        title={editingId ? "Edit Catatan" : "Catatan Baru"}
        subtitle="Simpan isi pikiranmu dengan tenang—tanpa AI atau gangguan."
      >
        <form onSubmit={handleSaveNote} className="space-y-4">
          <div>
            <label className="mb-1 block text-[11px] font-bold text-[#3C5269]">
              Judul Catatan
            </label>
            <input
              type="text"
              required
              maxLength={160}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Mis. Persiapan Ujian / Ide Cerita"
              className="duo-input w-full px-4 py-2.5 text-sm font-bold"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-[#3C5269]">
              Folder
            </label>
            <KindySelect
              value={folderId}
              onChange={setFolderId}
              ariaLabel="Pilih folder catatan"
              options={[
                { value: "", label: "Tanpa Folder" },
                ...folders.map((f) => ({ value: f.id, label: f.name })),
              ]}
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-[#3C5269]">
              Isi Catatan
            </label>
            <textarea
              required
              rows={7}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Tulis isi pikiran atau hal penting di sini..."
              className="duo-input w-full resize-none p-4 text-sm leading-relaxed"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-[#E6EEF5] pt-3">
            <button
              type="button"
              onClick={() => setNoteModalOpen(false)}
              className="duo-btn-secondary cursor-pointer rounded-full px-4 py-2 text-xs font-bold"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="duo-btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{editingId ? "Simpan Perubahan" : "Simpan Catatan"}</span>
            </button>
          </div>
        </form>
      </KindyModal>

      {/* New Folder Modal */}
      <KindyModal
        open={folderModalOpen}
        onClose={() => setFolderModalOpen(false)}
        title="Folder Baru"
        subtitle="Kelompokkan catatanmu supaya gampang dicari lagi nanti."
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleCreateFolder} className="space-y-4">
          <div>
            <label className="mb-1 block text-[11px] font-bold text-[#3C5269]">
              Nama Folder
            </label>
            <input
              type="text"
              required
              maxLength={50}
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Mis. Catatan Kelas / Daftar Buku"
              className="duo-input w-full px-4 py-2.5 text-sm font-bold"
            />
          </div>

          <div>
            <p className="mb-2 text-[11px] font-bold text-[#3C5269]">
              Pilih Warna Pastel
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              {FOLDER_TOKENS.map((t) => (
                <button
                  key={t.token}
                  type="button"
                  onClick={() => setNewFolderColor(t.token)}
                  style={{ backgroundColor: t.cardBg }}
                  aria-label={`Warna ${t.label}`}
                  className={cn(
                    "flex h-9 items-center gap-1.5 rounded-full border-2 px-3 text-xs font-bold text-[#0F2033] cursor-pointer",
                    newFolderColor === t.token
                      ? "border-[#006BA0] ring-2 ring-[#52B3EC]/40"
                      : "border-[#DCE6F0] opacity-85 hover:opacity-100"
                  )}
                >
                  <span
                    style={{ backgroundColor: t.iconBg }}
                    className="h-3.5 w-3.5 rounded-full"
                  />
                  <span>{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-[#E6EEF5] pt-3">
            <button
              type="button"
              onClick={() => setFolderModalOpen(false)}
              className="duo-btn-secondary cursor-pointer rounded-full px-4 py-2 text-xs font-bold"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={savingFolder}
              className="duo-btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold disabled:opacity-60"
            >
              {savingFolder && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Buat Folder</span>
            </button>
          </div>
        </form>
      </KindyModal>

      {/* Note Reader Modal */}
      <KindyModal
        open={Boolean(readingNote)}
        onClose={() => setReadingNote(null)}
        title={readingNote?.title ?? ""}
        subtitle={
          readingNote
            ? `Diperbarui ${formatNoteDate(readingNote.updatedAt)} · ${formatNoteTimeLabel(readingNote.updatedAt)}`
            : undefined
        }
      >
        {readingNote && (
          <div className="space-y-5">
            <p className="max-h-[52vh] overflow-y-auto whitespace-pre-wrap rounded-2xl bg-[#F8FBFE] p-4 text-sm leading-relaxed text-[#0F2033]">
              {readingNote.content}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6EEF5] pt-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleTogglePin(readingNote)}
                  className="duo-btn-secondary inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold"
                >
                  {readingNote.isPinned ? (
                    <>
                      <Pin className="h-3.5 w-3.5 text-[#006BA0]" />
                      <span>Disematkan</span>
                    </>
                  ) : (
                    <>
                      <PinOff className="h-3.5 w-3.5" />
                      <span>Sematkan</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => void handleDeleteNote(readingNote.id)}
                  className="duo-btn-coral inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Hapus</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => startEdit(readingNote)}
                className="duo-btn-gold inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>Edit Catatan</span>
              </button>
            </div>
          </div>
        )}
      </KindyModal>
    </div>
  );
}
