"use client";

import { useEffect, useState } from "react";
import {
  Check,
  CloudRain,
  Eye,
  EyeOff,
  Flame,
  Meh,
  Pause,
  Play,
  RotateCcw,
  Smile,
  Sparkles,
  SquareCheck,
  Timer,
  Wallet,
  Wind,
  Zap,
} from "lucide-react";
import { WaterBottleGraphic } from "@/components/wellness/WaterBottleGraphic";
import type { MoodType } from "@/db/schema";
import { MOOD_LIST, MOOD_MAP } from "@/lib/moods";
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

const SAMPLE_WEEK_MOODS: Array<{ day: string; mood: MoodType }> = [
  { day: "Sen", mood: "calm" },
  { day: "Sel", mood: "happy" },
  { day: "Rab", mood: "energized" },
  { day: "Kam", mood: "neutral" },
  { day: "Jum", mood: "sad" },
  { day: "Sab", mood: "calm" },
  { day: "Min", mood: "happy" },
];

const INITIAL_TASKS = [
  { id: "t1", title: "Baca 10 halaman catatan biologi", done: false },
  { id: "t2", title: "Rapikan meja belajar 5 menit", done: true },
  { id: "t3", title: "Minum air sebelum tidur", done: false },
];

function formatMiniClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function LandingFeatureBento() {
  // 1) Mood Bento demo
  const [demoMood, setDemoMood] = useState<MoodType>("happy");
  const [demoTag, setDemoTag] = useState("Sekolah");
  const activeMood = MOOD_MAP[demoMood];

  // 2) Focus Mini Dial demo
  const [focusSec, setFocusSec] = useState(15 * 60);
  const [focusRunning, setFocusRunning] = useState(false);

  useEffect(() => {
    if (!focusRunning) return;
    const t = window.setInterval(() => {
      setFocusSec((prev) => {
        if (prev <= 1) {
          setFocusRunning(false);
          return 15 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [focusRunning]);

  // 3) Task sample demo
  const [sampleTasks, setSampleTasks] = useState(INITIAL_TASKS);
  const doneCount = sampleTasks.filter((t) => t.done).length;

  // 4) Wellness Bottle demo
  const [waterGlasses, setWaterGlasses] = useState(5);
  const waterPct = Math.round((waterGlasses / 8) * 100);

  // 5) Notes & Privacy Blur demo
  const [hideNotePreview, setHideNotePreview] = useState(false);

  // 6) Wallet Privacy Eye demo
  const [hideWallet, setHideWallet] = useState(false);

  const focusRatio = 1 - focusSec / (15 * 60);

  return (
    <section id="fitur" className="scroll-mt-24 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Enam ruang harian dalam satu tempat tenang
        </h2>
        <p className="text-xs text-text-secondary">
          Semua kartu di bawah ini bisa kamu klik-klik buat lihat rasanya.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* 1. Mood Check-In 7 Emosi (7 cols) */}
        <div className="bento-card flex flex-col justify-between gap-4 rounded-3xl p-5 sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-text-primary">
                Mood Check-In 7 Emosi
              </h3>
              <p className="text-xs text-text-secondary">
                Validasi dulu tanpa menghakimi, lalu catat di kalender mood.
              </p>
            </div>
            <span
              style={{
                backgroundColor: activeMood.badgeBgVar,
                color: activeMood.badgeFgVar,
              }}
              className="rounded-full border border-[var(--border-soft)] px-3 py-1 text-[11px] font-bold"
            >
              {activeMood.label} · {demoTag}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {MOOD_LIST.map((m) => {
              const Icon = MOOD_ICONS[m.key];
              const active = demoMood === m.key;
              return (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setDemoMood(m.key)}
                  className={cn(
                    "inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold transition-all",
                    active
                      ? "border-[var(--brand-primary)] bg-[var(--brand-pastel)] text-text-primary shadow-[2px_3px_0_var(--neo-shadow)]"
                      : "border-[var(--border-ui)] bg-bg-surface text-text-secondary hover:text-text-primary"
                  )}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-soft)] bg-bg-base p-3.5">
            <div className="flex flex-wrap gap-1.5">
              {["Sekolah", "Teman", "Istirahat"].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setDemoTag(tag)}
                  className={cn(
                    "cursor-pointer rounded-xl border px-2.5 py-1 text-[11px] font-semibold",
                    demoTag === tag
                      ? "border-[var(--brand-primary)] bg-bg-surface text-text-primary"
                      : "border-[var(--border-soft)] text-text-secondary"
                  )}
                >
                  #{tag}
                </button>
              ))}
            </div>

            {/* 7-day calendar mood dot preview with icon + color (WCAG 1.4.1) */}
            <div className="flex items-center gap-1.5">
              {SAMPLE_WEEK_MOODS.map((d, idx) => {
                const dayMood = idx === 6 ? activeMood : MOOD_MAP[d.mood];
                const DayIcon = MOOD_ICONS[idx === 6 ? demoMood : d.mood];
                return (
                  <div
                    key={d.day}
                    title={`${d.day}: ${dayMood.label}`}
                    className="flex flex-col items-center gap-1"
                  >
                    <span
                      style={{
                        backgroundColor: dayMood.badgeBgVar,
                        color: dayMood.badgeFgVar,
                      }}
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[var(--border-soft)]"
                    >
                      <DayIcon className="h-3 w-3" />
                    </span>
                    <span className="font-mono text-[9px] text-text-secondary">
                      {d.day}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 2. Focus Timer Mini Dial (5 cols) */}
        <div className="bento-card flex flex-col items-center justify-between gap-4 rounded-3xl p-5 sm:p-6 lg:col-span-5">
          <div className="flex w-full items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-text-primary">
                Focus Timer
              </h3>
              <p className="text-xs text-text-secondary">
                Simulasi dial fokus tenang
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-soft)] bg-[var(--brand-pastel)] px-2.5 py-1 font-mono text-[10px] font-bold text-text-primary">
              <Timer className="h-3 w-3" />
              {focusRunning ? "FOKUS" : "SIAP"}
            </span>
          </div>

          <div className="relative flex h-34 w-34 items-center justify-center rounded-full border-2 border-[var(--border-ui)] bg-bg-sunken shadow-[inset_2px_3px_6px_var(--neo-shadow),3px_4px_0_var(--neo-shadow)]">
            <svg
              aria-hidden="true"
              viewBox="0 0 120 120"
              className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
            >
              <circle
                cx="60"
                cy="60"
                r="51"
                fill="none"
                stroke="var(--border-soft)"
                strokeWidth="6"
              />
              <circle
                cx="60"
                cy="60"
                r="51"
                fill="none"
                stroke="var(--brand-primary)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={320.44}
                strokeDashoffset={320.44 * (1 - focusRatio)}
                className="transition-[stroke-dashoffset] duration-300"
              />
            </svg>
            <div className="relative flex h-23 w-23 flex-col items-center justify-center rounded-full border-2 border-[var(--border-ui)] bg-bg-surface shadow-[2px_3px_0_var(--neo-shadow)]">
              <span className="font-mono text-2xl font-bold tabular-nums text-text-primary">
                {formatMiniClock(focusSec)}
              </span>
              <span className="text-[10px] text-text-secondary">Belajar</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFocusRunning((r) => !r)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[var(--border-ui)] bg-[#0F2033] px-4 py-2 text-xs font-semibold text-[#F8FAFC] shadow-[2px_3px_0_var(--neo-shadow)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 dark:bg-[#64B8E8] dark:text-[#0F2033]"
            >
              {focusRunning ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
              <span>{focusRunning ? "Jeda" : "Coba Mulai"}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setFocusRunning(false);
                setFocusSec(15 * 60);
              }}
              aria-label="Reset simulasi fokus"
              className="bento-interactive inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-text-secondary"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* 3. Task & Calendar (4 cols) */}
        <div className="bento-card flex h-full flex-col justify-between gap-3 rounded-3xl p-5 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-text-primary">
              Task &amp; Calendar
            </h3>
            <span className="font-mono text-[11px] font-semibold tabular-nums text-text-secondary">
              {doneCount}/3 selesai
            </span>
          </div>

          <ul className="space-y-2">
            {sampleTasks.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() =>
                    setSampleTasks((prev) =>
                      prev.map((item) =>
                        item.id === t.id ? { ...item, done: !item.done } : item
                      )
                    )
                  }
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-2xl border border-[var(--border-soft)] bg-bg-base px-3 py-2 text-left text-xs transition-colors hover:border-[var(--border-ui)]"
                >
                  <span
                    className={cn(
                      "inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-md border",
                      t.done
                        ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                        : "border-[var(--border-ui)] bg-bg-surface"
                    )}
                  >
                    {t.done && <Check className="h-3 w-3" />}
                  </span>
                  <span
                    className={cn(
                      "font-medium",
                      t.done
                        ? "line-through text-text-secondary"
                        : "text-text-primary"
                    )}
                  >
                    {t.title}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <p className="mt-auto rounded-xl border border-[var(--border-soft)] bg-[var(--mood-calm-bg)] px-3 py-1.5 text-[11px] font-semibold text-[var(--mood-calm-fg)]">
            {doneCount === 3
              ? "Semua kelar! Istirahat sebentar yuk."
              : "Pelan-pelan aja, satu per satu udah keren."}
          </p>
        </div>

        {/* 4. Wellness Water Bottle (4 cols) */}
        <div className="bento-card flex h-full flex-col justify-between gap-3 rounded-3xl p-5 lg:col-span-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-text-primary">
                Wellness &amp; Air Minum
              </h3>
              <p className="text-xs text-text-secondary">
                Klik botol atau +1 Gelas
              </p>
            </div>
            <span className="font-mono text-xs font-bold tabular-nums text-text-primary">
              {waterGlasses}/8 gelas
            </span>
          </div>

          <div className="flex items-center justify-center gap-4">
            <WaterBottleGraphic
              percent={waterPct}
              completed={waterGlasses >= 8}
              onAddGlass={() => setWaterGlasses((g) => Math.min(8, g + 1))}
            />
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => setWaterGlasses((g) => Math.min(8, g + 1))}
                className="inline-flex cursor-pointer items-center justify-center rounded-xl border-2 border-[var(--border-ui)] bg-[#0F2033] px-3.5 py-2 text-xs font-semibold text-[#F8FAFC] shadow-[2px_3px_0_var(--neo-shadow)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 dark:bg-[#64B8E8] dark:text-[#0F2033]"
              >
                +1 Gelas
              </button>
              <button
                type="button"
                disabled={waterGlasses <= 0}
                onClick={() => setWaterGlasses((g) => Math.max(0, g - 1))}
                className="bento-interactive cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold text-text-secondary disabled:opacity-45"
              >
                - Kurangi
              </button>
            </div>
          </div>

          <div className="mt-auto flex items-center justify-between rounded-xl border border-[var(--border-soft)] bg-bg-base px-3 py-1.5 text-[11px] font-semibold text-text-secondary">
            <span className="font-mono tabular-nums text-text-primary">
              {waterPct}%
            </span>
            <span>
              {waterGlasses >= 8
                ? "Target harian tercapai!"
                : "Tetap santai pelan-pelan"}
            </span>
          </div>
        </div>

        {/* 5. Notes Pribadi (4 cols) */}
        <div className="bento-card flex h-full flex-col justify-between gap-3 rounded-3xl p-5 lg:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-text-primary">
              Notes Pribadi
            </h3>
            <button
              type="button"
              onClick={() => setHideNotePreview((h) => !h)}
              className="bento-interactive inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-1 text-[11px] font-semibold text-text-secondary"
            >
              {hideNotePreview ? (
                <Eye className="h-3 w-3" />
              ) : (
                <EyeOff className="h-3 w-3" />
              )}
              <span>{hideNotePreview ? "Tampilkan" : "Sembunyikan"}</span>
            </button>
          </div>

          <div className="rounded-2xl border border-[var(--border-soft)] bg-bg-base p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full border border-[var(--border-soft)] bg-[var(--brand-pastel)] px-2.5 py-0.5 text-[10px] font-semibold text-text-primary">
                Catatan Harian
              </span>
              <span className="font-mono text-[10px] text-text-secondary tabular-nums">
                Hari ini
              </span>
            </div>
            <p className="mt-2 text-xs font-bold text-text-primary">
              Akhirnya beres satu hal
            </p>
            <p
              className={cn(
                "mt-1 text-xs leading-relaxed text-text-secondary transition-all",
                hideNotePreview && "blur-xs select-none"
              )}
            >
              Hari ini cukup melelahkan, tapi senang akhirnya bisa selesaikan presentasi tanpa panik berlebihan.
            </p>
          </div>

          <span className="mt-auto inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-soft)] bg-bg-base px-3 py-1.5 text-[11px] font-medium text-text-secondary">
            <SquareCheck className="h-3.5 w-3.5 shrink-0 text-[var(--semantic-income)]" />
            Privat, tanpa AI &amp; bebas dari timeline publik.
          </span>
        </div>

        {/* 6. Wallet Pribadi (12 cols) */}
        <div className="bento-card grid grid-cols-1 items-center gap-4 rounded-3xl p-5 sm:p-6 lg:col-span-12 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-5">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[var(--border-ui)] bg-[var(--accent-butter)] text-[var(--accent-butter-text)] shadow-[2px_3px_0_var(--neo-shadow)]">
                <Wallet className="h-4 w-4" />
              </span>
              <h3 className="text-base font-bold text-text-primary">
                Wallet Pribadi &amp; Kantong Tabungan
              </h3>
            </div>
            <p className="text-xs leading-relaxed text-text-secondary">
              Pisahkan uang jajan dan dana darurat. Transfer antar kantong tidak bikin laporan bulananmu terhitung ganda.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-5">
            <div className="rounded-2xl border border-[var(--border-soft)] bg-bg-base p-3.5">
              <p className="text-[11px] font-semibold text-text-secondary">
                Saldo Utama
              </p>
              <p className="mt-1 font-mono text-lg font-bold tabular-nums text-text-primary">
                {hideWallet ? "Rp ••••••" : "Rp 245.000"}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border-soft)] bg-bg-base p-3.5">
              <p className="text-[11px] font-semibold text-text-secondary">
                Dana Darurat
              </p>
              <p className="mt-1 font-mono text-lg font-bold tabular-nums text-[var(--semantic-income)]">
                {hideWallet ? "Rp ••••••" : "Rp 600.000"}
              </p>
            </div>
          </div>

          <div className="flex justify-start lg:col-span-2 lg:justify-end">
            <button
              type="button"
              onClick={() => setHideWallet((v) => !v)}
              className="bento-interactive inline-flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold text-text-primary"
            >
              {hideWallet ? (
                <Eye className="h-4 w-4" />
              ) : (
                <EyeOff className="h-4 w-4" />
              )}
              <span>{hideWallet ? "Tampilkan" : "Samarkan"}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
