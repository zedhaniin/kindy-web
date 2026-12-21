import { useEffect, useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { KindyIcon } from './components/brand/KindyIcon';
import { KindyLogo } from './components/brand/KindyLogo';
import { KindyPet } from './components/pets/KindyPet';
import {
  ACCESSORY_LABELS,
  MOOD_CONFIG,
  MOOD_LIST,
  MoodType,
  PET_LIST,
  PET_ROSTER,
  PetMeta,
  PetType,
  PetVariant,
  SHOWCASE_ACCESSORY_OPTIONS,
  ShowcaseAccessorySelection,
  isPetType,
  resolveShowcaseAccessory,
} from './lib/kindy-theme';

const FAVORITE_PET_STORAGE_KEY = 'kindy_locked_pet_pick_v1';

function readStoredPet(): PetType | null {
  try {
    const raw = window.localStorage.getItem(FAVORITE_PET_STORAGE_KEY);
    return isPetType(raw) ? raw : null;
  } catch {
    return null;
  }
}

interface PetShowcaseCardProps {
  petMeta: PetMeta;
  mood: MoodType;
  selectedAccessory: ShowcaseAccessorySelection;
  variant: PetVariant;
  isSelected: boolean;
  onToggleSelect: () => void;
}

function PetShowcaseCard({
  petMeta,
  mood,
  selectedAccessory,
  variant,
  isSelected,
  onToggleSelect,
}: PetShowcaseCardProps) {
  const [nudgeKey, setNudgeKey] = useState(0);

  const moodTokens = MOOD_CONFIG[mood];
  const resolvedAccessory = resolveShowcaseAccessory(selectedAccessory, petMeta.id);
  const isCropped = variant === 'crop';

  return (
    <article
      className={`neu-card rounded-[30px] p-6 flex flex-col gap-5 transition-shadow duration-300 ${
        isSelected ? 'ring-2 ring-[#FBBF24]/85 ring-offset-4 ring-offset-[#EFECE6]' : ''
      }`}
    >
      {/* Card Header */}
      <div className="space-y-1.5">
        <div className="flex items-baseline justify-between gap-3">
          <div className="flex items-baseline gap-2 min-w-0">
            <span className="font-mono text-xs font-medium text-[#6E6A63] tabular-nums">
              {petMeta.indexLabel}
            </span>
            <h2 className="text-xl font-bold tracking-[-0.02em] text-[#23211E] leading-tight truncate">
              {petMeta.name}
            </h2>
          </div>
          <span className="font-mono text-[11px] text-[#6E6A63] shrink-0">
            pet=&quot;{petMeta.id}&quot;
          </span>
        </div>
        <p className="text-[13px] text-[#6E6A63] leading-relaxed">{petMeta.tagline}</p>
      </div>

      {/* Recessed Neumorphic Stage */}
      <div className="neu-well rounded-[22px] p-2.5">
        <button
          type="button"
          onClick={() => setNudgeKey((prev) => prev + 1)}
          title={`Tap to bounce ${petMeta.name}`}
          aria-label={`Interactive stage for ${petMeta.name} in ${moodTokens.label} mood. Click to nudge.`}
          className="stage-interactive relative w-full h-[244px] sm:h-[256px] rounded-[14px] overflow-hidden flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#23211E] focus-visible:outline-offset-2 transition-colors duration-300"
          style={{ backgroundColor: moodTokens.bgColor }}
        >
          <div className="pointer-events-none absolute top-3 left-3.5 right-3.5 flex items-center justify-between text-[11px] font-mono text-[#23211E]/65">
            <span className="truncate">
              {moodTokens.label}
              {resolvedAccessory !== 'none' ? ` · ${ACCESSORY_LABELS[resolvedAccessory]}` : ''}
            </span>
            <span className="shrink-0 ml-2">{isCropped ? 'Check-In Crop' : 'Full Body'}</span>
          </div>

          {isCropped && (
            <div className="pointer-events-none absolute top-9 inset-x-0 text-center">
              <span className="text-xs font-semibold tracking-tight text-[#23211E]/75">
                How are you feeling today?
              </span>
            </div>
          )}

          <div className="w-[224px] h-[190px] flex items-center justify-center">
            <div className="mascot-hover-target w-full h-full">
              <div
                key={nudgeKey}
                className={`w-full h-full ${nudgeKey > 0 ? 'mascot-nudge' : 'mascot-breathe'}`}
              >
                <KindyPet
                  pet={petMeta.id}
                  mood={mood}
                  accessory={resolvedAccessory}
                  variant={variant}
                />
              </div>
            </div>
          </div>
        </button>
      </div>

      {/* Concise Companion Spec Rows */}
      <dl className="divide-y divide-[#23211E]/[0.08] text-[13px]">
        <div className="py-2 first:pt-0 space-y-0.5">
          <dt className="font-mono text-[10px] font-medium text-[#6E6A63]">Silhouette</dt>
          <dd className="text-[#23211E] leading-snug">{petMeta.notes.silhouette}</dd>
        </div>
        <div className="py-2 space-y-0.5">
          <dt className="font-mono text-[10px] font-medium text-[#6E6A63]">Companion Vibe</dt>
          <dd className="text-[#23211E] leading-snug">{petMeta.notes.personality}</dd>
        </div>
        <div className="py-2 last:pb-0 space-y-0.5">
          <dt className="font-mono text-[10px] font-medium text-[#6E6A63]">Streak Gear Fit</dt>
          <dd className="text-[#23211E] leading-snug">{petMeta.notes.accessoryFit}</dd>
        </div>
      </dl>

      {/* Tactile Neumorphic Starter Pet Toggle */}
      <div className="mt-auto pt-1">
        <button
          type="button"
          onClick={onToggleSelect}
          aria-pressed={isSelected}
          className={`w-full min-h-[48px] px-4 py-2.5 rounded-2xl flex items-center justify-center gap-2 text-sm font-semibold cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#23211E] focus-visible:outline-offset-2 ${
            isSelected ? 'neu-btn-pressed text-[#23211E]' : 'neu-btn text-[#23211E]'
          }`}
        >
          {isSelected ? (
            <>
              <span className="w-5 h-5 rounded-full bg-[#FBBF24] flex items-center justify-center text-[#23211E] shrink-0">
                <Check className="w-3.5 h-3.5 stroke-[2.75]" />
              </span>
              <span>Selected Starter Pet</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-[#FB7185] shrink-0" />
              <span>Select Starter Pet</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}

export default function App() {
  const [activeMood, setActiveMood] = useState<MoodType>('happy');
  const [activeAccessory, setActiveAccessory] = useState<ShowcaseAccessorySelection>('none');
  const [stageView, setStageView] = useState<PetVariant>('full');
  const [selectedPet, setSelectedPet] = useState<PetType | null>(() => readStoredPet());

  const moodTokens = MOOD_CONFIG[activeMood];
  const selectedPetMeta = selectedPet ? PET_ROSTER[selectedPet] : null;

  useEffect(() => {
    try {
      if (selectedPet) {
        window.localStorage.setItem(FAVORITE_PET_STORAGE_KEY, selectedPet);
      } else {
        window.localStorage.removeItem(FAVORITE_PET_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota or sandbox restrictions
    }
  }, [selectedPet]);

  const handleTogglePet = (pet: PetType) => {
    setSelectedPet((prev) => (prev === pet ? null : pet));
  };

  return (
    <div className="min-h-screen bg-[#EFECE6] text-[#23211E]">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8 lg:px-10 py-8 sm:py-11">
        {/* Clean Header with Locked KindyLogo */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#23211E]/[0.08]">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <KindyLogo size="lg" />
              <span className="font-mono text-xs text-[#6E6A63] whitespace-nowrap">
                Locked Brand &amp; 3-Pet System
              </span>
            </div>
            <p className="text-[15px] text-[#6E6A63] leading-relaxed text-balance">
              Final Smiling Squircle identity paired with the three selectable soft-matte Kindy
              companions across six dynamic moods, five streak accessories, and Check-In framing.
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs sm:text-sm shrink-0">
            <span className="font-mono text-[11px] text-[#6E6A63] whitespace-nowrap">
              Starter pick:
            </span>
            {selectedPetMeta ? (
              <div className="flex items-center gap-2.5">
                <span className="font-semibold text-[#23211E] whitespace-nowrap">
                  {selectedPetMeta.indexLabel} {selectedPetMeta.name}
                </span>
                <span className="text-[#6E6A63]" aria-hidden="true">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedPet(null)}
                  className="text-xs font-medium text-[#6E6A63] hover:text-[#23211E] underline underline-offset-4 cursor-pointer whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-[#23211E] focus-visible:outline-offset-2 rounded"
                >
                  Clear
                </button>
              </div>
            ) : (
              <span className="text-[#6E6A63] whitespace-nowrap">None selected</span>
            )}
          </div>
        </header>

        {/* Locked Brand Logo & Favicon Scale Verification Strip */}
        <section
          aria-label="Locked Smiling Squircle icon and horizontal wordmark showcase"
          className="mt-8 neu-card rounded-[28px] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
        >
          <div className="space-y-1.5">
            <div className="font-mono text-[11px] font-medium text-[#6E6A63]">
              Official App Icon &amp; Favicon — Smiling Squircle
            </div>
            <p className="text-sm text-[#23211E] max-w-md leading-relaxed">
              Standalone <span className="font-mono text-xs">KindyIcon</span> SVG with pillowy
              Sunny Amber shading, arched eyes, tiny &apos;w&apos; smile, and diffused Soft Coral
              blush.
            </p>
          </div>

          {/* Multi-Size Icon Scale Strip */}
          <div className="flex flex-wrap items-end gap-5 sm:gap-7">
            {[
              { size: 64, label: '64px App' },
              { size: 40, label: '40px Nav' },
              { size: 24, label: '24px Favicon' },
              { size: 16, label: '16px Tab' },
            ].map((item) => (
              <div key={item.size} className="flex flex-col items-center gap-2">
                <div className="h-16 flex items-center justify-center">
                  <div className="neu-well rounded-[20px] p-1.5 flex items-center justify-center">
                    <KindyIcon size={item.size} title={`kindy ${item.label} preview`} />
                  </div>
                </div>
                <span className="font-mono text-[10px] text-[#6E6A63] tabular-nums whitespace-nowrap">
                  {item.label}
                </span>
              </div>
            ))}

            <div className="hidden sm:block h-12 w-px bg-[#23211E]/[0.08]" aria-hidden="true" />

            {/* Horizontal Lockup Preview */}
            <div className="flex flex-col items-start gap-2">
              <div className="h-16 flex items-center">
                <div className="neu-well rounded-2xl px-4 py-2.5 flex items-center">
                  <KindyLogo size="sm" />
                </div>
              </div>
              <span className="font-mono text-[10px] text-[#6E6A63] whitespace-nowrap">
                KindyLogo lockup
              </span>
            </div>
          </div>
        </section>

        {/* Live Studio Controls */}
        <section
          aria-label="Live mood, stage view, and streak accessory controls"
          className="mt-7 neu-card rounded-[28px] p-5 sm:p-6 space-y-5"
        >
          {/* Row 1: 6-Mood Pill Switcher + Live Hex Swatches */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 min-w-0">
              <span className="font-mono text-[11px] font-medium text-[#6E6A63] shrink-0">
                Live Mood
              </span>
              <div
                role="radiogroup"
                aria-label="Select companion mood"
                className="neu-pill-track rounded-full p-1.5 flex items-center gap-1 overflow-x-auto"
              >
                {MOOD_LIST.map((mood) => {
                  const isActive = mood.id === activeMood;
                  return (
                    <button
                      key={mood.id}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      onClick={() => setActiveMood(mood.id)}
                      className={`px-4 py-2 rounded-full text-xs sm:text-[13px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[#23211E] focus-visible:outline-offset-2 ${
                        isActive
                          ? 'neu-amber-pill text-[#23211E]'
                          : 'text-[#6E6A63] hover:text-[#23211E]'
                      }`}
                    >
                      {mood.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-4 font-mono text-xs text-[#23211E] tabular-nums shrink-0 pl-1 lg:pl-0">
              <div className="flex items-center gap-2 whitespace-nowrap">
                <span
                  className="w-3.5 h-3.5 rounded-full shadow-inner ring-1 ring-[#23211E]/10 transition-colors duration-300 shrink-0"
                  style={{ backgroundColor: moodTokens.charColor }}
                  aria-hidden="true"
                />
                <span className="text-[#6E6A63]">char</span>
                <span className="font-medium">{moodTokens.charColor}</span>
              </div>
              <span className="text-[#6E6A63]/60" aria-hidden="true">
                /
              </span>
              <div className="flex items-center gap-2 whitespace-nowrap">
                <span
                  className="w-3.5 h-3.5 rounded-full shadow-inner ring-1 ring-[#23211E]/10 transition-colors duration-300 shrink-0"
                  style={{ backgroundColor: moodTokens.bgColor }}
                  aria-hidden="true"
                />
                <span className="text-[#6E6A63]">bg</span>
                <span className="font-medium">{moodTokens.bgColor}</span>
              </div>
            </div>
          </div>

          <div className="border-t border-[#23211E]/[0.07]" />

          {/* Row 2: Stage View Toggle + Streak Accessories (defaults to Bare) */}
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <span className="font-mono text-[11px] font-medium text-[#6E6A63] shrink-0">
                Stage View
              </span>
              <div
                role="radiogroup"
                aria-label="Stage framing mode"
                className="neu-pill-track rounded-full p-1 inline-flex items-center gap-1"
              >
                {(
                  [
                    { id: 'full', label: 'Full Body' },
                    { id: 'crop', label: 'Check-In Crop' },
                  ] as const
                ).map((option) => {
                  const isActive = stageView === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      onClick={() => setStageView(option.id)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[#23211E] focus-visible:outline-offset-2 ${
                        isActive
                          ? 'neu-subtle-pill text-[#23211E]'
                          : 'text-[#6E6A63] hover:text-[#23211E]'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3 min-w-0">
              <span className="font-mono text-[11px] font-medium text-[#6E6A63] shrink-0">
                Streak Gear
              </span>
              <div
                role="radiogroup"
                aria-label="Preview streak accessories"
                className="neu-pill-track rounded-full p-1 flex items-center gap-1 overflow-x-auto"
              >
                {SHOWCASE_ACCESSORY_OPTIONS.map((item) => {
                  const isActive = activeAccessory === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      onClick={() => setActiveAccessory(item.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[#23211E] focus-visible:outline-offset-2 ${
                        isActive
                          ? 'neu-subtle-pill text-[#23211E]'
                          : 'text-[#6E6A63] hover:text-[#23211E]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Locked 3-Pet Companion Grid */}
        <main className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-7">
          {PET_LIST.map((petMeta) => (
            <PetShowcaseCard
              key={petMeta.id}
              petMeta={petMeta}
              mood={activeMood}
              selectedAccessory={activeAccessory}
              variant={stageView}
              isSelected={selectedPet === petMeta.id}
              onToggleSelect={() => handleTogglePet(petMeta.id)}
            />
          ))}
        </main>

        {/* Quiet Token Reference Footer */}
        <footer className="mt-12 pt-6 border-t border-[#23211E]/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#6E6A63]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px]">
            <span>Surface #EFECE6</span>
            <span aria-hidden="true">·</span>
            <span>Brand #FBBF24</span>
            <span aria-hidden="true">·</span>
            <span>Coral #FB7185</span>
            <span aria-hidden="true">·</span>
            <span>Ink #23211E</span>
            <span aria-hidden="true">·</span>
            <span>Pets: axolotl / froggy / seal</span>
          </div>
          <p className="text-xs text-[#6E6A63]">
            Tap any pet stage to bounce · Starter pet selection saves locally
          </p>
        </footer>
      </div>
    </div>
  );
}
