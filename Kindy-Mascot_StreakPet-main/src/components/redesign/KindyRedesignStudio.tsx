import { useState } from 'react';
import { DashboardSection, KindyRedesignDashboard } from './KindyRedesignDashboard';
import { KindyRedesignLanding } from './KindyRedesignLanding';

export type RedesignView = 'landing' | 'dashboard';

interface KindyRedesignStudioProps {
  activeView: RedesignView;
  onChangeView: (view: RedesignView) => void;
  onOpenOnboarding: () => void;
}

export function KindyRedesignStudio({
  activeView,
  onChangeView,
  onOpenOnboarding,
}: KindyRedesignStudioProps) {
  const [dashboardInitialSection, setDashboardInitialSection] =
    useState<DashboardSection>('home');

  const handleOpenDashboard = (targetSection: DashboardSection = 'home') => {
    setDashboardInitialSection(targetSection);
    onChangeView('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-8">
      {/* Compact Sub-View Switcher (Landing Page vs App Dashboard) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#D6E2EE]">
        <div className="space-y-0.5">
          <div className="font-mono text-[11px] text-[#526478]">
            Redesign Proposal · github.com/zedhaniin/kindy-web
          </div>
          <p className="text-xs sm:text-sm text-[#526478]">
            Transisi dari neo-brutalisme garis tebal menjadi <strong className="text-[#0F2033]">Calm Soft-Matte Neo-Bento</strong> dengan logo 2D Monster Kindy &amp; kamar 2.5D interaktif.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Pilih tampilan redesign Kindy Web"
          className="neo-bento-well rounded-full p-1 inline-flex items-center gap-1 self-start sm:self-auto shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeView === 'landing'}
            onClick={() => onChangeView('landing')}
            className={`min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
              activeView === 'landing'
                ? 'bg-[#0F2033] text-[#F8FAFC]'
                : 'text-[#526478] hover:text-[#0F2033]'
            }`}
          >
            Landing Page
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeView === 'dashboard'}
            onClick={() => handleOpenDashboard('home')}
            className={`min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
              activeView === 'dashboard'
                ? 'bg-[#0F2033] text-[#F8FAFC]'
                : 'text-[#526478] hover:text-[#0F2033]'
            }`}
          >
            App Dashboard
          </button>
        </div>
      </div>

      {activeView === 'landing' ? (
        <KindyRedesignLanding
          onOpenDashboard={() => handleOpenDashboard('home')}
          onOpenOnboarding={onOpenOnboarding}
          onOpenWardrobe={() => handleOpenDashboard('pet')}
        />
      ) : (
        <KindyRedesignDashboard
          initialSection={dashboardInitialSection}
          onBackToLanding={() => {
            onChangeView('landing');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}
    </div>
  );
}
