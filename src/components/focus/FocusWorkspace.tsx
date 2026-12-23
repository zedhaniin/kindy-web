"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  CheckCircle2,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { Mascot } from "@/components/mascot/Mascot";
import { cn } from "@/lib/utils";

export interface FocusCategoryDto {
  id: string;
  userId: string | null;
  name: string;
  iconName: string;
  colorToken: string;
}

export interface FocusTaskOption {
  id: string;
  title: string;
}

export interface FocusSessionDto {
  id: string;
  categoryId: string | null;
  taskId: string | null;
  durationMinutes: number;
  breakMinutes: number;
  startedAt: string;
  status: "completed" | "cancelled";
  localDate: string;
}

const PRESET_DURATIONS = [5, 10, 15, 25, 30, 45, 60] as const;
const ACTIVE_TIMER_KEY = "kindy_focus_active_timer_v1";

interface PersistedTimerState {
  phase: "running" | "paused";
  durationMinutes: number;
  breakMinutes: number;
  categoryId: string | null;
  taskId: string | null;
  startedAtMs: number;
  endAtMs: number;
  pausedRemainingMs: number;
}

function formatClock(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function FocusWorkspace({
  initialCategories,
  todoTasks,
  initialSessions,
  preselectedTaskId,
}: {
  initialCategories: FocusCategoryDto[];
  todoTasks: FocusTaskOption[];
  initialSessions: FocusSessionDto[];
  preselectedTaskId?: string | null;
}) {
  const [categories, setCategories] =
    useState<FocusCategoryDto[]>(initialCategories);
  const [sessions, setSessions] = useState<FocusSessionDto[]>(initialSessions);

  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    initialCategories[0]?.id ?? null
  );
  const [selectedTaskId, setSelectedTaskId] = useState<string>(
    preselectedTaskId && todoTasks.some((t) => t.id === preselectedTaskId)
      ? preselectedTaskId
      : ""
  );
  const [durationMinutes, setDurationMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);

  const [timerPhase, setTimerPhase] = useState<"idle" | "running" | "paused">(
    "idle"
  );
  const [startedAtMs, setStartedAtMs] = useState<number | null>(null);
  const [endAtMs, setEndAtMs] = useState<number | null>(null);
  const [remainingMs, setRemainingMs] = useState(25 * 60 * 1000);

  const [newCatName, setNewCatName] = useState("");
  const [addingCat, setAddingCat] = useState(false);

  const [celebrationMsg, setCelebrationMsg] = useState<string | null>(null);

  // Hydrate timer from sessionStorage on mount (deferred callback avoids sync setState-in-effect)
  useEffect(() => {
    const hydrateTimer = setTimeout(() => {
      try {
        const raw = window.sessionStorage.getItem(ACTIVE_TIMER_KEY);
        if (!raw) return;
        const saved = JSON.parse(raw) as PersistedTimerState;
        if (saved.categoryId) setSelectedCategoryId(saved.categoryId);
        if (saved.taskId) setSelectedTaskId(saved.taskId);
        setDurationMinutes(saved.durationMinutes);
        setBreakMinutes(saved.breakMinutes);
        setStartedAtMs(saved.startedAtMs);

        if (saved.phase === "running") {
          const left = Math.max(0, saved.endAtMs - Date.now());
          setEndAtMs(saved.endAtMs);
          setRemainingMs(left);
          setTimerPhase("running");
        } else {
          setRemainingMs(saved.pausedRemainingMs);
          setTimerPhase("paused");
        }
      } catch {
        // Ignore storage errors
      }
    }, 0);
    return () => clearTimeout(hydrateTimer);
  }, []);

  async function finalizeSession(
    status: "completed" | "cancelled",
    customMinutes?: number
  ) {
    const startMs = startedAtMs ?? Date.now() - durationMinutes * 60 * 1000;
    const nowMs = Date.now();
    const mins = customMinutes ?? durationMinutes;

    try {
      window.sessionStorage.removeItem(ACTIVE_TIMER_KEY);
    } catch {
      // Ignore
    }

    setTimerPhase("idle");
    setStartedAtMs(null);
    setEndAtMs(null);
    setRemainingMs(durationMinutes * 60 * 1000);

    const res = await fetch("/api/focus/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        categoryId: selectedCategoryId,
        taskId: selectedTaskId || null,
        durationMinutes: Math.max(1, mins),
        breakMinutes,
        startedAtMs: startMs,
        endedAtMs: nowMs,
        status,
      }),
    });

    const data = await res.json();
    if (res.ok && data.session) {
      setSessions((prev) => [data.session, ...prev]);
      if (status === "completed") {
        setCelebrationMsg(
          data.affirmation?.message ??
            "Sesi fokus selesai! Istirahat sebentar dan minum air ya."
        );
      }
    }
  }

  // Timestamp-based tick loop (accurate even if browser throttles/minimizes tab!)
  useEffect(() => {
    if (timerPhase !== "running" || endAtMs === null) return;

    const tick = () => {
      const left = Math.max(0, endAtMs - Date.now());
      setRemainingMs(left);
      if (left <= 0) {
        void finalizeSession("completed", durationMinutes);
      }
    };

    tick();
    const interval = setInterval(tick, 250);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timerPhase, endAtMs, durationMinutes]);

  function persistState(state: PersistedTimerState | null) {
    try {
      if (!state) {
        window.sessionStorage.removeItem(ACTIVE_TIMER_KEY);
      } else {
        window.sessionStorage.setItem(ACTIVE_TIMER_KEY, JSON.stringify(state));
      }
    } catch {
      // Ignore
    }
  }

  function handleStart() {
    setCelebrationMsg(null);
    const now = Date.now();
    const startMs = timerPhase === "paused" && startedAtMs ? startedAtMs : now;
    const msToRun =
      timerPhase === "paused" ? remainingMs : durationMinutes * 60 * 1000;
    const targetEnd = now + msToRun;

    setStartedAtMs(startMs);
    setEndAtMs(targetEnd);
    setRemainingMs(msToRun);
    setTimerPhase("running");

    persistState({
      phase: "running",
      durationMinutes,
      breakMinutes,
      categoryId: selectedCategoryId,
      taskId: selectedTaskId || null,
      startedAtMs: startMs,
      endAtMs: targetEnd,
      pausedRemainingMs: msToRun,
    });
  }

  function handlePause() {
    if (timerPhase !== "running" || endAtMs === null) return;
    const left = Math.max(0, endAtMs - Date.now());
    setRemainingMs(left);
    setEndAtMs(null);
    setTimerPhase("paused");

    persistState({
      phase: "paused",
      durationMinutes,
      breakMinutes,
      categoryId: selectedCategoryId,
      taskId: selectedTaskId || null,
      startedAtMs: startedAtMs ?? Date.now(),
      endAtMs: Date.now() + left,
      pausedRemainingMs: left,
    });
  }

  function handleReset() {
    persistState(null);
    setTimerPhase("idle");
    setStartedAtMs(null);
    setEndAtMs(null);
    setRemainingMs(durationMinutes * 60 * 1000);
  }

  function handleEarlyComplete() {
    const totalMs = durationMinutes * 60 * 1000;
    const currentLeft =
      timerPhase === "running" && endAtMs !== null
        ? Math.max(0, endAtMs - Date.now())
        : remainingMs;
    const elapsedMins = Math.max(
      1,
      Math.round((totalMs - currentLeft) / 60000)
    );
    void finalizeSession("completed", elapsedMins);
  }

  function handleChangeDuration(mins: number) {
    if (timerPhase !== "idle") return;
    const clamped = Math.max(1, Math.min(180, mins));
    setDurationMinutes(clamped);
    setRemainingMs(clamped * 60 * 1000);
  }

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!newCatName.trim() || addingCat) return;
    setAddingCat(true);
    try {
      const res = await fetch("/api/focus/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newCatName.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.category) {
        setCategories((prev) => [...prev, data.category]);
        setSelectedCategoryId(data.category.id);
        setNewCatName("");
      }
    } finally {
      setAddingCat(false);
    }
  }

  async function handleDeleteCategory(id: string) {
    const res = await fetch(`/api/focus/categories?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setCategories((prev) => prev.filter((c) => c.id !== id));
      if (selectedCategoryId === id) {
        setSelectedCategoryId(categories[0]?.id ?? null);
      }
    }
  }

  const totalMs = durationMinutes * 60 * 1000;
  const progressRatio =
    totalMs > 0 ? Math.min(1, Math.max(0, 1 - remainingMs / totalMs)) : 0;

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Focus Session
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Timer berbasis timestamp nyata—tetap akurat meski pindah tab atau minimize browser.
        </p>
      </header>

      {/* Completion Celebration Banner */}
      <AnimatePresence>
        {celebrationMsg && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="bento-card flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-ui)] bg-[var(--mood-happy-bg)] px-4 py-3 text-[var(--mood-happy-fg)]"
          >
            <div className="flex items-center gap-3">
              <Mascot pose="celebrate" size={56} />
              <p className="text-xs font-semibold sm:text-sm">
                “{celebrationMsg}”
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCelebrationMsg(null)}
              className="cursor-pointer rounded-lg p-1"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Interactive Timer Stage */}
        <section className="bento-card flex flex-col items-center justify-between rounded-[28px] p-6 sm:p-8 lg:col-span-7">
          <div className="flex w-full items-center justify-between gap-2">
            <span className="rounded-full border border-[var(--border-soft)] bg-[var(--brand-pastel)] px-3 py-1 font-mono text-[11px] font-semibold text-text-primary">
              {timerPhase === "running"
                ? "SEDANG FOKUS"
                : timerPhase === "paused"
                  ? "DIJEDA"
                  : "SIAP MULAI"}
            </span>
            <span className="font-mono text-xs text-text-secondary tabular-nums">
              Istirahat: {breakMinutes} mnt
            </span>
          </div>

          {/* Clock Circle */}
          <div className="my-7 flex flex-col items-center">
            <div className="relative flex h-52 w-52 flex-col items-center justify-center rounded-full border-4 border-[var(--border-soft)] bg-bg-base shadow-[var(--shadow-neu-up)]">
              <div
                aria-hidden="true"
                style={{
                  background: `conic-gradient(var(--brand-primary) ${
                    progressRatio * 360
                  }deg, transparent 0deg)`,
                }}
                className="pointer-events-none absolute -inset-1 rounded-full opacity-25"
              />
              <span className="relative font-mono text-5xl font-bold tracking-tight tabular-nums text-text-primary">
                {formatClock(remainingMs)}
              </span>
              <span className="relative mt-1.5 text-xs font-medium text-text-secondary">
                Target {durationMinutes} menit
              </span>
            </div>

            {/* Duration Presets & +/- when idle */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-1.5">
              <button
                type="button"
                disabled={timerPhase !== "idle" || durationMinutes <= 1}
                onClick={() => handleChangeDuration(durationMinutes - 5)}
                aria-label="Kurangi 5 menit"
                className="bento-interactive inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-text-primary disabled:opacity-40"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>

              {PRESET_DURATIONS.map((mins) => (
                <button
                  key={mins}
                  type="button"
                  disabled={timerPhase !== "idle"}
                  onClick={() => handleChangeDuration(mins)}
                  className={cn(
                    "cursor-pointer rounded-full border px-3 py-1 font-mono text-xs font-semibold tabular-nums transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                    durationMinutes === mins
                      ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                      : "border-[var(--border-ui)] bg-bg-surface text-text-secondary hover:text-text-primary"
                  )}
                >
                  {mins}m
                </button>
              ))}

              <button
                type="button"
                disabled={timerPhase !== "idle" || durationMinutes >= 180}
                onClick={() => handleChangeDuration(durationMinutes + 5)}
                aria-label="Tambah 5 menit"
                className="bento-interactive inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-text-primary disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Primary Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            {timerPhase === "running" ? (
              <button
                type="button"
                onClick={handlePause}
                className="bento-interactive inline-flex cursor-pointer items-center gap-2 rounded-2xl px-6 py-3 text-sm font-semibold text-text-primary"
              >
                <Pause className="h-4 w-4" />
                <span>Jeda</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStart}
                className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-[var(--border-ui)] bg-[#0F2033] px-7 py-3 text-sm font-semibold text-[#F8FAFC] shadow-[var(--shadow-neu-up)] dark:bg-[#64B8E8] dark:text-[#0F2033]"
              >
                <Play className="h-4 w-4" />
                <span>
                  {timerPhase === "paused" ? "Lanjutkan" : "Mulai Fokus"}
                </span>
              </button>
            )}

            {timerPhase !== "idle" && (
              <>
                <button
                  type="button"
                  onClick={handleEarlyComplete}
                  className="bento-interactive inline-flex cursor-pointer items-center gap-1.5 rounded-2xl bg-[var(--mood-calm-bg)] px-4 py-3 text-xs font-semibold text-[var(--mood-calm-fg)]"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Selesai Lebih Awal</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="bento-interactive inline-flex cursor-pointer items-center gap-1.5 rounded-2xl px-4 py-3 text-xs font-semibold text-text-secondary"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Reset</span>
                </button>
              </>
            )}
          </div>
        </section>

        {/* Right: Category, Linked Task, Break Duration & History */}
        <div className="space-y-5 lg:col-span-5">
          <div className="bento-card space-y-4 rounded-3xl p-5">
            <div>
              <p className="text-xs font-bold text-text-primary">
                Kategori Fokus
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {categories.map((cat) => {
                  const active = selectedCategoryId === cat.id;
                  return (
                    <div key={cat.id} className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setSelectedCategoryId(cat.id)}
                        className={cn(
                          "cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                          active
                            ? "border-[var(--brand-primary)] bg-[var(--brand-pastel)] text-text-primary"
                            : "border-[var(--border-ui)] bg-bg-surface text-text-secondary"
                        )}
                      >
                        {cat.name}
                      </button>
                      {cat.userId !== null && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteCategory(cat.id)}
                          aria-label={`Hapus kategori ${cat.name}`}
                          className="cursor-pointer rounded-full p-1 text-[var(--semantic-expense)] hover:bg-bg-sunken"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              <form onSubmit={handleAddCategory} className="mt-3 flex gap-2">
                <input
                  type="text"
                  maxLength={40}
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="Tambah kategori kustom..."
                  className="min-w-0 flex-1 rounded-xl border border-[var(--border-ui)] bg-bg-surface px-3 py-1.5 text-xs text-text-primary"
                />
                <button
                  type="submit"
                  disabled={addingCat || !newCatName.trim()}
                  className="bento-interactive cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold text-text-primary disabled:opacity-45"
                >
                  + Tambah
                </button>
              </form>
            </div>

            <div>
              <label
                htmlFor="focus-task-link"
                className="block text-xs font-bold text-text-primary"
              >
                Tautkan ke Tugas (Opsional)
              </label>
              <select
                id="focus-task-link"
                value={selectedTaskId}
                onChange={(e) => setSelectedTaskId(e.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-[var(--border-ui)] bg-bg-surface px-3 py-2 text-xs text-text-primary"
              >
                <option value="">Tanpa tautan tugas</option>
                {todoTasks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="focus-break"
                className="block text-xs font-bold text-text-primary"
              >
                Durasi Istirahat Setelah Sesi
              </label>
              <select
                id="focus-break"
                value={breakMinutes}
                onChange={(e) => setBreakMinutes(Number(e.target.value))}
                className="mt-1.5 w-full rounded-2xl border border-[var(--border-ui)] bg-bg-surface px-3 py-2 text-xs text-text-primary"
              >
                <option value={0}>Tanpa jeda (0 mnt)</option>
                <option value={5}>5 menit (disarankan)</option>
                <option value={10}>10 menit</option>
                <option value={15}>15 menit</option>
              </select>
            </div>
          </div>

          {/* Recent Focus History */}
          <div className="bento-card space-y-3 rounded-3xl p-5">
            <h2 className="text-sm font-bold text-text-primary">
              Riwayat Sesi Terbaru
            </h2>
            {sessions.length === 0 ? (
              <p className="text-xs text-text-secondary">
                Belum ada riwayat fokus. Mulai dari 5 atau 15 menit aja juga udah oke!
              </p>
            ) : (
              <ul className="max-h-56 space-y-2 overflow-y-auto">
                {sessions.map((s) => {
                  const cat = categories.find((c) => c.id === s.categoryId);
                  return (
                    <li
                      key={s.id}
                      className="flex items-center justify-between rounded-2xl border border-[var(--border-soft)] bg-bg-base px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-text-primary">
                          {cat?.name ?? "Fokus Tenang"}
                        </p>
                        <p className="font-mono text-[10px] tabular-nums text-text-secondary">
                          {s.localDate}
                        </p>
                      </div>
                      <span className="rounded-full border border-[var(--border-soft)] bg-[var(--mood-calm-bg)] px-2.5 py-0.5 font-mono text-[11px] font-bold tabular-nums text-[var(--mood-calm-fg)]">
                        {s.durationMinutes} mnt
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
