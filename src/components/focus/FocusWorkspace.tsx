"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Bell,
  CheckCircle2,
  FastForward,
  Minus,
  MonitorCheck,
  Pause,
  PictureInPicture2,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useFocusPip } from "@/components/focus/FocusPipProvider";
import { useFocusTimer } from "@/components/focus/FocusTimerProvider";
import { Mascot } from "@/components/mascot/Mascot";
import {
  formatFocusClock,
  PRESET_DURATIONS,
  type FocusCategoryDto,
  type FocusSessionDto,
  type FocusTaskOption,
} from "@/lib/focus-shared";
import { cn } from "@/lib/utils";

export type { FocusCategoryDto, FocusSessionDto, FocusTaskOption };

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
  const {
    mode,
    phase,
    durationMinutes,
    breakMinutes,
    autoStartBreak,
    keepScreenAwake,
    soundMuted,
    wakeLockSupported,
    wakeLockActive,
    notificationPermission,
    selectedCategoryId,
    selectedTaskId,
    activeDurationMinutes,
    activeBreakMinutes,
    remainingMs,
    progressRatio,
    canEarlyComplete,
    celebrationMsg,
    recentCompletedSessions,
    setDurationMinutes,
    setBreakMinutes,
    setAutoStartBreak,
    setKeepScreenAwake,
    setSoundMuted,
    setSelectedCategory,
    setSelectedTaskId,
    startFocus,
    pauseTimer,
    resumeTimer,
    resetTimer,
    completeEarly,
    skipBreak,
    dismissCelebration,
  } = useFocusTimer();

  const { pipSupported, isPipOpen, togglePip } = useFocusPip();

  const [categories, setCategories] =
    useState<FocusCategoryDto[]>(initialCategories);
  const [newCatName, setNewCatName] = useState("");
  const [addingCat, setAddingCat] = useState(false);

  // Sync default category or preselected task when timer is idle
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (phase === "idle") {
        if (!selectedCategoryId && initialCategories[0]) {
          setSelectedCategory(
            initialCategories[0].id,
            initialCategories[0].name
          );
        }
        if (
          preselectedTaskId &&
          todoTasks.some((t) => t.id === preselectedTaskId)
        ) {
          setSelectedTaskId(preselectedTaskId);
        }
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [
    initialCategories,
    phase,
    preselectedTaskId,
    selectedCategoryId,
    setSelectedCategory,
    setSelectedTaskId,
    todoTasks,
  ]);

  const mergedSessions = useMemo(() => {
    const map = new Map<string, FocusSessionDto>();
    for (const s of recentCompletedSessions) {
      map.set(s.id, s);
    }
    for (const s of initialSessions) {
      if (!map.has(s.id)) {
        map.set(s.id, s);
      }
    }
    return Array.from(map.values());
  }, [initialSessions, recentCompletedSessions]);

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
        setSelectedCategory(data.category.id, data.category.name);
        setNewCatName("");
      }
    } finally {
      setAddingCat(false);
    }
  }

  async function handleDeleteCategory(id: string) {
    const res = await fetch(
      `/api/focus/categories?id=${encodeURIComponent(id)}`,
      {
        method: "DELETE",
      }
    );
    if (res.ok) {
      const nextList = categories.filter((c) => c.id !== id);
      setCategories(nextList);
      if (selectedCategoryId === id) {
        setSelectedCategory(
          nextList[0]?.id ?? null,
          nextList[0]?.name ?? null
        );
      }
    }
  }

  const isBreak = mode === "break";
  const isIdle = phase === "idle" || mode === "idle";
  const targetLabel = isBreak
    ? `Istirahat ${activeBreakMinutes} menit`
    : `Target ${isIdle ? durationMinutes : activeDurationMinutes} menit`;

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Focus Session
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Timer berjalan lewat Web Worker lintas halaman—tetap akurat meski kamu pindah tab atau layar dikunci menyala.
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
              onClick={dismissCelebration}
              aria-label="Tutup ucapan selamat"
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
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <span
              className={cn(
                "rounded-full border border-[var(--border-soft)] px-3 py-1 font-mono text-[11px] font-semibold",
                isBreak
                  ? "bg-[var(--mood-calm-bg)] text-[var(--mood-calm-fg)]"
                  : "bg-[var(--brand-pastel)] text-text-primary"
              )}
            >
              {phase === "paused"
                ? isBreak
                  ? "ISTIRAHAT DIJEDA"
                  : "FOKUS DIJEDA"
                : isBreak
                  ? "ISTIRAHAT LEMBUT"
                  : phase === "running"
                    ? "SEDANG FOKUS"
                    : "SIAP MULAI"}
            </span>

            {/* Corner Quick Utility Triggers: Audio Mute, Wake Lock, PiP */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSoundMuted(!soundMuted)}
                aria-label={soundMuted ? "Nyalakan bel selesai" : "Bisukan bel selesai"}
                title={soundMuted ? "Bel selesai dibisukan" : "Bel selesai aktif"}
                className={cn(
                  "bento-interactive inline-flex h-8 items-center gap-1 rounded-xl px-2.5 text-[11px] font-semibold",
                  soundMuted
                    ? "text-text-secondary"
                    : "bg-bg-base text-text-primary"
                )}
              >
                {soundMuted ? (
                  <VolumeX className="h-3.5 w-3.5" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
                )}
                <span className="hidden sm:inline">
                  {soundMuted ? "Bisukan" : "Suara"}
                </span>
              </button>

              {wakeLockSupported && (
                <button
                  type="button"
                  onClick={() => setKeepScreenAwake(!keepScreenAwake)}
                  aria-pressed={keepScreenAwake}
                  title={
                    keepScreenAwake
                      ? wakeLockActive
                        ? "Layar dikunci tetap menyala selama fokus"
                        : "Jaga layar menyala aktif saat timer berjalan"
                      : "Biarkan layar meredup normal"
                  }
                  className={cn(
                    "bento-interactive inline-flex h-8 items-center gap-1 rounded-xl px-2.5 text-[11px] font-semibold",
                    keepScreenAwake
                      ? "border-[var(--brand-primary)] bg-[var(--brand-pastel)] text-text-primary"
                      : "text-text-secondary"
                  )}
                >
                  <MonitorCheck className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">
                    {wakeLockActive ? "Layar Terjaga" : "Jaga Layar"}
                  </span>
                </button>
              )}

              {pipSupported && (
                <button
                  type="button"
                  onClick={() => void togglePip()}
                  aria-pressed={isPipOpen}
                  title={
                    isPipOpen
                      ? "Tutup jendela melayang (PiP)"
                      : "Buka jendela mini melayang (Picture-in-Picture)"
                  }
                  className={cn(
                    "bento-interactive inline-flex h-8 items-center gap-1 rounded-xl px-2.5 text-[11px] font-semibold",
                    isPipOpen
                      ? "border-[var(--brand-primary)] bg-[var(--brand-pastel)] text-text-primary"
                      : "text-text-secondary hover:text-text-primary"
                  )}
                >
                  <PictureInPicture2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">PiP</span>
                </button>
              )}
            </div>
          </div>

          {/* Clock Circle (Soft Neo-Brutalist Concentric Dial) */}
          <div className="my-7 flex flex-col items-center">
            <div
              className={cn(
                "relative flex h-56 w-56 flex-col items-center justify-center rounded-full border-2 border-[var(--border-ui)] bg-bg-sunken shadow-[5px_6px_0_var(--neo-shadow)]",
                isBreak && "bg-[var(--mood-calm-bg)]/45"
              )}
            >
              <div
                aria-hidden="true"
                style={{
                  background: `conic-gradient(${isBreak ? "var(--semantic-income)" : "var(--brand-primary)"
                    } ${progressRatio * 360}deg, transparent 0deg)`,
                }}
                className="pointer-events-none absolute inset-1.5 rounded-full opacity-45"
              />
              <div className="relative flex h-44 w-44 flex-col items-center justify-center rounded-full border-2 border-[var(--border-ui)] bg-bg-surface">
                <span className="font-mono text-5xl font-bold tracking-tight tabular-nums text-text-primary">
                  {formatFocusClock(remainingMs)}
                </span>
                <span className="mt-1.5 text-xs font-medium text-text-secondary">
                  {targetLabel}
                </span>
              </div>
            </div>

            {mode === "focus" && !canEarlyComplete && (
              <p className="mt-3 text-center text-[11px] font-medium text-text-secondary">
                Minimal 1 menit berjalan untuk mencatat di riwayat; di bawah 1 menit cukup tekan Batal/Reset.
              </p>
            )}

            {/* Duration Presets & +/- when idle */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-1.5">
              <button
                type="button"
                disabled={!isIdle || durationMinutes <= 1}
                onClick={() => setDurationMinutes(durationMinutes - 5)}
                aria-label="Kurangi 5 menit"
                className="bento-interactive inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-text-primary disabled:opacity-40"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>

              {PRESET_DURATIONS.map((mins) => (
                <button
                  key={mins}
                  type="button"
                  disabled={!isIdle}
                  onClick={() => setDurationMinutes(mins)}
                  className={cn(
                    "cursor-pointer rounded-full border-2 px-3 py-1 font-mono text-xs font-semibold tabular-nums transition-all disabled:cursor-not-allowed disabled:opacity-50",
                    durationMinutes === mins
                      ? "border-[var(--border-ui)] bg-[var(--accent-butter)] text-[var(--accent-butter-text)] shadow-[2px_3px_0_var(--neo-shadow)]"
                      : "border-[var(--border-ui)] bg-bg-surface text-text-secondary shadow-[2px_2px_0_var(--neo-shadow)] hover:text-text-primary"
                  )}
                >
                  {mins}m
                </button>
              ))}

              <button
                type="button"
                disabled={!isIdle || durationMinutes >= 180}
                onClick={() => setDurationMinutes(durationMinutes + 5)}
                aria-label="Tambah 5 menit"
                className="bento-interactive inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-text-primary disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Primary Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            {isIdle ? (
              <button
                type="button"
                onClick={startFocus}
                className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border-2 border-[var(--border-ui)] bg-[#0F2033] px-7 py-3 text-sm font-semibold text-[#F8FAFC] shadow-[3px_4px_0_var(--neo-shadow-strong)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 dark:bg-[#64B8E8] dark:text-[#0F2033]"
              >
                <Play className="h-4 w-4" />
                <span>Mulai Fokus</span>
              </button>
            ) : (
              <>
                {phase === "running" ? (
                  <button
                    type="button"
                    onClick={pauseTimer}
                    className="bento-interactive inline-flex cursor-pointer items-center gap-2 rounded-2xl px-6 py-3 text-sm font-semibold text-text-primary"
                  >
                    <Pause className="h-4 w-4" />
                    <span>Jeda</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={resumeTimer}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border-2 border-[var(--border-ui)] bg-[#0F2033] px-6 py-3 text-sm font-semibold text-[#F8FAFC] shadow-[3px_4px_0_var(--neo-shadow-strong)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 dark:bg-[#64B8E8] dark:text-[#0F2033]"
                  >
                    <Play className="h-4 w-4" />
                    <span>Lanjutkan</span>
                  </button>
                )}

                {mode === "break" ? (
                  <button
                    type="button"
                    onClick={skipBreak}
                    className="bento-interactive inline-flex cursor-pointer items-center gap-1.5 rounded-2xl bg-[var(--mood-calm-bg)] px-5 py-3 text-xs font-semibold text-[var(--mood-calm-fg)]"
                  >
                    <FastForward className="h-4 w-4" />
                    <span>Lewati Istirahat</span>
                  </button>
                ) : (
                  <>
                    {canEarlyComplete && (
                      <button
                        type="button"
                        onClick={() => void completeEarly()}
                        className="bento-interactive inline-flex cursor-pointer items-center gap-1.5 rounded-2xl bg-[var(--mood-calm-bg)] px-4 py-3 text-xs font-semibold text-[var(--mood-calm-fg)]"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Selesai Lebih Awal</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={resetTimer}
                      className="bento-interactive inline-flex cursor-pointer items-center gap-1.5 rounded-2xl px-4 py-3 text-xs font-semibold text-text-secondary"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>{canEarlyComplete ? "Reset" : "Batal / Reset"}</span>
                    </button>
                  </>
                )}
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
                        disabled={!isIdle}
                        onClick={() => setSelectedCategory(cat.id, cat.name)}
                        className={cn(
                          "cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-65",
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
                          disabled={!isIdle}
                          onClick={() => void handleDeleteCategory(cat.id)}
                          aria-label={`Hapus kategori ${cat.name}`}
                          className="cursor-pointer rounded-full p-1 text-[var(--semantic-expense)] hover:bg-bg-sunken disabled:opacity-40"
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
                disabled={!isIdle}
                value={selectedTaskId}
                onChange={(e) => setSelectedTaskId(e.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-[var(--border-ui)] bg-bg-surface px-3 py-2 text-xs text-text-primary disabled:opacity-65"
              >
                <option value="">Tanpa tautan tugas</option>
                {todoTasks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2.5">
              <div>
                <label
                  htmlFor="focus-break"
                  className="block text-xs font-bold text-text-primary"
                >
                  Durasi Istirahat Setelah Sesi
                </label>
                <select
                  id="focus-break"
                  disabled={!isIdle}
                  value={breakMinutes}
                  onChange={(e) => setBreakMinutes(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-2xl border border-[var(--border-ui)] bg-bg-surface px-3 py-2 text-xs text-text-primary disabled:opacity-65"
                >
                  <option value={0}>Tanpa jeda (0 mnt)</option>
                  <option value={5}>5 menit (disarankan)</option>
                  <option value={10}>10 menit</option>
                  <option value={15}>15 menit</option>
                </select>
              </div>

              {breakMinutes > 0 && (
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[var(--border-soft)] bg-bg-base px-3.5 py-2.5 text-xs">
                  <span className="font-medium text-text-primary">
                    Otomatis masuk istirahat setelah fokus
                  </span>
                  <input
                    type="checkbox"
                    checked={autoStartBreak}
                    onChange={(e) => setAutoStartBreak(e.target.checked)}
                    className="h-4 w-4 accent-[var(--brand-primary)]"
                  />
                </label>
              )}

              <div className="flex items-center gap-2 rounded-2xl border border-[var(--border-soft)] bg-bg-base px-3.5 py-2 text-[11px] text-text-secondary">
                <Bell className="h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]" />
                <span>
                  {notificationPermission === "granted"
                    ? "Notifikasi OS aktif saat sesi selesai."
                    : notificationPermission === "denied"
                      ? "Notifikasi OS diblokir browser; bel & banner dalam aplikasi tetap aktif."
                      : "Izin notifikasi OS akan diminta lembut saat kamu klik Mulai Fokus."}
                </span>
              </div>
            </div>
          </div>

          {/* Recent Focus History */}
          <div className="bento-card space-y-3 rounded-3xl p-5">
            <h2 className="text-sm font-bold text-text-primary">
              Riwayat Sesi Terbaru
            </h2>
            {mergedSessions.length === 0 ? (
              <p className="text-xs text-text-secondary">
                Belum ada riwayat fokus. Mulai dari 5 atau 15 menit aja juga udah oke!
              </p>
            ) : (
              <ul className="max-h-56 space-y-2 overflow-y-auto">
                {mergedSessions.map((s) => {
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
