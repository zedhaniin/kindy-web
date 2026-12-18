"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Archive,
  ArchiveRestore,
  CalendarHeart,
  ChevronLeft,
  ChevronRight,
  Mail,
  Plus,
  Sparkles,
} from "lucide-react";
import { fireKindyConfetti } from "@/components/magicui/Confetti";
import { AnimatedContent } from "@/components/reactbits/AnimatedContent";
import { BellToggle } from "@/components/reactbits/BellToggle";
import { FuseButton } from "@/components/reactbits/FuseButton";
import { HoldButton } from "@/components/reactbits/HoldButton";
import { InteractiveList } from "@/components/reactbits/InteractiveList";
import { RubberSegment } from "@/components/reactbits/RubberSegment";
import { SpringCheck } from "@/components/reactbits/SpringCheck";
import { SwipeRow } from "@/components/reactbits/SwipeRow";
import { cn } from "@/lib/utils";

export interface ReminderItem {
  id: string;
  title: string;
  description: string | null;
  dueAt: string;
  category: "self_care" | "belajar" | "kegiatan" | "lainnya";
  notifyEnabled: boolean;
  isDone: boolean;
  isArchived: boolean;
}

type CalendarTab = "calendar" | "agenda" | "archived";

const CATEGORY_META: Record<
  ReminderItem["category"],
  { label: string; bg: string }
> = {
  self_care: { label: "🌿 Self-Care", bg: "bg-mint-soft text-stage-950" },
  belajar: { label: "📚 Belajar", bg: "bg-sky-soft text-stage-950" },
  kegiatan: { label: "🎯 Kegiatan", bg: "bg-sunny-soft text-stage-950" },
  lainnya: { label: "✨ Lainnya", bg: "bg-pink-soft text-stage-950" },
};

const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function toJakartaDateKey(iso: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
}

export function CalendarWorkspace({
  initialReminders,
  todayKey,
}: {
  initialReminders: ReminderItem[];
  todayKey: string;
}) {
  const router = useRouter();
  const [reminders, setReminders] = useState<ReminderItem[]>(initialReminders);
  const [tab, setTab] = useState<CalendarTab>("calendar");
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);

  const [initYear, initMonth] = todayKey.split("-").map(Number);
  const [viewYear, setViewYear] = useState(initYear);
  const [viewMonth, setViewMonth] = useState(initMonth - 1);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState(todayKey);
  const [dueTime, setDueTime] = useState("09:00");
  const [category, setCategory] = useState<ReminderItem["category"]>("self_care");
  const [saving, setSaving] = useState(false);

  const [celebrationMsg, setCelebrationMsg] = useState<string | null>(null);
  const [sendingEmailId, setSendingEmailId] = useState<string | null>(null);
  const [undoTarget, setUndoTarget] = useState<{
    id: string;
    wasArchived: boolean;
  } | null>(null);

  function showCelebration(msg: string) {
    setCelebrationMsg(msg);
    setTimeout(() => {
      setCelebrationMsg((curr) => (curr === msg ? null : curr));
    }, 4500);
  }

  const activeReminders = useMemo(
    () => reminders.filter((r) => !r.isArchived),
    [reminders]
  );

  const remindersByDate = useMemo(() => {
    const map = new Map<string, ReminderItem[]>();
    for (const r of activeReminders) {
      const key = toJakartaDateKey(r.dueAt);
      const list = map.get(key) ?? [];
      list.push(r);
      map.set(key, list);
    }
    return map;
  }, [activeReminders]);

  const visibleList = useMemo(() => {
    if (tab === "archived") return reminders.filter((r) => r.isArchived);
    if (tab === "calendar") {
      return activeReminders.filter(
        (r) => toJakartaDateKey(r.dueAt) === selectedDateKey
      );
    }
    return activeReminders;
  }, [reminders, activeReminders, tab, selectedDateKey]);

  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(Date.UTC(viewYear, viewMonth, 1));
    const startWeekday = firstDayOfMonth.getUTCDay(); // 0=Sun
    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();
    const cells: Array<{ day: number; dateKey: string } | null> = [];
    for (let i = 0; i < startWeekday; i++) cells.push(null);
    for (let day = 1; day <= daysInMonth; day++) {
      const mm = String(viewMonth + 1).padStart(2, "0");
      const dd = String(day).padStart(2, "0");
      cells.push({ day, dateKey: `${viewYear}-${mm}-${dd}` });
    }
    return cells;
  }, [viewYear, viewMonth]);

  function changeMonth(delta: number) {
    const next = new Date(Date.UTC(viewYear, viewMonth + delta, 1));
    setViewYear(next.getUTCFullYear());
    setViewMonth(next.getUTCMonth());
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const dueAt = `${dueDate}T${dueTime}:00+07:00`;
      const res = await fetch("/api/reminders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          dueAt,
          category,
          notifyEnabled: true,
        }),
      });
      const data = await res.json();
      if (res.ok && data.reminder) {
        setReminders((prev) =>
          [...prev, data.reminder].sort(
            (a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime()
          )
        );
        setSelectedDateKey(dueDate);
        setTitle("");
        setDescription("");
        showCelebration("Pengingat lembut ditambahkan 🌱");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleDone(item: ReminderItem) {
    const nextDone = !item.isDone;
    setReminders((prev) =>
      prev.map((r) => (r.id === item.id ? { ...r, isDone: nextDone } : r))
    );

    const res = await fetch(`/api/reminders/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isDone: nextDone }),
    });
    const data = await res.json();

    if (nextDone) {
      fireKindyConfetti("celebration");
      const sparkText =
        data.sparksAwarded > 0
          ? ` (+${data.sparksAwarded} Kindness Sparks!)`
          : "";
      showCelebration(
        `Selamat! "${item.title}" selesai. Kamu keren banget hari ini 🎉${sparkText}`
      );
      if (data.sparksAwarded > 0) router.refresh();
    }
  }

  async function handleToggleBell(item: ReminderItem) {
    const nextNotify = !item.notifyEnabled;
    setReminders((prev) =>
      prev.map((r) =>
        r.id === item.id ? { ...r, notifyEnabled: nextNotify } : r
      )
    );
    await fetch(`/api/reminders/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notifyEnabled: nextNotify }),
    });
  }

  async function handleToggleArchive(item: ReminderItem) {
    const nextArchived = !item.isArchived;
    setReminders((prev) =>
      prev.map((r) =>
        r.id === item.id ? { ...r, isArchived: nextArchived } : r
      )
    );
    setUndoTarget({ id: item.id, wasArchived: item.isArchived });
    await fetch(`/api/reminders/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isArchived: nextArchived }),
    });
  }

  async function handleUndoArchive() {
    if (!undoTarget) return;
    const target = undoTarget;
    setUndoTarget(null);
    setReminders((prev) =>
      prev.map((r) =>
        r.id === target.id ? { ...r, isArchived: target.wasArchived } : r
      )
    );
    await fetch(`/api/reminders/${target.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isArchived: target.wasArchived }),
    });
  }

  async function handleDelete(id: string) {
    await fetch(`/api/reminders/${id}`, { method: "DELETE" });
    setReminders((prev) => prev.filter((r) => r.id !== id));
  }

  async function handleSendEmailReminder(id: string) {
    setSendingEmailId(id);
    try {
      const res = await fetch(`/api/reminders/${id}/notify-email`, {
        method: "POST",
      });
      const data = await res.json();
      showCelebration(data.message || "Email pengingat diproses!");
    } finally {
      setSendingEmailId(null);
    }
  }

  return (
    <div className="space-y-6">
      <AnimatedContent distance={14}>
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[2rem] border-2 border-stage-950/75 bg-white p-6 shadow-[5px_6px_0px_rgba(30,32,48,0.14)]">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950/75 bg-mint px-3 py-1 font-mono text-[11px] font-black text-stage-950">
              <CalendarHeart className="h-3.5 w-3.5" />
              KALENDER & GENTLE REMINDERS
            </span>
            <h1 className="mt-3 font-display text-2xl sm:text-3xl font-black text-stage-950">
              Jadwal & Pengingat Tanpa Tekanan
            </h1>
            <p className="mt-1 text-sm font-semibold text-slate-600">
              Atur rutinitas dan tugasmu pelan-pelan. Kalau ada yang terlewat, nggak apa-apa—masih bisa dilanjut kapan kamu siap!
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950/75 bg-sunny px-3 py-1.5 font-mono text-xs font-black">
            <Sparkles className="h-3.5 w-3.5" />
            +10 Sparks tugas selesai / hari
          </span>
        </div>
      </AnimatedContent>

      <AnimatePresence>
        {celebrationMsg && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10 }}
            className="rounded-2xl border-2 border-stage-950/75 bg-sunny px-5 py-3.5 text-xs sm:text-sm font-black text-stage-950 shadow-[4px_4px_0px_rgba(30,32,48,0.15)]"
          >
            {celebrationMsg}
          </motion.div>
        )}
      </AnimatePresence>

      <RubberSegment
        layoutId="calendar-view-segment"
        value={tab}
        onChange={setTab}
        options={[
          { value: "calendar", label: "📅 Kalender" },
          {
            value: "agenda",
            label: "📝 Semua Agenda",
            count: activeReminders.length,
          },
          {
            value: "archived",
            label: "📦 Arsip",
            count: reminders.length - activeReminders.length,
          },
        ]}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Monthly Calendar or Add Form */}
        <div className="space-y-6 lg:col-span-5">
          {tab === "calendar" && (
            <div className="rounded-[2rem] border-2 border-stage-950/75 bg-white p-5 shadow-[5px_6px_0px_rgba(30,32,48,0.14)]">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-lg font-black text-stage-950">
                  {MONTH_NAMES[viewMonth]} {viewYear}
                </h2>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => changeMonth(-1)}
                    aria-label="Bulan sebelumnya"
                    className="cursor-pointer rounded-xl border-2 border-stage-950/75 bg-white p-1.5 hover:bg-sunny"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => changeMonth(1)}
                    aria-label="Bulan berikutnya"
                    className="cursor-pointer rounded-xl border-2 border-stage-950/75 bg-white p-1.5 hover:bg-sunny"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center font-mono text-[10px] font-black text-slate-500">
                {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((d) => (
                  <div key={d} className="py-1">
                    {d}
                  </div>
                ))}
              </div>

              <div className="mt-1 grid grid-cols-7 gap-1.5">
                {calendarCells.map((cell, idx) => {
                  if (!cell) return <div key={`empty-${idx}`} />;
                  const isToday = cell.dateKey === todayKey;
                  const isSelected = cell.dateKey === selectedDateKey;
                  const dayItems = remindersByDate.get(cell.dateKey) ?? [];
                  return (
                    <button
                      key={cell.dateKey}
                      type="button"
                      onClick={() => {
                        setSelectedDateKey(cell.dateKey);
                        setDueDate(cell.dateKey);
                      }}
                      className={cn(
                        "relative flex h-11 cursor-pointer flex-col items-center justify-center rounded-xl border-2 text-xs font-black transition-all",
                        isSelected
                          ? "border-stage-950/75 bg-blue-600 text-white shadow-[4px_4px_0px_rgba(30,32,48,0.15)]"
                          : isToday
                            ? "border-stage-950/75 bg-sunny text-stage-950"
                            : "border-transparent bg-slate-50 text-stage-950 hover:border-stage-950/75"
                      )}
                    >
                      <span>{cell.day}</span>
                      {dayItems.length > 0 && (
                        <span
                          className={cn(
                            "mt-0.5 h-1.5 w-1.5 rounded-full",
                            isSelected ? "bg-sunny" : "bg-pink"
                          )}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Create Reminder Form */}
          <form
            onSubmit={handleCreate}
            className="rounded-[2rem] border-2 border-stage-950/75 bg-white p-5 shadow-[5px_6px_0px_rgba(30,32,48,0.14)]"
          >
            <h2 className="font-display text-lg font-black text-stage-950">
              + Tambah Pengingat Lembut
            </h2>

            <div className="mt-3 space-y-3">
              <input
                type="text"
                required
                maxLength={160}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Misal: Minum air & istirahat mata..."
                className="w-full rounded-2xl border-2 border-stage-950/75 bg-white px-4 py-2.5 text-sm font-bold focus:border-blue-600 focus:outline-none"
              />
              <input
                type="text"
                maxLength={280}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Catatan singkat (opsional)"
                className="w-full rounded-2xl border-2 border-stage-950/75 bg-white px-4 py-2.5 text-xs font-bold focus:border-blue-600 focus:outline-none"
              />

              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="rounded-2xl border-2 border-stage-950/75 bg-white px-3 py-2 text-xs font-black"
                />
                <input
                  type="time"
                  value={dueTime}
                  onChange={(e) => setDueTime(e.target.value)}
                  className="rounded-2xl border-2 border-stage-950/75 bg-white px-3 py-2 text-xs font-black"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  Object.keys(CATEGORY_META) as Array<ReminderItem["category"]>
                ).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={cn(
                      "cursor-pointer rounded-xl border-2 border-stage-950/75 px-2.5 py-1 text-[11px] font-black",
                      category === cat
                        ? `${CATEGORY_META[cat].bg} shadow-[4px_4px_0px_rgba(30,32,48,0.15)]`
                        : "bg-white text-stage-950"
                    )}
                  >
                    {CATEGORY_META[cat].label}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                disabled={saving || !title.trim()}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-2xl border-2 border-stage-950/75 bg-blue-600 px-4 py-3 text-xs font-black text-white shadow-[4px_4px_0px_rgba(30,32,48,0.15)] transition-all hover:-translate-y-0.5 disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                <span>{saving ? "Menyimpan..." : "Simpan Pengingat"}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right: To-Do & Reminders List */}
        <div className="lg:col-span-7">
          <div className="rounded-[2rem] border-2 border-stage-950/75 bg-white p-5 sm:p-6 shadow-[5px_6px_0px_rgba(30,32,48,0.14)]">
            <h2 className="font-display text-xl font-black text-stage-950">
              {tab === "calendar"
                ? `Agenda Tanggal ${selectedDateKey}`
                : tab === "archived"
                  ? "Pengingat di Arsip"
                  : "Semua Daftar Pengingat"}
            </h2>

            <div className="mt-4">
              <InteractiveList
                items={visibleList}
                keyExtractor={(item) => item.id}
                emptyState={
                  <div className="rounded-2xl border-2 border-dashed border-stage-950/25 bg-slate-50 p-8 text-center">
                    <p className="font-display text-base font-black text-stage-950">
                      Belum ada pengingat di sini 🌿
                    </p>
                    <p className="mt-1 text-xs font-semibold text-slate-500">
                      Santai aja—atau tambah satu hal kecil yang pengen kamu ingat di sebelah.
                    </p>
                  </div>
                }
                renderItem={(item) => {
                  const itemDateKey = toJakartaDateKey(item.dueAt);
                  const isPastDue = !item.isDone && itemDateKey < todayKey;
                  const catMeta = CATEGORY_META[item.category];
                  return (
                    <SwipeRow
                      isArchived={item.isArchived}
                      onSwipeAction={() => void handleToggleArchive(item)}
                    >
                      <div
                        className={cn(
                          "rounded-2xl border-2 border-stage-950/75 p-4 transition-colors",
                          item.isDone
                            ? "bg-mint-soft"
                            : "bg-white"
                        )}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex min-w-0 items-start gap-3">
                            <SpringCheck
                              checked={item.isDone}
                              onToggle={() => void handleToggleDone(item)}
                            />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={cn(
                                    "rounded-lg border border-stage-950/75 px-2 py-0.5 text-[10px] font-black",
                                    catMeta.bg
                                  )}
                                >
                                  {catMeta.label}
                                </span>
                                {isPastDue && (
                                  <span className="rounded-lg border border-stage-950/75 bg-peach-soft px-2 py-0.5 text-[10px] font-black text-stage-950">
                                    Masih bisa dilanjut pelan-pelan 💛
                                  </span>
                                )}
                              </div>

                              <h3
                                className={cn(
                                  "mt-1.5 text-sm sm:text-base font-black text-stage-950",
                                  item.isDone && "line-through opacity-65"
                                )}
                              >
                                {item.title}
                              </h3>
                              {item.description && (
                                <p className="mt-0.5 text-xs font-semibold text-slate-600">
                                  {item.description}
                                </p>
                              )}
                              <p className="mt-1.5 font-mono text-[10px] font-bold text-slate-500">
                                🕒{" "}
                                {new Intl.DateTimeFormat("id-ID", {
                                  timeZone: "Asia/Jakarta",
                                  dateStyle: "medium",
                                  timeStyle: "short",
                                }).format(new Date(item.dueAt))}
                              </p>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-1.5">
                            <BellToggle
                              enabled={item.notifyEnabled}
                              onToggle={() => void handleToggleBell(item)}
                            />
                            <button
                              type="button"
                              disabled={sendingEmailId === item.id}
                              onClick={() =>
                                void handleSendEmailReminder(item.id)
                              }
                              title="Kirim pengingat ke emailku"
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border-2 border-stage-950/75 bg-sky text-stage-950 hover:bg-blue-600 hover:text-white disabled:opacity-50"
                            >
                              <Mail className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleToggleArchive(item)}
                              title={item.isArchived ? "Pulihkan" : "Arsipkan"}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border-2 border-stage-950/75 bg-white hover:bg-peach"
                            >
                              {item.isArchived ? (
                                <ArchiveRestore className="h-4 w-4" />
                              ) : (
                                <Archive className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </div>

                        <div className="mt-3 flex justify-end border-t border-dashed border-stage-950/15 pt-2.5">
                          <HoldButton
                            label="Hapus"
                            holdingLabel="Tahan..."
                            onConfirm={() => handleDelete(item.id)}
                          />
                        </div>
                      </div>
                    </SwipeRow>
                  );
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {undoTarget && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-24 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-2xl border-2 border-stage-950/75 bg-stage-950 px-4 py-2.5 text-xs font-bold text-white shadow-[4px_4px_0px_rgba(37,99,235,0.25)]"
          >
            <span>
              {undoTarget.wasArchived
                ? "Pengingat dipulihkan"
                : "Pengingat diarsipkan"}
            </span>
            <FuseButton
              durationMs={5000}
              onUndo={() => void handleUndoArchive()}
              onExpire={() => setUndoTarget(null)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
