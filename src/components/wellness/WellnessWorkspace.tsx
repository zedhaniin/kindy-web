"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { motion } from "motion/react";
import { Droplets, HeartPulse, Sparkles, Utensils } from "lucide-react";
import { fireKindyConfetti } from "@/components/magicui/Confetti";
import { AnimatedContent } from "@/components/reactbits/AnimatedContent";
import { SloshGauge } from "@/components/reactbits/SloshGauge";
import { SpringCheck } from "@/components/reactbits/SpringCheck";
import type {
  WellnessMealsState,
  WellnessWorkoutsState,
} from "@/lib/wellness";
import { cn } from "@/lib/utils";

const MEAL_ITEMS: Array<{
  key: keyof WellnessMealsState;
  label: string;
  hint: string;
}> = [
  { key: "breakfast", label: "Sarapan 🍳", hint: "Isi energi pagi pelan-pelan" },
  { key: "lunch", label: "Makan Siang 🍱", hint: "Jangan lupa jeda makan siang" },
  { key: "dinner", label: "Makan Malam 🍲", hint: "Makanan hangat biar nyaman" },
  { key: "snack", label: "Camilan / Buah 🍓", hint: "Tambahan manis buat dirimu" },
];

const WORKOUT_ITEMS: Array<{
  key: keyof WellnessWorkoutsState;
  label: string;
  hint: string;
}> = [
  {
    key: "stretching",
    label: "Stretching 5 Menit 🧘",
    hint: "Lemas-lemasin bahu & leher yang kaku",
  },
  {
    key: "walk",
    label: "Jalan Santai 🚶",
    hint: "Hirup udara segar 10–15 menit aja cukup",
  },
  {
    key: "breathing",
    label: "Napas & Postur 🌬️",
    hint: "Tarik napas 4 detik, embuskan perlahan",
  },
];

export function WellnessWorkspace({
  initialWaterMl,
  initialGoalMl,
  initialMeals,
  initialWorkouts,
}: {
  initialWaterMl: number;
  initialGoalMl: number;
  initialMeals: WellnessMealsState;
  initialWorkouts: WellnessWorkoutsState;
}) {
  const router = useRouter();
  const [waterMl, setWaterMl] = useState(initialWaterMl);
  const [goalMl, setGoalMl] = useState(initialGoalMl);
  const [meals, setMeals] = useState<WellnessMealsState>(initialMeals);
  const [workouts, setWorkouts] =
    useState<WellnessWorkoutsState>(initialWorkouts);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const committedWaterRef = useRef(initialWaterMl);
  const latestStateRef = useRef({
    waterMl: initialWaterMl,
    waterGoalMl: initialGoalMl,
    meals: initialMeals,
    workouts: initialWorkouts,
  });

  function showToast(msg: string) {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 3600);
  }

  async function persistWellness(next: {
    waterMl: number;
    waterGoalMl: number;
    meals: WellnessMealsState;
    workouts: WellnessWorkoutsState;
  }) {
    latestStateRef.current = next;
    try {
      const res = await fetch("/api/wellness", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.message ?? "Gagal menyimpan perubahan wellness.");
        return;
      }
      if (data.sparksAwarded > 0) {
        fireKindyConfetti("celebration");
        showToast(
          `Keren! Kamu rawat diri hari ini (+${data.sparksAwarded} Kindness Sparks 🎉)`
        );
        router.refresh();
      }
    } catch {
      showToast("Koneksi terganggu saat menyimpan wellness.");
    }
  }

  function handleChangeWater(nextMl: number) {
    setWaterMl(nextMl);
    latestStateRef.current = {
      ...latestStateRef.current,
      waterMl: nextMl,
    };
  }

  function handleCommitWater(finalMl: number) {
    const prevCommitted = committedWaterRef.current;
    committedWaterRef.current = finalMl;
    const currentGoal = latestStateRef.current.waterGoalMl;
    if (finalMl >= currentGoal && prevCommitted < currentGoal) {
      fireKindyConfetti("gentle");
      showToast("Target minum hari ini tercapai! Tubuhmu pasti berterima kasih 💧");
    }
    void persistWellness({
      ...latestStateRef.current,
      waterMl: finalMl,
    });
  }

  function handleGoalChange(nextGoal: number) {
    setGoalMl(nextGoal);
    void persistWellness({
      ...latestStateRef.current,
      waterGoalMl: nextGoal,
    });
  }

  function toggleMeal(key: keyof WellnessMealsState) {
    const prevMeals = latestStateRef.current.meals;
    const nextMeals = { ...prevMeals, [key]: !prevMeals[key] };
    setMeals(nextMeals);
    if (nextMeals[key]) {
      fireKindyConfetti("gentle");
    }
    void persistWellness({
      ...latestStateRef.current,
      meals: nextMeals,
    });
  }

  function toggleWorkout(key: keyof WellnessWorkoutsState) {
    const prevWorkouts = latestStateRef.current.workouts;
    const nextWorkouts = { ...prevWorkouts, [key]: !prevWorkouts[key] };
    setWorkouts(nextWorkouts);
    if (nextWorkouts[key]) {
      fireKindyConfetti("gentle");
    }
    void persistWellness({
      ...latestStateRef.current,
      workouts: nextWorkouts,
    });
  }

  return (
    <div className="space-y-6">
      <AnimatedContent distance={14}>
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[2rem] border-2 border-stage-950/75 bg-white p-6 shadow-[5px_6px_0px_rgba(30,32,48,0.14)]">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950/75 bg-mint px-3 py-1 font-mono text-[11px] font-black text-stage-950">
              <Droplets className="h-3.5 w-3.5" />
              WELLNESS TRACKER • NO PRESSURE
            </span>
            <h1 className="mt-3 font-display text-2xl sm:text-3xl font-black text-stage-950">
              Jaga Tubuh Pelan-Pelan Hari Ini
            </h1>
            <p className="mt-1 text-sm font-semibold text-slate-600">
              Minum air, makan teratur, dan gerak ringan secukupnya. Nggak harus sempurna kok—satu teguk air aja sudah hebat!
            </p>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950/75 bg-sunny px-3 py-1.5 font-mono text-xs font-black text-stage-950">
            <Sparkles className="h-3.5 w-3.5" />
            +10 Sparks self-care / hari
          </span>
        </div>
      </AnimatedContent>

      {toastMsg && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border-2 border-stage-950/75 bg-sunny px-4 py-3 text-xs sm:text-sm font-black text-stage-950 shadow-[4px_4px_0px_rgba(30,32,48,0.15)]"
        >
          {toastMsg}
        </motion.div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Interactive SloshGauge Water Bottle */}
        <AnimatedContent className="lg:col-span-5">
          <div className="flex h-full flex-col items-center justify-between rounded-[2rem] border-2 border-stage-950/75 bg-white p-6 shadow-[5px_6px_0px_rgba(30,32,48,0.14)]">
            <div className="flex w-full items-center justify-between gap-2">
              <span className="rounded-xl border-2 border-stage-950/75 bg-sky-soft px-3 py-1 font-mono text-[11px] font-black text-stage-950">
                💧 HIDRASI HARIAN
              </span>

              <div className="flex items-center gap-1">
                {[1500, 2000, 2500].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleGoalChange(preset)}
                    className={cn(
                      "cursor-pointer rounded-lg border px-2 py-1 font-mono text-[10px] font-black",
                      goalMl === preset
                        ? "border-stage-950/75 bg-blue-600 text-white"
                        : "border-stage-950/30 bg-surface-variant text-stage-950"
                    )}
                  >
                    {preset / 1000}L
                  </button>
                ))}
              </div>
            </div>

            <div className="my-5">
              <SloshGauge
                valueMl={waterMl}
                goalMl={goalMl}
                onChangeMl={handleChangeWater}
                onCommitMl={handleCommitWater}
              />
            </div>

            <div className="w-full rounded-2xl border border-stage-950/20 bg-sky-soft/60 px-4 py-2.5 text-center text-xs font-bold text-stage-950">
              {waterMl >= goalMl
                ? "Target hidrasi terpenuhi! Kamu hebat 💧✨"
                : `Kurang ${goalMl - waterMl} ml lagi menuju target santai hari ini.`}
            </div>
          </div>
        </AnimatedContent>

        {/* Right: Meals & Light Workout */}
        <div className="space-y-6 lg:col-span-7">
          {/* Meal Reminders */}
          <AnimatedContent delay={0.05}>
            <div className="rounded-[2rem] border-2 border-stage-950/75 bg-white p-6 shadow-[5px_6px_0px_rgba(30,32,48,0.14)]">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950/75 bg-sunny-soft px-3 py-1 font-mono text-[11px] font-black text-stage-950">
                  <Utensils className="h-3.5 w-3.5" />
                  PENGINGAT MAKAN
                </span>
                <span className="font-mono text-xs font-bold text-slate-500">
                  {Object.values(meals).filter(Boolean).length}/4 terisi
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {MEAL_ITEMS.map((item) => {
                  const done = meals[item.key];
                  return (
                    <div
                      key={item.key}
                      onClick={() => toggleMeal(item.key)}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-stage-950/75 p-4 transition-colors",
                        done ? "bg-sunny-soft" : "bg-white hover:bg-surface-variant"
                      )}
                    >
                      <SpringCheck
                        checked={done}
                        onToggle={() => toggleMeal(item.key)}
                      />
                      <div>
                        <p className="text-sm font-black text-stage-950">
                          {item.label}
                        </p>
                        <p className="text-[11px] font-semibold text-slate-600">
                          {item.hint}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </AnimatedContent>

          {/* Light Workout */}
          <AnimatedContent delay={0.1}>
            <div className="rounded-[2rem] border-2 border-stage-950/75 bg-white p-6 shadow-[5px_6px_0px_rgba(30,32,48,0.14)]">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-stage-950/75 bg-pink-soft px-3 py-1 font-mono text-[11px] font-black text-stage-950">
                  <HeartPulse className="h-3.5 w-3.5 text-pink" />
                  WORKOUT RINGAN &amp; GERAK SANTAI
                </span>
                <span className="font-mono text-xs font-bold text-slate-500">
                  {Object.values(workouts).filter(Boolean).length}/3 selesai
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {WORKOUT_ITEMS.map((item) => {
                  const done = workouts[item.key];
                  return (
                    <div
                      key={item.key}
                      onClick={() => toggleWorkout(item.key)}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-stage-950/75 p-4 transition-colors",
                        done ? "bg-mint-soft" : "bg-white hover:bg-surface-variant"
                      )}
                    >
                      <SpringCheck
                        checked={done}
                        onToggle={() => toggleWorkout(item.key)}
                      />
                      <div>
                        <p className="text-sm font-black text-stage-950">
                          {item.label}
                        </p>
                        <p className="text-[11px] font-semibold text-slate-600">
                          {item.hint}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </AnimatedContent>
        </div>
      </div>
    </div>
  );
}
