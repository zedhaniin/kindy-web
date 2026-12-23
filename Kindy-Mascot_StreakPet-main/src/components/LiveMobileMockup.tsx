import React, { useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import {
  CONCEPTS,
  ConceptId,
  MOCKUP_MOODS,
  MockupMoodId,
} from '../data/conceptStudio';

interface LiveMobileMockupProps {
  activeConcept: ConceptId;
  onChangeConcept: (concept: ConceptId) => void;
}

export const LiveMobileMockup: React.FC<LiveMobileMockupProps> = ({
  activeConcept,
  onChangeConcept,
}) => {
  const [selectedMoodId, setSelectedMoodId] = useState<MockupMoodId>('anxious');
  const [checkedIn, setCheckedIn] = useState(false);
  const [useHeroFallback, setUseHeroFallback] = useState<Record<ConceptId, boolean>>({
    seal: false,
    monster: false,
  });

  const concept = CONCEPTS[activeConcept];
  const mood = MOCKUP_MOODS.find((item) => item.id === selectedMoodId) ?? MOCKUP_MOODS[0];
  const fallbackActive = useHeroFallback[activeConcept];

  const handleMoodSelect = (id: MockupMoodId) => {
    setSelectedMoodId(id);
    setCheckedIn(false);
  };

  // Calibrated top-right peeking quadrant crop from each 1:1 2x2 pose sheet
  // so only the mascot's head, charm/horns, and peeking hands/flippers sit right on our live card edge.
  const peekCropStyle: React.CSSProperties =
    activeConcept === 'seal'
      ? {
          width: '500px',
          height: '500px',
          left: '-276px',
          top: '-34px',
        }
      : {
          width: '492px',
          height: '492px',
          left: '-272px',
          top: '-42px',
        };

  return (
    <div className="neo-bento-card rounded-[26px] p-4 sm:p-5 flex flex-col gap-4 h-full">
      {/* Header & Companion Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-[15px] sm:text-base font-bold tracking-[-0.015em] text-[#0F2033]">
            Live Interactive Neo-Bento Mockup
          </h3>
          <p className="mt-0.5 text-xs text-[#526478]">
            Test calming negative moods &amp; card-edge peek live
          </p>
        </div>

        <div
          role="radiogroup"
          aria-label="Choose live mockup companion"
          className="neo-bento-well rounded-full p-1 inline-flex items-center gap-1 shrink-0"
        >
          {(
            [
              { id: 'seal', label: 'Baby Seal' },
              { id: 'monster', label: 'Monster' },
            ] as const
          ).map((item) => {
            const isActive = activeConcept === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={isActive}
                onClick={() => {
                  onChangeConcept(item.id);
                  setCheckedIn(false);
                }}
                className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-[#0F2033] ${
                  isActive
                    ? 'bg-[#0F2033] text-[#F8FAFC]'
                    : 'text-[#526478] hover:text-[#0F2033]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Phone Viewport Frame (#F4F6F8 Muted Off-White) */}
      <div className="flex-1 flex items-center justify-center py-1">
        <div className="neo-bento-phone relative w-full max-w-[320px] rounded-[36px] px-5 pt-6 pb-6 flex flex-col justify-between overflow-hidden bg-[#F4F6F8]">
          {/* Subtle top pill handle */}
          <div className="mx-auto w-12 h-1.5 rounded-full bg-[#D6E2EE]/90 mb-4" aria-hidden="true" />

          {/* Companion Peeking Area — Solid #F4F6F8 ground + radial feathered mask so NO square bitmap clashes with dynamic glow */}
          <div className="relative flex flex-col items-center">
            <div className="relative z-10 w-[198px] h-[112px] overflow-hidden peek-radial-mask peek-float -mb-3 pointer-events-none select-none">
              {fallbackActive ? (
                <img
                  src={concept.heroSrc}
                  alt={`${concept.name} peeking companion`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top scale-110"
                />
              ) : (
                <img
                  src={concept.posesSrc}
                  alt={`${concept.name} peeking pose`}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setUseHeroFallback((prev) => ({ ...prev, [activeConcept]: true }))
                  }
                  style={peekCropStyle}
                  className="absolute max-w-none"
                />
              )}
            </div>

            {/* Dynamic Ambient Glow anchored cleanly around the #F8FAFC Check-In Card frame (never colliding with a square bitmap) */}
            <div className="relative w-full">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-3 rounded-[30px] blur-xl opacity-85 transition-colors duration-500"
                style={{
                  background: `radial-gradient(ellipse at 50% 42%, ${mood.glowColor} 0%, transparent 74%)`,
                }}
              />

              {/* Elevated Neo-Bento Card (#F8FAFC + #D6E2EE border) */}
              <div
                className="relative z-10 w-full rounded-[24px] bg-[#F8FAFC] border px-5 py-5 transition-all duration-300"
                style={{
                  borderColor: checkedIn ? '#9FD3B8' : '#D6E2EE',
                  boxShadow: `0 14px 30px -14px rgba(15, 32, 51, 0.12), 0 0 0 3px ${mood.glowColor}55`,
                }}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#526478]">
                  <span>{mood.label} check-in</span>
                  <span className="tabular-nums">{mood.glowNote}</span>
                </div>

                {checkedIn ? (
                  <div className="mt-3 space-y-2.5">
                    <div className="flex items-center gap-2 text-[#0F2033]">
                      <span
                        className="w-6 h-6 rounded-full inline-flex items-center justify-center shrink-0"
                        style={{ backgroundColor: mood.glowColor }}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[2.5] text-[#0F2033]" />
                      </span>
                      <p className="text-sm font-bold leading-snug">Moment saved softly</p>
                    </div>
                    <p className="text-xs text-[#526478] leading-relaxed">{mood.completedCopy}</p>
                    <button
                      type="button"
                      onClick={() => setCheckedIn(false)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F2033] hover:text-[#526478] pt-1 cursor-pointer transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Try another mood</span>
                    </button>
                  </div>
                ) : (
                  <div className="mt-2.5 space-y-1.5">
                    <h4 className="text-[15px] font-bold tracking-[-0.015em] text-[#0F2033] leading-snug">
                      {mood.headline}
                    </h4>
                    <p className="text-xs text-[#526478] leading-relaxed">{mood.body}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Interactive Pastel Mood Chips (Includes Anxious -> #C6E8F8 & Sad -> #C6E8D6) */}
          <div className="mt-5 space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-mono text-[#526478]">
              <span>How does today feel?</span>
              <span>Tap to shift glow</span>
            </div>

            <div
              role="radiogroup"
              aria-label="Simulate wellness mood"
              className="flex flex-wrap gap-2"
            >
              {MOCKUP_MOODS.map((item) => {
                const isActive = item.id === selectedMoodId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    onClick={() => handleMoodSelect(item.id)}
                    style={{
                      backgroundColor: isActive ? item.chipBg : '#F8FAFC',
                      borderColor: isActive ? item.chipBorder : '#D6E2EE',
                    }}
                    className={`px-3 py-1.5 rounded-full border text-xs font-semibold text-[#0F2033] cursor-pointer whitespace-nowrap transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[#0F2033] ${
                      isActive ? 'shadow-sm scale-[1.02]' : 'hover:border-[#8CCBF0]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Deep Navy (#0F2033) Rounded Pill Primary CTA */}
          <button
            type="button"
            onClick={() => setCheckedIn(true)}
            className="mt-5 w-full h-11 rounded-full bg-[#0F2033] hover:bg-[#19324D] active:scale-[0.99] text-[#F8FAFC] text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer shadow-[0_10px_22px_-10px_rgba(15,32,51,0.55)] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#0F2033] focus-visible:outline-offset-2"
          >
            {checkedIn ? 'Checked in for today' : mood.ctaLabel}
          </button>
        </div>
      </div>

      {/* Footer Note */}
      <div className="text-xs text-[#526478] border-t border-[#D6E2EE]/80 pt-3 leading-relaxed">
        Try <strong className="font-semibold text-[#0F2033]">Anxious</strong> (#C6E8F8 sky glow) or{' '}
        <strong className="font-semibold text-[#0F2033]">Sad</strong> (#C6E8D6 sage glow) to test
        calming card aura transitions.
      </div>
    </div>
  );
};
