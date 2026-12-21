"use client";

import { useState } from "react";
import { Check, Sparkles } from "lucide-react";
import { KindyPet } from "@/components/pets/KindyPet";
import {
  MOOD_CONFIG,
  MOOD_LIST,
  PET_LIST,
  type MoodType,
  type PetType,
} from "@/lib/kindy-theme";
import { cn } from "@/lib/utils";

interface PetPickerGridProps {
  selectedPet: PetType;
  onSelectPet: (pet: PetType) => void;
  disabled?: boolean;
  compact?: boolean;
}

/**
 * Interactive "Pilih Wujud Kindy-mu" selector for Axolotl, Playful Froggy,
 * and Chubby Seal with live mood & tap-to-bounce KindyPet preview.
 */
export function PetPickerGrid({
  selectedPet,
  onSelectPet,
  disabled = false,
  compact = false,
}: PetPickerGridProps) {
  const [previewMood, setPreviewMood] = useState<MoodType>("happy");
  const [nudgeMap, setNudgeMap] = useState<Record<PetType, number>>({
    axolotl: 0,
    froggy: 0,
    seal: 0,
  });

  const moodTokens = MOOD_CONFIG[previewMood];

  return (
    <div className="space-y-4">
      {/* Live Mood Preview Strip (#FBBF24 active button rule) */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-stage-950/75 bg-[#EFECE6] p-2.5">
        <span className="px-2 font-mono text-[10px] font-black uppercase text-[#6E6A63]">
          Preview Ekspresi:
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {MOOD_LIST.map((m) => {
            const active = previewMood === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setPreviewMood(m.id)}
                className={cn(
                  "cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-extrabold transition-all",
                  active
                    ? "neu-amber-pill border border-stage-950/75 text-[#23211E]"
                    : "text-[#6E6A63] hover:text-[#23211E]"
                )}
              >
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3 Pet Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        {PET_LIST.map((petMeta) => {
          const isSelected = selectedPet === petMeta.id;
          const nudgeKey = nudgeMap[petMeta.id];

          return (
            <div
              key={petMeta.id}
              className={cn(
                "flex flex-col justify-between rounded-3xl border-2 p-3.5 transition-all",
                isSelected
                  ? "border-stage-950 bg-[#FFFDF9] ring-2 ring-[#FBBF24] shadow-[4px_5px_0px_rgba(30,32,48,0.16)]"
                  : "border-stage-950/70 bg-white hover:-translate-y-0.5 hover:shadow-[3px_4px_0px_rgba(30,32,48,0.12)]"
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-black text-[#6E6A63]">
                    {petMeta.indexLabel}
                  </span>
                  <span className="rounded-lg border border-stage-950/30 bg-[#EFECE6] px-2 py-0.5 font-mono text-[9px] font-bold text-[#23211E]">
                    {petMeta.signatureLabel}
                  </span>
                </div>

                {/* Live KindyPet Stage */}
                <button
                  type="button"
                  onClick={() => {
                    setNudgeMap((prev) => ({
                      ...prev,
                      [petMeta.id]: prev[petMeta.id] + 1,
                    }));
                    onSelectPet(petMeta.id);
                  }}
                  style={{ backgroundColor: moodTokens.bgColor }}
                  className={cn(
                    "stage-interactive mt-2.5 flex w-full cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-stage-950/75 transition-colors duration-300",
                    compact ? "h-32" : "h-36"
                  )}
                  aria-label={`Pilih dan lihat animasi ${petMeta.name}`}
                >
                  <div className="mascot-hover-target flex h-full w-full items-center justify-center p-2">
                    <div
                      key={nudgeKey}
                      className={cn(
                        "flex h-full w-full items-center justify-center",
                        nudgeKey > 0 ? "mascot-nudge" : "mascot-breathe"
                      )}
                    >
                      <KindyPet
                        pet={petMeta.id}
                        mood={previewMood}
                        accessory={isSelected ? petMeta.signatureAccessory : "none"}
                        variant="full"
                      />
                    </div>
                  </div>
                </button>

                <h3 className="mt-2.5 font-display text-base font-black text-stage-950">
                  {petMeta.name}
                </h3>
                {!compact && (
                  <p className="mt-1 text-[11px] font-semibold leading-snug text-slate-600">
                    {petMeta.tagline}
                  </p>
                )}
              </div>

              <button
                type="button"
                disabled={disabled}
                onClick={() => onSelectPet(petMeta.id)}
                className={cn(
                  "mt-3 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-stage-950/80 px-3 py-2 text-xs font-black transition-all disabled:opacity-50",
                  isSelected
                    ? "bg-[#FBBF24] text-[#23211E] shadow-[2px_3px_0px_rgba(30,32,48,0.16)]"
                    : "bg-[#EFECE6] text-[#23211E] hover:bg-white"
                )}
              >
                {isSelected ? (
                  <>
                    <Check className="h-3.5 w-3.5 stroke-[2.75]" />
                    <span>Dipilih!</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5 text-[#FB7185]" />
                    <span>Pilih {petMeta.name}</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
