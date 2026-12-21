"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "motion/react";
import { Check, Loader2 } from "lucide-react";
import { KindyPet } from "@/components/pets/KindyPet";
import type { MoodType } from "@/db/schema";
import { MOOD_OPTIONS } from "@/lib/colors";
import {
  getDefaultAccessoryForStreak,
  MOOD_CONFIG,
  PET_ROSTER,
  type PetType,
} from "@/lib/kindy-theme";
import { cn } from "@/lib/utils";

export interface WeeklyMoodDay {
  dateKey: string;
  dayLabel: string;
  isToday: boolean;
  mood: MoodType | null;
}

export interface MoodJarItem {
  id: string;
  mood: MoodType;
  checkinDate: string;
}

export function MoodCheckinCard({
  userName,
  greeting,
  petType,
  currentStreak = 1,
  initialMood,
  initialNote,
  weeklyStrip,
  moodJar,
}: {
  userName: string;
  greeting: string;
  petType: PetType;
  currentStreak?: number;
  initialMood: MoodType | null;
  initialNote: string | null;
  weeklyStrip: WeeklyMoodDay[];
  moodJar: MoodJarItem[];
}) {
  const router = useRouter();
  const [selectedMood, setSelectedMood] = useState<MoodType | null>(initialMood);
  const [note, setNote] = useState(initialNote ?? "");
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [nudgeKey, setNudgeKey] = useState(0);

  const stageMood: MoodType = selectedMood ?? "happy";
  const stageTokens = MOOD_CONFIG[stageMood];
  const activeMoodMeta = MOOD_OPTIONS.find((m) => m.value === selectedMood);
  const streakAccessory = getDefaultAccessoryForStreak(currentStreak);

  async function saveMood(mood: MoodType, customNote?: string) {
    setSelectedMood(mood);
    setNudgeKey((prev) => prev + 1);
    setSaving(true);
    setSavedNotice(null);
    try {
      const res = await fetch("/api/mood", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mood, note: customNote ?? note }),
      });
      if (res.ok) {
        setSavedNotice("Tersimpan!");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex h-full flex-col justify-between gap-3.5">
      <div>
        <div className="inline-flex items-center gap-2 rounded-xl border-2 border-stage-950/75 bg-sky-soft px-3 py-1 font-mono text-[10px] font-black text-stage-950">
          ☀️ MOOD CHECK-IN • NO PRESSURE
        </div>

        {/* Header + Cropped Check-In Stage with Two-Tone Mood Background */}
        <div className="mt-2.5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-stage-950">
              {greeting}, {userName}!
            </h1>
            <p className="mt-1 text-xs sm:text-sm font-semibold text-slate-600">
              Lagi ngerasain apa hari ini? Pilih ekspresi{" "}
              <span className="font-extrabold text-[#23211E]">
                {PET_ROSTER[petType].name}
              </span>{" "}
              yang paling pas sama perasaanmu.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setNudgeKey((prev) => prev + 1)}
            style={{ backgroundColor: stageTokens.bgColor }}
            title="Klik untuk sapa sahabat Kindy-mu"
            className="stage-interactive relative flex h-24 w-full shrink-0 cursor-pointer items-end justify-center overflow-hidden rounded-2xl border-2 border-stage-950/75 px-3 transition-colors duration-300 sm:w-40"
          >
            <span className="pointer-events-none absolute left-2 top-1.5 rounded-full bg-[#FFFDF9]/85 px-2 py-0.5 font-mono text-[9px] font-black text-[#23211E]">
              {activeMoodMeta ? activeMoodMeta.label : "Mood Kamu"}
            </span>
            <div className="mascot-hover-target h-20 w-28">
              <div
                key={nudgeKey}
                className={cn(
                  "flex h-full w-full items-center justify-center",
                  nudgeKey > 0 ? "mascot-nudge" : "mascot-breathe"
                )}
              >
                <KindyPet
                  pet={petType}
                  mood={stageMood}
                  accessory={streakAccessory}
                  variant="crop"
                />
              </div>
            </div>
          </button>
        </div>

        {/* 6 Two-Tone Mood Check-In Buttons (Active button stays #FBBF24) */}
        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {MOOD_OPTIONS.map((option) => {
            const active = selectedMood === option.value;
            const tokens = MOOD_CONFIG[option.value];
            return (
              <motion.button
                key={option.value}
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => void saveMood(option.value)}
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-stage-950/75 px-2 py-2 text-xs font-black transition-all",
                  active
                    ? "bg-[#FBBF24] text-[#23211E] -translate-y-0.5 shadow-[4px_4px_0px_rgba(30,32,48,0.16)]"
                    : "bg-[#EFECE6]/75 text-[#23211E] hover:-translate-y-0.5 hover:bg-white hover:shadow-[2px_3px_0px_rgba(30,32,48,0.14)]"
                )}
              >
                <div
                  style={{ backgroundColor: tokens.bgColor }}
                  className="flex h-10 w-12 items-end justify-center overflow-hidden rounded-xl border border-stage-950/60"
                >
                  <KindyPet pet={petType} mood={option.value} variant="crop" />
                </div>
                <span>{option.label}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Supportive Reply + Note Input */}
      <div className="space-y-3">
        {activeMoodMeta && (
          <motion.div
            key={activeMoodMeta.value}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ backgroundColor: stageTokens.bgColor }}
            className="rounded-2xl border-2 border-stage-950/75 px-4 py-3 text-xs sm:text-sm font-bold text-[#23211E] shadow-[2px_3px_0px_rgba(30,32,48,0.12)]"
          >
            {activeMoodMeta.reply}
          </motion.div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (selectedMood) {
              void saveMood(selectedMood, note);
            }
          }}
          className="flex flex-col gap-2 sm:flex-row"
        >
          <input
            type="text"
            maxLength={280}
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              setSavedNotice(null);
            }}
            placeholder="Catatan singkat perasaanmu hari ini (opsional)..."
            className="flex-1 rounded-2xl border-2 border-stage-950/75 bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-stage-950 placeholder:text-slate-400 focus:border-blue-600 focus:shadow-[3px_3px_0px_rgba(37,99,235,0.22)] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!selectedMood || saving}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl border-2 border-stage-950/75 bg-blue-600 px-4 py-2.5 text-xs font-black text-white transition-all hover:-translate-y-0.5 hover:shadow-[2px_3px_0px_rgba(30,32,48,0.15)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : savedNotice ? (
              <Check className="h-3.5 w-3.5" />
            ) : null}
            <span>{savedNotice ?? "Simpan Mood"}</span>
          </button>
        </form>

        {/* 7-Day Weekly Mood Strip + Mood Jar Preview */}
        <div className="grid grid-cols-1 gap-3 pt-1 lg:grid-cols-12">
          <div className="rounded-2xl border-2 border-stage-950/75 bg-surface-variant p-3 lg:col-span-7">
            <p className="mb-2 font-mono text-[10px] font-black uppercase text-slate-500">
              Minggu Ini
            </p>
            <div className="grid grid-cols-7 gap-1.5">
              {weeklyStrip.map((day) => {
                const displayMood =
                  day.isToday && selectedMood ? selectedMood : day.mood;
                const moodMeta = MOOD_OPTIONS.find(
                  (m) => m.value === displayMood
                );
                const dayTokens = displayMood ? MOOD_CONFIG[displayMood] : null;
                return (
                  <div
                    key={day.dateKey}
                    className="flex flex-col items-center gap-1"
                  >
                    <span className="font-mono text-[9px] font-bold text-slate-500">
                      {day.dayLabel}
                    </span>
                    <div
                      title={
                        moodMeta ? `${day.dateKey}: ${moodMeta.label}` : day.dateKey
                      }
                      style={{
                        backgroundColor: dayTokens ? dayTokens.bgColor : "#FFFFFF",
                      }}
                      className={cn(
                        "flex h-9 w-9 items-end justify-center overflow-hidden rounded-xl border-2",
                        day.isToday
                          ? "border-blue-600"
                          : "border-stage-950/60"
                      )}
                    >
                      {displayMood ? (
                        <KindyPet
                          pet={petType}
                          mood={displayMood}
                          variant="crop"
                          size={34}
                        />
                      ) : (
                        <span className="mb-3 h-2 w-2 rounded-full bg-slate-300" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border-2 border-stage-950/75 bg-warm-paper p-3 lg:col-span-5">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10px] font-black uppercase text-slate-500">
                My Mood Jar
              </p>
              <span className="font-mono text-[10px] font-black text-stage-950">
                {moodJar.length} emosi
              </span>
            </div>
            <div className="mt-2 flex min-h-[44px] flex-wrap items-end gap-1.5 rounded-xl border border-stage-950/20 bg-white p-2">
              {moodJar.length === 0 ? (
                <span className="text-[10px] font-bold text-slate-400">
                  Pilih mood buat isi toplesmu!
                </span>
              ) : (
                moodJar.map((item) => {
                  const meta = MOOD_OPTIONS.find((m) => m.value === item.mood);
                  const jarColor = MOOD_CONFIG[item.mood]?.charColor ?? "#FBBF24";
                  return (
                    <span
                      key={item.id}
                      title={`${item.checkinDate} • ${meta?.label ?? item.mood}`}
                      style={{ backgroundColor: jarColor }}
                      className="h-4 w-4 rounded-full border border-stage-950/75"
                    />
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
