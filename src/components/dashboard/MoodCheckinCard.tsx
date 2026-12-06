"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Check, Loader2 } from "lucide-react";
import type { MoodType } from "@/db/schema";
import { MOOD_OPTIONS } from "@/lib/colors";
import { cn } from "@/lib/utils";

export function MoodCheckinCard({
  userName,
  greeting,
  initialMood,
  initialNote,
}: {
  userName: string;
  greeting: string;
  initialMood: MoodType | null;
  initialNote: string | null;
}) {
  const [selectedMood, setSelectedMood] = useState<MoodType | null>(initialMood);
  const [note, setNote] = useState(initialNote ?? "");
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const activeMoodMeta = MOOD_OPTIONS.find((m) => m.value === selectedMood);

  async function saveMood(mood: MoodType, customNote?: string) {
    setSelectedMood(mood);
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
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex h-full flex-col justify-between gap-5">
      <div>
        <div className="inline-flex items-center gap-2 rounded-xl border-2 border-stage-950 bg-sky px-3 py-1 font-mono text-[11px] font-black text-stage-950">
          ☀️ DAILY CHECK-IN • NO PRESSURE
        </div>
        <h1 className="mt-3 font-display text-2xl sm:text-3xl font-black tracking-tight text-stage-950">
          {greeting}, {userName}!
        </h1>
        <p className="mt-1 text-sm font-semibold text-slate-600">
          Lagi ngerasain apa hari ini? Nggak ada jawaban yang salah kok.
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-6">
          {MOOD_OPTIONS.map((option) => {
            const active = selectedMood === option.value;
            return (
              <motion.button
                key={option.value}
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => void saveMood(option.value)}
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-stage-950 px-2 py-2.5 text-xs font-black transition-all",
                  active
                    ? `${option.bg} -translate-y-0.5 shadow-[4px_4px_0px_#090514]`
                    : "bg-white text-stage-950 hover:-translate-y-0.5 hover:bg-slate-50 hover:shadow-[3px_3px_0px_#090514]"
                )}
              >
                <span className="text-xl leading-none">{option.emoji}</span>
                <span>{option.label}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        {activeMoodMeta && (
          <motion.div
            key={activeMoodMeta.value}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border-2 border-stage-950 bg-sunny px-4 py-3 text-xs sm:text-sm font-bold text-stage-950 shadow-[3px_3px_0px_#090514]"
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
          className="flex flex-col sm:flex-row gap-2"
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
            className="flex-1 rounded-2xl border-2 border-stage-950 bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-stage-950 placeholder:text-slate-400 focus:border-blue-600 focus:shadow-[3px_3px_0px_#2563eb] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!selectedMood || saving}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl border-2 border-stage-950 bg-blue-600 px-4 py-2.5 text-xs font-black text-white transition-all hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_#090514] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : savedNotice ? (
              <Check className="h-3.5 w-3.5" />
            ) : null}
            <span>{savedNotice ?? "Simpan Mood"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
