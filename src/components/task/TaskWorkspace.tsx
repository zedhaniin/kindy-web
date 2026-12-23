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
import { Mascot } from "@/components/mascot/Mascot";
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
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
            Task
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Langkah kecil hari ini, otomatis masuk ke kalendermu jika diberi tanggal.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewForm}
          className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-[var(--border-ui)] bg-[#0F2033] px-4 py-2.5 text-xs font-semibold text-[#F8FAFC] shadow-[var(--shadow-neu-up)] transition-transform hover:-translate-y-0.5 dark:bg-[#64B8E8] dark:text-[#0F2033]"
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
            className="bento-card flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-ui)] bg-[var(--mood-calm-bg)] px-4 py-3 text-[var(--mood-calm-fg)]"
          >
            <div className="flex items-center gap-3">
              <Mascot
                pose={affirmationToast.celebrate ? "celebrate" : "wave"}
                size={52}
              />
              <p className="text-xs font-semibold sm:text-sm">
                “{affirmationToast.message}”
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAffirmationToast(null)}
              aria-label="Tutup pesan"
              className="cursor-pointer rounded-lg p-1 hover:bg-bg-surface/40"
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
                "inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all",
                active
                  ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                  : "border-[var(--border-ui)] bg-bg-surface text-text-secondary hover:text-text-primary"
              )}
            >
              <span>{tab.label}</span>
              <span className="font-mono text-[11px] tabular-nums opacity-85">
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
            className="bento-card space-y-4 rounded-3xl border border-[var(--border-ui)] p-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-text-primary">
                {editingId ? "Edit Task" : "Task Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="cursor-pointer rounded-xl p-1 text-text-secondary hover:bg-bg-sunken"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {error && (
              <p className="text-xs font-medium text-[var(--semantic-expense)]">
                {error}
              </p>
            )}

            <div className="space-y-3">
              <input
                type="text"
                required
                maxLength={160}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Apa yang mau dikerjain? Contoh: Rangkum bab 3 biologi"
                className="w-full rounded-2xl border border-[var(--border-ui)] bg-bg-surface px-4 py-2.5 text-sm text-text-primary focus:border-[var(--brand-primary)] focus:outline-none"
              />

              <textarea
                rows={2}
                maxLength={2000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Catatan tambahan singkat (opsional)"
                className="w-full rounded-2xl border border-[var(--border-ui)] bg-bg-surface px-4 py-2.5 text-xs text-text-primary focus:border-[var(--brand-primary)] focus:outline-none sm:text-sm"
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-text-secondary">
                    Prioritas
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TaskPriority)}
                    className="w-full rounded-2xl border border-[var(--border-ui)] bg-bg-surface px-3 py-2 text-xs font-semibold text-text-primary"
                  >
                    <option value="low">Santai</option>
                    <option value="medium">Sedang</option>
                    <option value="high">Penting</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-text-secondary">
                    Tanggal Deadline (opsional)
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full rounded-2xl border border-[var(--border-ui)] bg-bg-surface px-3 py-2 font-mono text-xs text-text-primary"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-text-secondary">
                    Jam (opsional)
                  </label>
                  <input
                    type="time"
                    value={dueTime}
                    onChange={(e) => setDueTime(e.target.value)}
                    className="w-full rounded-2xl border border-[var(--border-ui)] bg-bg-surface px-3 py-2 font-mono text-xs text-text-primary"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="bento-interactive cursor-pointer rounded-2xl px-4 py-2 text-xs font-semibold text-text-secondary"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-[var(--border-ui)] bg-[#0F2033] px-5 py-2 text-xs font-semibold text-[#F8FAFC] dark:bg-[#64B8E8] dark:text-[#0F2033]"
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
        <div className="bento-card flex flex-col items-center rounded-3xl p-8 text-center">
          <Mascot pose="wave" size={110} float />
          <h2 className="mt-3 text-base font-bold text-text-primary">
            {filter === "done"
              ? "Belum ada tugas yang selesai di tab ini"
              : "Daftar tugas di tab ini masih lega"}
          </h2>
          <p className="mt-1 max-w-sm text-xs text-text-secondary">
            {filter === "done"
              ? "Centang salah satu tugas kalau sudah selesai—nggak usah buru-buru."
              : "Kalau ada satu hal kecil yang ingin kamu selesaikan, tambah aja pelan-pelan."}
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
                  "bento-card flex flex-col justify-between gap-3 rounded-3xl p-4 sm:flex-row sm:items-center",
                  isDone && "opacity-75"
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
                      "mt-0.5 flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-lg border transition-colors",
                      isDone
                        ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                        : "border-[var(--border-ui)] bg-bg-surface hover:bg-bg-sunken"
                    )}
                  >
                    {isDone && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                  </button>

                  <div className="min-w-0 space-y-1">
                    <p
                      className={cn(
                        "text-sm font-semibold text-text-primary",
                        isDone && "line-through text-text-secondary"
                      )}
                    >
                      {task.title}
                    </p>
                    {task.description && (
                      <p className="text-xs text-text-secondary">
                        {task.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px]">
                      <span
                        style={{
                          backgroundColor: prio.bgVar,
                          color: prio.fgVar,
                        }}
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--border-soft)] px-2.5 py-0.5 font-semibold"
                      >
                        <SquareCheck className="h-3 w-3" />
                        <span>{prio.label}</span>
                      </span>

                      {task.dueDate && (
                        <span className="inline-flex items-center gap-1 font-mono text-text-secondary tabular-nums">
                          <Calendar className="h-3 w-3" />
                          <span>{task.dueDate}</span>
                        </span>
                      )}

                      {task.dueTime && (
                        <span className="inline-flex items-center gap-1 font-mono text-text-secondary tabular-nums">
                          <Clock className="h-3 w-3" />
                          <span>{task.dueTime.slice(0, 5)}</span>
                        </span>
                      )}

                      {task.dueDate &&
                        task.dueDate < todayLocal &&
                        !isDone && (
                          <span className="rounded-full border border-[var(--border-soft)] bg-[var(--mood-happy-bg)] px-2.5 py-0.5 font-medium text-[var(--mood-happy-fg)]">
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
                      className="bento-interactive inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-text-primary"
                    >
                      <Timer className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
                      <span>Fokus</span>
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => openEditForm(task)}
                    aria-label={`Edit ${task.title}`}
                    className="bento-interactive inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-text-secondary hover:text-text-primary"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleDelete(task.id)}
                    aria-label={`Hapus ${task.title}`}
                    className="bento-interactive inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-[var(--semantic-expense)]"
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
