import { useEffect, useState } from 'react';
import { ArtworkCard } from './components/ArtworkCard';
import { ArtworkLightbox } from './components/ArtworkLightbox';
import { KindyBrandKit } from './components/brand/KindyBrandKit';
import { KindyIcon } from './components/brand/KindyIcon';
import { KindyLogo } from './components/brand/KindyLogo';
import { HeadToHeadVote } from './components/HeadToHeadVote';
import { LiveMobileMockup } from './components/LiveMobileMockup';
import { MonsterPlayground } from './components/MonsterPlayground';
import {
  ARTWORKS,
  CONCEPTS,
  ConceptId,
  CriterionId,
  STUDIO_PALETTE,
  ViewFilter,
  VoteState,
} from './data/conceptStudio';

type WorkspaceTab = 'playground' | 'brand' | 'gallery';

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
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('brand');
  const [externalTapTrigger, setExternalTapTrigger] = useState(0);
  const [viewFilter, setViewFilter] = useState<ViewFilter>('both');
  const [lightboxAssetId, setLightboxAssetId] = useState<string | null>(null);
  const [mockupConcept, setMockupConcept] = useState<ConceptId>('monster');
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
  const monsterReferenceArtworks = ARTWORKS.filter(
    (item) => item.conceptId === 'monster' && (item.kind === 'hero' || item.kind === 'poses')
  );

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

  const handleSwitchWorkspace = (next: WorkspaceTab) => {
    setWorkspaceTab(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F4F6F8] text-[#0F2033]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#F4F6F8]/90 backdrop-blur-md border-b border-[#D6E2EE]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleSwitchWorkspace('playground');
            }}
            aria-label="Kindy Beranda"
            className="inline-flex items-center whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0F2033] focus-visible:outline-offset-4 rounded-xl"
          >
            <KindyLogo size="sm" />
          </a>

          {workspaceTab === 'playground' ? (
            <nav
              aria-label="Playground sections"
              className="hidden md:flex items-center gap-6 text-sm font-medium text-[#526478]"
            >
              <a
                href="#stage"
                className="hover:text-[#0F2033] transition-colors whitespace-nowrap shrink-0"
              >
                Stage
              </a>
              <a
                href="#treats"
                className="hover:text-[#0F2033] transition-colors whitespace-nowrap shrink-0"
              >
                Makan &amp; Minum
              </a>
              <button
                type="button"
                onClick={() => handleSwitchWorkspace('brand')}
                className="hover:text-[#0F2033] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Brand 2D
              </button>
              <button
                type="button"
                onClick={() => handleSwitchWorkspace('gallery')}
                className="hover:text-[#0F2033] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Galeri Konsep
              </button>
            </nav>
          ) : workspaceTab === 'brand' ? (
            <nav
              aria-label="Brand kit sections"
              className="hidden md:flex items-center gap-6 text-sm font-medium text-[#526478]"
            >
              <a
                href="#brand-logo"
                className="hover:text-[#0F2033] transition-colors whitespace-nowrap shrink-0"
              >
                Logo 2D
              </a>
              <a
                href="#brand-mascot"
                className="hover:text-[#0F2033] transition-colors whitespace-nowrap shrink-0"
              >
                Maskot 2D
              </a>
              <a
                href="#brand-onboarding"
                className="hover:text-[#0F2033] transition-colors whitespace-nowrap shrink-0"
              >
                Onboarding
              </a>
              <button
                type="button"
                onClick={() => handleSwitchWorkspace('playground')}
                className="hover:text-[#0F2033] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Kamar Kindy
              </button>
            </nav>
          ) : (
            <nav
              aria-label="Gallery sections"
              className="hidden md:flex items-center gap-6 text-sm font-medium text-[#526478]"
            >
              <button
                type="button"
                onClick={() => handleSwitchWorkspace('playground')}
                className="hover:text-[#0F2033] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Playground
              </button>
              <button
                type="button"
                onClick={() => handleSwitchWorkspace('brand')}
                className="hover:text-[#0F2033] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Brand 2D
              </button>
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
                href="#vote"
                className="hover:text-[#0F2033] transition-colors whitespace-nowrap shrink-0"
              >
                Vote
              </a>
            </nav>
          )}

          {workspaceTab === 'playground' ? (
            <button
              type="button"
              onClick={() => setExternalTapTrigger((prev) => prev + 1)}
              className="h-10 px-4 rounded-full bg-[#0F2033] hover:bg-[#19324D] active:scale-[0.98] text-[#F8FAFC] text-xs font-semibold inline-flex items-center justify-center transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0F2033] focus-visible:outline-offset-2"
            >
              Sentuh Kindy
            </button>
          ) : workspaceTab === 'brand' ? (
            <button
              type="button"
              onClick={() => handleSwitchWorkspace('playground')}
              className="h-10 px-4 rounded-full bg-[#0F2033] hover:bg-[#19324D] active:scale-[0.98] text-[#F8FAFC] text-xs font-semibold inline-flex items-center justify-center transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0F2033] focus-visible:outline-offset-2"
            >
              Buka Kamar Kindy
            </button>
          ) : (
            <a
              href="#vote"
              className="h-10 px-4 rounded-full bg-[#0F2033] hover:bg-[#19324D] text-[#F8FAFC] text-xs font-semibold inline-flex items-center justify-center transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0F2033] focus-visible:outline-offset-2"
            >
              Cast Vote
            </a>
          )}
        </div>
      </header>

      <div id="top" className="mx-auto max-w-[1200px] px-5 sm:px-8 py-8 sm:py-11 space-y-12">
        {/* Hero Title & Primary Workspace Switcher */}
        <section className="space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <div className="font-mono text-xs text-[#526478]">
                {workspaceTab === 'playground'
                  ? 'Kindy Companion · 60fps Soft-Matte 2.5D Spring Rig'
                  : workspaceTab === 'brand'
                    ? 'Kindy Brand System · Lineless Flat 2D · Logo, Maskot & Onboarding'
                    : '2.5D Companion Exploration · Reference-Locked Concept Review'}
              </div>
              <h1 className="text-3xl sm:text-[40px] font-extrabold tracking-[-0.03em] leading-[1.12] text-[#0F2033] text-balance">
                {workspaceTab === 'playground'
                  ? 'Playground Animasi Kindy'
                  : workspaceTab === 'brand'
                    ? 'Identitas Logo, Maskot 2D & Onboarding Kindy'
                    : 'Baby Seal vs. Friendly Little Monster'}
              </h1>
              <p className="text-[15px] sm:text-base text-[#526478] leading-relaxed text-balance">
                {workspaceTab === 'playground'
                  ? 'Animasi idle bernapas alami yang menyambung mulus dengan 3 reaksi sentuhan acak serta 3 aksi makan dan minum interaktif.'
                  : workspaceTab === 'brand'
                    ? 'Translasi karakter 2.5D Kindy menjadi sistem brand 2D geometris tanpa outline—lengkap dengan app icon close-up, lockup logo, 4 pose maskot 2D, dan prototype onboarding 9:16.'
                    : 'Compare soft-matte clay-vinyl and plush-clay wellness companions across hero portraits, four-pose sheets, and calm neo-bento mobile screens.'}
              </p>
            </div>

            {/* Clean Segmented Workspace Switcher (Below Header, Touch-Friendly) */}
            <div className="flex flex-wrap items-center gap-3 self-start lg:self-end shrink-0">
              <div
                role="tablist"
                aria-label="Pilih tampilan studio"
                className="neo-bento-well rounded-full p-1 inline-flex items-center gap-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={workspaceTab === 'brand'}
                  onClick={() => setWorkspaceTab('brand')}
                  className={`min-h-[40px] px-4 py-2 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#0F2033] ${
                    workspaceTab === 'brand'
                      ? 'bg-[#0F2033] text-[#F8FAFC]'
                      : 'text-[#526478] hover:text-[#0F2033]'
                  }`}
                >
                  Brand &amp; Onboarding 2D
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={workspaceTab === 'playground'}
                  onClick={() => setWorkspaceTab('playground')}
                  className={`min-h-[40px] px-4 py-2 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#0F2033] ${
                    workspaceTab === 'playground'
                      ? 'bg-[#0F2033] text-[#F8FAFC]'
                      : 'text-[#526478] hover:text-[#0F2033]'
                  }`}
                >
                  Kamar Kindy 2.5D
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={workspaceTab === 'gallery'}
                  onClick={() => setWorkspaceTab('gallery')}
                  className={`min-h-[40px] px-4 py-2 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#0F2033] ${
                    workspaceTab === 'gallery'
                      ? 'bg-[#0F2033] text-[#F8FAFC]'
                      : 'text-[#526478] hover:text-[#0F2033]'
                  }`}
                >
                  Galeri Konsep
                </button>
              </div>
            </div>
          </div>

          {/* Unboxed Shared Color Token Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#D6E2EE]">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-mono text-[#526478]">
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

            {workspaceTab === 'gallery' && (
              <div
                role="radiogroup"
                aria-label="Filter concept view"
                className="neo-bento-well rounded-full p-1 inline-flex items-center gap-1 shrink-0"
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
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#0F2033] ${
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
            )}
          </div>
        </section>

        {/* WORKSPACE 1: BRAND, 2D MASCOT & ONBOARDING KIT */}
        {workspaceTab === 'brand' ? (
          <KindyBrandKit onEnterPlayground={() => handleSwitchWorkspace('playground')} />
        ) : workspaceTab === 'playground' ? (
          <div className="space-y-14">
            <MonsterPlayground externalTapTrigger={externalTapTrigger} />

            {/* Compact Kindy 2D Brand Identity Strip (Links to Full Brand & Onboarding Kit) */}
            <section className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#0F2033]">
                    Identitas Logo &amp; Maskot 2D Kindy
                  </h2>
                  <p className="mt-1 text-sm text-[#526478]">
                    Versi lineless flat-2D yang diturunkan langsung dari proporsi 2.5D Kindy untuk
                    ikon aplikasi, logo, dan layar onboarding.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleSwitchWorkspace('brand')}
                  className="text-xs font-semibold text-[#0F2033] hover:underline underline-offset-4 cursor-pointer self-start sm:self-auto whitespace-nowrap"
                >
                  Buka Brand &amp; Onboarding 2D →
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="rounded-[24px] p-6 bg-[#52B3EC] border border-[#3EA1DD] flex flex-col justify-between gap-5 min-h-[196px]">
                  <div className="flex-1 flex items-center justify-center py-1">
                    <KindyLogo layout="stacked" size="sm" tone="sky" />
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#EBF7FE] pt-3 border-t border-white/25">
                    <span className="font-semibold text-[#FFFFFF]">Logo Vertikal 2D</span>
                    <span className="font-mono text-[11px]">#52B3EC</span>
                  </div>
                </div>

                <div className="rounded-[24px] p-6 bg-[#0F2033] border border-[#243B55] flex flex-col justify-between gap-5 min-h-[196px]">
                  <div className="flex-1 flex items-center justify-center py-1">
                    <KindyLogo layout="mascot" size="sm" tone="dark" />
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#B6CDE0] pt-3 border-t border-[#243B55]">
                    <span className="font-semibold text-[#FFFFFF]">Lockup Maskot 2D</span>
                    <span className="font-mono text-[11px]">#0F2033</span>
                  </div>
                </div>

                <div className="neo-bento-card rounded-[24px] p-6 flex flex-col justify-between gap-5 min-h-[196px]">
                  <div className="flex-1 flex items-center justify-center gap-3.5 py-2">
                    <KindyIcon size={64} variant="sky" />
                    <KindyIcon size={56} variant="frost" />
                    <KindyIcon size={48} variant="navy" />
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#526478] pt-3 border-t border-[#E6EEF5]">
                    <span className="font-semibold text-[#0F2033]">Ikon Aplikasi 2D</span>
                    <span className="font-mono text-[11px]">Sky · Frost · Navy</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Compact Approved Concept Reference Strip (Click to Inspect Full-Screen) */}
            <section className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#0F2033]">
                    Referensi Konsep Friendly Little Monster
                  </h2>
                  <p className="mt-1 text-sm text-[#526478]">
                    Proporsi rig 2.5D di atas mengikuti siluet pir mochi, tanduk butter-yellow, dan
                    tekstur soft-matte dari konsep pilihanmu.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleSwitchWorkspace('gallery')}
                  className="text-xs font-semibold text-[#0F2033] hover:underline underline-offset-4 cursor-pointer self-start sm:self-auto whitespace-nowrap"
                >
                  Buka Galeri Konsep Lengkap →
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {monsterReferenceArtworks.map((artwork) => (
                  <ArtworkCard
                    key={artwork.id}
                    artwork={artwork}
                    onOpenLightbox={(item) => setLightboxAssetId(item.id)}
                  />
                ))}
              </div>
            </section>
          </div>
        ) : (
          /* WORKSPACE 2: PRESERVED 2.5D SEAL VS. MONSTER CONCEPT GALLERY */
          <div className="space-y-14">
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
                    Reference-chained from each Hero Portrait across greeting, card-peek,
                    comforting, and celebrating poses.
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
          </div>
        )}

        {/* Quiet Footer */}
        <footer className="pt-6 border-t border-[#D6E2EE] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#526478]">
          <span className="font-mono text-[11px]">
            2.5D Spring-Blended Companion · Continuous Idle + 3 Tap + 3 Feed/Drink
          </span>
          <span>
            {voteState.winner
              ? `Pilihan konsep tersimpan: ${CONCEPTS[voteState.winner].name}`
              : 'Friendly Little Monster Playground'}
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
