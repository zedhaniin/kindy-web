"use client";

import { useState } from "react";
import {
  CloudRain,
  Flame,
  Loader2,
  Meh,
  Smile,
  Sparkles,
  Wind,
  Zap,
} from "lucide-react";
import { MoodPeekMonster } from "@/components/mascot/MoodPeekMonster";
import type { MoodType } from "@/db/schema";
import { MOOD_CONTEXT_TAGS, MOOD_LIST, MOOD_MAP } from "@/lib/moods";
import { cn } from "@/lib/utils";

const MOOD_ICONS: Record<MoodType, typeof Smile> = {
  happy: Smile,
  calm: Wind,
  energized: Zap,
  neutral: Meh,
  sad: CloudRain,
  anxious: Sparkles,
  angry: Flame,
};

export interface CheckInCompletedPayload {
  mood: MoodType;
  affirmation: { id: string; message: string };
  currentStreak?: number;
}

export function MoodCheckInView({
  initialMood = null,
  onCompleted,
  onCancel,
  isModal = false,
}: {
  initialMood?: MoodType | null;
  onCompleted?: (payload: CheckInCompletedPayload) => void;
  onCancel?: () => void;
  isModal?: boolean;
}) {
  const [selectedMood, setSelectedMood] = useState<MoodType | null>(
    initialMood
  );
  const [hoveredMood, setHoveredMood] = useState<MoodType | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [noteShort, setNoteShort] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previewMood = hoveredMood ?? selectedMood;
  const previewMeta = previewMood ? MOOD_MAP[previewMood] : null;

  // Map column position (-1, 0, +1) to subtle horizontal eye glance
  const moodIndex = previewMood
    ? MOOD_LIST.findIndex((m) => m.key === previewMood)
    : -1;
  const glanceX =
    moodIndex === -1 || moodIndex === 6
      ? 0
      : moodIndex % 3 === 0
        ? -3
        : moodIndex % 3 === 2
          ? 3
          : 0;

  const mainGridMoods = MOOD_LIST.filter((m) => m.key !== "neutral");
  const neutralMood = MOOD_MAP.neutral;

  function toggleTag(tag: string) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  async function handleSave() {
    if (!selectedMood || saving) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/mood", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mood: selectedMood,
          tags: selectedTags,
          noteShort: noteShort.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Gagal menyimpan mood.");
        setSaving(false);
        return;
      }

      onCompleted?.({
        mood: selectedMood,
        affirmation: data.affirmation,
        currentStreak: data.streak?.currentStreak,
      });
    } catch {
      setError("Gagal menghubungi server.");
      setSaving(false);
    }
  }

  return (
    <div
      className={cn(
        "flex flex-col justify-between overflow-hidden bg-bg-base text-text-primary",
        isModal
          ? "min-h-[86vh] w-full max-w-lg rounded-[28px] border border-[var(--border-ui)] shadow-[var(--shadow-neu-up)]"
          : "min-h-[calc(100vh-7rem)] w-full rounded-[28px] border border-[var(--border-soft)] bg-bg-surface shadow-[var(--shadow-neu-up)]"
      )}
    >
      {/* Top Question & Mood Grid (Plopp-style calm top canvas) */}
      <div className="px-5 pt-6 pb-4 sm:px-8 sm:pt-7">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-text-primary sm:text-2xl">
              Gimana perasaanmu hari ini?
            </h1>
            <p className="mt-1 text-xs text-text-secondary sm:text-sm">
              Pilih yang paling dekat sama rasamu sekarang.
            </p>
          </div>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="cursor-pointer rounded-full px-3 py-1 text-xs font-semibold text-text-secondary hover:bg-bg-sunken hover:text-text-primary"
            >
              Nanti dulu
            </button>
          )}
        </div>

        {/* 3x2 Emotion Grid + 1 wide button (Biasa Saja) */}
        <div className="mt-5 grid grid-cols-3 gap-2.5">
          {mainGridMoods.map((item) => {
            const Icon = MOOD_ICONS[item.key];
            const active = selectedMood === item.key;
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={active}
                onMouseEnter={() => setHoveredMood(item.key)}
                onMouseLeave={() => setHoveredMood(null)}
                onClick={() => setSelectedMood(item.key)}
                style={
                  active
                    ? {
                        backgroundColor: item.badgeBgVar,
                        color: item.badgeFgVar,
                      }
                    : undefined
                }
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border px-2.5 py-3 text-xs font-semibold transition-all",
                  active
                    ? "border-[var(--brand-primary)] ring-2 ring-[var(--brand-primary)]/40 shadow-[var(--shadow-neu-up)] -translate-y-0.5"
                    : "border-[var(--border-ui)] bg-bg-surface text-text-primary hover:bg-bg-sunken"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}

          {/* 3rd row wide button: Biasa Saja */}
          <button
            type="button"
            aria-pressed={selectedMood === neutralMood.key}
            onMouseEnter={() => setHoveredMood(neutralMood.key)}
            onMouseLeave={() => setHoveredMood(null)}
            onClick={() => setSelectedMood(neutralMood.key)}
            style={
              selectedMood === neutralMood.key
                ? {
                    backgroundColor: neutralMood.badgeBgVar,
                    color: neutralMood.badgeFgVar,
                  }
                : undefined
            }
            className={cn(
              "col-span-3 flex cursor-pointer items-center justify-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-semibold transition-all",
              selectedMood === neutralMood.key
                ? "border-[var(--brand-primary)] ring-2 ring-[var(--brand-primary)]/40 shadow-[var(--shadow-neu-up)]"
                : "border-[var(--border-ui)] bg-bg-surface text-text-primary hover:bg-bg-sunken"
            )}
          >
            <Meh className="h-4 w-4 shrink-0" />
            <span>{neutralMood.label}</span>
          </button>
        </div>

        {/* Optional Context Tags + Short Note */}
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {MOOD_CONTEXT_TAGS.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleTag(tag)}
                  className={cn(
                    "cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                    active
                      ? "border-[var(--brand-primary)] bg-[var(--brand-pastel)] text-text-primary font-semibold"
                      : "border-[var(--border-soft)] bg-bg-surface text-text-secondary hover:border-[var(--border-ui)]"
                  )}
                >
                  {tag}
                </button>
              );
            })}
          </div>

          <input
            type="text"
            maxLength={200}
            value={noteShort}
            onChange={(e) => setNoteShort(e.target.value)}
            placeholder="Mau tambahin catatan singkat? (opsional)"
            className="w-full rounded-2xl border border-[var(--border-ui)] bg-bg-surface px-4 py-2.5 text-xs text-text-primary placeholder:text-text-secondary/65 focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20 sm:text-sm"
          />
        </div>

        {error && (
          <p className="mt-2 text-xs font-medium text-[var(--semantic-expense)]">
            {error}
          </p>
        )}

        <button
          type="button"
          disabled={!selectedMood || saving}
          onClick={() => void handleSave()}
          className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[var(--border-ui)] bg-[#0F2033] px-5 py-3.5 text-sm font-semibold text-[#F8FAFC] shadow-[var(--shadow-neu-up)] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-[#64B8E8] dark:text-[#0F2033]"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{saving ? "Menyimpan..." : "Simpan Mood"}</span>
        </button>
      </div>

      {/* Bottom ~35%: Interactive MoodPeekMonster + 1-line Validation Copy */}
      <div className="flex flex-col items-center justify-end pt-2">
        <p className="mb-2 min-h-[20px] px-4 text-center text-xs font-semibold text-text-primary sm:text-sm">
          {previewMeta
            ? `“${previewMeta.validationCopy}”`
            : "Sentuh salah satu emosi di atas ya."}
        </p>
        <MoodPeekMonster
          mood={previewMood}
          glanceX={glanceX}
          size={215}
          className="-mb-1"
        />
      </div>
    </div>
  );
}
