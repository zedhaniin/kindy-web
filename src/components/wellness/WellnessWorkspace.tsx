"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Bell,
  Check,
  Droplets,
  Dumbbell,
  Loader2,
  Minus,
  Moon,
  Plus,
  Sparkles,
  Trash2,
  Utensils,
  X,
} from "lucide-react";
import { MoodPeekMonster } from "@/components/mascot/MoodPeekMonster";
import {
  ActivityRingsCard,
  type KindyActivityRingItem,
} from "@/components/wellness/ActivityRingsCard";
import { WaterBottleGraphic } from "@/components/wellness/WaterBottleGraphic";
import type { HabitType } from "@/db/schema";
import type { HabitWithTodayDto } from "@/lib/wellness";
import { cn } from "@/lib/utils";

const HABIT_ICONS: Record<HabitType, typeof Droplets> = {
  water: Droplets,
  meal: Utensils,
  sleep: Moon,
  exercise: Dumbbell,
  custom: Sparkles,
};

export function WellnessWorkspace({
  todayLocal,
  initialHabits,
}: {
  todayLocal: string;
  initialHabits: HabitWithTodayDto[];
}) {
  const [habits, setHabits] = useState<HabitWithTodayDto[]>(initialHabits);
  const [affirmationToast, setAffirmationToast] = useState<string | null>(null);

  // Add custom habit form
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState("");
  const [targetValue, setTargetValue] = useState(1);
  const [unit, setUnit] = useState("kali");
  const [reminderTime, setReminderTime] = useState("");
  const [saving, setSaving] = useState(false);

  const waterHabit = habits.find((h) => h.type === "water");
  const otherHabits = habits.filter((h) => h.type !== "water");

  async function handleStep(habit: HabitWithTodayDto, delta: number) {
    const nextVal = Math.max(0, Math.min(99, habit.todayValue + delta));
    setHabits((prev) =>
      prev.map((h) =>
        h.id === habit.id
          ? {
              ...h,
              todayValue: nextVal,
              completed: nextVal >= h.targetValue,
            }
          : h
      )
    );

    const res = await fetch("/api/wellness", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "step", habitId: habit.id, delta }),
    });
    const data = await res.json();
    if (res.ok && data.affirmation?.message) {
      setAffirmationToast(data.affirmation.message);
    }
  }

  async function handleUpdateReminder(
    habit: HabitWithTodayDto,
    nextTime: string
  ) {
    const normalized = nextTime ? `${nextTime}:00` : null;
    setHabits((prev) =>
      prev.map((h) =>
        h.id === habit.id ? { ...h, reminderTime: normalized } : h
      )
    );
    await fetch("/api/wellness", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_habit",
        habitId: habit.id,
        reminderTime: nextTime || null,
      }),
    });
  }

  async function handleCreateHabit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || saving) return;
    setSaving(true);
    try {
      const res = await fetch("/api/wellness", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_habit",
          name: name.trim(),
          targetValue,
          unit: unit.trim() || "kali",
          reminderTime: reminderTime || null,
        }),
      });
      const data = await res.json();
      if (res.ok && data.habit) {
        setHabits((prev) => [...prev, data.habit]);
        setName("");
        setTargetValue(1);
        setUnit("kali");
        setReminderTime("");
        setShowAdd(false);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteHabit(id: string) {
    const prev = habits;
    setHabits((curr) => curr.filter((h) => h.id !== id));
    const res = await fetch("/api/wellness", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete_habit", habitId: id }),
    });
    if (!res.ok) setHabits(prev);
  }

  const waterPercent = waterHabit
    ? Math.min(
        100,
        Math.round((waterHabit.todayValue / waterHabit.targetValue) * 100)
      )
    : 0;

  const totalCompletedHabits = habits.filter((h) => h.completed).length;
  const mealHabit = habits.find((h) => h.type === "meal");
  const moveOrSleepHabit =
    habits.find((h) => h.type === "exercise") ??
    habits.find((h) => h.type === "sleep");

  const activityRings: KindyActivityRingItem[] = [
    ...(waterHabit
      ? [
          {
            id: "water",
            label: "Hidrasi",
            current: waterHabit.todayValue,
            target: waterHabit.targetValue,
            unit: waterHabit.unit,
            color: "#006BA0",
            colorEnd: "#56B7EA",
            bgTint: "var(--brand-pastel)",
          },
        ]
      : []),
    ...(mealHabit
      ? [
          {
            id: "meal",
            label: mealHabit.name,
            current: mealHabit.todayValue,
            target: mealHabit.targetValue,
            unit: mealHabit.unit,
            color: "#18864D",
            colorEnd: "#49C580",
            bgTint: "var(--mood-calm-bg)",
          },
        ]
      : []),
    moveOrSleepHabit
      ? {
          id: "move",
          label: moveOrSleepHabit.name,
          current: moveOrSleepHabit.todayValue,
          target: moveOrSleepHabit.targetValue,
          unit: moveOrSleepHabit.unit,
          color: "#D97706",
          colorEnd: "#FCD34D",
          bgTint: "var(--mood-happy-bg)",
        }
      : {
          id: "overall",
          label: "Total Habit",
          current: totalCompletedHabits,
          target: Math.max(1, habits.length),
          unit: "habit",
          color: "#D97706",
          colorEnd: "#FCD34D",
          bgTint: "var(--mood-happy-bg)",
        },
  ];

  const habitColors = ["#C6E8D6", "#FEE88C", "#C6E8F8", "#FED6B8"];

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-[family-name:var(--font-fredoka)] text-2xl font-bold tracking-tight text-[#0F2033] sm:text-3xl">
            Wellness
          </h1>
          <p className="mt-1 text-sm text-[#3C5269]">
            Rawat kebiasaan dasar harian ({todayLocal}) pelan-pelan aja.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd((p) => !p)}
          className="kindy-pill-btn inline-flex cursor-pointer items-center gap-2 bg-[#0F2033] px-5 py-2.5 text-xs font-bold text-[#FEE88C]"
        >
          <Plus className="h-4 w-4" />
          <span>Habit Kustom</span>
        </button>
      </header>

      <AnimatePresence>
        {affirmationToast && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-center justify-between gap-3 rounded-[24px] border-2 border-[#0F2033] bg-[#C6E8D6] px-4 py-3 text-[#0F2033] shadow-[0_4px_0_#0F2033]"
          >
            <div className="flex items-center gap-3">
              <MoodPeekMonster mood="happy" cheering outlined size={64} />
              <p className="text-xs font-bold sm:text-sm">
                “{affirmationToast}”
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

      {/* Custom Habit Form */}
      <AnimatePresence>
        {showAdd && (
          <motion.form
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            onSubmit={handleCreateHabit}
            className="space-y-3 rounded-[28px] border-2 border-[#0F2033] bg-[#F8FAFC] p-5 shadow-[0_5px_0_#0F2033]"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-fredoka)] text-base font-bold text-[#0F2033]">
                Tambah Kebiasaan Baik Sendiri
              </h2>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                aria-label="Tutup form"
                className="bento-interactive cursor-pointer rounded-full p-1.5 text-[#0F2033]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <input
                type="text"
                required
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama habit (mis. Vitamin)"
                className="rounded-2xl border-2 border-[#0F2033] bg-[#FBF7F0] px-3.5 py-2 text-xs font-medium text-[#0F2033] sm:col-span-2"
              />
              <div className="flex gap-2">
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={targetValue}
                  onChange={(e) => setTargetValue(Number(e.target.value) || 1)}
                  className="w-16 rounded-2xl border-2 border-[#0F2033] bg-[#FBF7F0] px-2.5 py-2 text-center font-mono text-xs font-bold text-[#0F2033]"
                />
                <input
                  type="text"
                  maxLength={24}
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  placeholder="satuan"
                  className="min-w-0 flex-1 rounded-2xl border-2 border-[#0F2033] bg-[#FBF7F0] px-3 py-2 text-xs font-medium text-[#0F2033]"
                />
              </div>
              <input
                type="time"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                className="rounded-2xl border-2 border-[#0F2033] bg-[#FBF7F0] px-3 py-2 font-mono text-xs font-bold text-[#0F2033]"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="kindy-pill-btn inline-flex cursor-pointer items-center gap-1.5 bg-[#FEE88C] px-5 py-2 text-xs font-bold text-[#0F2033]"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Simpan Habit</span>
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Activity Rings + Water Tracker */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <ActivityRingsCard
            rings={activityRings}
            className="h-full"
          />
        </div>

        {/* Water Tracker Hero Card */}
        {waterHabit && (
          <section className="grid grid-cols-1 items-center gap-5 rounded-[28px] border-2 border-[#0F2033] bg-[#AEE2FA] p-6 shadow-[0_5px_0_#0F2033] sm:grid-cols-12 lg:col-span-7">
            <div className="flex justify-center sm:col-span-4">
              <WaterBottleGraphic
                percent={waterPercent}
                completed={waterHabit.completed}
                onAddGlass={() => void handleStep(waterHabit, 1)}
                onCommitPercent={(nextPct) => {
                  const nextVal = Math.round(
                    (nextPct / 100) * waterHabit.targetValue
                  );
                  const delta = nextVal - waterHabit.todayValue;
                  if (delta !== 0) {
                    void handleStep(waterHabit, delta);
                  }
                }}
              />
            </div>

            <div className="space-y-3 text-center sm:col-span-8 sm:text-left">
              <div className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#0F2033] bg-[#F8FAFC] px-3 py-1 text-xs font-bold text-[#0F2033]">
                <Droplets className="h-3.5 w-3.5 text-[#006BA0]" />
                <span>Water Tracker Harian</span>
              </div>

              <div className="flex items-baseline justify-center gap-2 sm:justify-start">
                <span className="font-[family-name:var(--font-titan)] text-4xl tabular-nums text-[#0F2033]">
                  {waterHabit.todayValue}
                </span>
                <span className="font-mono text-sm font-bold text-[#0F2033]/75 tabular-nums">
                  / {waterHabit.targetValue} {waterHabit.unit}
                </span>
              </div>

              <p className="text-xs font-medium leading-relaxed text-[#0F2033]/85">
                {waterHabit.completed
                  ? "Target minum hari ini tercapai. Keren!"
                  : "Satu teguk atau satu gelas kecil juga dihitung kok. Klik atau geser botolnya, lalu tap +1 Gelas."}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1 sm:justify-start">
                <button
                  type="button"
                  disabled={waterHabit.todayValue <= 0}
                  onClick={() => void handleStep(waterHabit, -1)}
                  aria-label="Kurangi 1 gelas"
                  className="bento-interactive inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#F8FAFC] text-[#0F2033] disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => void handleStep(waterHabit, 1)}
                  className="kindy-pill-btn inline-flex cursor-pointer items-center gap-2 bg-[#0F2033] px-5 py-2.5 text-sm font-bold text-[#FEE88C]"
                >
                  <Plus className="h-4 w-4" />
                  <span>+1 Gelas</span>
                </button>

                <label className="inline-flex items-center gap-2 rounded-full border border-[#0F2033]/25 bg-[#F8FAFC]/85 px-3 py-1 text-[11px] font-semibold text-[#0F2033]">
                  <Bell className="h-3 w-3 text-[#006BA0]" />
                  <span>Pengingat:</span>
                  <input
                    type="time"
                    value={waterHabit.reminderTime?.slice(0, 5) ?? ""}
                    onChange={(e) =>
                      void handleUpdateReminder(waterHabit, e.target.value)
                    }
                    className="bg-transparent font-mono text-[11px] font-bold text-[#0F2033] focus:outline-none"
                  />
                </label>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Other Daily Habits (Meal, Sleep, Exercise, Custom) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {otherHabits.map((h, idx) => {
          const Icon = HABIT_ICONS[h.type] ?? Sparkles;
          const tintBg = habitColors[idx % habitColors.length];
          return (
            <div
              key={h.id}
              style={{ backgroundColor: h.completed ? tintBg : "#F8FAFC" }}
              className="flex flex-col justify-between gap-4 rounded-[26px] border-2 border-[#0F2033] p-5 shadow-[0_5px_0_#0F2033] transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    style={{ backgroundColor: tintBg }}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[#0F2033] text-[#0F2033]"
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="font-[family-name:var(--font-fredoka)] text-base font-bold text-[#0F2033]">
                      {h.name}
                    </h2>
                    <p className="font-mono text-xs font-bold tabular-nums text-[#3C5269]">
                      {h.todayValue} / {h.targetValue} {h.unit}
                    </p>
                  </div>
                </div>

                {h.type === "custom" && (
                  <button
                    type="button"
                    onClick={() => void handleDeleteHabit(h.id)}
                    aria-label={`Hapus ${h.name}`}
                    className="cursor-pointer rounded-full p-1.5 text-[#942929] hover:bg-[#F6C6C6]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-[#0F2033]/10 pt-3">
                <label className="inline-flex items-center gap-1.5 rounded-full border border-[#0F2033]/20 bg-[#FBF7F0] px-2.5 py-1 text-[11px] font-semibold text-[#3C5269]">
                  <Bell className="h-3 w-3" />
                  <input
                    type="time"
                    value={h.reminderTime?.slice(0, 5) ?? ""}
                    onChange={(e) =>
                      void handleUpdateReminder(h, e.target.value)
                    }
                    className="bg-transparent font-mono text-[11px] font-bold text-[#0F2033] focus:outline-none"
                  />
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={h.todayValue <= 0}
                    onClick={() => void handleStep(h, -1)}
                    aria-label={`Kurangi ${h.name}`}
                    className="bento-interactive inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#F8FAFC] text-[#0F2033] disabled:opacity-40"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>

                  {h.targetValue === 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        void handleStep(h, h.completed ? -1 : 1)
                      }
                      className={cn(
                        "bento-interactive inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold",
                        h.completed
                          ? "bg-[#0F2033] text-[#FEE88C]"
                          : "bg-[#F8FAFC] text-[#0F2033]"
                      )}
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>{h.completed ? "Selesai" : "Tandai"}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void handleStep(h, 1)}
                      className="bento-interactive inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#FEE88C] px-4 py-1.5 text-xs font-bold text-[#0F2033]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Tambah</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
