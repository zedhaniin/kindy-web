import { useEffect, useState } from 'react';
import { ArtworkCard } from './components/ArtworkCard';
import { ArtworkLightbox } from './components/ArtworkLightbox';
import { HeadToHeadVote } from './components/HeadToHeadVote';
import { LiveMobileMockup } from './components/LiveMobileMockup';
import {
  ARTWORKS,
  CONCEPTS,
  ConceptId,
  CriterionId,
  STUDIO_PALETTE,
  ViewFilter,
  VoteState,
} from './data/conceptStudio';

const VOTE_STORAGE_KEY = 'wellness_25d_mascot_vote_v1';

const EMPTY_VOTE_STATE: VoteState = {
  winner: null,
  criteria: {
    warmth: null,
    silhouette: null,
    teenAppeal: null,
    cardPeek: null,
  },
};

function readStoredVote(): VoteState {
  try {
    const raw = window.localStorage.getItem(VOTE_STORAGE_KEY);
    if (!raw) return EMPTY_VOTE_STATE;
    const parsed = JSON.parse(raw) as Partial<VoteState>;
    const validChoice = (value: unknown): ConceptId | null =>
      value === 'seal' || value === 'monster' ? value : null;

    return {
      winner: validChoice(parsed.winner),
      criteria: {
        warmth: validChoice(parsed.criteria?.warmth),
        silhouette: validChoice(parsed.criteria?.silhouette),
        teenAppeal: validChoice(parsed.criteria?.teenAppeal),
        cardPeek: validChoice(parsed.criteria?.cardPeek),
      },
    };
  } catch {
    return EMPTY_VOTE_STATE;
  }
}

export default function App() {
  const [viewFilter, setViewFilter] = useState<ViewFilter>('both');
  const [lightboxAssetId, setLightboxAssetId] = useState<string | null>(null);
  const [mockupConcept, setMockupConcept] = useState<ConceptId>('seal');
  const [voteState, setVoteState] = useState<VoteState>(() => readStoredVote());

  useEffect(() => {
    try {
      window.localStorage.setItem(VOTE_STORAGE_KEY, JSON.stringify(voteState));
    } catch {
      // Ignore storage quota or sandbox restrictions
    }
  }, [voteState]);

  const filterByView = <T extends { conceptId: ConceptId }>(items: T[]): T[] => {
    if (viewFilter === 'both') return items;
    return items.filter((item) => item.conceptId === viewFilter);
  };

  const heroArtworks = filterByView(ARTWORKS.filter((item) => item.kind === 'hero'));
  const poseArtworks = filterByView(ARTWORKS.filter((item) => item.kind === 'poses'));
  const mobileArtworks = filterByView(ARTWORKS.filter((item) => item.kind === 'mobile'));

  const handleSelectCriterion = (criterion: CriterionId, choice: ConceptId) => {
    setVoteState((prev) => ({
      ...prev,
      criteria: {
        ...prev.criteria,
        [criterion]: prev.criteria[criterion] === choice ? null : choice,
      },
    }));
  };

  const handleSelectWinner = (choice: ConceptId) => {
    setVoteState((prev) => ({
      ...prev,
      winner: prev.winner === choice ? null : choice,
    }));
  };

  const handleResetVotes = () => {
    setVoteState(EMPTY_VOTE_STATE);
  };

  const handleFilterChange = (next: ViewFilter) => {
    setViewFilter(next);
    if (next !== 'both') {
      setMockupConcept(next);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6F8] text-[#0F2033]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#F4F6F8]/90 backdrop-blur-md border-b border-[#D6E2EE]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-extrabold tracking-[-0.03em] text-[#0F2033] whitespace-nowrap shrink-0"
          >
            Mascot Studio
          </a>

          <nav
            aria-label="Gallery sections"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#526478]"
          >
            <a
              href="#portraits"
              className="hover:text-[#0F2033] transition-colors whitespace-nowrap shrink-0"
            >
              Portraits
            </a>
            <a
              href="#poses"
              className="hover:text-[#0F2033] transition-colors whitespace-nowrap shrink-0"
            >
              Pose Sheets
            </a>
            <a
              href="#mobile"
              className="hover:text-[#0F2033] transition-colors whitespace-nowrap shrink-0"
            >
              Mobile UI
            </a>
            <a
              href="#vote"
              className="hover:text-[#0F2033] transition-colors whitespace-nowrap shrink-0"
            >
              Vote
            </a>
          </nav>

          <a
            href="#vote"
            className="h-10 px-4 rounded-full bg-[#0F2033] hover:bg-[#19324D] text-[#F8FAFC] text-xs font-semibold inline-flex items-center justify-center transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0F2033] focus-visible:outline-offset-2"
          >
            Cast Vote
          </a>
        </div>
      </header>

      <div id="top" className="mx-auto max-w-[1200px] px-5 sm:px-8 py-10 sm:py-12 space-y-14">
        {/* Hero Title & Interactive View Switcher */}
        <section className="space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="font-mono text-xs text-[#526478]">
                2.5D Companion Exploration · Reference-Locked Concept Review
              </div>
              <h1 className="text-3xl sm:text-[42px] font-extrabold tracking-[-0.03em] leading-[1.1] text-[#0F2033] text-balance">
                Baby Seal vs. Friendly Little Monster
              </h1>
              <p className="text-[15px] sm:text-base text-[#526478] leading-relaxed text-balance">
                Compare soft-matte clay-vinyl and plush-clay wellness companions across hero
                portraits, four-pose sheets, and calm neo-bento mobile screens. Click any render to
                inspect full screen or export as PNG.
              </p>
            </div>

            {/* Interactive View Filter Control */}
            <div
              role="radiogroup"
              aria-label="Filter concept view"
              className="neo-bento-well rounded-full p-1 inline-flex items-center gap-1 self-start lg:self-end shrink-0"
            >
              {(
                [
                  { id: 'both', label: 'Side-by-Side' },
                  { id: 'seal', label: 'Baby Seal' },
                  { id: 'monster', label: 'Little Monster' },
                ] as const
              ).map((option) => {
                const isActive = viewFilter === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    onClick={() => handleFilterChange(option.id)}
                    className={`px-3.5 py-2 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#0F2033] ${
                      isActive
                        ? 'bg-[#0F2033] text-[#F8FAFC]'
                        : 'text-[#526478] hover:text-[#0F2033]'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Unboxed Shared Color Token Strip */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-4 border-t border-[#D6E2EE] text-xs font-mono text-[#526478]">
            {STUDIO_PALETTE.map((swatch) => (
              <div key={swatch.hex} className="inline-flex items-center gap-2 whitespace-nowrap">
                <span
                  className="w-3.5 h-3.5 rounded-full border border-[#0F2033]/15 shrink-0"
                  style={{ backgroundColor: swatch.hex }}
                  aria-hidden="true"
                />
                <span className="text-[#0F2033] font-medium">{swatch.hex}</span>
                <span>{swatch.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 01. Hero Portraits (Stage 1 Reference Anchors) */}
        <section id="portraits" className="space-y-5 scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#0F2033]">
                01. Core Hero Portraits
              </h2>
              <p className="mt-1 text-sm text-[#526478]">
                Stage 1 reference anchors defining proportions, eye spacing, and tactile matte
                finish.
              </p>
            </div>
            <span className="font-mono text-xs text-[#526478] whitespace-nowrap">
              1:1 Studio Turnarounds
            </span>
          </div>

          <div
            className={`grid gap-6 ${
              viewFilter === 'both' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 max-w-xl'
            }`}
          >
            {heroArtworks.map((artwork) => (
              <ArtworkCard
                key={artwork.id}
                artwork={artwork}
                onOpenLightbox={(item) => setLightboxAssetId(item.id)}
              />
            ))}
          </div>

          {/* Concise Silhouette Comparison Strip */}
          {viewFilter === 'both' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
              {(['seal', 'monster'] as const).map((id) => {
                const profile = CONCEPTS[id];
                return (
                  <div
                    key={id}
                    className="px-1 flex flex-col gap-1 text-xs sm:text-[13px] text-[#526478]"
                  >
                    <div className="font-semibold text-[#0F2033]">
                      {profile.indexLabel} {profile.name} ·{' '}
                      <span className="font-mono font-normal text-[#526478]">
                        {profile.finishLabel}
                      </span>
                    </div>
                    <p className="leading-relaxed">{profile.summary}</p>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* 02. 2x2 Pose Sheets (Stage 2 Reference-Locked) */}
        <section id="poses" className="space-y-5 scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#0F2033]">
                02. Emotional 2×2 Pose Sheets
              </h2>
              <p className="mt-1 text-sm text-[#526478]">
                Reference-chained from each Hero Portrait across greeting, card-peek, comforting,
                and celebrating poses.
              </p>
            </div>
            <span className="font-mono text-xs text-[#526478] whitespace-nowrap">
              1:1 Four-Panel Sheets
            </span>
          </div>

          <div
            className={`grid gap-6 ${
              viewFilter === 'both' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 max-w-2xl'
            }`}
          >
            {poseArtworks.map((artwork) => (
              <ArtworkCard
                key={artwork.id}
                artwork={artwork}
                onOpenLightbox={(item) => setLightboxAssetId(item.id)}
              />
            ))}
          </div>
        </section>

        {/* 03. Mobile UI Previews + Live Interactive Neo-Bento Mockup */}
        <section id="mobile" className="space-y-5 scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#0F2033]">
                03. Mobile App Presence &amp; Live Check-In Prototype
              </h2>
              <p className="mt-1 text-sm text-[#526478]">
                Compare both 9:16 neo-bento renders beside a clickable check-in prototype with
                calming Anxious &amp; Sad mood shifts.
              </p>
            </div>
            <span className="font-mono text-xs text-[#526478] whitespace-nowrap">
              9:16 Screens + Live Simulator
            </span>
          </div>

          <div
            className={`grid gap-6 items-stretch ${
              viewFilter === 'both'
                ? 'grid-cols-1 lg:grid-cols-3'
                : 'grid-cols-1 md:grid-cols-2 max-w-4xl'
            }`}
          >
            {mobileArtworks.map((artwork) => (
              <ArtworkCard
                key={artwork.id}
                artwork={artwork}
                onOpenLightbox={(item) => setLightboxAssetId(item.id)}
                compact
              />
            ))}

            <LiveMobileMockup
              activeConcept={mockupConcept}
              onChangeConcept={setMockupConcept}
            />
          </div>
        </section>

        {/* 04. Head-to-Head Voting Dock */}
        <HeadToHeadVote
          voteState={voteState}
          onSelectCriterion={handleSelectCriterion}
          onSelectWinner={handleSelectWinner}
          onReset={handleResetVotes}
        />

        {/* Quiet Footer */}
        <footer className="pt-6 border-t border-[#D6E2EE] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#526478]">
          <span className="font-mono text-[11px]">
            Same-origin local renders · Canvas PNG export · Local vote persistence
          </span>
          <span>
            {voteState.winner
              ? `Current leading pick: ${CONCEPTS[voteState.winner].name}`
              : 'No winning companion selected yet'}
          </span>
        </footer>
      </div>

      {/* Unobstructed Full-Screen Lightbox */}
      <ArtworkLightbox
        artworks={ARTWORKS}
        activeId={lightboxAssetId}
        onClose={() => setLightboxAssetId(null)}
        onSelect={(id) => setLightboxAssetId(id)}
      />
    </div>
  );
}
