"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Bell,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  Loader2,
  Plus,
  SquareCheck,
  Trash2,
  X,
} from "lucide-react";
import { MoodPeekMonster } from "@/components/mascot/MoodPeekMonster";
import {
  KindyDatePicker,
  KindySelect,
  KindyTimePicker,
} from "@/components/ui/KindyFormControls";
import { KindyModal } from "@/components/ui/KindyModal";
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

const START_HOUR = 6;
const END_HOUR = 22;
const HOUR_HEIGHT = 56; // px per hour for Time-Grid
const HOURS = Array.from(
  { length: END_HOUR - START_HOUR + 1 },
  (_, i) => START_HOUR + i
);

const EVENT_CARD_TINTS = ["#FCFEFF", "#E9F6FE", "#E4F5FE", "#F3F8FC"] as const;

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

function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return dt.toISOString().slice(0, 10);
}

function formatMonthTitle(monthKey: string): string {
  const [y, m] = monthKey.split("-").map(Number);
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  }).format(new Date(Date.UTC(y, m - 1, 15)));
}

function formatFullDateId(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

function getShortWeekday(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "UTC",
    weekday: "short",
  })
    .format(new Date(Date.UTC(y, m - 1, d)))
    .slice(0, 3);
}

function timeToMinutes(hm: string): number {
  const [hh, mm] = hm.split(":").map(Number);
  return (Number.isFinite(hh) ? hh : 9) * 60 + (Number.isFinite(mm) ? mm : 0);
}

function shortTzLabel(timezone: string): string {
  if (timezone === "Asia/Jakarta") return "WIB";
  if (timezone === "Asia/Makassar") return "WITA";
  if (timezone === "Asia/Jayapura") return "WIT";
  return "GMT";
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
  const [viewMode, setViewMode] = useState<"day" | "week" | "month">("week");
  const [activeMonth, setActiveMonth] = useState(todayLocal.slice(0, 7));
  const [selectedDate, setSelectedDate] = useState(todayLocal);

  // 3 unified layer toggles
  const [showMoodLayer, setShowMoodLayer] = useState(true);
  const [showTaskLayer, setShowTaskLayer] = useState(true);
  const [showEventLayer, setShowEventLayer] = useState(true);

  const [tasksState, setTasksState] =
    useState<CalendarTaskDto[]>(initialTaskDeadlines);
  const [events, setEvents] = useState<CalendarEventDto[]>(initialEvents);
  const [activeEventModal, setActiveEventModal] =
    useState<CalendarEventDto | null>(null);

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
    for (const t of tasksState) {
      const list = map.get(t.dueDate) ?? [];
      list.push(t);
      map.set(t.dueDate, list);
    }
    return map;
  }, [tasksState]);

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

  function selectDateAndSyncMonth(dateKey: string) {
    setSelectedDate(dateKey);
    setActiveMonth(dateKey.slice(0, 7));
  }

  function shiftMonth(delta: number) {
    const [y, m] = activeMonth.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1 + delta, 1));
    setActiveMonth(dt.toISOString().slice(0, 7));
  }

  function shiftMainStage(delta: number) {
    if (viewMode === "month") {
      shiftMonth(delta);
      return;
    }
    const stepDays = viewMode === "week" ? delta * 7 : delta;
    const next = shiftDateKey(selectedDate, stepDays);
    selectDateAndSyncMonth(next);
  }

  function openNewEventAt(dateKey: string, hour?: number) {
    setEventDate(dateKey);
    if (hour !== undefined) {
      const hStart = String(Math.max(0, Math.min(22, hour))).padStart(2, "0");
      const hEnd = String(Math.max(1, Math.min(23, hour + 1))).padStart(
        2,
        "0"
      );
      setStartTime(`${hStart}:00`);
      setEndTime(`${hEnd}:00`);
      setIsAllDay(false);
    }
    setError(null);
    setFormOpen(true);
  }

  async function handleToggleTaskStatus(task: CalendarTaskDto) {
    const nextStatus: TaskStatus = task.status === "done" ? "todo" : "done";
    setTasksState((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t))
    );
    const res = await fetch(`/api/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (!res.ok) {
      setTasksState((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, status: task.status } : t))
      );
    }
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
            reminderMinutesBefore === "" ? null : Number(reminderMinutesBefore),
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
      selectDateAndSyncMonth(mapped.localDate);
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
    if (activeEventModal?.id === id) setActiveEventModal(null);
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
  const selectedEvents = showEventLayer
    ? eventsByDate.get(selectedDate) ?? []
    : [];

  // Weekly counts & active tasks checklist
  const weekEventsCount = weekDates.reduce(
    (sum, dk) => sum + (eventsByDate.get(dk)?.length ?? 0),
    0
  );
  const openTasksCount = tasksState.filter((t) => t.status === "todo").length;

  const checklistTasks = useMemo(() => {
    const onDate = tasksByDate.get(selectedDate) ?? [];
    if (onDate.length > 0) return onDate;
    return tasksState.slice(0, 4);
  }, [selectedDate, tasksByDate, tasksState]);

  const timeGridDays = viewMode === "day" ? [selectedDate] : weekDates;

  return (
    <div className="space-y-6">
      {/* Clean Single-Line Header Toolbar */}
      <header className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <h1 className="font-[family-name:var(--font-fredoka)] text-2xl font-bold leading-[1.1] tracking-tight text-[#0F2033] sm:text-3xl">
            Kalender Saya
          </h1>
          <p className="mt-1 text-xs font-medium text-[#3C5269] sm:text-sm">
            Jadwal jam per jam, checklist tugas, dan catatan mood harianmu.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-nowrap">
          {/* Day | Week | Month Capsule Switcher */}
          <div className="duo-card inline-flex shrink-0 rounded-full p-1">
            {(
              [
                { id: "day", label: "Hari" },
                { id: "week", label: "Minggu" },
                { id: "month", label: "Bulan" },
              ] as const
            ).map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setViewMode(v.id)}
                className={cn(
                  "cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold transition-colors",
                  viewMode === v.id
                    ? "bg-[#006BA0] text-[#FCFEFF]"
                    : "text-[#3C5269] hover:text-[#0F2033]"
                )}
              >
                {v.label}
              </button>
            ))}
          </div>

          {/* Clean Compact Summary Pill */}
          <div className="duo-card hidden shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs sm:inline-flex">
            <span className="font-semibold text-[#3C5269]">
              Acara{" "}
              <strong className="font-mono tabular-nums text-[#0F2033]">
                {weekEventsCount}
              </strong>
            </span>
            <span className="h-3.5 w-[1.5px] bg-[#DCE6F0]" aria-hidden="true" />
            <span className="font-semibold text-[#3C5269]">
              Tugas{" "}
              <strong className="font-mono tabular-nums text-[#006BA0]">
                {openTasksCount}
              </strong>
            </span>
          </div>

          <button
            type="button"
            onClick={() => openNewEventAt(selectedDate)}
            className="duo-btn-primary inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Acara</span>
          </button>
        </div>
      </header>

      {/* Add Event Pop-up Modal */}
      <KindyModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title="Acara / Pengingat Baru"
        subtitle="Tambahkan jadwal harian dan atur pengingatnya dengan nyaman."
      >
        <form onSubmit={handleCreateEvent} className="space-y-4">
          {error && (
            <p className="text-xs font-bold text-[#942929]">{error}</p>
          )}

          <div>
            <label className="mb-1 block text-[11px] font-bold text-[#3C5269]">
              Judul Acara
            </label>
            <input
              type="text"
              required
              maxLength={160}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Mis. Belajar bareng / Janji dokter"
              className="duo-input w-full px-4 py-2.5 text-sm font-bold"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-[#3C5269]">
              Catatan Acara
            </label>
            <input
              type="text"
              maxLength={500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Catatan singkat acara (opsional)"
              className="duo-input w-full px-4 py-2 text-xs font-medium"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-[#3C5269]">
                Tanggal
              </label>
              <KindyDatePicker
                value={eventDate}
                onChange={(val) => {
                  if (val) setEventDate(val);
                }}
              />
            </div>

            <div className="flex flex-col justify-end">
              <label className="flex h-[38px] cursor-pointer items-center gap-2 rounded-2xl border-2 border-[#DCE6F0] bg-[#F3F7FB] px-3.5 text-xs font-bold text-[#0F2033]">
                <input
                  type="checkbox"
                  checked={isAllDay}
                  onChange={(e) => setIsAllDay(e.target.checked)}
                  className="h-4 w-4 accent-[#006BA0]"
                />
                <span>Acara Seharian</span>
              </label>
            </div>

            {!isAllDay && (
              <>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#3C5269]">
                    Jam Mulai
                  </label>
                  <KindyTimePicker
                    value={startTime}
                    onChange={setStartTime}
                    clearable={false}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#3C5269]">
                    Jam Selesai
                  </label>
                  <KindyTimePicker
                    value={endTime}
                    onChange={setEndTime}
                    clearable={false}
                    align="right"
                  />
                </div>
              </>
            )}

            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] font-bold text-[#3C5269]">
                Pengingat
              </label>
              <KindySelect
                ariaLabel="Pengingat acara"
                value={reminderMinutesBefore}
                onChange={setReminderMinutesBefore}
                options={[
                  { value: "", label: "Tanpa pengingat" },
                  { value: "0", label: "Pas jam mulai" },
                  { value: "15", label: "15 menit sebelum" },
                  { value: "30", label: "30 menit sebelum" },
                  { value: "60", label: "1 jam sebelum" },
                ]}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t-2 border-[#EBF1F6] pt-3">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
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
              <span>Simpan Acara</span>
            </button>
          </div>
        </form>
      </KindyModal>

      {/* Main 2-Column Equal-Height Split: Left Sidebar (4 cols) + Scrollable Right Time-Grid / Month Stage (8 cols) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
        {/* LEFT COLUMN: Mini Month Picker + Task Checklist + Mood & All-Day */}
        <aside className="space-y-4 lg:col-span-4">
          {/* 1. Mini Month Picker Card (Clean Soft Sky Flat Card) */}
          <div className="rounded-[28px] border-2 border-[#7EBCE0] border-b-[4px] border-b-[#4BA3D6] bg-[#EBF7FE] p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-fredoka)] text-base font-bold text-[#0F2033]">
                {formatMonthTitle(activeMonth)}
              </h2>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => shiftMonth(-1)}
                  aria-label="Bulan sebelumnya"
                  className="duo-btn-secondary inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => shiftMonth(1)}
                  aria-label="Bulan berikutnya"
                  className="duo-btn-secondary inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center font-mono text-[10px] font-bold text-[#3C5269]">
              {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>

            <div className="mt-1 grid grid-cols-7 gap-1">
              {monthCells.map((cell) => {
                const isSelected = cell.dateKey === selectedDate;
                const isToday = cell.dateKey === todayLocal;
                const inActiveWeek = weekDates.includes(cell.dateKey);
                const moodRow = showMoodLayer
                  ? moodByDate.get(cell.dateKey)
                  : undefined;
                const hasItems =
                  (eventsByDate.get(cell.dateKey)?.length ?? 0) > 0 ||
                  (tasksByDate.get(cell.dateKey)?.length ?? 0) > 0;

                return (
                  <button
                    key={cell.dateKey}
                    type="button"
                    onClick={() => selectDateAndSyncMonth(cell.dateKey)}
                    className={cn(
                      "relative flex h-9 cursor-pointer items-center justify-center rounded-full font-mono text-xs font-bold tabular-nums transition-all",
                      !cell.inMonth && "opacity-35",
                      isSelected
                        ? "border-2 border-[#006BA0] bg-[#006BA0] text-[#FCFEFF]"
                        : inActiveWeek
                          ? "bg-[#FCFEFF] text-[#0F2033]"
                          : "text-[#0F2033] hover:bg-[#FCFEFF]/70",
                      isToday && !isSelected && "ring-2 ring-[#52B3EC]"
                    )}
                  >
                    <span>{cell.day}</span>
                    {(moodRow || hasItems) && (
                      <span
                        style={{
                          backgroundColor: isSelected
                            ? "#FCFEFF"
                            : moodRow
                              ? MOOD_MAP[moodRow.mood].badgeBgVar
                              : "#006BA0",
                        }}
                        className={cn(
                          "absolute bottom-0.5 h-1.5 w-1.5 rounded-full",
                          !isSelected && "ring-1 ring-[#006BA0]/50"
                        )}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Checklist Tugas Card */}
          <div className="duo-card rounded-[28px] p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-[family-name:var(--font-fredoka)] text-sm font-bold text-[#0F2033]">
                Checklist Tugas
              </h3>
              <Link
                href="/task"
                className="duo-btn-mint inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold"
              >
                <Plus className="h-3 w-3" />
                <span>Task</span>
              </Link>
            </div>

            {checklistTasks.length === 0 ? (
              <p className="mt-3 rounded-2xl border-2 border-dashed border-[#C4D4E4] bg-[#F3F7FB] p-3 text-xs font-medium text-[#3C5269]">
                Belum ada tugas bertanggal di sekitar tanggal ini.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[#DCE6F0]">
                {checklistTasks.map((t) => {
                  const done = t.status === "done";
                  return (
                    <li key={t.id} className="py-2 first:pt-0 last:pb-0">
                      <button
                        type="button"
                        onClick={() => void handleToggleTaskStatus(t)}
                        className="flex w-full cursor-pointer items-center gap-2.5 text-left"
                      >
                        <span
                          className={cn(
                            "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                            done
                              ? "border-[#004E75] bg-[#006BA0] text-[#FCFEFF]"
                              : "border-[#7A94AC] bg-[#FCFEFF]"
                          )}
                        >
                          {done && <Check className="h-3 w-3" />}
                        </span>
                        <span
                          className={cn(
                            "min-w-0 flex-1 truncate text-xs font-bold text-[#0F2033]",
                            done && "line-through opacity-55"
                          )}
                        >
                          {t.title}
                        </span>
                        <span className="font-mono text-[10px] font-semibold text-[#3C5269] tabular-nums">
                          {t.dueDate.slice(5)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* 3. Mood & All-Day Agenda Summary Card */}
          <div className="duo-card space-y-3 rounded-[28px] p-4">
            <div className="flex items-center justify-between">
              <h3 className="font-[family-name:var(--font-fredoka)] text-sm font-bold text-[#0F2033]">
                Mood &amp; Info ({selectedDate.slice(5)})
              </h3>
              <button
                type="button"
                onClick={() => openNewEventAt(selectedDate)}
                className="duo-btn-butter inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold"
              >
                <CalendarPlus className="h-3 w-3" />
                <span>Acara</span>
              </button>
            </div>

            {showMoodLayer && (
              <div
                style={{
                  backgroundColor: selectedMood
                    ? MOOD_MAP[selectedMood.mood].badgeBgVar
                    : "#F2F7FB",
                  borderColor: selectedMood
                    ? MOOD_MAP[selectedMood.mood].softBorderHex
                    : "#DCE6F0",
                  borderBottomColor: selectedMood
                    ? MOOD_MAP[selectedMood.mood].softLipHex
                    : "#C4D4E4",
                }}
                className="flex items-center gap-3 rounded-2xl border-2 border-b-[3px] p-3"
              >
                {selectedMood ? (
                  <>
                    <MoodPeekMonster
                      mood={selectedMood.mood}
                      outlined
                      size={44}
                      className="shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-[#0F2033]">
                        Mood: {MOOD_MAP[selectedMood.mood].label}
                      </p>
                      <p className="truncate text-[11px] font-medium text-[#0F2033]/80">
                        {selectedMood.noteShort || "Tersimpan aman hari ini."}
                      </p>
                    </div>
                  </>
                ) : (
                  <p className="text-xs font-medium text-[#3C5269]">
                    Belum ada catatan mood pada {selectedDate}.
                  </p>
                )}
              </div>
            )}

            {/* All-day events on selectedDate */}
            {showEventLayer &&
              selectedEvents.filter((ev) => ev.isAllDay).length > 0 && (
                <ul className="space-y-1.5">
                  {selectedEvents
                    .filter((ev) => ev.isAllDay)
                    .map((ev) => (
                      <li
                        key={ev.id}
                        className="flex items-center justify-between gap-2 rounded-xl border-2 border-[#7EBCE0] border-b-[3px] border-b-[#4BA3D6] bg-[#E9F6FE] px-3 py-2 text-xs font-bold text-[#0F2033]"
                      >
                        <button
                          type="button"
                          onClick={() => setActiveEventModal(ev)}
                          className="min-w-0 flex-1 cursor-pointer truncate text-left"
                        >
                          Seharian · {ev.title}
                        </button>
                      </li>
                    ))}
                </ul>
              )}
          </div>
        </aside>

        {/* RIGHT COLUMN: Equal Height to Left Column on Desktop with Internal Scroll */}
        <div className="lg:relative lg:col-span-8">
          <section className="duo-card flex max-h-[680px] flex-col rounded-[28px] p-4 sm:p-5 lg:absolute lg:inset-0 lg:max-h-none">
            {/* Right Stage Controls */}
            <div className="mb-3.5 flex shrink-0 flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#0F2033] sm:text-xl">
                {viewMode === "month"
                  ? formatMonthTitle(activeMonth)
                  : formatFullDateId(selectedDate)}
              </h2>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                <button
                  type="button"
                  aria-pressed={showMoodLayer}
                  onClick={() => setShowMoodLayer((p) => !p)}
                  className={cn(
                    "cursor-pointer rounded-full border-2 px-2.5 py-0.5 font-bold transition-colors",
                    showMoodLayer
                      ? "border-[#52B3EC] bg-[#E4F5FE] text-[#004E75]"
                      : "border-[#DCE6F0] bg-[#F3F7FB] text-[#3C5269]"
                  )}
                >
                  Mood
                </button>
                <button
                  type="button"
                  aria-pressed={showTaskLayer}
                  onClick={() => setShowTaskLayer((p) => !p)}
                  className={cn(
                    "cursor-pointer rounded-full border-2 px-2.5 py-0.5 font-bold transition-colors",
                    showTaskLayer
                      ? "border-[#52B3EC] bg-[#E4F5FE] text-[#004E75]"
                      : "border-[#DCE6F0] bg-[#F3F7FB] text-[#3C5269]"
                  )}
                >
                  Tugas
                </button>
                <button
                  type="button"
                  aria-pressed={showEventLayer}
                  onClick={() => setShowEventLayer((p) => !p)}
                  className={cn(
                    "cursor-pointer rounded-full border-2 px-2.5 py-0.5 font-bold transition-colors",
                    showEventLayer
                      ? "border-[#52B3EC] bg-[#E4F5FE] text-[#004E75]"
                      : "border-[#DCE6F0] bg-[#F3F7FB] text-[#3C5269]"
                  )}
                >
                  Acara
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => selectDateAndSyncMonth(todayLocal)}
                className="duo-btn-butter cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold"
              >
                Hari Ini
              </button>
              <button
                type="button"
                onClick={() => shiftMainStage(-1)}
                aria-label="Sebelumnya"
                className="duo-btn-secondary inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => shiftMainStage(1)}
                aria-label="Berikutnya"
                className="duo-btn-secondary inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {viewMode === "month" ? (
            /* MONTH VIEW: Full Color-Coded Rounded Mood Boxes + 2D Expressions */
            <div className="min-h-0 flex-1 overflow-y-auto pr-0.5">
              <div className="sticky top-0 z-10 grid grid-cols-7 gap-1.5 bg-[#FCFEFF] pb-1 text-center font-mono text-[11px] font-bold text-[#3C5269]">
                {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((d) => (
                  <div key={d} className="py-1">
                    {d}
                  </div>
                ))}
              </div>

              <div className="mt-1 grid grid-cols-7 gap-1.5">
                {monthCells.map((cell) => {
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
                      onClick={() => selectDateAndSyncMonth(cell.dateKey)}
                      aria-label={
                        moodMeta
                          ? `${cell.dateKey}, Mood ${moodMeta.label}`
                          : cell.dateKey
                      }
                      style={{
                        backgroundColor: moodMeta
                          ? moodMeta.badgeBgVar
                          : "#F2F7FB",
                        borderColor: isSelected
                          ? "#006BA0"
                          : isToday
                            ? "#4BA3D6"
                            : moodMeta
                              ? moodMeta.softBorderHex
                              : "#DCE6F0",
                        borderBottomWidth: isSelected || isToday ? "4px" : "3px",
                        borderBottomColor: isSelected
                          ? "#004E75"
                          : isToday
                            ? "#2E86B8"
                            : moodMeta
                              ? moodMeta.softLipHex
                              : "#C4D4E4",
                      }}
                      className={cn(
                        "flex min-h-[72px] cursor-pointer flex-col items-center justify-between rounded-2xl border-2 px-1 py-1.5 text-xs transition-colors",
                        !cell.inMonth && "opacity-40"
                      )}
                    >
                      <div className="flex w-full items-center justify-between px-1">
                        <span
                          className={cn(
                            "font-mono text-[10px] font-extrabold tabular-nums",
                            isToday
                              ? "rounded-full bg-[#006BA0] px-1.5 text-[#FCFEFF]"
                              : "text-[#0F2033]"
                          )}
                        >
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
                                className="h-1.5 w-1.5 rounded-full bg-[#52B3EC]"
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
                          <span className="font-mono text-xs font-bold text-[#3C5269]/55">
                            —
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            /* WEEK / DAY VIEW: TimeFrame Hourly Time-Grid (Fits All 7 Days Cleanly & Scrolls Vertically Inside Card) */
            <div className="min-h-0 flex-1 overflow-auto rounded-[22px] border-2 border-[#DCE6F0] bg-[#FCFEFF]">
              <div
                className={cn(
                  viewMode === "week"
                    ? "min-w-[500px] lg:min-w-0"
                    : "min-w-full"
                )}
              >
                {/* Sticky Column Day Headers + Mood Expressions */}
                <div
                  className="sticky top-0 z-20 grid border-b-2 border-[#DCE6F0] bg-[#F3F7FB]"
                  style={{
                    gridTemplateColumns: `52px repeat(${timeGridDays.length}, minmax(0, 1fr))`,
                  }}
                >
                  <div className="flex items-center justify-center border-r-2 border-[#DCE6F0] py-3 font-mono text-[10px] font-extrabold text-[#3C5269]">
                    {shortTzLabel(timezone)}
                  </div>

                  {timeGridDays.map((dk) => {
                    const isSel = dk === selectedDate;
                    const isTd = dk === todayLocal;
                    const mRow = showMoodLayer ? moodByDate.get(dk) : undefined;
                    return (
                      <button
                        key={dk}
                        type="button"
                        onClick={() => selectDateAndSyncMonth(dk)}
                        className={cn(
                          "flex cursor-pointer flex-col items-center justify-center gap-0.5 border-r border-[#DCE6F0] py-2 last:border-r-0 transition-colors",
                          isSel && "bg-[#E4F5FE]"
                        )}
                      >
                        <div className="flex items-center gap-1">
                          <span
                            className={cn(
                              "font-mono text-xs font-extrabold tabular-nums sm:text-sm",
                              isTd
                                ? "rounded-full bg-[#006BA0] px-1.5 py-0.5 text-[11px] text-[#FCFEFF]"
                                : "text-[#0F2033]"
                            )}
                          >
                            {dk.slice(8, 10)}
                          </span>
                          {mRow && (
                            <MoodPeekMonster
                              mood={mRow.mood}
                              size={20}
                              className="shrink-0"
                            />
                          )}
                        </div>
                        <span className="font-mono text-[10px] font-bold text-[#3C5269]">
                          {getShortWeekday(dk)}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* All-Day / Untimed Tasks Banner Row */}
                <div
                  className="grid border-b border-[#DCE6F0] bg-[#F8FAFC]"
                  style={{
                    gridTemplateColumns: `52px repeat(${timeGridDays.length}, minmax(0, 1fr))`,
                  }}
                >
                  <div className="flex items-center justify-center border-r-2 border-[#DCE6F0] px-1 py-1.5 text-[9px] font-bold uppercase text-[#3C5269]">
                    Harian
                  </div>
                  {timeGridDays.map((dk) => {
                    const untimedTasks = showTaskLayer
                      ? (tasksByDate.get(dk) ?? []).filter((t) => !t.dueTime)
                      : [];
                    const allDayEvs = showEventLayer
                      ? (eventsByDate.get(dk) ?? []).filter((e) => e.isAllDay)
                      : [];
                    return (
                      <div
                        key={`allday-${dk}`}
                        className="min-h-[30px] space-y-1 border-r border-[#DCE6F0] p-1 last:border-r-0"
                      >
                        {allDayEvs.map((ev) => (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={() => setActiveEventModal(ev)}
                            className="block w-full cursor-pointer truncate rounded-lg border border-[#7EBCE0] bg-[#E4F5FE] px-1.5 py-0.5 text-left text-[10px] font-bold text-[#004E75]"
                          >
                            {ev.title}
                          </button>
                        ))}
                        {untimedTasks.map((t) => (
                          <Link
                            key={t.id}
                            href="/task"
                            className={cn(
                              "flex items-center gap-1 truncate rounded-lg border border-[#C4D4E4] bg-[#EBF1F6] px-1.5 py-0.5 text-[10px] font-semibold text-[#0F2033]",
                              t.status === "done" && "line-through opacity-55"
                            )}
                          >
                            <SquareCheck className="h-2.5 w-2.5 shrink-0 text-[#006BA0]" />
                            <span className="truncate">{t.title}</span>
                          </Link>
                        ))}
                      </div>
                    );
                  })}
                </div>

                {/* Hourly Slots Grid */}
                <div
                  className="relative grid"
                  style={{
                    gridTemplateColumns: `52px repeat(${timeGridDays.length}, minmax(0, 1fr))`,
                    height: `${HOURS.length * HOUR_HEIGHT}px`,
                  }}
                >
                  {/* Hour Labels Column */}
                  <div className="border-r-2 border-[#DCE6F0] bg-[#F3F7FB]">
                    {HOURS.map((hr) => (
                      <div
                        key={hr}
                        style={{ height: `${HOUR_HEIGHT}px` }}
                        className="flex items-start justify-center border-b border-[#DCE6F0] pt-1 font-mono text-[10px] font-bold tabular-nums text-[#3C5269]"
                      >
                        {String(hr).padStart(2, "0")}:00
                      </div>
                    ))}
                  </div>

                  {/* Day Columns with Clickable Slots + Event Blocks */}
                  {timeGridDays.map((dk) => {
                    const dayTimedEvents = showEventLayer
                      ? (eventsByDate.get(dk) ?? []).filter(
                          (ev) => !ev.isAllDay
                        )
                      : [];
                    const dayTimedTasks = showTaskLayer
                      ? (tasksByDate.get(dk) ?? []).filter((t) =>
                          Boolean(t.dueTime)
                        )
                      : [];
                    const isSel = dk === selectedDate;

                    return (
                      <div
                        key={`col-${dk}`}
                        className={cn(
                          "relative border-r border-[#DCE6F0] last:border-r-0",
                          isSel && "bg-[#E4F5FE]/30"
                        )}
                      >
                        {/* Clickable Hourly Slots */}
                        {HOURS.map((hr) => (
                          <button
                            key={`${dk}-${hr}`}
                            type="button"
                            onClick={() => openNewEventAt(dk, hr)}
                            title={`Tambah acara ${dk} pukul ${String(hr).padStart(2, "0")}:00`}
                            style={{ height: `${HOUR_HEIGHT}px` }}
                            className="block w-full cursor-pointer border-b border-[#DCE6F0] transition-colors hover:bg-[#E4F5FE]"
                          />
                        ))}

                        {/* Positioned Timed Event Cards */}
                        {dayTimedEvents.map((ev, idx) => {
                          const startMin = timeToMinutes(ev.startTime);
                          const endMin = Math.max(
                            startMin + 45,
                            timeToMinutes(ev.endTime)
                          );
                          const gridStartMin = START_HOUR * 60;
                          const clampedStart = Math.max(gridStartMin, startMin);
                          const topPx =
                            ((clampedStart - gridStartMin) / 60) * HOUR_HEIGHT +
                            2;
                          const heightPx = Math.max(
                            38,
                            ((endMin - clampedStart) / 60) * HOUR_HEIGHT - 4
                          );
                          const bgTint =
                            EVENT_CARD_TINTS[idx % EVENT_CARD_TINTS.length];

                          return (
                            <button
                              key={ev.id}
                              type="button"
                              onClick={() => setActiveEventModal(ev)}
                              style={{
                                top: `${topPx}px`,
                                height: `${heightPx}px`,
                                backgroundColor: bgTint,
                              }}
                              className="absolute inset-x-1 z-10 flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border-2 border-[#0F2033]/20 border-b-[3px] border-b-[#0F2033]/30 p-2 text-left transition-all hover:brightness-[0.98]"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-[11px] font-extrabold text-[#0F2033]">
                                  {ev.title}
                                </p>
                                <p className="mt-0.5 font-mono text-[9px] font-bold tabular-nums text-[#0F2033]/75">
                                  {ev.startTime} – {ev.endTime}
                                </p>
                              </div>
                            </button>
                          );
                        })}

                        {/* Positioned Timed Tasks */}
                        {dayTimedTasks.map((t) => {
                          const hm = t.dueTime?.slice(0, 5) ?? "09:00";
                          const startMin = Math.max(
                            START_HOUR * 60,
                            timeToMinutes(hm)
                          );
                          const topPx =
                            ((startMin - START_HOUR * 60) / 60) * HOUR_HEIGHT +
                            2;

                          return (
                            <Link
                              key={t.id}
                              href="/task"
                              style={{ top: `${topPx}px` }}
                              className={cn(
                                "absolute inset-x-1 z-10 flex items-center gap-1.5 rounded-xl border-2 border-[#DCE6F0] border-b-[3px] border-b-[#C4D4E4] bg-[#FCFEFF] px-2 py-1 text-[10px] font-bold text-[#0F2033]",
                                t.status === "done" && "line-through opacity-55"
                              )}
                            >
                              <Clock className="h-3 w-3 shrink-0 text-[#006BA0]" />
                              <span className="truncate">
                                {hm} · {t.title}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
          </section>
        </div>
      </div>

      {/* Selected Date Detail Drawer / Event Popover Modal */}
      <AnimatePresence>
        {activeEventModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveEventModal(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2033]/40 p-4 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="duo-card relative w-full max-w-md space-y-4 rounded-[28px] p-6"
            >
              <button
                type="button"
                onClick={() => setActiveEventModal(null)}
                aria-label="Tutup detail acara"
                className="duo-btn-secondary absolute right-4 top-4 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="pr-8">
                <span className="inline-flex items-center gap-1 rounded-full border-2 border-[#52B3EC] bg-[#E4F5FE] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#004E75]">
                  <Bell className="h-3 w-3" />
                  {activeEventModal.localDate} ·{" "}
                  {activeEventModal.isAllDay
                    ? "Seharian"
                    : `${activeEventModal.startTime} – ${activeEventModal.endTime}`}
                </span>
                <h3 className="mt-2 font-[family-name:var(--font-fredoka)] text-xl font-bold text-[#0F2033]">
                  {activeEventModal.title}
                </h3>
                {activeEventModal.description && (
                  <p className="mt-1.5 text-xs leading-relaxed text-[#3C5269]">
                    {activeEventModal.description}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <a
                  href={buildGoogleCalendarTemplateUrl({
                    title: activeEventModal.title,
                    description: activeEventModal.description,
                    localDate: activeEventModal.localDate,
                    startTime: `${activeEventModal.startTime}:00`,
                    endTime: `${activeEventModal.endTime}:00`,
                    isAllDay: activeEventModal.isAllDay,
                    timezone,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="duo-btn-butter inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>+ Google Calendar</span>
                </a>

                <button
                  type="button"
                  onClick={() => handleDownloadIcs(activeEventModal)}
                  className="duo-btn-secondary inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Unduh .ics</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleDeleteEvent(activeEventModal.id)}
                  className="duo-btn-coral ml-auto inline-flex cursor-pointer items-center gap-1 rounded-full px-3.5 py-2 text-xs font-bold"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Hapus</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
