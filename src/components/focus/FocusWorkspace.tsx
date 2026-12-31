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
import { MoodPeekMonster } from "@/components/mascot/MoodPeekMonster";
import { KindySelect } from "@/components/ui/KindyFormControls";
import { IconTile } from "@/components/ui/IconTile";
import { KindyPageHeader } from "@/components/ui/KindyPageHeader";
import { StickerBadge } from "@/components/ui/StickerBadge";
import {
  formatFocusClock,
  PRESET_DURATIONS,
  type FocusCategoryDto,
  type FocusSessionDto,
  type FocusTaskOption,
} from "@/lib/focus-shared";
import { cn } from "@/lib/utils";

export type { FocusCategoryDto, FocusSessionDto, FocusTaskOption };

function stepUpMultipleOf5(mins: number): number {
  return Math.min(180, Math.floor(mins / 5) * 5 + 5);
}

function stepDownMultipleOf5(mins: number): number {
  if (mins % 5 === 0) return Math.max(1, mins - 5);
  return Math.max(1, Math.floor(mins / 5) * 5);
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
  const [customFocused, setCustomFocused] = useState(false);
  const [customDraft, setCustomDraft] = useState("");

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
    <div className="space-y-6">
      <KindyPageHeader
        eyebrow="ruang fokus"
        title="Focus Session"
        subtitle="Timer Web Worker akurat lintas tab dengan bel selesai dan mode istirahat."
      />

      {/* Completion Celebration Banner */}
      <AnimatePresence>
        {celebrationMsg && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-center justify-between gap-3 rounded-[24px] border-2 border-[#52B3EC] border-b-[4px] border-b-[#006BA0] bg-[#E4F5FE] px-4 py-3 text-[#0F2033]"
          >
            <div className="flex items-center gap-3">
              <MoodPeekMonster mood="happy" cheering outlined size={64} />
              <p className="text-xs font-bold sm:text-sm">
                “{celebrationMsg}”
              </p>
            </div>
            <button
              type="button"
              onClick={dismissCelebration}
              aria-label="Tutup ucapan selamat"
              className="duo-btn-secondary cursor-pointer rounded-full p-1.5"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Interactive Timer Stage (Clean White & Soft Sky) */}
        <section
          style={{
            backgroundColor: isBreak ? "#E4F5FE" : "#FCFEFF",
            borderColor: isBreak ? "#52B3EC" : "#DCE6F0",
            borderBottomColor: isBreak ? "#006BA0" : "#C4D4E4",
          }}
          className="flex flex-col items-center justify-between rounded-[32px] border-2 border-b-[4px] p-6 transition-colors sm:p-8 lg:col-span-7"
        >
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <span
              className={cn(
                "rounded-full border-2 px-3.5 py-1 font-mono text-[11px] font-bold text-[#004E75]",
                isBreak
                  ? "border-[#52B3EC] bg-[#FCFEFF]"
                  : "border-[#7EBCE0] bg-[#E4F5FE]"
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

            {/* Single Grouped Utility Bar: Audio Mute, Wake Lock, PiP */}
            <div className="duo-card inline-flex items-center gap-1 rounded-full p-1">
              <button
                type="button"
                onClick={() => setSoundMuted(!soundMuted)}
                aria-label={soundMuted ? "Nyalakan bel selesai" : "Bisukan bel selesai"}
                title={soundMuted ? "Bel selesai dibisukan" : "Bel selesai aktif"}
                className={cn(
                  "inline-flex h-7 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[11px] font-bold transition-colors",
                  soundMuted
                    ? "bg-[#E4ECF4] text-[#3C5269]"
                    : "bg-[#E4F5FE] text-[#004E75]"
                )}
              >
                {soundMuted ? (
                  <VolumeX className="h-3.5 w-3.5" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 text-[#006BA0]" />
                )}
                <span className="hidden sm:inline">
                  {soundMuted ? "Bisukan" : "Alarm"}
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
                    "inline-flex h-7 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[11px] font-bold transition-colors",
                    keepScreenAwake
                      ? "bg-[#C6E8F8] text-[#0F2033]"
                      : "text-[#3C5269] hover:bg-[#E4ECF4]"
                  )}
                >
                  <MonitorCheck className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">
                    {wakeLockActive ? "Layar On" : "Layar"}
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
                    "inline-flex h-7 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[11px] font-bold transition-colors",
                    isPipOpen
                      ? "bg-[#006BA0] text-[#FCFEFF]"
                      : "text-[#0F2033] hover:bg-[#E4ECF4]"
                  )}
                >
                  <PictureInPicture2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">PiP</span>
                </button>
              )}
            </div>
          </div>

          {/* Clock Dial with Crisp SVG Progress Ring */}
          <div className="my-7 flex flex-col items-center">
            <div className="duo-card relative flex h-60 w-60 flex-col items-center justify-center rounded-full border-b-[5px]">
              <svg
                viewBox="0 0 120 120"
                aria-hidden="true"
                className="pointer-events-none absolute inset-2.5 h-[calc(100%-20px)] w-[calc(100%-20px)] -rotate-90"
              >
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke="#E4ECF4"
                  strokeWidth="8.5"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke={isBreak ? "#52B3EC" : "#006BA0"}
                  strokeWidth="8.5"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 52}
                  strokeDashoffset={
                    2 *
                    Math.PI *
                    52 *
                    (1 - Math.max(0, Math.min(1, progressRatio)))
                  }
                  className="transition-[stroke-dashoffset] duration-300"
                />
              </svg>

              <div className="relative flex flex-col items-center justify-center text-center">
                <span className="font-mono text-5xl font-extrabold tracking-tight tabular-nums text-[#0F2033]">
                  {formatFocusClock(remainingMs)}
                </span>
                <span className="mt-1.5 rounded-full border border-[#DCE6F0] bg-[#F3F7FB] px-2.5 py-0.5 text-[11px] font-bold text-[#3C5269]">
                  {targetLabel}
                </span>
              </div>
            </div>

            {mode === "focus" && !canEarlyComplete && (
              <p className="mt-3 text-center text-[11px] font-semibold text-[#0F2033]/80">
                Minimal 1 menit berjalan baru masuk riwayat; di bawah 1 menit cukup Batal/Reset.
              </p>
            )}

            {/* Duration Presets, Smart Kelipatan-5 +/- & Manual Minutes Input */}
            <div className="mt-6 flex flex-col items-center gap-3">
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <button
                  type="button"
                  disabled={!isIdle || durationMinutes <= 1}
                  onClick={() =>
                    setDurationMinutes(stepDownMultipleOf5(durationMinutes))
                  }
                  aria-label="Kurangi ke kelipatan 5 menit sebelumnya"
                  className="duo-btn-secondary inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full disabled:opacity-40"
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
                      "cursor-pointer rounded-full px-3 py-1 font-mono text-xs font-bold tabular-nums disabled:cursor-not-allowed disabled:opacity-50",
                      durationMinutes === mins
                        ? "duo-btn-primary"
                        : "duo-btn-secondary"
                    )}
                  >
                    {mins}m
                  </button>
                ))}

                <button
                  type="button"
                  disabled={!isIdle || durationMinutes >= 180}
                  onClick={() =>
                    setDurationMinutes(stepUpMultipleOf5(durationMinutes))
                  }
                  aria-label="Tambah ke kelipatan 5 menit berikutnya"
                  className="duo-btn-secondary inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <label className="inline-flex items-center gap-2 rounded-full border-2 border-[#DCE6F0] bg-[#F3F7FB] px-3.5 py-1 text-xs font-bold text-[#0F2033]">
                <span className="text-[11px] font-semibold text-[#3C5269]">
                  Atur manual:
                </span>
                <input
                  type="number"
                  min={1}
                  max={180}
                  disabled={!isIdle}
                  aria-label="Durasi fokus manual (menit)"
                  value={customFocused ? customDraft : String(durationMinutes)}
                  onFocus={() => {
                    setCustomDraft(String(durationMinutes));
                    setCustomFocused(true);
                  }}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setCustomDraft(raw);
                    const n = Number.parseInt(raw, 10);
                    if (Number.isFinite(n) && n >= 1 && n <= 180) {
                      setDurationMinutes(n);
                    }
                  }}
                  onBlur={() => {
                    const n = Number.parseInt(customDraft, 10);
                    if (Number.isFinite(n)) {
                      setDurationMinutes(Math.max(1, Math.min(180, n)));
                    }
                    setCustomFocused(false);
                  }}
                  className="w-12 bg-transparent text-center font-mono text-xs font-extrabold tabular-nums text-[#0F2033] focus:outline-none disabled:opacity-50"
                />
                <span className="font-mono text-[11px] font-bold text-[#3C5269]">
                  menit
                </span>
              </label>
            </div>
          </div>

          {/* Primary Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            {isIdle ? (
              <button
                type="button"
                onClick={startFocus}
                className="duo-btn-primary inline-flex cursor-pointer items-center gap-2 rounded-full px-8 py-3 text-sm font-bold"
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
                    className="duo-btn-secondary inline-flex cursor-pointer items-center gap-2 rounded-full px-6 py-3 text-sm font-bold"
                  >
                    <Pause className="h-4 w-4" />
                    <span>Jeda</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={resumeTimer}
                    className="duo-btn-primary inline-flex cursor-pointer items-center gap-2 rounded-full px-6 py-3 text-sm font-bold"
                  >
                    <Play className="h-4 w-4" />
                    <span>Lanjutkan</span>
                  </button>
                )}

                {mode === "break" ? (
                  <button
                    type="button"
                    onClick={skipBreak}
                    className="duo-btn-secondary inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-3 text-xs font-bold"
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
                        className="duo-btn-mint inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-3 text-xs font-bold"
                      >
                        <CheckCircle2 className="h-4 w-4 text-[#006BA0]" />
                        <span>Selesai Lebih Awal</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={resetTimer}
                      className="duo-btn-secondary inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-3 text-xs font-bold text-[#3C5269]"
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
          <div className="kindy-surface-card space-y-4 p-5">
            <div>
              <p className="font-[family-name:var(--font-fredoka)] text-sm font-bold text-[#0F2033]">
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
                          "cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-65",
                          active ? "duo-card-active text-[#004E75]" : "duo-btn-secondary text-[#3C5269]"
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
                          className="cursor-pointer rounded-full p-1 text-[#942929] hover:bg-[#F6C6C6] disabled:opacity-40"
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
                  className="duo-input min-w-0 flex-1 rounded-full px-3.5 py-1.5 text-xs font-medium"
                />
                <button
                  type="submit"
                  disabled={addingCat || !newCatName.trim()}
                  className="duo-btn-butter cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold disabled:opacity-45"
                >
                  + Tambah
                </button>
              </form>
            </div>

            <div>
              <label
                htmlFor="focus-task-link"
                className="block font-[family-name:var(--font-fredoka)] text-sm font-bold text-[#0F2033]"
              >
                Tautkan ke Tugas (Opsional)
              </label>
              <KindySelect
                id="focus-task-link"
                disabled={!isIdle}
                value={selectedTaskId}
                onChange={setSelectedTaskId}
                ariaLabel="Tautkan ke Tugas"
                className="mt-1.5"
                options={[
                  { value: "", label: "Tanpa tautan tugas" },
                  ...todoTasks.map((t) => ({ value: t.id, label: t.title })),
                ]}
              />
            </div>

            <div className="space-y-2.5">
              <div>
                <p className="block font-[family-name:var(--font-fredoka)] text-sm font-bold text-[#0F2033]">
                  Durasi Istirahat Setelah Sesi
                </p>
                <div className="mt-2 grid grid-cols-4 gap-1.5">
                  {[
                    { mins: 0, label: "Tanpa" },
                    { mins: 5, label: "5 mnt" },
                    { mins: 10, label: "10 mnt" },
                    { mins: 15, label: "15 mnt" },
                  ].map((opt) => {
                    const active = breakMinutes === opt.mins;
                    return (
                      <button
                        key={opt.mins}
                        type="button"
                        disabled={!isIdle}
                        onClick={() => setBreakMinutes(opt.mins)}
                        className={cn(
                          "cursor-pointer rounded-full py-1.5 font-mono text-[11px] font-bold tabular-nums disabled:cursor-not-allowed disabled:opacity-60",
                          active ? "duo-btn-primary" : "duo-btn-secondary"
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {breakMinutes > 0 && (
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 border-[#DCE6F0] bg-[#F3F7FB] px-3.5 py-2.5 text-xs">
                  <span className="font-semibold text-[#0F2033]">
                    Otomatis masuk istirahat setelah fokus
                  </span>
                  <input
                    type="checkbox"
                    checked={autoStartBreak}
                    onChange={(e) => setAutoStartBreak(e.target.checked)}
                    className="h-4 w-4 accent-[#006BA0]"
                  />
                </label>
              )}

              <div className="flex items-center gap-2 rounded-2xl border-2 border-[#DCE6F0] bg-[#F3F7FB] px-3.5 py-2 text-[11px] font-medium text-[#3C5269]">
                <Bell className="h-3.5 w-3.5 shrink-0 text-[#006BA0]" />
                <span>
                  {notificationPermission === "granted"
                    ? "Notifikasi OS & alarm berulang aktif saat sesi selesai."
                    : notificationPermission === "denied"
                      ? "Notifikasi OS diblokir browser; alarm audio & banner aplikasi tetap jalan."
                      : "Izin notifikasi OS bakal diminta pelan saat kamu klik Mulai Fokus."}
                </span>
              </div>
            </div>
          </div>

          {/* Recent Focus History (Borderless White Surface + Hairline List) */}
          <div className="kindy-surface-card space-y-3 p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-fredoka)] text-base font-bold text-[#0F2033]">
                Riwayat Sesi Terbaru
              </h2>
              <StickerBadge tone="blue">
                <span className="font-mono tabular-nums">
                  {mergedSessions.length} sesi
                </span>
              </StickerBadge>
            </div>
            {mergedSessions.length === 0 ? (
              <p className="rounded-2xl border-2 border-dashed border-[#DCE6F0] bg-[#F3F7FB] p-3.5 text-xs font-medium text-[#3C5269]">
                Belum ada riwayat fokus. Mulai dari 5 atau 15 menit aja juga udah oke.
              </p>
            ) : (
              <ul className="kindy-grouped-list max-h-56 overflow-y-auto border border-[#E6EEF5]">
                {mergedSessions.map((s) => {
                  const cat = categories.find((c) => c.id === s.categoryId);
                  return (
                    <li
                      key={s.id}
                      className="flex items-center justify-between gap-2.5 bg-[#FCFEFF] px-3.5 py-2.5 text-xs"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <IconTile icon={Bell} tone="sky" size="sm" />
                        <div className="min-w-0">
                          <p className="truncate font-bold text-[#0F2033]">
                            {cat?.name ?? "Fokus"}
                          </p>
                          <p className="font-mono text-[10px] tabular-nums text-[#3C5269]">
                            {s.localDate}
                          </p>
                        </div>
                      </div>
                      <StickerBadge tone="blue">
                        <span className="font-mono text-[11px] tabular-nums">
                          {s.durationMinutes} mnt
                        </span>
                      </StickerBadge>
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
