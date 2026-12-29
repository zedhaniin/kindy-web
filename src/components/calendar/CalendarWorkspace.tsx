"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Loader2,
  Plus,
  SquareCheck,
  Trash2,
  X,
} from "lucide-react";
import { MoodPeekMonster } from "@/components/mascot/MoodPeekMonster";
import type { MoodType, TaskPriority, TaskStatus } from "@/db/schema";
import {
  buildEventIcsContent,
  buildGoogleCalendarTemplateUrl,
} from "@/lib/calendar";
import { MOOD_MAP } from "@/lib/moods";
import { cn } from "@/lib/utils";

export interface CalendarMoodDto {
  id: string;
  mood: MoodType;
  localDate: string;
  noteShort: string | null;
}

export interface CalendarTaskDto {
  id: string;
  title: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  dueTime: string | null;
}

export interface CalendarEventDto {
  id: string;
  title: string;
  description: string | null;
  localDate: string;
  startTime: string;
  endTime: string;
  isAllDay: boolean;
}

function getMonthGrid(monthKey: string): Array<{
  dateKey: string;
  day: number;
  inMonth: boolean;
}> {
  const [y, m] = monthKey.split("-").map(Number);
  const firstDay = new Date(Date.UTC(y, m - 1, 1));
  const startDow = (firstDay.getUTCDay() + 6) % 7; // Monday = 0
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();

  const cells: Array<{ dateKey: string; day: number; inMonth: boolean }> = [];
  for (let i = 0; i < 42; i++) {
    const offset = i - startDow;
    const dt = new Date(Date.UTC(y, m - 1, 1 + offset));
    const dateKey = dt.toISOString().slice(0, 10);
    cells.push({
      dateKey,
      day: dt.getUTCDate(),
      inMonth: offset >= 0 && offset < daysInMonth,
    });
  }
  return cells;
}

function getWeekDates(anchorDate: string): string[] {
  const [y, m, d] = anchorDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const dow = (dt.getUTCDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => {
    const dayDt = new Date(Date.UTC(y, m - 1, d - dow + i));
    return dayDt.toISOString().slice(0, 10);
  });
}

function formatMonthTitle(monthKey: string): string {
  const [y, m] = monthKey.split("-").map(Number);
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  }).format(new Date(Date.UTC(y, m - 1, 15)));
}

export function CalendarWorkspace({
  timezone,
  todayLocal,
  initialMoods,
  initialTaskDeadlines,
  initialEvents,
}: {
  timezone: string;
  todayLocal: string;
  initialMoods: CalendarMoodDto[];
  initialTaskDeadlines: CalendarTaskDto[];
  initialEvents: CalendarEventDto[];
}) {
  const [viewMode, setViewMode] = useState<"month" | "week" | "agenda">("month");
  const [activeMonth, setActiveMonth] = useState(todayLocal.slice(0, 7));
  const [selectedDate, setSelectedDate] = useState(todayLocal);

  // 3 unified layer toggles
  const [showMoodLayer, setShowMoodLayer] = useState(true);
  const [showTaskLayer, setShowTaskLayer] = useState(true);
  const [showEventLayer, setShowEventLayer] = useState(true);

  const [events, setEvents] = useState<CalendarEventDto[]>(initialEvents);
  const [formOpen, setFormOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [eventDate, setEventDate] = useState(todayLocal);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [isAllDay, setIsAllDay] = useState(false);
  const [reminderMinutesBefore, setReminderMinutesBefore] =
    useState<string>("15");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const moodByDate = useMemo(() => {
    const map = new Map<string, CalendarMoodDto>();
    for (const m of initialMoods) {
      if (!map.has(m.localDate)) map.set(m.localDate, m);
    }
    return map;
  }, [initialMoods]);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, CalendarTaskDto[]>();
    for (const t of initialTaskDeadlines) {
      const list = map.get(t.dueDate) ?? [];
      list.push(t);
      map.set(t.dueDate, list);
    }
    return map;
  }, [initialTaskDeadlines]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEventDto[]>();
    for (const ev of events) {
      const list = map.get(ev.localDate) ?? [];
      list.push(ev);
      map.set(ev.localDate, list);
    }
    return map;
  }, [events]);

  const monthCells = useMemo(() => getMonthGrid(activeMonth), [activeMonth]);
  const weekDates = useMemo(() => getWeekDates(selectedDate), [selectedDate]);

  function shiftMonth(delta: number) {
    const [y, m] = activeMonth.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1 + delta, 1));
    setActiveMonth(dt.toISOString().slice(0, 7));
  }

  async function handleCreateEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || saving) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || null,
          localDate: eventDate,
          startTime,
          endTime,
          isAllDay,
          reminderMinutesBefore:
            reminderMinutesBefore === ""
              ? null
              : Number(reminderMinutesBefore),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Gagal menambah acara.");
        return;
      }
      const ev = data.event;
      const mapped: CalendarEventDto = {
        id: ev.id,
        title: ev.title,
        description: ev.description,
        localDate: ev.localDate,
        startTime: new Date(ev.startAt).toISOString().slice(11, 16),
        endTime: new Date(ev.endAt).toISOString().slice(11, 16),
        isAllDay: Boolean(ev.isAllDay),
      };
      setEvents((prev) => [...prev, mapped]);
      setSelectedDate(mapped.localDate);
      setTitle("");
      setDescription("");
      setFormOpen(false);
    } catch {
      setError("Gagal menghubungi server.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteEvent(id: string) {
    const prev = events;
    setEvents((curr) => curr.filter((e) => e.id !== id));
    const res = await fetch(`/api/calendar/${id}`, { method: "DELETE" });
    if (!res.ok) setEvents(prev);
  }

  function handleDownloadIcs(ev: CalendarEventDto) {
    const ics = buildEventIcsContent({
      uid: ev.id,
      title: ev.title,
      description: ev.description,
      localDate: ev.localDate,
      startTime: `${ev.startTime}:00`,
      endTime: `${ev.endTime}:00`,
      isAllDay: ev.isAllDay,
      timezone,
    });
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${ev.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "kindy-event"}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  const selectedMood = showMoodLayer ? moodByDate.get(selectedDate) : undefined;
  const selectedTasks = showTaskLayer ? tasksByDate.get(selectedDate) ?? [] : [];
  const selectedEvents = showEventLayer
    ? eventsByDate.get(selectedDate) ?? []
    : [];

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-[family-name:var(--font-fredoka)] text-2xl font-bold tracking-tight text-[#0F2033] sm:text-3xl">
            Calendar
          </h1>
          <p className="mt-1 text-sm text-[#3C5269]">
            Kotak mood harian, deadline tugas, dan acara pribadimu dalam satu peta waktu.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEventDate(selectedDate);
            setFormOpen(true);
          }}
          className="kindy-pill-btn inline-flex cursor-pointer items-center gap-2 bg-[#0F2033] px-5 py-2.5 text-xs font-bold text-[#FEE88C]"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah Acara</span>
        </button>
      </header>

      {/* View Mode Switcher + 3 Layer Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full border-2 border-[#0F2033] bg-[#E4ECF4] p-1 text-xs font-bold">
          {(
            [
              { id: "month", label: "Bulan" },
              { id: "week", label: "Minggu" },
              { id: "agenda", label: "Agenda Harian" },
            ] as const
          ).map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setViewMode(v.id)}
              className={cn(
                "cursor-pointer rounded-full px-3.5 py-1.5 transition-all",
                viewMode === v.id
                  ? "border border-[#0F2033] bg-[#FEE88C] text-[#0F2033]"
                  : "text-[#3C5269] hover:text-[#0F2033]"
              )}
            >
              {v.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            aria-pressed={showMoodLayer}
            onClick={() => setShowMoodLayer((p) => !p)}
            className={cn(
              "cursor-pointer rounded-full border-2 border-[#0F2033] px-3.5 py-1.5 font-bold transition-colors",
              showMoodLayer
                ? "bg-[#FEE88C] text-[#0F2033] shadow-[0_2px_0_#0F2033]"
                : "bg-[#F8FAFC] text-[#3C5269]"
            )}
          >
            Mood Harian
          </button>
          <button
            type="button"
            aria-pressed={showTaskLayer}
            onClick={() => setShowTaskLayer((p) => !p)}
            className={cn(
              "cursor-pointer rounded-full border-2 border-[#0F2033] px-3.5 py-1.5 font-bold transition-colors",
              showTaskLayer
                ? "bg-[#C6E8F8] text-[#0F2033] shadow-[0_2px_0_#0F2033]"
                : "bg-[#F8FAFC] text-[#3C5269]"
            )}
          >
            Deadline Tugas
          </button>
          <button
            type="button"
            aria-pressed={showEventLayer}
            onClick={() => setShowEventLayer((p) => !p)}
            className={cn(
              "cursor-pointer rounded-full border-2 border-[#0F2033] px-3.5 py-1.5 font-bold transition-colors",
              showEventLayer
                ? "bg-[#C6E8D6] text-[#206B47] shadow-[0_2px_0_#0F2033]"
                : "bg-[#F8FAFC] text-[#3C5269]"
            )}
          >
            Event / Reminder
          </button>
        </div>
      </div>

      {/* Add Event Drawer */}
      <AnimatePresence>
        {formOpen && (
          <motion.form
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            onSubmit={handleCreateEvent}
            className="space-y-3 rounded-[28px] border-2 border-[#0F2033] bg-[#F8FAFC] p-5 shadow-[0_5px_0_#0F2033]"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-fredoka)] text-base font-bold text-[#0F2033]">
                Acara / Pengingat Baru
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

            {error && <p className="text-xs font-bold text-[#942929]">{error}</p>}

            <input
              type="text"
              required
              maxLength={160}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Judul acara (mis. Belajar bareng / Janji dokter)"
              className="w-full rounded-2xl border-2 border-[#0F2033] bg-[#FBF7F0] px-4 py-2.5 text-sm font-bold text-[#0F2033]"
            />

            <input
              type="text"
              maxLength={500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Catatan singkat acara (opsional)"
              className="w-full rounded-2xl border-2 border-[#0F2033] bg-[#FBF7F0] px-4 py-2 text-xs font-medium text-[#0F2033]"
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
              <input
                type="date"
                required
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="rounded-2xl border-2 border-[#0F2033] bg-[#FBF7F0] px-3 py-2 font-mono text-xs font-bold text-[#0F2033]"
              />
              <label className="flex cursor-pointer items-center gap-2 rounded-2xl border-2 border-[#0F2033]/35 bg-[#FBF7F0] px-3 py-2 text-xs font-bold text-[#0F2033]">
                <input
                  type="checkbox"
                  checked={isAllDay}
                  onChange={(e) => setIsAllDay(e.target.checked)}
                  className="h-4 w-4 accent-[#006BA0]"
                />
                <span>Seharian</span>
              </label>
              {!isAllDay && (
                <>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="rounded-2xl border-2 border-[#0F2033] bg-[#FBF7F0] px-3 py-2 font-mono text-xs font-bold text-[#0F2033]"
                  />
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="rounded-2xl border-2 border-[#0F2033] bg-[#FBF7F0] px-3 py-2 font-mono text-xs font-bold text-[#0F2033]"
                  />
                </>
              )}
              <select
                aria-label="Pengingat acara"
                value={reminderMinutesBefore}
                onChange={(e) => setReminderMinutesBefore(e.target.value)}
                className={cn(
                  "rounded-2xl border-2 border-[#0F2033] bg-[#FBF7F0] px-3 py-2 text-xs font-bold text-[#0F2033]",
                  isAllDay && "sm:col-span-3"
                )}
              >
                <option value="">Tanpa pengingat</option>
                <option value="0">Pas jam mulai</option>
                <option value="15">15 mnt sebelum</option>
                <option value="30">30 mnt sebelum</option>
                <option value="60">1 jam sebelum</option>
              </select>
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
                <span>Simpan Acara</span>
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Main Split: Color+Face Mood Calendar Grid + Selected Day Details */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {viewMode !== "agenda" && (
          <div className="rounded-[28px] border-2 border-[#0F2033] bg-[#F8FAFC] p-5 shadow-[0_5px_0_#0F2033] lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#0F2033]">
                {formatMonthTitle(activeMonth)}
              </h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => shiftMonth(-1)}
                  aria-label="Bulan sebelumnya"
                  className="bento-interactive inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#FBF7F0] text-[#0F2033]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveMonth(todayLocal.slice(0, 7));
                    setSelectedDate(todayLocal);
                  }}
                  className="bento-interactive cursor-pointer rounded-full bg-[#FEE88C] px-3.5 py-1 text-xs font-bold text-[#0F2033]"
                >
                  Hari Ini
                </button>
                <button
                  type="button"
                  onClick={() => shiftMonth(1)}
                  aria-label="Bulan berikutnya"
                  className="bento-interactive inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#FBF7F0] text-[#0F2033]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center font-mono text-[11px] font-bold text-[#3C5269]">
              {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>

            <div className="mt-1 grid grid-cols-7 gap-1.5">
              {(viewMode === "month"
                ? monthCells
                : weekDates.map((dateKey) => ({
                    dateKey,
                    day: Number(dateKey.slice(8, 10)),
                    inMonth: true,
                  }))
              ).map((cell) => {
                const moodRow = showMoodLayer
                  ? moodByDate.get(cell.dateKey)
                  : undefined;
                const dayTasks = showTaskLayer
                  ? tasksByDate.get(cell.dateKey) ?? []
                  : [];
                const dayEvents = showEventLayer
                  ? eventsByDate.get(cell.dateKey) ?? []
                  : [];
                const isSelected = cell.dateKey === selectedDate;
                const isToday = cell.dateKey === todayLocal;
                const moodMeta = moodRow ? MOOD_MAP[moodRow.mood] : null;

                return (
                  <button
                    key={cell.dateKey}
                    type="button"
                    onClick={() => setSelectedDate(cell.dateKey)}
                    aria-label={
                      moodMeta
                        ? `${cell.dateKey}, Mood ${moodMeta.label}`
                        : cell.dateKey
                    }
                    style={{
                      backgroundColor: moodMeta
                        ? moodMeta.badgeBgVar
                        : "#E4ECF4",
                    }}
                    className={cn(
                      "flex min-h-[68px] cursor-pointer flex-col items-center justify-between rounded-2xl border-2 px-1 py-1.5 text-xs transition-all",
                      !cell.inMonth && "opacity-40",
                      isSelected
                        ? "border-[#0F2033] ring-2 ring-[#006BA0] shadow-[0_3px_0_#0F2033]"
                        : isToday
                          ? "border-[#0F2033] shadow-[0_2px_0_#0F2033]"
                          : moodMeta
                            ? "border-[#0F2033]"
                            : "border-[#0F2033]/20 hover:border-[#0F2033]"
                    )}
                  >
                    <div className="flex w-full items-center justify-between px-1">
                      <span className="font-mono text-[10px] font-extrabold tabular-nums text-[#0F2033]">
                        {cell.day}
                      </span>
                      {(dayTasks.length > 0 || dayEvents.length > 0) && (
                        <span className="flex items-center gap-0.5">
                          {dayTasks.length > 0 && (
                            <span
                              title={`${dayTasks.length} tugas`}
                              className="h-1.5 w-1.5 rounded-full bg-[#006BA0]"
                            />
                          )}
                          {dayEvents.length > 0 && (
                            <span
                              title={`${dayEvents.length} acara`}
                              className="h-1.5 w-1.5 rounded-full bg-[#206B47]"
                            />
                          )}
                        </span>
                      )}
                    </div>

                    <div className="flex h-8 items-center justify-center">
                      {moodRow ? (
                        <MoodPeekMonster
                          mood={moodRow.mood}
                          outlined
                          size={30}
                          className="shrink-0"
                        />
                      ) : (
                        <span className="font-mono text-xs font-bold text-[#3C5269]/60">
                          —
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Selected Date Agenda Panel */}
        <div
          className={cn(
            "bento-card space-y-4 rounded-3xl p-5",
            viewMode === "agenda" ? "lg:col-span-12" : "lg:col-span-5"
          )}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="font-mono text-[11px] font-semibold text-[var(--brand-primary)]">
                DETAIL TANGGAL
              </p>
              <h2 className="font-mono text-lg font-bold tabular-nums text-text-primary">
                {selectedDate}
              </h2>
            </div>
            {viewMode === "agenda" && (
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="rounded-xl border border-[var(--border-ui)] bg-bg-surface px-3 py-1.5 font-mono text-xs text-text-primary"
              />
            )}
          </div>

          {/* Layer 1: Mood */}
          {showMoodLayer && (
            <div className="rounded-2xl border border-[var(--border-soft)] bg-bg-base p-3.5">
              <p className="text-[11px] font-semibold text-text-secondary">
                Mood Tercatat
              </p>
              {selectedMood ? (
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <span
                    style={{
                      backgroundColor: MOOD_MAP[selectedMood.mood].badgeBgVar,
                      color: MOOD_MAP[selectedMood.mood].badgeFgVar,
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-ui)] px-3 py-1 text-xs font-semibold"
                  >
                    {MOOD_MAP[selectedMood.mood].label}
                  </span>
                  {selectedMood.noteShort && (
                    <span className="truncate text-xs text-text-secondary">
                      “{selectedMood.noteShort}”
                    </span>
                  )}
                </div>
              ) : (
                <p className="mt-1 text-xs text-text-secondary">
                  Belum ada catatan mood pada tanggal ini.
                </p>
              )}
            </div>
          )}

          {/* Layer 2: Task Deadlines */}
          {showTaskLayer && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-text-primary">
                  Deadline Tugas ({selectedTasks.length})
                </p>
                <Link
                  href="/task"
                  className="text-[11px] font-semibold text-[var(--brand-primary)] hover:underline"
                >
                  Kelola di Task →
                </Link>
              </div>
              {selectedTasks.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-[var(--border-soft)] p-3 text-xs text-text-secondary">
                  Nggak ada deadline tugas hari ini.
                </p>
              ) : (
                <ul className="space-y-2">
                  {selectedTasks.map((t) => (
                    <li
                      key={t.id}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--border-soft)] bg-bg-base px-3.5 py-2.5 text-xs"
                    >
                      <span
                        className={cn(
                          "inline-flex items-center gap-2 font-semibold text-text-primary",
                          t.status === "done" && "line-through opacity-60"
                        )}
                      >
                        <SquareCheck className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
                        <span>{t.title}</span>
                      </span>
                      {t.dueTime && (
                        <span className="font-mono text-[11px] tabular-nums text-text-secondary">
                          {t.dueTime.slice(0, 5)}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Layer 3: Calendar Events + GCal URL + .ics export */}
          {showEventLayer && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-text-primary">
                  Acara &amp; Pengingat ({selectedEvents.length})
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEventDate(selectedDate);
                    setFormOpen(true);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[var(--brand-primary)] hover:underline"
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  <span>Tambah</span>
                </button>
              </div>

              {selectedEvents.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-[var(--border-soft)] p-3 text-xs text-text-secondary">
                  Jadwalmu masih kosong pada tanggal ini.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {selectedEvents.map((ev) => {
                    const gcalUrl = buildGoogleCalendarTemplateUrl({
                      title: ev.title,
                      description: ev.description,
                      localDate: ev.localDate,
                      startTime: `${ev.startTime}:00`,
                      endTime: `${ev.endTime}:00`,
                      isAllDay: ev.isAllDay,
                      timezone,
                    });

                    return (
                      <div
                        key={ev.id}
                        className="rounded-2xl border border-[var(--border-soft)] bg-bg-base p-3.5 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-bold text-text-primary">
                              {ev.title}
                            </p>
                            <p className="font-mono text-[11px] tabular-nums text-text-secondary">
                              {ev.isAllDay
                                ? "Seharian"
                                : `${ev.startTime} – ${ev.endTime}`}
                            </p>
                            {ev.description && (
                              <p className="mt-1 text-xs text-text-secondary">
                                {ev.description}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => void handleDeleteEvent(ev.id)}
                            aria-label={`Hapus ${ev.title}`}
                            className="cursor-pointer rounded-lg p-1 text-[var(--semantic-expense)] hover:bg-bg-sunken"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <a
                            href={gcalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bento-interactive inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold text-text-primary"
                          >
                            <ExternalLink className="h-3 w-3 text-[var(--brand-primary)]" />
                            <span>+ Tambahkan ke Google Calendar</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => handleDownloadIcs(ev)}
                            className="bento-interactive inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold text-text-primary"
                          >
                            <Download className="h-3 w-3" />
                            <span>Unduh .ics</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
