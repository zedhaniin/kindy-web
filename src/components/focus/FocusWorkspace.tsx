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
import { KindyPageHeader } from "@/components/ui/KindyPageHeader";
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
            className="flex items-center justify-between gap-3 rounded-[24px] border-2 border-[#0F2033] bg-[#FEE88C] px-4 py-3 text-[#0F2033] shadow-[0_4px_0_#0F2033]"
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
              className="bento-interactive cursor-pointer rounded-full bg-[#F8FAFC] p-1.5 text-[#0F2033]"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Interactive Timer Stage (Matching Landing Slide 04) */}
        <section
          style={{ backgroundColor: isBreak ? "#C6E8D6" : "#FEE88C" }}
          className="flex flex-col items-center justify-between rounded-[36px] border-2 border-[#0F2033] p-6 shadow-[0_6px_0_#0F2033] transition-colors sm:p-8 lg:col-span-7"
        >
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <span
              className={cn(
                "rounded-full border-[1.5px] border-[#0F2033] px-3.5 py-1 font-mono text-[11px] font-bold text-[#0F2033]",
                isBreak ? "bg-[#F8FAFC]" : "bg-[#C6E8F8]"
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
            <div className="inline-flex items-center gap-1 rounded-full border-2 border-[#0F2033] bg-[#F8FAFC] p-1 shadow-[0_3px_0_#0F2033]">
              <button
                type="button"
                onClick={() => setSoundMuted(!soundMuted)}
                aria-label={soundMuted ? "Nyalakan bel selesai" : "Bisukan bel selesai"}
                title={soundMuted ? "Bel selesai dibisukan" : "Bel selesai aktif"}
                className={cn(
                  "inline-flex h-7 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[11px] font-bold transition-colors",
                  soundMuted
                    ? "bg-[#E4ECF4] text-[#3C5269]"
                    : "bg-[#FEE88C] text-[#0F2033]"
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
                      ? "bg-[#0F2033] text-[#FEE88C]"
                      : "text-[#0F2033] hover:bg-[#E4ECF4]"
                  )}
                >
                  <PictureInPicture2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">PiP</span>
                </button>
              )}
            </div>
          </div>

          {/* Clock Dial with Crisp SVG Progress Ring (Matching Landing Slide 04) */}
          <div className="my-7 flex flex-col items-center">
            <div className="relative flex h-60 w-60 flex-col items-center justify-center rounded-full border-2 border-[#0F2033] bg-[#F8FAFC] shadow-[0_6px_0_#0F2033]">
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
                  stroke={isBreak ? "#206B47" : "#006BA0"}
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
                <span className="mt-1.5 rounded-full border border-[#0F2033]/25 bg-[#FBF7F0] px-2.5 py-0.5 text-[11px] font-bold text-[#3C5269]">
                  {targetLabel}
                </span>
              </div>
            </div>

            {mode === "focus" && !canEarlyComplete && (
              <p className="mt-3 text-center text-[11px] font-semibold text-[#0F2033]/80">
                Minimal 1 menit berjalan baru masuk riwayat; di bawah 1 menit cukup Batal/Reset.
              </p>
            )}

            {/* Duration Presets & +/- when idle */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-1.5">
              <button
                type="button"
                disabled={!isIdle || durationMinutes <= 1}
                onClick={() => setDurationMinutes(durationMinutes - 5)}
                aria-label="Kurangi 5 menit"
                className="bento-interactive inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#F8FAFC] text-[#0F2033] disabled:opacity-40"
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
                    "cursor-pointer rounded-full border-2 border-[#0F2033] px-3 py-1 font-mono text-xs font-bold tabular-nums transition-all disabled:cursor-not-allowed disabled:opacity-50",
                    durationMinutes === mins
                      ? "bg-[#0F2033] text-[#FEE88C] shadow-[0_3px_0_#006BA0]"
                      : "bg-[#F8FAFC] text-[#0F2033] shadow-[0_2px_0_#0F2033]"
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
                className="bento-interactive inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#F8FAFC] text-[#0F2033] disabled:opacity-40"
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
                className="kindy-pill-btn inline-flex cursor-pointer items-center gap-2 bg-[#0F2033] px-8 py-3 text-sm font-bold text-[#FEE88C]"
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
                    className="kindy-pill-btn inline-flex cursor-pointer items-center gap-2 bg-[#F8FAFC] px-6 py-3 text-sm font-bold text-[#0F2033]"
                  >
                    <Pause className="h-4 w-4" />
                    <span>Jeda</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={resumeTimer}
                    className="kindy-pill-btn inline-flex cursor-pointer items-center gap-2 bg-[#0F2033] px-6 py-3 text-sm font-bold text-[#FEE88C]"
                  >
                    <Play className="h-4 w-4" />
                    <span>Lanjutkan</span>
                  </button>
                )}

                {mode === "break" ? (
                  <button
                    type="button"
                    onClick={skipBreak}
                    className="kindy-pill-btn inline-flex cursor-pointer items-center gap-1.5 bg-[#F8FAFC] px-5 py-3 text-xs font-bold text-[#0F2033]"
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
                        className="kindy-pill-btn inline-flex cursor-pointer items-center gap-1.5 bg-[#C6E8D6] px-5 py-3 text-xs font-bold text-[#0F2033]"
                      >
                        <CheckCircle2 className="h-4 w-4 text-[#206B47]" />
                        <span>Selesai Lebih Awal</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={resetTimer}
                      className="bento-interactive inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#F8FAFC] px-4 py-3 text-xs font-bold text-[#3C5269]"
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
          <div className="space-y-4 rounded-[28px] border-2 border-[#0F2033] bg-[#F8FAFC] p-5 shadow-[0_5px_0_#0F2033]">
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
                          "cursor-pointer rounded-full border-[1.5px] border-[#0F2033] px-3.5 py-1.5 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-65",
                          active
                            ? "bg-[#C6E8F8] text-[#0F2033] shadow-[0_2px_0_#0F2033]"
                            : "bg-[#FBF7F0] text-[#3C5269]"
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
                  className="kindy-input min-w-0 flex-1 rounded-full bg-[#FBF7F0] px-3.5 py-1.5 text-xs font-medium"
                />
                <button
                  type="submit"
                  disabled={addingCat || !newCatName.trim()}
                  className="bento-interactive cursor-pointer rounded-full bg-[#FEE88C] px-4 py-1.5 text-xs font-bold text-[#0F2033] disabled:opacity-45"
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
              <select
                id="focus-task-link"
                disabled={!isIdle}
                value={selectedTaskId}
                onChange={(e) => setSelectedTaskId(e.target.value)}
                className="kindy-input mt-1.5 w-full bg-[#FBF7F0] px-3.5 py-2 text-xs font-semibold disabled:opacity-65"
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
                          "cursor-pointer rounded-full border-[1.5px] border-[#0F2033] py-1.5 font-mono text-[11px] font-bold tabular-nums transition-all disabled:cursor-not-allowed disabled:opacity-60",
                          active
                            ? "bg-[#0F2033] text-[#FEE88C] shadow-[0_2px_0_#006BA0]"
                            : "bg-[#FBF7F0] text-[#0F2033] hover:bg-[#C6E8D6]"
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {breakMinutes > 0 && (
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-[1.5px] border-[#0F2033] bg-[#FBF7F0] px-3.5 py-2.5 text-xs">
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

              <div className="flex items-center gap-2 rounded-2xl border-[1.5px] border-[#0F2033]/55 bg-[#FBF7F0] px-3.5 py-2 text-[11px] font-medium text-[#3C5269]">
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

          {/* Recent Focus History (Sky Pastel Color-Block) */}
          <div className="space-y-3 rounded-[28px] border-2 border-[#0F2033] bg-[#C6E8F8] p-5 shadow-[0_5px_0_#0F2033]">
            <div className="flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-fredoka)] text-base font-bold text-[#0F2033]">
                Riwayat Sesi Terbaru
              </h2>
              <span className="rounded-full border-[1.5px] border-[#0F2033] bg-[#F8FAFC] px-2.5 py-0.5 font-mono text-[10px] font-bold tabular-nums text-[#0F2033]">
                {mergedSessions.length} sesi
              </span>
            </div>
            {mergedSessions.length === 0 ? (
              <p className="rounded-2xl border-[1.5px] border-dashed border-[#0F2033]/40 bg-[#F8FAFC] p-3.5 text-xs font-medium text-[#3C5269]">
                Belum ada riwayat fokus. Mulai dari 5 atau 15 menit aja juga udah oke.
              </p>
            ) : (
              <ul className="max-h-56 space-y-2 overflow-y-auto pr-0.5">
                {mergedSessions.map((s) => {
                  const cat = categories.find((c) => c.id === s.categoryId);
                  return (
                    <li
                      key={s.id}
                      className="flex items-center justify-between rounded-2xl border-[1.5px] border-[#0F2033] bg-[#F8FAFC] px-3.5 py-2.5 text-xs shadow-[0_2px_0_#0F2033]"
                    >
                      <div>
                        <p className="font-bold text-[#0F2033]">
                          {cat?.name ?? "Fokus"}
                        </p>
                        <p className="font-mono text-[10px] tabular-nums text-[#3C5269]">
                          {s.localDate}
                        </p>
                      </div>
                      <span className="rounded-full border border-[#0F2033] bg-[#C6E8D6] px-2.5 py-0.5 font-mono text-[11px] font-bold tabular-nums text-[#206B47]">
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
