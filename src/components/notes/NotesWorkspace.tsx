"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Archive,
  ArchiveRestore,
  BookHeart,
  CalendarHeart,
  ChevronRight,
  ExternalLink,
  Eye,
  FileText,
  FolderPlus,
  Home,
  Image as ImageIcon,
  Loader2,
  Pin,
  Plus,
  Scissors,
  Search,
  Sparkles,
  UploadCloud,
  X,
} from "lucide-react";
import { fireKindyConfetti } from "@/components/magicui/Confetti";
import { AnimatedContent } from "@/components/reactbits/AnimatedContent";
import { Folder } from "@/components/reactbits/Folder";
import { FuseButton } from "@/components/reactbits/FuseButton";
import { HoldButton } from "@/components/reactbits/HoldButton";
import { InteractiveList } from "@/components/reactbits/InteractiveList";
import { RubberSegment } from "@/components/reactbits/RubberSegment";
import { ShredderModal } from "@/components/reactbits/Shredder";
import { SwipeRow } from "@/components/reactbits/SwipeRow";
import type { AccentColor } from "@/db/schema";
import { ACCENT_SURFACE } from "@/lib/colors";
import { cn } from "@/lib/utils";

export interface NoteFolderItem {
  id: string;
  parentId: string | null;
  name: string;
  color: AccentColor;
}

export interface NoteStickyItem {
  id: string;
  folderId: string | null;
  content: string;
  category: "ide" | "random" | "belajar" | "self_care";
  color: AccentColor;
  isPinned: boolean;
  isArchived: boolean;
  createdAt: string;
}

export interface NoteDocumentItem {
  id: string;
  folderId: string | null;
  name: string;
  fileType: "pdf" | "image";
  cloudinaryUrl: string;
  format: string;
  bytes: number;
  createdAt: string;
}

type NotesFilter = "all" | "notes" | "files" | "archived";

const NOTE_COLORS: Array<{ value: AccentColor; bg: string; label: string }> = [
  { value: "sunny", bg: "bg-sunny", label: "Kuning" },
  { value: "sky", bg: "bg-sky", label: "Biru Langit" },
  { value: "mint", bg: "bg-mint", label: "Mint" },
  { value: "pink", bg: "bg-pink", label: "Pink" },
  { value: "lilac", bg: "bg-peach", label: "Oranye" },
  { value: "purple", bg: "bg-blue-600", label: "Biru" },
];

const CATEGORY_LABELS: Record<NoteStickyItem["category"], string> = {
  ide: "💡 Ide",
  random: "🎲 Random",
  belajar: "📚 Belajar",
  self_care: "🌿 Self-Care",
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function NotesWorkspace({
  initialFolders,
  initialNotes,
  initialDocuments,
}: {
  initialFolders: NoteFolderItem[];
  initialNotes: NoteStickyItem[];
  initialDocuments: NoteDocumentItem[];
}) {
  const router = useRouter();
  const [folders, setFolders] = useState<NoteFolderItem[]>(initialFolders);
  const [notes, setNotes] = useState<NoteStickyItem[]>(initialNotes);
  const [documents, setDocuments] =
    useState<NoteDocumentItem[]>(initialDocuments);

  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [filter, setFilter] = useState<NotesFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Quick Note Form
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<NoteStickyItem["category"]>("ide");
  const [noteColor, setNoteColor] = useState<AccentColor>("sunny");
  const [savingNote, setSavingNote] = useState(false);

  // Create Folder Form
  const [folderName, setFolderName] = useState("");
  const [folderColor, setFolderColor] = useState<AccentColor>("sky");
  const [creatingFolder, setCreatingFolder] = useState(false);

  // Upload PDF/Scan
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Feedback, Undo, Shredder & Preview
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [undoTarget, setUndoTarget] = useState<{
    id: string;
    wasArchived: boolean;
  } | null>(null);
  const [shredTarget, setShredTarget] = useState<NoteStickyItem | null>(null);
  const [previewDoc, setPreviewDoc] = useState<NoteDocumentItem | null>(null);

  function showToast(msg: string) {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 3600);
  }

  const breadcrumbs = useMemo(() => {
    const chain: NoteFolderItem[] = [];
    let cursor = currentFolderId;
    let guard = 0;
    while (cursor && guard < 10) {
      const found = folders.find((f) => f.id === cursor);
      if (!found) break;
      chain.unshift(found);
      cursor = found.parentId;
      guard++;
    }
    return chain;
  }, [folders, currentFolderId]);

  const visibleFolders = useMemo(() => {
    if (filter === "archived") return [];
    const q = searchQuery.trim().toLowerCase();
    return folders.filter((f) => {
      if (q) return f.name.toLowerCase().includes(q);
      return f.parentId === currentFolderId;
    });
  }, [folders, currentFolderId, searchQuery, filter]);

  const visibleNotes = useMemo(() => {
    if (filter === "files") return [];
    const q = searchQuery.trim().toLowerCase();
    const list = notes.filter((n) => {
      if (filter === "archived") {
        if (!n.isArchived) return false;
      } else {
        if (n.isArchived) return false;
      }
      if (q) return n.content.toLowerCase().includes(q);
      if (filter === "archived") return true;
      return n.folderId === currentFolderId;
    });
    return [...list].sort((a, b) => Number(b.isPinned) - Number(a.isPinned));
  }, [notes, currentFolderId, searchQuery, filter]);

  const visibleDocuments = useMemo(() => {
    if (filter === "notes" || filter === "archived") return [];
    const q = searchQuery.trim().toLowerCase();
    return documents.filter((d) => {
      if (q) return d.name.toLowerCase().includes(q);
      return d.folderId === currentFolderId;
    });
  }, [documents, currentFolderId, searchQuery, filter]);

  function getFolderItemCount(folderId: string): number {
    return (
      folders.filter((f) => f.parentId === folderId).length +
      notes.filter((n) => !n.isArchived && n.folderId === folderId).length +
      documents.filter((d) => d.folderId === folderId).length
    );
  }

  async function handleCreateFolder(e: React.FormEvent) {
    e.preventDefault();
    if (!folderName.trim()) return;
    setCreatingFolder(true);
    try {
      const res = await fetch("/api/vault/folders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: folderName,
          color: folderColor,
          parentId: currentFolderId,
        }),
      });
      const data = await res.json();
      if (res.ok && data.folder) {
        setFolders((prev) => [...prev, data.folder]);
        setFolderName("");
        showToast(`Folder "${data.folder.name}" dibuat 📁`);
      }
    } finally {
      setCreatingFolder(false);
    }
  }

  async function handleDeleteFolder(folderId: string) {
    await fetch(`/api/vault/folders/${folderId}`, { method: "DELETE" });
    setFolders((prev) =>
      prev
        .filter((f) => f.id !== folderId)
        .map((f) => (f.parentId === folderId ? { ...f, parentId: null } : f))
    );
    setNotes((prev) =>
      prev.map((n) => (n.folderId === folderId ? { ...n, folderId: null } : n))
    );
    setDocuments((prev) =>
      prev.map((d) => (d.folderId === folderId ? { ...d, folderId: null } : d))
    );
    if (currentFolderId === folderId) setCurrentFolderId(null);
    showToast("Folder dihapus (catatan & file tetap aman di Root).");
  }

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setSavingNote(true);
    try {
      const res = await fetch("/api/ideas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          category,
          color: noteColor,
          folderId: currentFolderId,
        }),
      });
      const data = await res.json();
      if (res.ok && data.idea) {
        setNotes((prev) => [data.idea, ...prev]);
        setContent("");
        if (filter === "archived" || filter === "files") setFilter("all");
        if (data.sparksAwarded > 0) {
          fireKindyConfetti("gentle");
          showToast(
            `Catatan tersimpan! Kamu dapat +${data.sparksAwarded} Sparks ✨`
          );
          router.refresh();
        } else {
          showToast("Catatan berhasil disimpan!");
        }
      }
    } finally {
      setSavingNote(false);
    }
  }

  async function handleTogglePin(item: NoteStickyItem) {
    const nextPinned = !item.isPinned;
    setNotes((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, isPinned: nextPinned } : n))
    );
    await fetch(`/api/ideas/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPinned: nextPinned }),
    });
  }

  async function handleToggleArchive(item: NoteStickyItem) {
    const nextArchived = !item.isArchived;
    setNotes((prev) =>
      prev.map((n) =>
        n.id === item.id ? { ...n, isArchived: nextArchived } : n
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
    setNotes((prev) =>
      prev.map((n) =>
        n.id === target.id ? { ...n, isArchived: target.wasArchived } : n
      )
    );
    await fetch(`/api/ideas/${target.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isArchived: target.wasArchived }),
    });
  }

  async function handleDeleteNote(id: string) {
    await fetch(`/api/ideas/${id}`, { method: "DELETE" });
    setNotes((prev) => prev.filter((n) => n.id !== id));
    showToast("Catatan dihapus permanen.");
  }

  async function handleConvert(
    item: NoteStickyItem,
    target: "diary" | "reminder"
  ) {
    const res = await fetch(`/api/ideas/${item.id}/convert`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target }),
    });
    const data = await res.json();
    if (res.ok) showToast(data.message);
  }

  async function handleFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    setUploadError(null);

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");
    const isImage = file.type.startsWith("image/");

    if (!isPdf && !isImage) {
      setUploadError("Format harus berupa PDF atau gambar (JPG, PNG, WEBP).");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError("Ukuran file maksimal 10 MB ya.");
      return;
    }

    setUploading(true);
    try {
      const signRes = await fetch("/api/cloudinary/sign", { method: "POST" });
      if (!signRes.ok) {
        throw new Error("Gagal meminta izin upload Cloudinary.");
      }
      const sign = await signRes.json();

      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", sign.apiKey);
      formData.append("timestamp", String(sign.timestamp));
      formData.append("signature", sign.signature);
      formData.append("folder", sign.folder);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${sign.cloudName}/auto/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      const cloudData = await uploadRes.json();
      if (!uploadRes.ok || !cloudData.secure_url) {
        throw new Error(
          cloudData.error?.message || "Upload ke Cloudinary gagal."
        );
      }

      const saveRes = await fetch("/api/vault/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: file.name,
          folderId: currentFolderId,
          fileType: isPdf ? "pdf" : "image",
          cloudinaryPublicId: cloudData.public_id,
          cloudinaryUrl: cloudData.secure_url,
          resourceType: cloudData.resource_type === "raw" ? "raw" : "image",
          format: cloudData.format || (isPdf ? "pdf" : "jpg"),
          bytes: cloudData.bytes ?? file.size,
        }),
      });
      const saved = await saveRes.json();
      if (saveRes.ok && saved.document) {
        setDocuments((prev) => [saved.document, ...prev]);
        showToast(`"${saved.document.name}" berhasil disimpan! 📄`);
      }
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Gagal mengunggah file."
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleDeleteDocument(docId: string) {
    await fetch(`/api/vault/documents/${docId}`, { method: "DELETE" });
    setDocuments((prev) => prev.filter((d) => d.id !== docId));
    if (previewDoc?.id === docId) setPreviewDoc(null);
    showToast("Dokumen dihapus.");
  }

  return (
    <div className="space-y-6">
      {/* Header + Upload CTA */}
      <AnimatedContent distance={14}>
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[2rem] border-2 border-stage-950/75 bg-white p-6 shadow-[5px_6px_0px_rgba(30,32,48,0.14)]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950/75 bg-sky px-3 py-1 font-mono text-[11px] font-black text-stage-950">
                <FileText className="h-3.5 w-3.5" />
                NOTES, FOLDER &amp; PDF
              </span>
              <span className="inline-flex items-center gap-1 rounded-xl border-2 border-stage-950/75 bg-sunny px-2.5 py-1 font-mono text-[10px] font-black text-stage-950">
                <Sparkles className="h-3 w-3" />
                +5 Sparks / hari
              </span>
            </div>
            <h1 className="mt-3 font-display text-2xl sm:text-3xl font-black text-stage-950">
              Catatan Cepat, Folder &amp; PDF Vault
            </h1>
            <p className="mt-1 text-sm font-semibold text-slate-600">
              Tuangkan ide spontan atau simpan file PDF &amp; hasil scan catatan kuliahmu di dalam satu lemari folder yang rapi.
            </p>
          </div>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf,image/*"
              onChange={handleFileSelected}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border-2 border-stage-950/75 bg-red-500 px-5 py-3 text-xs sm:text-sm font-black text-white shadow-[3px_4px_0px_rgba(30,32,48,0.15)] transition-all hover:-translate-y-0.5 hover:shadow-[4px_5px_0px_rgba(30,32,48,0.16)] disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <UploadCloud className="h-4 w-4" />
              )}
              <span>{uploading ? "Mengunggah..." : "Upload PDF / Scan"}</span>
            </button>
          </div>
        </div>
      </AnimatedContent>

      {uploadError && (
        <div className="rounded-2xl border-2 border-red-700 bg-red-50 px-4 py-3 text-xs font-bold text-red-800">
          {uploadError}
        </div>
      )}

      {toastMsg && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border-2 border-stage-950/75 bg-sunny px-4 py-3 text-xs sm:text-sm font-black text-stage-950 shadow-[4px_4px_0px_rgba(30,32,48,0.15)]"
        >
          {toastMsg}
        </motion.div>
      )}

      {/* Quick Sticky Note Capture Bar */}
      <form
        onSubmit={handleAddNote}
        className="rounded-[2rem] border-2 border-stage-950/75 bg-white p-5 shadow-[4px_5px_0px_rgba(30,32,48,0.14)] space-y-3"
      >
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs font-black uppercase text-stage-950">
            📝 Catatan Cepat{" "}
            {breadcrumbs.length > 0
              ? `di Folder "${breadcrumbs[breadcrumbs.length - 1].name}"`
              : "di Root"}
          </span>
        </div>

        <textarea
          rows={2}
          required
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Lagi kepikiran apa nih? Tulis cepat aja di sini..."
          className="w-full rounded-2xl border-2 border-stage-950/75 bg-warm-paper p-3.5 text-sm font-bold text-stage-950 placeholder:text-slate-400 focus:border-blue-600 focus:shadow-[3px_3px_0px_rgba(37,99,235,0.22)] focus:outline-none"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              Object.keys(CATEGORY_LABELS) as Array<NoteStickyItem["category"]>
            ).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  "cursor-pointer rounded-xl border-2 border-stage-950/75 px-3 py-1.5 text-xs font-black transition-all",
                  category === cat
                    ? "bg-blue-600 text-white shadow-[2px_2px_0px_rgba(30,32,48,0.15)]"
                    : "bg-white text-stage-950 hover:bg-surface-variant"
                )}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              {NOTE_COLORS.slice(0, 5).map((swatch) => (
                <button
                  key={swatch.value}
                  type="button"
                  aria-label={swatch.label}
                  onClick={() => setNoteColor(swatch.value)}
                  className={cn(
                    "h-6 w-6 cursor-pointer rounded-full border-2 border-stage-950/75 transition-transform",
                    swatch.bg,
                    noteColor === swatch.value ? "scale-120" : "opacity-75"
                  )}
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={savingNote || !content.trim()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-stage-950/75 bg-blue-600 px-5 py-2.5 text-xs font-black text-white shadow-[3px_3px_0px_rgba(30,32,48,0.15)] transition-all hover:-translate-y-0.5 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              <span>{savingNote ? "Menyimpan..." : "Simpan Catatan"}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Toolbar: Create Folder, Search & Filter */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <form
          onSubmit={handleCreateFolder}
          className="flex flex-wrap items-center gap-2.5 rounded-3xl border-2 border-stage-950/75 bg-white p-4 shadow-[4px_4px_0px_rgba(30,32,48,0.14)] lg:col-span-5"
        >
          <input
            type="text"
            required
            maxLength={120}
            value={folderName}
            onChange={(e) => setFolderName(e.target.value)}
            placeholder="Nama folder baru..."
            className="min-w-[140px] flex-1 rounded-xl border-2 border-stage-950/75 bg-white px-3.5 py-2 text-xs sm:text-sm font-bold focus:border-blue-600 focus:outline-none"
          />
          <div className="flex items-center gap-1">
            {NOTE_COLORS.map((swatch) => (
              <button
                key={swatch.value}
                type="button"
                aria-label={swatch.label}
                onClick={() => setFolderColor(swatch.value)}
                className={cn(
                  "h-5 w-5 cursor-pointer rounded-full border-2 border-stage-950/75 transition-transform",
                  swatch.bg,
                  folderColor === swatch.value ? "scale-120" : "opacity-75"
                )}
              />
            ))}
          </div>
          <button
            type="submit"
            disabled={creatingFolder || !folderName.trim()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-stage-950/75 bg-sunny px-3.5 py-2 text-xs font-black text-stage-950 shadow-[2px_2px_0px_rgba(30,32,48,0.14)] disabled:opacity-50"
          >
            <FolderPlus className="h-4 w-4" />
            <span>Buat Folder</span>
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-3xl border-2 border-stage-950/75 bg-white p-4 shadow-[4px_4px_0px_rgba(30,32,48,0.14)] lg:col-span-7">
          <div className="relative min-w-[160px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari folder, catatan, atau PDF..."
              className="w-full rounded-xl border-2 border-stage-950/75 bg-surface-variant py-2 pl-9 pr-3 text-xs sm:text-sm font-bold focus:bg-white focus:outline-none"
            />
          </div>

          <RubberSegment
            layoutId="notes-filter-segment"
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: "Semua" },
              { value: "notes", label: "Catatan" },
              { value: "files", label: "PDF & Scan" },
              { value: "archived", label: "Arsip" },
            ]}
          />
        </div>
      </div>

      {/* Breadcrumbs */}
      <div className="flex flex-wrap items-center gap-1.5 text-xs font-black">
        <button
          type="button"
          onClick={() => setCurrentFolderId(null)}
          className={cn(
            "inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-stage-950/75 px-3 py-1.5",
            currentFolderId === null
              ? "bg-blue-600 text-white shadow-[2px_2px_0px_rgba(30,32,48,0.15)]"
              : "bg-white text-stage-950 hover:bg-sunny-soft"
          )}
        >
          <Home className="h-3.5 w-3.5" />
          <span>Semua Folder</span>
        </button>

        {breadcrumbs.map((crumb) => (
          <div key={crumb.id} className="flex items-center gap-1.5">
            <ChevronRight className="h-4 w-4 text-slate-500" />
            <button
              type="button"
              onClick={() => setCurrentFolderId(crumb.id)}
              className={cn(
                "cursor-pointer rounded-xl border-2 border-stage-950/75 px-3 py-1.5",
                currentFolderId === crumb.id
                  ? "bg-blue-600 text-white shadow-[2px_2px_0px_rgba(30,32,48,0.15)]"
                  : "bg-white text-stage-950 hover:bg-sunny-soft"
              )}
            >
              {crumb.name}
            </button>
          </div>
        ))}
      </div>

      {/* Folders Grid */}
      {visibleFolders.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-mono text-xs font-black uppercase tracking-wider text-slate-500">
            Folder ({visibleFolders.length})
          </h2>
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {visibleFolders.map((folder) => (
              <div key={folder.id} className="space-y-2">
                <Folder
                  name={folder.name}
                  color={folder.color}
                  itemCount={getFolderItemCount(folder.id)}
                  onOpen={() => {
                    setSearchQuery("");
                    setCurrentFolderId(folder.id);
                  }}
                />
                <div className="flex justify-end">
                  <HoldButton
                    label="Hapus Folder"
                    holdingLabel="Tahan..."
                    onConfirm={() => handleDeleteFolder(folder.id)}
                    className="px-2.5 py-1 text-[10px]"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Sticky Notes List */}
      {filter !== "files" && (
        <section className="space-y-3">
          <h2 className="font-mono text-xs font-black uppercase tracking-wider text-slate-500">
            Catatan Cepat ({visibleNotes.length})
          </h2>
          <InteractiveList
            items={visibleNotes}
            keyExtractor={(item) => item.id}
            emptyState={
              <div className="rounded-3xl border-2 border-dashed border-stage-950/25 bg-white p-8 text-center">
                <p className="font-display text-base font-black text-stage-950">
                  {filter === "archived"
                    ? "Arsip catatan masih kosong."
                    : "Belum ada catatan cepat di folder ini ✨"}
                </p>
              </div>
            }
            renderItem={(item) => {
              const surface =
                ACCENT_SURFACE[item.color] ?? ACCENT_SURFACE.sunny;
              return (
                <SwipeRow
                  isArchived={item.isArchived}
                  onSwipeAction={() => void handleToggleArchive(item)}
                >
                  <div
                    className={cn(
                      "rounded-2xl border-2 border-stage-950/75 p-5 shadow-[4px_4px_0px_rgba(30,32,48,0.14)]",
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
                          className="cursor-pointer rounded-xl border-2 border-stage-950/75 bg-white p-1.5 text-stage-950 hover:bg-surface-variant"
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
                          onConfirm={() => handleDeleteNote(item.id)}
                        />
                      </div>
                    </div>
                  </div>
                </SwipeRow>
              );
            }}
          />
        </section>
      )}

      {/* PDFs & Scans Grid */}
      {filter !== "notes" && filter !== "archived" && (
        <section className="space-y-3">
          <h2 className="font-mono text-xs font-black uppercase tracking-wider text-slate-500">
            Dokumen PDF &amp; Foto Scan ({visibleDocuments.length})
          </h2>

          {visibleDocuments.length === 0 ? (
            <div className="rounded-3xl border-2 border-dashed border-stage-950/25 bg-white p-8 text-center">
              <p className="font-display text-base font-black text-stage-950">
                Belum ada file PDF atau scan di folder ini 📁
              </p>
              <p className="mt-1 text-xs font-semibold text-slate-500">
                Klik tombol merah &ldquo;Upload PDF / Scan&rdquo; di atas untuk menyimpan dokumenmu.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleDocuments.map((doc) => (
                <div
                  key={doc.id}
                  className="flex flex-col justify-between rounded-3xl border-2 border-stage-950/75 bg-white p-4 shadow-[4px_4px_0px_rgba(30,32,48,0.14)]"
                >
                  <div>
                    <div className="relative flex h-40 w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-stage-950/75 bg-surface-variant">
                      {doc.fileType === "image" ? (
                        <Image
                          src={doc.cloudinaryUrl}
                          alt={doc.name}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex flex-col items-center gap-2 text-center">
                          <span className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-stage-950/75 bg-red-500 text-white shadow-[2px_3px_0px_rgba(30,32,48,0.15)]">
                            <FileText className="h-7 w-7" />
                          </span>
                          <span className="rounded-lg border border-stage-950/75 bg-white px-2 py-0.5 font-mono text-[10px] font-black">
                            PDF DOCUMENT
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="mt-3 flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-sm font-black text-stage-950">
                          {doc.name}
                        </h3>
                        <p className="mt-0.5 font-mono text-[10px] font-bold text-slate-500">
                          {doc.format.toUpperCase()} • {formatBytes(doc.bytes)}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-lg border border-stage-950/75 bg-sky-soft px-2 py-0.5 text-[10px] font-black">
                        {doc.fileType === "pdf" ? (
                          <FileText className="inline h-3 w-3" />
                        ) : (
                          <ImageIcon className="inline h-3 w-3" />
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t-2 border-dashed border-stage-950/15 pt-3">
                    <button
                      type="button"
                      onClick={() => setPreviewDoc(doc)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-stage-950/75 bg-mint px-3 py-1.5 text-xs font-black text-stage-950 hover:bg-sunny"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Preview</span>
                    </button>

                    <HoldButton
                      label="Hapus"
                      holdingLabel="Tahan..."
                      onConfirm={() => handleDeleteDocument(doc.id)}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Undo Archive Toast */}
      <AnimatePresence>
        {undoTarget && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-24 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-2xl border-2 border-stage-950/75 bg-stage-950 px-4 py-2.5 text-xs font-bold text-white shadow-[5px_5px_0px_rgba(37,99,235,0.25)]"
          >
            <span>
              {undoTarget.wasArchived
                ? "Catatan dipulihkan"
                : "Catatan diarsipkan"}
            </span>
            <FuseButton
              durationMs={5000}
              onUndo={() => void handleUndoArchive()}
              onExpire={() => setUndoTarget(null)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Shredder Modal */}
      <ShredderModal
        open={Boolean(shredTarget)}
        previewText={shredTarget?.content ?? ""}
        onClose={() => setShredTarget(null)}
        onShredComplete={async () => {
          if (shredTarget) {
            await handleDeleteNote(shredTarget.id);
          }
        }}
      />

      {/* Document Preview Modal */}
      <AnimatePresence>
        {previewDoc && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-stage-950/70 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              className="relative flex h-[85vh] w-full max-w-4xl flex-col rounded-[2rem] border-2 border-stage-950/75 bg-white p-5 shadow-[5px_6px_0px_rgba(30,32,48,0.14)]"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate font-display text-lg font-black text-stage-950">
                    {previewDoc.name}
                  </h3>
                  <p className="font-mono text-[10px] font-bold text-slate-500">
                    {previewDoc.format.toUpperCase()} •{" "}
                    {formatBytes(previewDoc.bytes)}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <a
                    href={previewDoc.cloudinaryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950/75 bg-sunny px-3 py-1.5 text-xs font-black text-stage-950"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Buka Tab Baru</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setPreviewDoc(null)}
                    aria-label="Tutup preview"
                    className="cursor-pointer rounded-xl border-2 border-stage-950/75 bg-white p-1.5 hover:bg-red-500 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="relative flex-1 overflow-hidden rounded-2xl border-2 border-stage-950/75 bg-surface-variant">
                {previewDoc.fileType === "image" ? (
                  <Image
                    src={previewDoc.cloudinaryUrl}
                    alt={previewDoc.name}
                    fill
                    sizes="90vw"
                    className="object-contain p-2"
                  />
                ) : (
                  <iframe
                    src={previewDoc.cloudinaryUrl}
                    title={previewDoc.name}
                    className="h-full w-full"
                  />
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
