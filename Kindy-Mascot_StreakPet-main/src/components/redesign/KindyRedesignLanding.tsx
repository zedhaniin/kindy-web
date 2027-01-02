import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Droplets,
  Eye,
  EyeOff,
  Lock,
  Moon,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sun,
  Sunset,
  ThumbsUp,
  Timer,
  Wallet,
  Wind,
} from 'lucide-react';
import { readStoredAccessories } from '../../lib/kindyAccessories';
import { MonsterActionId, pickNextRandomTap } from '../../lib/monsterRigEngine';
import { KindyRoomBackdrop, RoomTimeTheme } from '../KindyRoomBackdrop';
import { LittleMonsterRig } from '../LittleMonsterRig';
import { KindyMonsterMascot2D } from '../brand/KindyMonster2DAssets';
import {
  formatClock,
  formatRupiah,
  KINDY_FAQ_ITEMS,
  KINDY_MOOD_MAP,
  KINDY_MOODS,
  MoodType,
} from './kindyRedesignData';

interface KindyRedesignLandingProps {
  onOpenDashboard: () => void;
  onOpenOnboarding: () => void;
  onOpenWardrobe: () => void;
}

export function KindyRedesignLanding({
  onOpenDashboard,
  onOpenOnboarding,
  onOpenWardrobe,
}: KindyRedesignLandingProps) {
  const [heroMood, setHeroMood] = useState<MoodType>('calm');
  const [heroTime, setHeroTime] = useState<RoomTimeTheme>('afternoon');
  const [heroAction, setHeroAction] = useState<MonsterActionId>('idle');
  const [heroActionSeq, setHeroActionSeq] = useState(0);
  const [lastTap, setLastTap] = useState<MonsterActionId | null>(null);
  const [equipped] = useState(() => readStoredAccessories());

  // Interactive Bento states
  const [focusSeconds, setFocusSeconds] = useState(15 * 60);
  const [focusRunning, setFocusRunning] = useState(false);
  const [bentoTasks, setBentoTasks] = useState([
    { id: 'bt1', text: 'Cicil ringkasan materi 15 menit', done: true },
    { id: 'bt2', text: 'Minum air sebelum lanjut belajar', done: false },
  ]);
  const [hideNotePreviews, setHideNotePreviews] = useState(false);
  const [waterGlasses, setWaterGlasses] = useState(5);
  const [hideWallet, setHideWallet] = useState(false);

  // FAQ state
  const [openFaqKey, setOpenFaqKey] = useState<string>(KINDY_FAQ_ITEMS[0].key);
  const [faqVotes, setFaqVotes] = useState<Record<string, 'yes' | 'no'>>({});

  useEffect(() => {
    if (!focusRunning) return;
    const id = window.setInterval(() => {
      setFocusSeconds((prev) => {
        if (prev <= 1) {
          setFocusRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [focusRunning]);

  const activeMoodMeta = KINDY_MOOD_MAP[heroMood];

  const triggerHeroAction = (action: MonsterActionId) => {
    if (action === 'tap_giggle' || action === 'tap_hop' || action === 'tap_wave') {
      setLastTap(action);
    }
    setHeroAction(action);
    setHeroActionSeq((prev) => prev + 1);
  };

  const handleTapHeroKindy = () => {
    const nextTap = pickNextRandomTap(
      lastTap === 'tap_giggle' || lastTap === 'tap_hop' || lastTap === 'tap_wave'
        ? lastTap
        : null
    );
    triggerHeroAction(nextTap);
  };

  return (
    <div className="space-y-16 sm:space-y-24 pb-8">
      {/* 1. HERO SECTION: Calm Editorial Copy + Live 2.5D Kindy Preview */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center pt-2">
        <div className="lg:col-span-6 space-y-6">
          <div className="font-mono text-xs text-[#526478]">
            Kindy Web · Pendamping Kebiasaan &amp; Perasaan Sehari-hari
          </div>

          <h1 className="text-4xl sm:text-[50px] font-extrabold tracking-[-0.035em] leading-[1.08] text-[#0F2033] text-balance">
            Ruang tenang untuk perasaan, tugas, dan ritme harianmu.
          </h1>

          <p className="text-[15px] sm:text-[17px] text-[#526478] leading-relaxed max-w-xl text-balance">
            Check-in perasaan tanpa dihakimi, atur fokus belajar dan tugas secukupnya, tulis catatan
            privat bebas AI, sampai rawat kebiasaan sehat—ditemani Kindy yang nggak pernah bikin
            kamu merasa bersalah.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onOpenDashboard}
              className="min-h-[48px] px-6 rounded-full bg-[#0F2033] hover:bg-[#19324D] active:scale-[0.98] text-[#F8FAFC] text-sm font-semibold inline-flex items-center gap-2 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0F2033] focus-visible:outline-offset-2"
            >
              Coba Dashboard Kindy
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onOpenOnboarding}
              className="min-h-[48px] px-5 rounded-full bg-[#F8FAFC] hover:bg-[#EBF4FA] border border-[#D6E2EE] text-[#0F2033] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0F2033] focus-visible:outline-offset-2"
            >
              Lihat Alur Onboarding
            </button>
          </div>

          {/* Unboxed trust line (Zero pills) */}
          <div className="pt-4 border-t border-[#D6E2EE] flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#526478]">
            <span className="inline-flex items-center gap-1.5 text-[#0F2033] font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-[#52B3EC]" aria-hidden="true" />
              100% privat, bebas feed publik
            </span>
            <span aria-hidden="true">·</span>
            <span>Catatan bebas chatbot AI</span>
            <span aria-hidden="true">·</span>
            <span>Gratis &amp; bebas iklan</span>
          </div>
        </div>

        {/* Right: Living 2.5D Kindy Stage Card (Interactive Right on Landing!) */}
        <div className="lg:col-span-6">
          <div className="neo-bento-card rounded-[32px] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#0F2033]">Kamar Kindy · Interaktif</p>
                <p className="text-[11px] text-[#526478]">
                  Sentuh Kindy atau ganti suasana waktu kamar
                </p>
              </div>
              <div
                role="radiogroup"
                aria-label="Suasana kamar Kindy"
                className="neo-bento-well rounded-full p-1 inline-flex items-center gap-0.5"
              >
                {(
                  [
                    { id: 'morning', label: 'Pagi', Icon: Sun },
                    { id: 'afternoon', label: 'Sore', Icon: Sunset },
                    { id: 'night', label: 'Malam', Icon: Moon },
                  ] as const
                ).map(({ id, label, Icon }) => {
                  const active = heroTime === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setHeroTime(id)}
                      className={`min-h-[32px] px-2.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0F2033] text-[#F8FAFC]'
                          : 'text-[#526478] hover:text-[#0F2033]'
                      }`}
                    >
                      <Icon className="w-3 h-3" aria-hidden="true" />
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive 2.5D Room + Monster */}
            <div
              role="button"
              tabIndex={0}
              aria-label="Sentuh Kindy untuk melihat reaksi"
              onClick={handleTapHeroKindy}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleTapHeroKindy();
                }
              }}
              className="relative w-full aspect-[16/11] rounded-[24px] overflow-hidden border border-[#D6E2EE] cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-[#0F2033] focus-visible:outline-offset-2"
            >
              <KindyRoomBackdrop
                themeId={heroTime}
                pointerParallax={{ x: 0, y: 0 }}
                activeAuraColor={activeMoodMeta.softSurfaceHex}
                streakDays={12}
              />
              <div className="absolute inset-0 flex items-end justify-center pointer-events-none pb-[3%]">
                <div className="w-[54%] max-w-[270px]">
                  <LittleMonsterRig
                    activeAction={heroAction}
                    actionTriggerId={heroActionSeq}
                    pointerGaze={{ x: 0, y: 0 }}
                    equippedAccessories={equipped}
                    onActionComplete={() => setHeroAction('idle')}
                  />
                </div>
              </div>
            </div>

            {/* Quick Voice & Animation Interaction Bar */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'tap_giggle', label: 'Geli' },
                  { id: 'tap_hop', label: 'Loncat' },
                  { id: 'tap_wave', label: 'Sapa' },
                  { id: 'eat_biscuit', label: 'Cookies' },
                  { id: 'eat_mochi', label: 'Mochi' },
                  { id: 'drink_milk', label: 'Susu' },
                ] as const
              ).map((item) => {
                const isRunning = heroAction === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => triggerHeroAction(item.id)}
                    className={`min-h-[34px] px-3 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                      isRunning
                        ? 'bg-[#0F2033] border-[#0F2033] text-[#F8FAFC]'
                        : 'bg-[#F4F6F8] border-[#D6E2EE] text-[#0F2033] hover:bg-[#EBF4FA]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {/* Live Mood Check-In Strip inside Hero Preview */}
            <div className="rounded-[20px] bg-[#F4F6F8] border border-[#D6E2EE] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#0F2033]">
                  Rasanya hari ini:{' '}
                  <span style={{ color: activeMoodMeta.textHex }}>{activeMoodMeta.label}</span>
                </span>
                <span className="font-mono text-[11px] text-[#526478] tabular-nums">
                  Streak 12 hari
                </span>
              </div>
              <p className="text-xs text-[#526478] leading-relaxed">
                “{activeMoodMeta.validationCopy}”
              </p>
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {KINDY_MOODS.map((m) => {
                  const selected = m.key === heroMood;
                  return (
                    <button
                      key={m.key}
                      type="button"
                      onClick={() => setHeroMood(m.key)}
                      className={`min-h-[32px] px-2.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#0F2033] border-[#0F2033] text-[#F8FAFC]'
                          : 'bg-[#F8FAFC] border-[#D6E2EE] text-[#526478] hover:text-[#0F2033]'
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: m.dotHex }}
                        aria-hidden="true"
                      />
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ASYMMETRIC FEATURE BENTO (Live Interactive Modules from zedhaniin/kindy-web) */}
      <section id="fitur" className="scroll-mt-24 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1.5 max-w-2xl">
            <div className="font-mono text-xs text-[#526478]">Satu Ruang, Tanpa Ramai</div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.025em] text-[#0F2033] text-balance">
              Semua alat harianmu menyatu pelan di satu tempat.
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#526478] max-w-sm">
            Coba langsung tombol-tombol di kartu bawah ini—persis seperti ritme aslinya di dalam
            Kindy Web.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Bento 1 (7 cols): Mood Check-In + Gentle Companion */}
          <div className="md:col-span-7 neo-bento-card rounded-[28px] p-6 flex flex-col justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="font-mono text-[11px] text-[#526478]">01 · Mood Check-In</div>
                <h3 className="text-lg sm:text-xl font-bold tracking-[-0.02em] text-[#0F2033]">
                  Kenali perasaan tanpa nilai benar atau salah
                </h3>
                <p className="text-sm text-[#526478] leading-relaxed max-w-md">
                  Pilih dari 7 spektrum emosi harian. Saat beberapa hari terasa berat, Kindy
                  mengingatkanmu dengan lembut untuk tarik napas sejenak—tanpa diagnosis atau skor.
                </p>
              </div>
              <div className="w-20 h-20 rounded-2xl bg-[#EBF6FD] border border-[#D6E2EE] flex items-center justify-center shrink-0">
                <KindyMonsterMascot2D pose={activeMoodMeta.isNegative ? 'cozy' : 'wave'} size={66} />
              </div>
            </div>

            <div
              className="rounded-2xl p-4 border transition-colors"
              style={{
                backgroundColor: activeMoodMeta.softSurfaceHex,
                borderColor: activeMoodMeta.softBorderHex,
              }}
            >
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#0F2033]">
                <span>Respon Kindy · {activeMoodMeta.label}</span>
                {activeMoodMeta.isNegative && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#205B3E]">
                    <Wind className="w-3.5 h-3.5" aria-hidden="true" />
                    Tersedia napas tenang
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-sm text-[#0F2033]/85 leading-relaxed">
                “{activeMoodMeta.kindyQuote}”
              </p>
            </div>
          </div>

          {/* Bento 2 (5 cols): Gentle Streak & Lemari Kindy */}
          <div className="md:col-span-5 rounded-[28px] p-6 bg-[#52B3EC] border border-[#3EA1DD] text-[#FFFFFF] flex flex-col justify-between gap-5">
            <div className="space-y-1.5">
              <div className="font-mono text-[11px] text-[#E6F5FE]">02 · Gentle Streak &amp; Lemari</div>
              <h3 className="text-lg sm:text-xl font-bold tracking-[-0.02em]">
                Bolong sehari? Nggak ada peringatan merah.
              </h3>
              <p className="text-sm text-[#EBF7FE] leading-relaxed">
                Dilengkapi 2× Streak Freeze otomatis tiap minggu dan lemari 25 baju &amp; aksesoris
                Mix &amp; Match biar kamar Kindy makin terasa milikmu.
              </p>
            </div>

            <div className="flex items-end justify-between gap-4 pt-2">
              <div className="space-y-2">
                <div className="text-3xl font-extrabold font-mono tabular-nums leading-none">
                  12 <span className="text-sm font-sans font-semibold text-[#E6F5FE]">hari</span>
                </div>
                <button
                  type="button"
                  onClick={onOpenWardrobe}
                  className="min-h-[40px] px-4 rounded-full bg-[#0F2033] hover:bg-[#19324D] text-[#F8FAFC] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  Buka Lemari 25 Item
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
              <div className="shrink-0 -mb-2">
                <KindyMonsterMascot2D pose="celebrate" size={96} />
              </div>
            </div>
          </div>

          {/* Bento 3 (4 cols): Focus Timer & Task Harian */}
          <div className="md:col-span-4 neo-bento-card rounded-[28px] p-6 flex flex-col justify-between gap-5">
            <div className="space-y-1">
              <div className="font-mono text-[11px] text-[#526478]">03 · Focus &amp; Task</div>
              <h3 className="text-base sm:text-lg font-bold tracking-[-0.02em] text-[#0F2033]">
                Cicil pelan 15 menit dulu
              </h3>
            </div>

            <div className="rounded-2xl bg-[#F4F6F8] border border-[#D6E2EE] p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Timer className="w-4 h-4 text-[#52B3EC]" aria-hidden="true" />
                <span className="font-mono text-2xl font-bold text-[#0F2033] tabular-nums">
                  {formatClock(focusSeconds)}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setFocusRunning((r) => !r)}
                  aria-label={focusRunning ? 'Jeda timer fokus' : 'Mulai timer fokus'}
                  className="w-9 h-9 rounded-full bg-[#0F2033] hover:bg-[#19324D] text-[#F8FAFC] inline-flex items-center justify-center cursor-pointer"
                >
                  {focusRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFocusRunning(false);
                    setFocusSeconds(15 * 60);
                  }}
                  aria-label="Reset timer fokus"
                  className="w-9 h-9 rounded-full bg-[#F8FAFC] border border-[#D6E2EE] hover:bg-[#EBF4FA] text-[#526478] inline-flex items-center justify-center cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {bentoTasks.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() =>
                    setBentoTasks((prev) =>
                      prev.map((item) => (item.id === t.id ? { ...item, done: !item.done } : item))
                    )
                  }
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#F4F6F8] hover:bg-[#ECF3F8] border border-[#D6E2EE] flex items-center gap-2.5 text-left text-xs transition-colors cursor-pointer"
                >
                  <span
                    className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                      t.done
                        ? 'bg-[#5DA882] border-[#5DA882] text-white'
                        : 'bg-[#F8FAFC] border-[#B6C7D8]'
                    }`}
                  >
                    {t.done && <Check className="w-3 h-3" strokeWidth={3} />}
                  </span>
                  <span className={t.done ? 'line-through text-[#7B8FA3]' : 'text-[#0F2033] font-medium'}>
                    {t.text}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Bento 4 (4 cols): Notes Privat Bebas AI */}
          <div className="md:col-span-4 neo-bento-card rounded-[28px] p-6 flex flex-col justify-between gap-5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="font-mono text-[11px] text-[#526478]">04 · Notes Privat</div>
                <h3 className="text-base sm:text-lg font-bold tracking-[-0.02em] text-[#0F2033]">
                  Curhat bebas chatbot AI
                </h3>
              </div>
              <Lock className="w-4 h-4 text-[#526478] shrink-0 mt-1" aria-hidden="true" />
            </div>

            <div className="rounded-2xl bg-[#F4F6F8] border border-[#D6E2EE] p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#0F2033]">Evaluasi kuliah hari ini</span>
                <span className="font-mono text-[10px] text-[#526478]">Kuliah</span>
              </div>
              <p
                className={`text-xs text-[#526478] leading-relaxed transition-all ${
                  hideNotePreviews ? 'blur-[5px] select-none' : ''
                }`}
              >
                Lumayan padat, tapi sempet nyicil tugas 15 menit &amp; minum air cukup. Besok mau
                tidur lebih awal.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setHideNotePreviews((prev) => !prev)}
              className="min-h-[40px] px-3.5 rounded-xl bg-[#F4F6F8] hover:bg-[#EBF4FA] border border-[#D6E2EE] text-xs font-semibold text-[#0F2033] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {hideNotePreviews ? (
                <>
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  Tampilkan cuplikan
                </>
              ) : (
                <>
                  <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                  Sembunyikan cuplikan
                </>
              )}
            </button>
          </div>

          {/* Bento 5 (4 cols): Wellness & Wallet Privasi */}
          <div className="md:col-span-4 neo-bento-card rounded-[28px] p-6 flex flex-col justify-between gap-4">
            <div className="space-y-1">
              <div className="font-mono text-[11px] text-[#526478]">05 · Wellness &amp; Wallet</div>
              <h3 className="text-base sm:text-lg font-bold tracking-[-0.02em] text-[#0F2033]">
                Jaga air minum &amp; uang jajan
              </h3>
            </div>

            {/* Water mini tracker */}
            <div className="rounded-2xl bg-[#F4F6F8] border border-[#D6E2EE] p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F2033]">
                  <Droplets className="w-3.5 h-3.5 text-[#52B3EC]" aria-hidden="true" />
                  Air Minum
                </span>
                <span className="font-mono font-semibold text-[#0F2033] tabular-nums">
                  {waterGlasses} / 8 gelas
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#DFECF4] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#52B3EC] transition-all duration-300"
                  style={{ width: `${Math.min(100, (waterGlasses / 8) * 100)}%` }}
                />
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setWaterGlasses((g) => Math.max(0, g - 1))}
                  className="px-2.5 py-1 rounded-lg bg-[#F8FAFC] border border-[#D6E2EE] text-[11px] font-semibold text-[#526478] hover:text-[#0F2033] cursor-pointer"
                >
                  -1
                </button>
                <button
                  type="button"
                  onClick={() => setWaterGlasses((g) => Math.min(12, g + 1))}
                  className="px-2.5 py-1 rounded-lg bg-[#0F2033] text-[11px] font-semibold text-[#F8FAFC] hover:bg-[#19324D] cursor-pointer"
                >
                  +1 Gelas
                </button>
              </div>
            </div>

            {/* Wallet mini privacy card */}
            <div className="rounded-2xl bg-[#F4F6F8] border border-[#D6E2EE] p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 text-[11px] text-[#526478]">
                  <Wallet className="w-3.5 h-3.5" aria-hidden="true" />
                  Saldo Kantong Harian
                </div>
                <div className="mt-0.5 font-mono text-base font-bold text-[#0F2033] tabular-nums">
                  {hideWallet ? 'Rp •••••••' : formatRupiah(485000)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setHideWallet((prev) => !prev)}
                aria-label={hideWallet ? 'Tampilkan nominal saldo' : 'Sembunyikan nominal saldo'}
                className="w-9 h-9 rounded-full bg-[#F8FAFC] border border-[#D6E2EE] hover:bg-[#EBF4FA] text-[#0F2033] inline-flex items-center justify-center shrink-0 cursor-pointer"
              >
                {hideWallet ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. RITME SEHARI BARENG KINDY (Calm 3-Step Flow with 2D Monster Kindy) */}
      <section id="cara-kerja" className="scroll-mt-24 space-y-6">
        <div className="space-y-1.5 max-w-xl">
          <div className="font-mono text-xs text-[#526478]">Ritme Harian Tanpa Beban</div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.025em] text-[#0F2033] text-balance">
            Cukup 2 menit sehari, pelan-pelan tetap jalan.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {(
            [
              {
                step: '01 · Pagi',
                title: 'Check-in perasaan & 1 prioritas',
                body: 'Tandai gimana perasaanmu pagi ini dan pilih maksimal 2–3 tugas realistis biar nggak kewalahan.',
                pose: 'wave' as const,
                bg: '#EBF6FD',
              },
              {
                step: '02 · Siang',
                title: 'Fokus sebentar, minum cukup',
                body: 'Nyalakan Focus Timer 15–25 menit, catat air minum, dan rapikan pengeluaran kecil di Wallet.',
                pose: 'idle' as const,
                bg: '#FEF8DC',
              },
              {
                step: '03 · Malam',
                title: 'Tulis lega & tutup hari bareng Kindy',
                body: 'Simpan refleksi singkat di Notes privat tanpa AI, lalu jaga Gentle Streak tanpa tekanan.',
                pose: 'cozy' as const,
                bg: '#E7F5EE',
              },
            ] as const
          ).map((item) => (
            <div
              key={item.step}
              className="neo-bento-card rounded-[28px] p-6 flex flex-col justify-between gap-5"
            >
              <div
                className="w-full h-32 rounded-2xl border border-[#D6E2EE]/70 flex items-center justify-center"
                style={{ backgroundColor: item.bg }}
              >
                <KindyMonsterMascot2D pose={item.pose} size={96} />
              </div>
              <div className="space-y-1.5">
                <div className="font-mono text-[11px] text-[#526478]">{item.step}</div>
                <h3 className="text-base font-bold text-[#0F2033]">{item.title}</h3>
                <p className="text-sm text-[#526478] leading-relaxed">{item.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. FAQ ACCORDION (Real Copy from zedhaniin/kindy-web/src/lib/faq-data.ts) */}
      <section id="faq" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4 space-y-2.5 lg:sticky lg:top-24">
          <div className="font-mono text-xs text-[#526478]">Pertanyaan Umum</div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.025em] text-[#0F2033] text-balance">
            Jelas dari awal soal privasi &amp; batasan Kindy.
          </h2>
          <p className="text-sm text-[#526478] leading-relaxed">
            Kindy dirancang sebagai ruang aman non-diagnostik. Kamu punya kendali penuh atas
            catatan, tampilan saldo, dan ekspor datamu sendiri.
          </p>
        </div>

        <div className="lg:col-span-8 space-y-3">
          {KINDY_FAQ_ITEMS.map((item) => {
            const isOpen = openFaqKey === item.key;
            const voted = faqVotes[item.key];
            return (
              <div
                key={item.key}
                className="neo-bento-card rounded-[22px] overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqKey(isOpen ? '' : item.key)}
                  className="w-full min-h-[60px] px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-[#F1F6FA]/70 transition-colors"
                >
                  <div className="space-y-0.5">
                    <div className="font-mono text-[11px] text-[#526478]">
                      {item.category} · {item.updatedLabel}
                    </div>
                    <div className="text-sm sm:text-[15px] font-bold text-[#0F2033]">{item.q}</div>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-[#526478] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#0F2033]' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-1 border-t border-[#E6EEF5] space-y-3">
                    {item.paragraphs.map((p, idx) => (
                      <p key={idx} className="text-sm text-[#526478] leading-relaxed">
                        {p}
                      </p>
                    ))}

                    <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <span className="text-[#526478]">
                        {voted
                          ? 'Makasih masukannya! Jawaban ini bakal terus kami rapikan.'
                          : 'Apakah jawaban ini membantu?'}
                      </span>
                      {voted ? (
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#205B3E]">
                          <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                          {voted === 'yes' ? 'Membantu' : 'Perlu diperjelas'}
                        </span>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setFaqVotes((prev) => ({ ...prev, [item.key]: 'yes' }))}
                            className="min-h-[32px] px-3.5 rounded-full bg-[#F4F6F8] hover:bg-[#FEE88C] border border-[#D6E2EE] text-[#0F2033] font-semibold cursor-pointer transition-colors"
                          >
                            Ya
                          </button>
                          <button
                            type="button"
                            onClick={() => setFaqVotes((prev) => ({ ...prev, [item.key]: 'no' }))}
                            className="min-h-[32px] px-3.5 rounded-full bg-[#F8FAFC] hover:bg-[#F4F6F8] border border-[#D6E2EE] text-[#526478] font-medium cursor-pointer transition-colors"
                          >
                            Tidak
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. CALM FINAL CTA BAND */}
      <section className="rounded-[32px] bg-[#0F2033] text-[#F8FAFC] p-7 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-8 overflow-hidden">
        <div className="space-y-3 max-w-xl text-center md:text-left">
          <div className="font-mono text-xs text-[#8CCBF0]">Mulai Pelan Dari Hari Ini</div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.025em] text-balance">
            Siap punya ruang harian yang lebih lega bareng Kindy?
          </h2>
          <p className="text-sm text-[#B6CDE0] leading-relaxed">
            Coba langsung tampilan App Dashboard versi redesign—lengkap dengan kamar 2.5D Kindy,
            Mood Check-In, Focus Timer, Notes privat, Wellness, dan Wallet.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-3">
            <button
              type="button"
              onClick={onOpenDashboard}
              className="min-h-[48px] px-6 rounded-full bg-[#FEE88C] hover:bg-[#FCE072] active:scale-[0.98] text-[#0F2033] text-sm font-bold inline-flex items-center gap-2 transition-all cursor-pointer"
            >
              Masuk ke Demo Dashboard
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onOpenWardrobe}
              className="min-h-[48px] px-5 rounded-full bg-[#1C334D] hover:bg-[#254263] text-[#F8FAFC] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              Kunjungi Kamar Kindy
            </button>
          </div>
        </div>

        <div className="shrink-0">
          <KindyMonsterMascot2D pose="wave" size={142} />
        </div>
      </section>
    </div>
  );
}
