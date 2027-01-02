"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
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
import { BreathingModal } from "@/components/home/BreathingModal";
import { KindySpeechBubble } from "@/components/mascot/KindySpeechBubble";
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
  const shouldReduceMotion = useReducedMotion();
  const [selectedMood, setSelectedMood] = useState<MoodType>(
    initialMood ?? "happy"
  );
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [noteShort, setNoteShort] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [breathingOpen, setBreathingOpen] = useState(false);

  const moodIndex = Math.max(
    0,
    MOOD_LIST.findIndex((m) => m.key === selectedMood)
  );
  const activeMoodMeta = MOOD_MAP[selectedMood];
  const ActiveMoodIcon = MOOD_ICONS[selectedMood];

  // Layered circular clip-path ripples for fluid slider scrubbing
  const [moodRipples, setMoodRipples] = useState<
    { id: number; bg: string; originX: number }[]
  >(() => [{ id: 0, bg: activeMoodMeta.badgeBgVar, originX: 16 }]);

  function handlePickMood(mKey: MoodType, idx: number) {
    if (mKey === selectedMood) return;
    const originX = Math.round(12 + (idx / 6) * 76);
    setMoodRipples((curr) => [
      ...curr.slice(-4),
      {
        id: (curr[curr.length - 1]?.id ?? 0) + 1,
        bg: MOOD_MAP[mKey].badgeBgVar,
        originX,
      },
    ]);
    setSelectedMood(mKey);
  }

  function toggleTag(tag: string) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  async function handleSave() {
    if (saving) return;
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
    <>
      <div
        style={{
          backgroundColor: moodRipples[0]?.bg ?? activeMoodMeta.badgeBgVar,
          borderColor: activeMoodMeta.softBorderHex,
          borderBottomColor: activeMoodMeta.softLipHex,
        }}
        className={cn(
          "relative flex flex-col justify-between overflow-hidden rounded-[32px] border-2 border-b-[4px] text-[#0F2033] transition-colors duration-300",
          isModal
            ? "max-h-[92vh] w-full max-w-xl overflow-y-auto"
            : "min-h-[calc(100vh-7rem)] w-full"
        )}
      >
      {/* Layered Smooth Circular Ripple Background */}
      {moodRipples.map((r) => (
        <motion.div
          key={`checkin-ripple-${r.id}`}
          aria-hidden="true"
          initial={
            shouldReduceMotion
              ? { opacity: 0 }
              : { clipPath: `circle(0% at ${r.originX}% 62%)` }
          }
          animate={
            shouldReduceMotion
              ? { opacity: 1 }
              : { clipPath: `circle(160% at ${r.originX}% 62%)` }
          }
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          style={{ backgroundColor: r.bg }}
          className="pointer-events-none absolute inset-0"
        />
      ))}

      {/* Top Header + Cancel (Clean Header without Eyebrow) */}
      <div className="relative z-10 flex items-start justify-between gap-3 px-5 pt-5 sm:px-7 sm:pt-6">
        <div>
          <h1 className="font-[family-name:var(--font-fredoka)] text-2xl font-bold leading-[1.1] tracking-tight text-[#0F2033] sm:text-3xl">
            Lagi Ngerasa Gimana?
          </h1>
          <p className="mt-1 text-xs font-semibold text-[#0F2033]/80">
            Pilih suasana hatimu hari ini · <span className="font-mono tabular-nums">+15 XP</span>
          </p>
        </div>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="duo-btn-secondary shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold"
          >
            Nanti dulu
          </button>
        )}
      </div>

      {/* Centered Dynamic Speech Bubble + Large 2D Monster */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-end px-4 pt-4">
        <KindySpeechBubble
          variant="soft"
          align="center"
          className="mb-2.5 max-w-[320px] text-center"
        >
          <p className="text-xs font-bold leading-snug text-[#0F2033] sm:text-sm">
            “{activeMoodMeta.validationCopy}”
          </p>
        </KindySpeechBubble>

        <div className="-mb-2 transition-transform duration-300">
          <MoodPeekMonster
            mood={selectedMood}
            glanceX={moodIndex - 3}
            outlined
            size={200}
            className="h-auto w-[172px] sm:w-[200px]"
          />
        </div>
      </div>

      {/* Bottom Interactive Dock: Spring Slider + Tags + Note + Save */}
      <div className="duo-card relative z-20 mx-3 mb-3 rounded-[28px] p-4 sm:mx-5 sm:mb-5 sm:p-5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <label
            htmlFor="checkin-mood-slider"
            className="inline-flex items-center gap-2 text-xs font-bold text-[#0F2033]"
          >
            <span>Mood kamu:</span>
            <span
              style={{
                backgroundColor: activeMoodMeta.badgeBgVar,
                color: activeMoodMeta.badgeFgVar,
                borderColor: activeMoodMeta.softBorderHex,
              }}
              className="inline-flex items-center gap-1 rounded-full border-[1.5px] px-2.5 py-0.5 text-[11px] font-bold"
            >
              <ActiveMoodIcon aria-hidden="true" className="h-3 w-3" />
              <span>{activeMoodMeta.label}</span>
            </span>
          </label>
          <span className="font-mono text-[11px] font-bold tabular-nums text-[#3C5269]">
            {moodIndex + 1}/7
          </span>
        </div>

        {/* Spring Mood Slider */}
        <div className="relative py-2.5">
          <div className="relative mx-[2.5%] h-3.5 overflow-hidden rounded-full border-2 border-[#7A94AC] bg-[#E4ECF4]">
            <motion.div
              initial={false}
              animate={{
                width: `${4.9 + (moodIndex / 6) * 90.2}%`,
              }}
              transition={
                shouldReduceMotion
                  ? { duration: 0.1 }
                  : { type: "spring", stiffness: 320, damping: 28 }
              }
              className="h-full rounded-full bg-[#006BA0]"
            />
          </div>

          <div className="pointer-events-none absolute inset-y-0 inset-x-[7.1428%]">
            {MOOD_LIST.map((m, idx) => (
              <span
                key={m.key}
                style={{ left: `${(idx / 6) * 100}%` }}
                className={cn(
                  "absolute top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-200",
                  idx <= moodIndex ? "bg-[#F8FAFC]" : "bg-[#7A94AC]/55"
                )}
              />
            ))}

            <motion.div
              initial={false}
              animate={{
                left: `${(moodIndex / 6) * 100}%`,
                backgroundColor: activeMoodMeta.badgeBgVar,
                borderColor: activeMoodMeta.softBorderHex,
                borderBottomColor: activeMoodMeta.softLipHex,
              }}
              transition={
                shouldReduceMotion
                  ? { duration: 0.1 }
                  : { type: "spring", stiffness: 340, damping: 26 }
              }
              className="absolute top-1/2 z-10 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-b-[3px] text-[#0F2033]"
            >
              <ActiveMoodIcon aria-hidden="true" className="h-3.5 w-3.5" />
            </motion.div>
          </div>

          <input
            id="checkin-mood-slider"
            type="range"
            min={0}
            max={6}
            step={1}
            value={moodIndex}
            onChange={(e) => {
              const idx = Number(e.target.value);
              const target = MOOD_LIST[idx];
              if (target) handlePickMood(target.key, idx);
            }}
            aria-label="Pilih mood dengan slider"
            className="absolute inset-y-0 left-[2.5%] z-20 w-[95%] cursor-pointer opacity-0"
          />
        </div>

        {/* 7 Mood Quick Icons */}
        <div className="mt-1 grid grid-cols-7 gap-0.5">
          {MOOD_LIST.map((m, idx) => {
            const Icon = MOOD_ICONS[m.key];
            const active = idx === moodIndex;
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => handlePickMood(m.key, idx)}
                title={m.label}
                aria-label={m.label}
                aria-pressed={active}
                className="group flex cursor-pointer flex-col items-center gap-1 py-0.5 focus-visible:outline-none"
              >
                <span
                  className={cn(
                    "inline-flex h-8 w-8 items-center justify-center rounded-xl transition-transform group-hover:scale-105",
                    active
                      ? "border-2 border-[#005885] border-b-[3px] border-b-[#004266] bg-[#006BA0] text-[#FCFEFF]"
                      : "text-[#3C5269] group-hover:bg-[#E4ECF4] group-hover:text-[#0F2033]"
                  )}
                >
                  <Icon aria-hidden="true" className="h-4 w-4" />
                </span>
                <span
                  className={cn(
                    "hidden w-full text-center text-[9px] font-bold leading-none sm:block",
                    active ? "text-[#0F2033]" : "text-[#3C5269]"
                  )}
                >
                  {m.key === "neutral"
                    ? "Biasa"
                    : m.key === "energized"
                      ? "Semangat"
                      : m.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Optional Context Tags + Short Note */}
        <div className="mt-3.5 space-y-2.5 border-t-[1.5px] border-[#E6EEF5] pt-3">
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
                    "cursor-pointer rounded-full px-3 py-1 text-[11px] font-bold transition-colors",
                    active
                      ? "duo-btn-butter"
                      : "border border-[#D5E2EE] bg-[#F3F8FC] text-[#3C5269] hover:border-[#52B3EC] hover:text-[#0F2033]"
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
            placeholder="Ada catatan singkat hari ini? (opsional)"
            className="duo-input w-full px-3.5 py-2 text-xs font-medium placeholder:text-[#3C5269]/65 sm:text-sm"
          />
        </div>

        {activeMoodMeta.isNegative && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#E1F3FE] px-3.5 py-2.5 text-[#0F2033]">
            <p className="text-[11px] font-semibold leading-snug text-[#00527D] sm:text-xs">
              Lagi kerasa berat? Tarik napas pelan bareng dulu yuk.
            </p>
            <button
              type="button"
              onClick={() => setBreathingOpen(true)}
              className="duo-btn-secondary inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold text-[#00527D]"
            >
              <Wind className="h-3.5 w-3.5 text-[#006BA0]" />
              <span>Napas 4-4-4</span>
            </button>
          </div>
        )}

        {error && (
          <p className="mt-2 text-xs font-bold text-[#942929]">{error}</p>
        )}

        <button
          type="button"
          disabled={saving}
          onClick={() => void handleSave()}
          className="duo-btn-primary mt-3.5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-55"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{saving ? "Menyimpan..." : "Simpan Mood Hari Ini"}</span>
        </button>
      </div>
    </div>

      <BreathingModal
        open={breathingOpen}
        onClose={() => setBreathingOpen(false)}
      />
    </>
  );
}
