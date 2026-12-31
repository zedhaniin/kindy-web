import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, RotateCcw } from 'lucide-react';
import {
  KindyFaceMark2D,
  KindyMascot2D,
  KindyMascotPose,
  KindyWordmark2D,
} from './Kindy2DAssets';
import {
  KindyMonsterFace2D,
  KindyMonsterIcon,
  KindyMonsterLogo,
  KindyMonsterMascot2D,
} from './KindyMonster2DAssets';

interface KindyBrandKitProps {
  onEnterPlayground: () => void;
}

type KitViewMode = 'compare' | 'v2_monster' | 'v1_geo';
type ActiveAssetVersion = 'v2_monster' | 'v1_geo';
type BrandSurface = 'sky' | 'light' | 'dark';
type MascotCanvas = 'light' | 'sky' | 'cream' | 'dark';

const BRAND_SURFACES: {
  id: BrandSurface;
  label: string;
  bgClass: string;
  borderClass: string;
  metaTextClass: string;
  logoTone: 'sky' | 'light' | 'dark';
}[] = [
  {
    id: 'sky',
    label: 'Biru Kindy',
    bgClass: 'bg-[#52B3EC]',
    borderClass: 'border-[#3EA1DD]',
    metaTextClass: 'text-[#EBF7FE]',
    logoTone: 'sky',
  },
  {
    id: 'light',
    label: 'Terang',
    bgClass: 'bg-[#F8FAFC]',
    borderClass: 'border-[#D6E2EE]',
    metaTextClass: 'text-[#526478]',
    logoTone: 'light',
  },
  {
    id: 'dark',
    label: 'Malam',
    bgClass: 'bg-[#0F2033]',
    borderClass: 'border-[#243B55]',
    metaTextClass: 'text-[#B6CDE0]',
    logoTone: 'dark',
  },
];

const MASCOT_POSES: {
  pose: KindyMascotPose;
  title: string;
  caption: string;
  usage: string;
}[] = [
  {
    pose: 'idle',
    title: '01. Berdiri Santai',
    caption: 'Proporsi pir mochi, tanduk monster butter-yellow, dan mata glossy langsung dari model 2.5D.',
    usage: 'Profil · Empty State',
  },
  {
    pose: 'wave',
    title: '02. Menyapa Hangat',
    caption: 'Tangan melambai dengan garis gerak 2D dan kedipan ramah untuk menyambut pengguna baru.',
    usage: 'Onboarding · Sapaan',
  },
  {
    pose: 'celebrate',
    title: '03. Lompat Ceria',
    caption: 'Lompatan penuh energi dengan bintang kuning dan senyum monster ceria untuk momen streak.',
    usage: 'Lockup · Streak Naik',
  },
  {
    pose: 'cozy',
    title: '04. Tenang & Nyaman',
    caption: 'Mata melengkung lembut dan tangan terlipat tenang untuk check-in suasana hati.',
    usage: 'Refleksi · Mode Malam',
  },
];

const MASCOT_CANVASES: {
  id: MascotCanvas;
  label: string;
  stageClass: string;
}[] = [
  { id: 'light', label: 'Terang', stageClass: 'bg-[#F4F8FC]' },
  { id: 'sky', label: 'Biru Kindy', stageClass: 'bg-[#52B3EC]' },
  { id: 'cream', label: 'Krem Hangat', stageClass: 'bg-[#FDF6DF]' },
  { id: 'dark', label: 'Malam', stageClass: 'bg-[#12243A]' },
];

const ONBOARDING_HABITS = [
  { id: 'water', label: 'Minum 8 gelas air', detail: 'Pengingat ringan sepanjang hari' },
  { id: 'sleep', label: 'Tidur lebih teratur', detail: 'Wind-down tenang sebelum jam 11' },
  { id: 'journal', label: 'Jurnal 5 menit', detail: 'Catat satu hal baik hari ini' },
  { id: 'stretch', label: 'Gerak & stretching', detail: 'Peregangan singkat 10 menit' },
] as const;

const ONBOARDING_STEPS = [
  { index: 0, label: '01. Splash Screen' },
  { index: 1, label: '02. Sapaan Kindy' },
  { index: 2, label: '03. Pilih Kebiasaan' },
  { index: 3, label: '04. Siap Mulai' },
] as const;

export const KindyBrandKit: React.FC<KindyBrandKitProps> = ({ onEnterPlayground }) => {
  const [viewMode, setViewMode] = useState<KitViewMode>('v2_monster');
  const [detailVersion, setDetailVersion] = useState<ActiveAssetVersion>('v2_monster');
  const [brandSurface, setBrandSurface] = useState<BrandSurface>('sky');
  const [mascotCanvas, setMascotCanvas] = useState<MascotCanvas>('light');
  const [onboardingStep, setOnboardingStep] = useState<number>(0);
  const [selectedHabits, setSelectedHabits] = useState<string[]>(['water', 'journal']);

  const activeVersion: ActiveAssetVersion =
    viewMode === 'compare' ? detailVersion : viewMode;
  const isMonsterV2 = activeVersion === 'v2_monster';

  const activeSurface =
    BRAND_SURFACES.find((item) => item.id === brandSurface) ?? BRAND_SURFACES[0];
  const activeMascotBg =
    MASCOT_CANVASES.find((item) => item.id === mascotCanvas) ?? MASCOT_CANVASES[0];

  const toggleHabit = (id: string) => {
    setSelectedHabits((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectViewMode = (mode: KitViewMode) => {
    setViewMode(mode);
    if (mode === 'v2_monster' || mode === 'v1_geo') {
      setDetailVersion(mode);
    }
  };

  const renderV1Icon = (size: number, className = '', title?: string) => (
    <span
      style={{ width: size, height: size, borderRadius: Math.round(size * 0.26) }}
      className={`inline-flex items-center justify-center overflow-hidden shrink-0 select-none ${className}`}
    >
      <KindyFaceMark2D size={size} mood="icon" title={title} />
    </span>
  );

  const renderV1Logo = (
    layout: 'horizontal' | 'stacked' | 'mascot',
    size: 'sm' | 'md' | 'lg',
    tone: 'light' | 'sky' | 'dark'
  ) => {
    const wordmarkColor =
      tone === 'sky' || tone === 'dark' ? 'text-[#FFFFFF]' : 'text-[#2997DA]';
    if (layout === 'stacked') {
      const iconPx = size === 'sm' ? 76 : size === 'md' ? 108 : 132;
      const textCls = size === 'sm' ? 'text-[30px]' : size === 'md' ? 'text-[40px]' : 'text-[48px]';
      return (
        <span className="inline-flex flex-col items-center gap-2.5 select-none whitespace-nowrap shrink-0">
          <KindyFaceMark2D size={iconPx} mood="curious" title="Logo Kindy Versi A" />
          <KindyWordmark2D colorClass={wordmarkColor} sizeClass={textCls} />
        </span>
      );
    }
    const mascotPx = size === 'sm' ? 64 : size === 'md' ? 88 : 112;
    const textCls = size === 'sm' ? 'text-[32px]' : size === 'md' ? 'text-[44px]' : 'text-[54px]';
    return (
      <span className="inline-flex items-center gap-3.5 select-none whitespace-nowrap shrink-0">
        <KindyMascot2D size={mascotPx} pose="celebrate" title="Maskot Kindy Versi A" />
        <KindyWordmark2D colorClass={wordmarkColor} sizeClass={textCls} />
      </span>
    );
  };

  const renderIcon = (size: number, variant: 'sky' | 'navy' | 'frost', className = '', title?: string) =>
    isMonsterV2 ? (
      <KindyMonsterIcon size={size} variant={variant} className={className} title={title} />
    ) : (
      renderV1Icon(size, className, title)
    );

  const renderLogo = (
    layout: 'horizontal' | 'stacked' | 'mascot',
    size: 'sm' | 'md' | 'lg',
    tone: 'light' | 'sky' | 'dark'
  ) =>
    isMonsterV2 ? (
      <KindyMonsterLogo layout={layout} size={size} tone={tone} />
    ) : (
      renderV1Logo(layout, size, tone)
    );

  const renderFace = (size: number, mood: 'icon' | 'curious' | 'smiling', title?: string) =>
    isMonsterV2 ? (
      <KindyMonsterFace2D size={size} mood={mood} title={title} />
    ) : (
      <KindyFaceMark2D size={size} mood={mood} title={title} />
    );

  const renderMascot = (size: number, pose: KindyMascotPose, title?: string) =>
    isMonsterV2 ? (
      <KindyMonsterMascot2D size={size} pose={pose} title={title} />
    ) : (
      <KindyMascot2D size={size} pose={pose} title={title} />
    );

  return (
    <div className="space-y-14">
      {/* VERSION COMPARISON & MODE SWITCHER BAR */}
      <div className="neo-bento-card rounded-[24px] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-sm font-bold text-[#0F2033]">
            Mode Perbandingan Versi 2D Kindy
          </div>
          <p className="text-xs text-[#526478] mt-0.5">
            Bandingkan langsung <strong>Versi A (Sebelumnya)</strong> dengan{' '}
            <strong>Versi B (Monster Kindy · Akurat 2.5D)</strong>, atau fokus ke salah satu versi.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Pilih mode perbandingan versi 2D"
          className="neo-bento-well rounded-full p-1 inline-flex items-center gap-1 self-start md:self-auto shrink-0"
        >
          {(
            [
              { id: 'compare', label: 'Bandingkan A vs B' },
              { id: 'v2_monster', label: 'Versi B · Monster' },
              { id: 'v1_geo', label: 'Versi A · Sebelumnya' },
            ] as const
          ).map((option) => {
            const isActive = viewMode === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectViewMode(option.id)}
                className={`min-h-[40px] px-3.5 py-2 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#0F2033] ${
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

      {/* HEAD-TO-HEAD COMPARISON MATRIX (Shown in 'compare' mode) */}
      {viewMode === 'compare' && (
        <section id="brand-compare" className="space-y-5 scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#0F2033]">
                Perbandingan Langsung: Versi A vs. Versi B (Monster Kindy)
              </h2>
              <p className="mt-1 text-sm text-[#526478] max-w-3xl">
                Versi B menghilangkan sklera putih &amp; pipi bulat ala tupai/burung hantu, lalu
                mengembalikan mata oval gelap khas Kindy, tanduk monster melengkung ke samping, alis
                kecil, jambul 3 helai, serta taring mungil ramah.
              </p>
            </div>
            <span className="font-mono text-xs text-[#526478] whitespace-nowrap">
              Side-by-Side · 4 Aset Utama
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* LEFT CARD: VERSI A (SEBELUMNYA — PRESERVED) */}
            <div className="neo-bento-card rounded-[28px] p-5 sm:p-6 flex flex-col justify-between gap-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-mono text-[11px] text-[#526478]">Versi A · Disimpan</div>
                  <h3 className="text-lg font-extrabold tracking-[-0.02em] text-[#0F2033]">
                    2D Geometris (Sebelumnya)
                  </h3>
                  <p className="text-xs text-[#526478] mt-0.5">
                    Mata sklera putih besar dengan pipi maskot bulat lebar dan tanduk tegak.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailVersion('v1_geo')}
                  aria-pressed={detailVersion === 'v1_geo'}
                  className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#0F2033] ${
                    detailVersion === 'v1_geo'
                      ? 'bg-[#0F2033] text-[#F8FAFC]'
                      : 'bg-[#F4F6F8] border border-[#D6E2EE] text-[#0F2033] hover:bg-[#E8F1F8]'
                  }`}
                >
                  {detailVersion === 'v1_geo' ? 'Aktif di Bawah' : 'Pakai di Bawah'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                {/* A1: App Icon */}
                <div className="rounded-2xl bg-[#F4F8FC] border border-[#E2ECF5] p-4 flex flex-col items-center justify-between gap-3">
                  {renderV1Icon(84, 'shadow-[0_8px_18px_rgba(35,122,178,0.22)]', 'App Icon Versi A')}
                  <span className="font-mono text-[11px] text-[#526478]">App Icon</span>
                </div>

                {/* A2: Stacked Logo */}
                <div className="rounded-2xl bg-[#52B3EC] p-4 flex flex-col items-center justify-between gap-3">
                  <div className="flex-1 flex items-center justify-center">
                    {renderV1Logo('stacked', 'sm', 'sky')}
                  </div>
                  <span className="font-mono text-[11px] text-white/85">Logo Utama</span>
                </div>

                {/* A3: Full-body 2D Mascot */}
                <div className="rounded-2xl bg-[#F4F8FC] border border-[#E2ECF5] p-4 flex flex-col items-center justify-between gap-2">
                  <KindyMascot2D size={126} pose="idle" />
                  <span className="font-mono text-[11px] text-[#526478]">Maskot 2D</span>
                </div>

                {/* A4: Splash Preview */}
                <div className="rounded-2xl bg-[#52B3EC] p-4 flex flex-col items-center justify-between gap-2">
                  <div className="flex-1 flex flex-col items-center justify-center gap-2 py-1">
                    <KindyFaceMark2D size={76} mood="smiling" />
                    <KindyWordmark2D colorClass="text-[#FFFFFF]" sizeClass="text-[20px]" />
                  </div>
                  <span className="font-mono text-[11px] text-white/85">Splash 9:16</span>
                </div>
              </div>
            </div>

            {/* RIGHT CARD: VERSI B (PURE MONSTER KINDY — NEW) */}
            <div className="neo-bento-card rounded-[28px] p-5 sm:p-6 border-[#52B3EC] flex flex-col justify-between gap-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-mono text-[11px] text-[#2997DA] font-semibold">
                    Versi B · Baru (Akurat 2.5D)
                  </div>
                  <h3 className="text-lg font-extrabold tracking-[-0.02em] text-[#0F2033]">
                    2D Monster Kindy Asli
                  </h3>
                  <p className="text-xs text-[#526478] mt-0.5">
                    Mata oval navy berbinar, tanduk monster melengkung ke samping, alis kecil, dan
                    taring mungil ramah.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailVersion('v2_monster')}
                  aria-pressed={detailVersion === 'v2_monster'}
                  className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#0F2033] ${
                    detailVersion === 'v2_monster'
                      ? 'bg-[#0F2033] text-[#F8FAFC]'
                      : 'bg-[#F4F6F8] border border-[#D6E2EE] text-[#0F2033] hover:bg-[#E8F1F8]'
                  }`}
                >
                  {detailVersion === 'v2_monster' ? 'Aktif di Bawah' : 'Pakai di Bawah'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                {/* B1: App Icon */}
                <div className="rounded-2xl bg-[#F4F8FC] border border-[#E2ECF5] p-4 flex flex-col items-center justify-between gap-3">
                  <KindyMonsterIcon
                    size={84}
                    variant="sky"
                    className="shadow-[0_8px_18px_rgba(35,122,178,0.22)]"
                  />
                  <span className="font-mono text-[11px] text-[#526478]">App Icon</span>
                </div>

                {/* B2: Stacked Logo */}
                <div className="rounded-2xl bg-[#52B3EC] p-4 flex flex-col items-center justify-between gap-3">
                  <div className="flex-1 flex items-center justify-center">
                    <KindyMonsterLogo layout="stacked" size="sm" tone="sky" />
                  </div>
                  <span className="font-mono text-[11px] text-white/85">Logo Utama</span>
                </div>

                {/* B3: Full-body 2D Mascot */}
                <div className="rounded-2xl bg-[#F4F8FC] border border-[#E2ECF5] p-4 flex flex-col items-center justify-between gap-2">
                  <KindyMonsterMascot2D size={126} pose="idle" />
                  <span className="font-mono text-[11px] text-[#526478]">Maskot 2D</span>
                </div>

                {/* B4: Splash Preview */}
                <div className="rounded-2xl bg-[#52B3EC] p-4 flex flex-col items-center justify-between gap-2">
                  <div className="flex-1 flex flex-col items-center justify-center gap-2 py-1">
                    <KindyMonsterFace2D size={76} mood="smiling" />
                    <KindyWordmark2D colorClass="text-[#FFFFFF]" sizeClass="text-[20px]" />
                  </div>
                  <span className="font-mono text-[11px] text-white/85">Splash 9:16</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 01. LOGO & APP ICON SYSTEM (Refs 1, 2, and 4) */}
      <section id="brand-logo" className="space-y-5 scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="font-mono text-xs text-[#526478] mb-1">
              Sedang menampilkan: {isMonsterV2 ? 'Versi B · Monster Kindy 2D' : 'Versi A · 2D Geometris'}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#0F2033]">
              01. Sistem Logo &amp; Ikon Aplikasi 2D
            </h2>
            <p className="mt-1 text-sm text-[#526478] max-w-2xl">
              Gaya lineless flat-2D geometris tanpa outline hitam—terdiri dari close-up app icon,
              lockup vertikal utama, dan banner maskot horizontal.
            </p>
          </div>

          <div
            role="radiogroup"
            aria-label="Pilih warna latar logo Kindy"
            className="neo-bento-well rounded-full p-1 inline-flex items-center gap-1 self-start sm:self-auto shrink-0"
          >
            {BRAND_SURFACES.map((surface) => {
              const isActive = brandSurface === surface.id;
              return (
                <button
                  key={surface.id}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  onClick={() => setBrandSurface(surface.id)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#0F2033] ${
                    isActive
                      ? 'bg-[#0F2033] text-[#F8FAFC]'
                      : 'text-[#526478] hover:text-[#0F2033]'
                  }`}
                >
                  {surface.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Card A (Ref 1): Edge-to-Edge App Icon Close-Up */}
          <div className="lg:col-span-5 neo-bento-card rounded-[28px] p-6 flex flex-col justify-between gap-6">
            <div className="flex-1 flex flex-col items-center justify-center gap-6 py-2">
              <div className="flex items-end justify-center gap-5">
                {renderIcon(
                  116,
                  'sky',
                  'shadow-[0_12px_28px_rgba(35,122,178,0.28)]',
                  'App Icon Kindy 2D 116px'
                )}
                <div className="flex flex-col items-center gap-3">
                  {renderIcon(
                    62,
                    'sky',
                    'shadow-[0_8px_18px_rgba(35,122,178,0.24)]',
                    'App Icon Kindy 2D 62px'
                  )}
                  {renderIcon(
                    40,
                    'sky',
                    'shadow-[0_4px_10px_rgba(35,122,178,0.2)]',
                    'App Icon Kindy 2D 40px'
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#E6EEF5] text-xs">
              <div>
                <div className="font-bold text-[#0F2033]">Ikon Aplikasi Close-Up</div>
                <div className="text-[#526478] mt-0.5">
                  Wajah Kindy penuh edge-to-edge, langsung terbaca
                </div>
              </div>
              <span className="font-mono text-[11px] text-[#526478] whitespace-nowrap">
                1:1 Squircle
              </span>
            </div>
          </div>

          {/* Card B (Ref 2): Iconic Stacked Brand Logo */}
          <div
            className={`lg:col-span-7 rounded-[28px] border p-6 sm:p-8 flex flex-col justify-between gap-6 transition-colors duration-300 ${activeSurface.bgClass} ${activeSurface.borderClass}`}
          >
            <div className="flex-1 flex items-center justify-center py-6">
              {renderLogo('stacked', 'lg', activeSurface.logoTone)}
            </div>

            <div
              className={`flex items-center justify-between gap-3 pt-4 border-t text-xs ${
                brandSurface === 'light'
                  ? 'border-[#E6EEF5]'
                  : brandSurface === 'dark'
                    ? 'border-[#243B55]'
                    : 'border-white/25'
              }`}
            >
              <div>
                <div
                  className={`font-bold ${
                    brandSurface === 'light' ? 'text-[#0F2033]' : 'text-[#FFFFFF]'
                  }`}
                >
                  Logo Utama Vertikal
                </div>
                <div className={`mt-0.5 ${activeSurface.metaTextClass}`}>
                  Emblem kepala Kindy 2D di atas wordmark bulat lowercase
                </div>
              </div>
              <span className={`font-mono text-[11px] whitespace-nowrap ${activeSurface.metaTextClass}`}>
                16:10 Lockup
              </span>
            </div>
          </div>

          {/* Card C (Ref 4): Full-Body Mascot Horizontal Banner */}
          <div
            className={`lg:col-span-12 rounded-[28px] border p-6 sm:p-8 flex flex-col justify-between gap-6 transition-colors duration-300 ${activeSurface.bgClass} ${activeSurface.borderClass}`}
          >
            <div className="flex-1 flex items-center justify-center py-4 sm:py-6">
              {renderLogo('mascot', 'lg', activeSurface.logoTone)}
            </div>

            <div
              className={`flex flex-wrap items-center justify-between gap-3 pt-4 border-t text-xs ${
                brandSurface === 'light'
                  ? 'border-[#E6EEF5]'
                  : brandSurface === 'dark'
                    ? 'border-[#243B55]'
                    : 'border-white/25'
              }`}
            >
              <div>
                <div
                  className={`font-bold ${
                    brandSurface === 'light' ? 'text-[#0F2033]' : 'text-[#FFFFFF]'
                  }`}
                >
                  Banner Horizontal Maskot Penuh
                </div>
                <div className={`mt-0.5 ${activeSurface.metaTextClass}`}>
                  Maskot Kindy 2D pose melompat ceria berdampingan dengan wordmark untuk sosial media &amp; web
                </div>
              </div>
              <span className={`font-mono text-[11px] whitespace-nowrap ${activeSurface.metaTextClass}`}>
                Full-Body Lockup
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 02. FULL-BODY 2D MASCOT SHEET (Translated Directly from 2.5D Kindy) */}
      <section id="brand-mascot" className="space-y-5 scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#0F2033]">
              02. Maskot Kindy 2D (Translasi dari Model 2.5D)
            </h2>
            <p className="mt-1 text-sm text-[#526478] max-w-2xl">
              {isMonsterV2
                ? 'Versi B — 1:1 proporsi Little Monster 2.5D: tanduk kuning melengkung ke samping, mata oval navy berbinar, alis kecil, jambul 3 helai, dan 4 ekspresi utama.'
                : 'Versi A — Versi geometris sebelumnya dengan mata sklera putih besar dan 4 ekspresi utama.'}
            </p>
          </div>

          <div
            role="radiogroup"
            aria-label="Pilih latar kartu maskot 2D"
            className="neo-bento-well rounded-full p-1 inline-flex items-center gap-1 self-start sm:self-auto shrink-0"
          >
            {MASCOT_CANVASES.map((canvas) => {
              const isActive = mascotCanvas === canvas.id;
              return (
                <button
                  key={canvas.id}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  onClick={() => setMascotCanvas(canvas.id)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#0F2033] ${
                    isActive
                      ? 'bg-[#0F2033] text-[#F8FAFC]'
                      : 'text-[#526478] hover:text-[#0F2033]'
                  }`}
                >
                  {canvas.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {MASCOT_POSES.map((item) => (
            <div
              key={item.pose}
              className="neo-bento-card rounded-[24px] p-4 flex flex-col justify-between gap-4"
            >
              <div
                className={`rounded-[18px] h-[200px] flex items-center justify-center transition-colors duration-300 ${activeMascotBg.stageClass}`}
              >
                {renderMascot(164, item.pose, `Kindy 2D ${item.title}`)}
              </div>

              <div className="space-y-1.5 px-1">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#0F2033]">{item.title}</h3>
                </div>
                <p className="text-xs text-[#526478] leading-relaxed">{item.caption}</p>
                <div className="pt-2 text-[11px] font-mono text-[#526478] border-t border-[#E6EEF5]">
                  {item.usage}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 03. MOBILE 9:16 ONBOARDING FLOW (Inspired by Ref 3) */}
      <section id="brand-onboarding" className="space-y-5 scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#0F2033]">
              03. Prototype Onboarding Mobile (9:16)
            </h2>
            <p className="mt-1 text-sm text-[#526478] max-w-2xl">
              Mulai dari layar Splash ikonik berlatar biru Kindy penuh dengan wajah tersenyum di tengah
              dan wordmark di bawah, hingga alur pilih kebiasaan yang interaktif.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setOnboardingStep(0)}
            className="min-h-[40px] px-3.5 rounded-full bg-[#F8FAFC] hover:bg-[#EBF2F8] border border-[#D6E2EE] text-xs font-semibold text-[#0F2033] inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#0F2033]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Ulang dari Splash</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Column (5/12): Live Interactive 9:16 Phone Onboarding Simulator */}
          <div className="lg:col-span-5 neo-bento-card rounded-[28px] p-5 sm:p-6 flex flex-col items-center justify-between gap-5">
            {/* Step Segmented Selector */}
            <div
              role="tablist"
              aria-label="Pilih layar onboarding"
              className="w-full grid grid-cols-4 gap-1 p-1 rounded-2xl bg-[#EEF3F8] border border-[#D6E2EE]"
            >
              {ONBOARDING_STEPS.map((step) => {
                const isActive = onboardingStep === step.index;
                return (
                  <button
                    key={step.index}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setOnboardingStep(step.index)}
                    className={`min-h-[38px] px-2 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#0F2033] ${
                      isActive
                        ? 'bg-[#0F2033] text-[#F8FAFC]'
                        : 'text-[#526478] hover:text-[#0F2033]'
                    }`}
                  >
                    0{step.index + 1}
                  </button>
                );
              })}
            </div>

            {/* Interactive 9:16 Mobile Screen */}
            <div className="w-full max-w-[310px] aspect-[9/16] rounded-[38px] border-[7px] border-[#0F2033] shadow-[0_18px_42px_rgba(15,32,51,0.18)] overflow-hidden relative flex flex-col">
              {/* STEP 0: SPLASH SCREEN (Ref 3) */}
              {onboardingStep === 0 && (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setOnboardingStep(1)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setOnboardingStep(1);
                    }
                  }}
                  aria-label="Lanjut dari Splash Screen Kindy"
                  className="flex-1 bg-[#52B3EC] px-6 pt-8 pb-10 flex flex-col items-center justify-between cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-white"
                >
                  <div className="w-12 h-1.5 rounded-full bg-white/30" aria-hidden="true" />

                  <div className="flex flex-col items-center gap-4 -mt-4">
                    {renderFace(148, 'smiling', 'Kindy 2D tersenyum di Splash Screen')}
                  </div>

                  <div className="flex flex-col items-center gap-3">
                    <KindyWordmark2D colorClass="text-[#FFFFFF]" sizeClass="text-[40px]" />
                    <span className="text-[11px] font-medium text-white/80">
                      Ketuk untuk mulai
                    </span>
                  </div>
                </div>
              )}

              {/* STEP 1: WELCOME & MEET KINDY */}
              {onboardingStep === 1 && (
                <div className="flex-1 bg-[#F8FAFC] px-5 pt-5 pb-6 flex flex-col justify-between">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setOnboardingStep(0)}
                      aria-label="Kembali ke Splash"
                      className="w-9 h-9 rounded-full hover:bg-[#EBF2F8] inline-flex items-center justify-center text-[#526478] cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div className="flex-1 h-2 rounded-full bg-[#E3ECF4] overflow-hidden">
                      <div className="h-full w-1/3 rounded-full bg-[#52B3EC] transition-all" />
                    </div>
                  </div>

                  <div className="flex flex-col items-center text-center gap-3 my-auto">
                    <div className="relative bg-[#FFFFFF] border border-[#D6E2EE] rounded-2xl px-4 py-3 shadow-xs max-w-[240px]">
                      <p className="text-[13px] font-bold text-[#0F2033] leading-snug">
                        “Hai! Aku Kindy, siap nemenin kebiasaan baikmu tiap hari.”
                      </p>
                      <span
                        aria-hidden="true"
                        className="absolute left-1/2 -bottom-2 -translate-x-1/2 w-3.5 h-3.5 bg-[#FFFFFF] border-r border-b border-[#D6E2EE] rotate-45"
                      />
                    </div>

                    {renderMascot(172, 'wave', 'Kindy 2D menyapa')}

                    <p className="text-xs text-[#526478] leading-relaxed px-2">
                      Cukup langkah kecil yang konsisten—Kindy bakal nemenin dari kamar pagimu
                      sampai malam.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setOnboardingStep(2)}
                    className="w-full min-h-[48px] rounded-2xl bg-[#52B3EC] hover:bg-[#3FA4E1] active:scale-[0.98] text-[#FFFFFF] text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-all shadow-[0_4px_0_#3691C8]"
                  >
                    <span>Mulai Kenalan</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* STEP 2: PICK FIRST HABITS */}
              {onboardingStep === 2 && (
                <div className="flex-1 bg-[#F8FAFC] px-5 pt-5 pb-6 flex flex-col justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setOnboardingStep(1)}
                      aria-label="Kembali"
                      className="w-9 h-9 rounded-full hover:bg-[#EBF2F8] inline-flex items-center justify-center text-[#526478] cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div className="flex-1 h-2 rounded-full bg-[#E3ECF4] overflow-hidden">
                      <div className="h-full w-2/3 rounded-full bg-[#52B3EC] transition-all" />
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    {renderFace(
                      54,
                      selectedHabits.length > 0 ? 'smiling' : 'curious',
                      'Reaksi Kindy 2D'
                    )}
                    <div className="text-left">
                      <h3 className="text-sm font-extrabold text-[#0F2033] leading-tight">
                        Mau mulai kebiasaan apa dulu?
                      </h3>
                      <p className="text-[11px] text-[#526478] mt-0.5">
                        {selectedHabits.length} kebiasaan dipilih
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 my-auto">
                    {ONBOARDING_HABITS.map((habit) => {
                      const isPicked = selectedHabits.includes(habit.id);
                      return (
                        <button
                          key={habit.id}
                          type="button"
                          onClick={() => toggleHabit(habit.id)}
                          aria-pressed={isPicked}
                          className={`w-full min-h-[52px] px-3.5 py-2.5 rounded-2xl border text-left flex items-center justify-between gap-2 cursor-pointer transition-all ${
                            isPicked
                              ? 'bg-[#E9F6FE] border-[#52B3EC] text-[#0F2033]'
                              : 'bg-[#FFFFFF] border-[#D6E2EE] text-[#0F2033] hover:bg-[#F4F8FC]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold leading-tight">{habit.label}</div>
                            <div className="text-[10px] text-[#526478] mt-0.5 truncate">
                              {habit.detail}
                            </div>
                          </div>
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                              isPicked
                                ? 'bg-[#52B3EC] border-[#52B3EC] text-white'
                                : 'border-[#CBD8E6] bg-white'
                            }`}
                          >
                            {isPicked && <Check className="w-3 h-3 stroke-[3]" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setOnboardingStep(3)}
                    disabled={selectedHabits.length === 0}
                    className="w-full min-h-[48px] rounded-2xl bg-[#52B3EC] hover:bg-[#3FA4E1] disabled:opacity-45 active:scale-[0.98] text-[#FFFFFF] text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:cursor-default transition-all shadow-[0_4px_0_#3691C8]"
                  >
                    <span>Lanjutkan</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* STEP 3: READY TO ENTER KINDY'S ROOM */}
              {onboardingStep === 3 && (
                <div className="flex-1 bg-[#F8FAFC] px-5 pt-5 pb-6 flex flex-col justify-between">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setOnboardingStep(2)}
                      aria-label="Kembali"
                      className="w-9 h-9 rounded-full hover:bg-[#EBF2F8] inline-flex items-center justify-center text-[#526478] cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div className="flex-1 h-2 rounded-full bg-[#E3ECF4] overflow-hidden">
                      <div className="h-full w-full rounded-full bg-[#52B3EC] transition-all" />
                    </div>
                  </div>

                  <div className="flex flex-col items-center text-center gap-3 my-auto">
                    {renderMascot(176, 'celebrate', 'Kindy 2D melompat ceria')}
                    <div className="space-y-1.5 px-1">
                      <h3 className="text-lg font-extrabold tracking-[-0.02em] text-[#0F2033]">
                        Kamar Kindy sudah siap!
                      </h3>
                      <p className="text-xs text-[#526478] leading-relaxed">
                        {selectedHabits.length} target kebiasaanmu siap dijaga bareng Kindy setiap
                        hari.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onEnterPlayground}
                    className="w-full min-h-[48px] rounded-2xl bg-[#0F2033] hover:bg-[#19324D] active:scale-[0.98] text-[#FFFFFF] text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-all"
                  >
                    <span>Masuk ke Kamar Kindy</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Column (7/12): 3-Screen Storyboard Overview + 2D Design Principles */}
          <div className="lg:col-span-7 neo-bento-card rounded-[28px] p-5 sm:p-6 flex flex-col justify-between gap-6">
            <div className="space-y-1">
              <h3 className="text-base sm:text-lg font-bold tracking-[-0.02em] text-[#0F2033]">
                Storyboard 4 Layar Onboarding Kindy ({isMonsterV2 ? 'Versi B' : 'Versi A'})
              </h3>
              <p className="text-xs text-[#526478]">
                Klik kartu layar di bawah untuk langsung mencoba interaksi di simulator ponsel sebelah
                kiri.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => setOnboardingStep(0)}
                className={`group text-left rounded-[22px] p-2.5 border transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0F2033] ${
                  onboardingStep === 0
                    ? 'border-[#0F2033] bg-[#EEF6FC]'
                    : 'border-[#D6E2EE] bg-[#F4F6F8] hover:bg-[#EDF3F9]'
                }`}
              >
                <div className="aspect-[9/15] rounded-[16px] bg-[#52B3EC] p-3 flex flex-col items-center justify-between overflow-hidden">
                  <span className="w-6 h-1 rounded-full bg-white/30" aria-hidden="true" />
                  {renderFace(74, 'smiling')}
                  <KindyWordmark2D colorClass="text-[#FFFFFF]" sizeClass="text-[19px]" />
                </div>
                <div className="mt-2.5 px-0.5">
                  <div className="text-xs font-bold text-[#0F2033]">01. Splash</div>
                  <div className="text-[11px] text-[#526478]">Biru penuh &amp; senyum</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setOnboardingStep(1)}
                className={`group text-left rounded-[22px] p-2.5 border transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0F2033] ${
                  onboardingStep === 1
                    ? 'border-[#0F2033] bg-[#EEF6FC]'
                    : 'border-[#D6E2EE] bg-[#F4F6F8] hover:bg-[#EDF3F9]'
                }`}
              >
                <div className="aspect-[9/15] rounded-[16px] bg-[#F8FAFC] border border-[#E2ECF5] p-3 flex flex-col items-center justify-between overflow-hidden">
                  <div className="w-full h-1.5 rounded-full bg-[#E3ECF4] overflow-hidden">
                    <div className="w-1/3 h-full bg-[#52B3EC]" />
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <div className="rounded-lg bg-white border border-[#D6E2EE] px-2 py-1 text-[8px] font-bold text-[#0F2033] text-center leading-tight">
                      Hai! Aku Kindy
                    </div>
                    {renderMascot(80, 'wave')}
                  </div>
                  <div className="w-full h-5 rounded-lg bg-[#52B3EC]" aria-hidden="true" />
                </div>
                <div className="mt-2.5 px-0.5">
                  <div className="text-xs font-bold text-[#0F2033]">02. Sapaan</div>
                  <div className="text-[11px] text-[#526478]">Kindy 2D melambai</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setOnboardingStep(3)}
                className={`group text-left rounded-[22px] p-2.5 border transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0F2033] ${
                  onboardingStep === 2 || onboardingStep === 3
                    ? 'border-[#0F2033] bg-[#EEF6FC]'
                    : 'border-[#D6E2EE] bg-[#F4F6F8] hover:bg-[#EDF3F9]'
                }`}
              >
                <div className="aspect-[9/15] rounded-[16px] bg-[#F8FAFC] border border-[#E2ECF5] p-3 flex flex-col items-center justify-between overflow-hidden">
                  <div className="w-full h-1.5 rounded-full bg-[#52B3EC]" />
                  {renderMascot(84, 'celebrate')}
                  <div className="w-full h-5 rounded-lg bg-[#0F2033]" aria-hidden="true" />
                </div>
                <div className="mt-2.5 px-0.5">
                  <div className="text-xs font-bold text-[#0F2033]">03–04. Siap</div>
                  <div className="text-[11px] text-[#526478]">Target &amp; selebrasi</div>
                </div>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#E6EEF5]">
              <div>
                <div className="font-mono text-[11px] text-[#526478]">01. DNA Monster Asli</div>
                <p className="mt-1 text-xs text-[#0F2033] leading-relaxed">
                  Versi B mengembalikan mata oval navy tanpa sklera putih, tanduk kuning melengkung
                  ke samping, dan taring mungil ramah.
                </p>
              </div>
              <div>
                <div className="font-mono text-[11px] text-[#526478]">02. Versi A Tetap Ada</div>
                <p className="mt-1 text-xs text-[#0F2033] leading-relaxed">
                  Kedua versi tetap tersimpan dan bisa ditukar kapan saja untuk dibandingkan di app
                  icon, logo, maskot, dan onboarding.
                </p>
              </div>
              <div>
                <div className="font-mono text-[11px] text-[#526478]">03. Lineless Flat 2D</div>
                <p className="mt-1 text-xs text-[#0F2033] leading-relaxed">
                  Tetap bersih tanpa outline hitam agar siluet Kindy tajam dan ikonik dari ukuran
                  favicon hingga layar penuh.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
