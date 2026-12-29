"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Calendar,
  Check,
  Clock,
  Edit3,
  Loader2,
  Plus,
  SquareCheck,
  Timer,
  Trash2,
  X,
} from "lucide-react";
import { MoodPeekMonster } from "@/components/mascot/MoodPeekMonster";
import type { TaskPriority, TaskStatus } from "@/db/schema";
import { cn } from "@/lib/utils";

export interface TaskDto {
  id: string;
  title: string;
  description: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string | null;
  dueTime: string | null;
  completedAt: string | null;
  createdAt: string;
}

type TaskFilter = "today" | "upcoming" | "done" | "all";

const PRIORITY_META: Record<
  TaskPriority,
  { label: string; bgVar: string; fgVar: string }
> = {
  low: {
    label: "Santai",
    bgVar: "var(--mood-calm-bg)",
    fgVar: "var(--mood-calm-fg)",
  },
  medium: {
    label: "Sedang",
    bgVar: "var(--mood-happy-bg)",
    fgVar: "var(--mood-happy-fg)",
  },
  high: {
    label: "Penting",
    bgVar: "var(--mood-energized-bg)",
    fgVar: "var(--mood-energized-fg)",
  },
};

export function TaskWorkspace({
  initialTasks,
  todayLocal,
}: {
  initialTasks: TaskDto[];
  todayLocal: string;
}) {
  const [items, setItems] = useState<TaskDto[]>(initialTasks);
  const [filter, setFilter] = useState<TaskFilter>("today");

  // Create/Edit form state
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [dueDate, setDueDate] = useState(todayLocal);
  const [dueTime, setDueTime] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Affirmation toast from Kindy when finishing a task
  const [affirmationToast, setAffirmationToast] = useState<{
    message: string;
    celebrate: boolean;
  } | null>(null);

  const filteredTasks = useMemo(() => {
    return items.filter((t) => {
      if (filter === "done") return t.status === "done";
      if (filter === "today") {
        return (
          t.status === "todo" && (t.dueDate === todayLocal || t.dueDate === null)
        );
      }
      if (filter === "upcoming") {
        return t.status === "todo" && t.dueDate !== null && t.dueDate > todayLocal;
      }
      return true;
    });
  }, [items, filter, todayLocal]);

  const counts = useMemo(() => {
    const today = items.filter(
      (t) => t.status === "todo" && (t.dueDate === todayLocal || t.dueDate === null)
    ).length;
    const upcoming = items.filter(
      (t) => t.status === "todo" && t.dueDate !== null && t.dueDate > todayLocal
    ).length;
    const done = items.filter((t) => t.status === "done").length;
    return { today, upcoming, done, all: items.length };
  }, [items, todayLocal]);

  function openNewForm() {
    setEditingId(null);
    setTitle("");
    setDescription("");
    setPriority("medium");
    setDueDate(todayLocal);
    setDueTime("");
    setError(null);
    setFormOpen(true);
  }

  function openEditForm(task: TaskDto) {
    setEditingId(task.id);
    setTitle(task.title);
    setDescription(task.description ?? "");
    setPriority(task.priority);
    setDueDate(task.dueDate ?? "");
    setDueTime(task.dueTime ? task.dueTime.slice(0, 5) : "");
    setError(null);
    setFormOpen(true);
  }

  async function handleSaveForm(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || saving) return;
    setSaving(true);
    setError(null);

    try {
      const payload = {
        title: title.trim(),
        description: description.trim() || null,
        priority,
        dueDate: dueDate || null,
        dueTime: dueTime || null,
      };

      const res = await fetch(
        editingId ? `/api/tasks/${editingId}` : "/api/tasks",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Gagal menyimpan tugas.");
        return;
      }

      const saved: TaskDto = data.task;
      setItems((prev) =>
        editingId
          ? prev.map((t) => (t.id === saved.id ? saved : t))
          : [saved, ...prev]
      );
      setFormOpen(false);
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleDone(task: TaskDto) {
    const nextStatus: TaskStatus = task.status === "done" ? "todo" : "done";
    setItems((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t))
    );

    const res = await fetch(`/api/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    const data = await res.json();
    if (res.ok && data.task) {
      setItems((prev) =>
        prev.map((t) => (t.id === task.id ? data.task : t))
      );
      if (data.affirmation?.message) {
        setAffirmationToast({
          message: data.affirmation.message,
          celebrate: Boolean(data.allDoneToday),
        });
      }
    }
  }

  async function handleDelete(id: string) {
    const prev = items;
    setItems((curr) => curr.filter((t) => t.id !== id));
    const res = await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    if (!res.ok) {
      setItems(prev);
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-[family-name:var(--font-fredoka)] text-2xl font-bold tracking-tight text-[#0F2033] sm:text-3xl">
            Task
          </h1>
          <p className="mt-1 text-sm text-[#3C5269]">
            Langkah kecil hari ini, otomatis masuk ke kalender jika diberi tanggal.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewForm}
          className="kindy-pill-btn inline-flex cursor-pointer items-center gap-2 bg-[#0F2033] px-5 py-2.5 text-xs font-bold text-[#FEE88C]"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah Task</span>
        </button>
      </header>

      {/* Kindy Affirmation Toast */}
      <AnimatePresence>
        {affirmationToast && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-center justify-between gap-3 rounded-[24px] border-2 border-[#0F2033] bg-[#C6E8D6] px-4 py-3 text-[#0F2033] shadow-[0_4px_0_#0F2033]"
          >
            <div className="flex items-center gap-3">
              <MoodPeekMonster
                mood={affirmationToast.celebrate ? "happy" : "calm"}
                cheering={affirmationToast.celebrate}
                waving={!affirmationToast.celebrate}
                outlined
                size={64}
              />
              <p className="text-xs font-bold sm:text-sm">
                “{affirmationToast.message}”
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAffirmationToast(null)}
              aria-label="Tutup pesan"
              className="bento-interactive cursor-pointer rounded-full bg-[#F8FAFC] p-1.5 text-[#0F2033]"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: "today", label: "Hari Ini", count: counts.today },
            { id: "upcoming", label: "Mendatang", count: counts.upcoming },
            { id: "done", label: "Selesai", count: counts.done },
            { id: "all", label: "Semua", count: counts.all },
          ] as const
        ).map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#0F2033] px-4 py-2 text-xs font-bold transition-all",
                active
                  ? "bg-[#FEE88C] text-[#0F2033] shadow-[0_3px_0_#0F2033]"
                  : "bg-[#F8FAFC] text-[#3C5269] hover:text-[#0F2033]"
              )}
            >
              <span>{tab.label}</span>
              <span className="rounded-full bg-[#FBF7F0] px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-[#0F2033]">
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Add / Edit Inline Drawer */}
      <AnimatePresence>
        {formOpen && (
          <motion.form
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            onSubmit={handleSaveForm}
            className="space-y-4 rounded-[28px] border-2 border-[#0F2033] bg-[#F8FAFC] p-5 shadow-[0_5px_0_#0F2033]"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-fredoka)] text-base font-bold text-[#0F2033]">
                {editingId ? "Edit Task" : "Task Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                aria-label="Tutup form"
                className="bento-interactive cursor-pointer rounded-full p-1.5 text-[#0F2033]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {error && (
              <p className="text-xs font-bold text-[#942929]">{error}</p>
            )}

            <div className="space-y-3">
              <input
                type="text"
                required
                maxLength={160}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Apa yang mau dikerjain? Contoh: Rangkum bab 3 biologi"
                className="w-full rounded-2xl border-2 border-[#0F2033] bg-[#FBF7F0] px-4 py-2.5 text-sm font-bold text-[#0F2033] focus:border-[#006BA0] focus:outline-none"
              />

              <textarea
                rows={2}
                maxLength={2000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Catatan tambahan singkat (opsional)"
                className="w-full rounded-2xl border-2 border-[#0F2033] bg-[#FBF7F0] px-4 py-2.5 text-xs font-medium text-[#0F2033] focus:border-[#006BA0] focus:outline-none sm:text-sm"
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#3C5269]">
                    Prioritas
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TaskPriority)}
                    className="w-full rounded-2xl border-2 border-[#0F2033] bg-[#FBF7F0] px-3 py-2 text-xs font-bold text-[#0F2033]"
                  >
                    <option value="low">Santai</option>
                    <option value="medium">Sedang</option>
                    <option value="high">Penting</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#3C5269]">
                    Tanggal Deadline (opsional)
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full rounded-2xl border-2 border-[#0F2033] bg-[#FBF7F0] px-3 py-2 font-mono text-xs font-bold text-[#0F2033]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#3C5269]">
                    Jam Pengingat (opsional)
                  </label>
                  <input
                    type="time"
                    value={dueTime}
                    onChange={(e) => setDueTime(e.target.value)}
                    className="w-full rounded-2xl border-2 border-[#0F2033] bg-[#FBF7F0] px-3 py-2 font-mono text-xs font-bold text-[#0F2033]"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="bento-interactive cursor-pointer rounded-full bg-[#FBF7F0] px-4 py-2 text-xs font-bold text-[#3C5269]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="kindy-pill-btn inline-flex cursor-pointer items-center gap-1.5 bg-[#0F2033] px-5 py-2 text-xs font-bold text-[#FEE88C]"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{editingId ? "Simpan Perubahan" : "Simpan Task"}</span>
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Task List */}
      {filteredTasks.length === 0 ? (
        <div className="flex flex-col items-center rounded-[28px] border-2 border-[#0F2033] bg-[#C6E8F8] p-8 text-center shadow-[0_5px_0_#0F2033]">
          <MoodPeekMonster waving outlined size={132} waveArcColor="#006BA0" />
          <h2 className="mt-3 font-[family-name:var(--font-fredoka)] text-base font-bold text-[#0F2033]">
            {filter === "done"
              ? "Belum ada tugas yang selesai di tab ini"
              : "Daftar tugas di tab ini masih lega"}
          </h2>
          <p className="mt-1 max-w-sm text-xs font-medium text-[#0F2033]/80">
            {filter === "done"
              ? "Centang salah satu tugas kalau udah beres—nggak usah buru-buru."
              : "Kalau ada satu hal kecil yang mau diberesin, tambah aja pelan-pelan."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTasks.map((task) => {
            const prio = PRIORITY_META[task.priority];
            const isDone = task.status === "done";
            return (
              <div
                key={task.id}
                className={cn(
                  "flex flex-col justify-between gap-3 rounded-[24px] border-2 border-[#0F2033] bg-[#F8FAFC] p-4 shadow-[0_4px_0_#0F2033] transition-opacity sm:flex-row sm:items-center",
                  isDone && "bg-[#E4ECF4] opacity-80"
                )}
              >
                <div className="flex min-w-0 items-start gap-3">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={isDone}
                    aria-label={`Tandai ${task.title} selesai`}
                    onClick={() => void handleToggleDone(task)}
                    className={cn(
                      "mt-0.5 flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#0F2033] transition-colors",
                      isDone
                        ? "bg-[#0F2033] text-[#FEE88C]"
                        : "bg-[#FBF7F0] hover:bg-[#FEE88C]"
                    )}
                  >
                    {isDone && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                  </button>

                  <div className="min-w-0 space-y-1">
                    <p
                      className={cn(
                        "text-sm font-bold text-[#0F2033]",
                        isDone && "line-through text-[#3C5269]"
                      )}
                    >
                      {task.title}
                    </p>
                    {task.description && (
                      <p className="text-xs text-[#3C5269]">
                        {task.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px]">
                      <span
                        style={{
                          backgroundColor: prio.bgVar,
                          color: prio.fgVar,
                        }}
                        className="inline-flex items-center gap-1 rounded-full border border-[#0F2033] px-2.5 py-0.5 font-bold"
                      >
                        <SquareCheck className="h-3 w-3" />
                        <span>{prio.label}</span>
                      </span>

                      {task.dueDate && (
                        <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#3C5269] tabular-nums">
                          <Calendar className="h-3 w-3" />
                          <span>{task.dueDate}</span>
                        </span>
                      )}

                      {task.dueTime && (
                        <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#3C5269] tabular-nums">
                          <Clock className="h-3 w-3" />
                          <span>{task.dueTime.slice(0, 5)}</span>
                        </span>
                      )}

                      {task.dueDate &&
                        task.dueDate < todayLocal &&
                        !isDone && (
                          <span className="rounded-full border border-[#0F2033] bg-[#FEE88C] px-2.5 py-0.5 font-bold text-[#0F2033]">
                            Masih bisa dilanjut pelan-pelan
                          </span>
                        )}
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="flex shrink-0 items-center justify-end gap-2">
                  {!isDone && (
                    <Link
                      href={`/focus?taskId=${task.id}`}
                      className="bento-interactive inline-flex items-center gap-1.5 rounded-full bg-[#C6E8F8] px-3.5 py-1.5 text-xs font-bold text-[#0F2033]"
                    >
                      <Timer className="h-3.5 w-3.5 text-[#006BA0]" />
                      <span>Fokus</span>
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => openEditForm(task)}
                    aria-label={`Edit ${task.title}`}
                    className="bento-interactive inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#FBF7F0] text-[#0F2033]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleDelete(task.id)}
                    aria-label={`Hapus ${task.title}`}
                    className="bento-interactive inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#F6C6C6] text-[#942929]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
