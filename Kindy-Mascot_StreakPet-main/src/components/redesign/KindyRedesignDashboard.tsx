import { FormEvent, useEffect, useState } from 'react';
import {
  Check,
  CheckSquare,
  Droplets,
  Eye,
  EyeOff,
  HeartHandshake,
  Home,
  Lock,
  Moon,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Shirt,
  Shuffle,
  StickyNote,
  Sun,
  Sunset,
  Timer,
  Trash2,
  Wallet,
  Wind,
  X,
} from 'lucide-react';
import {
  ACCESSORY_STORAGE_KEY,
  AccessoryItem,
  countEquipped,
  EMPTY_EQUIPPED,
  EquippedAccessories,
  KINDY_ACCESSORIES,
  pickRandomOutfit,
  readStoredAccessories,
  SLOT_SECTIONS,
} from '../../lib/kindyAccessories';
import { MonsterActionId, pickNextRandomTap } from '../../lib/monsterRigEngine';
import { AccessoryIcon } from '../AccessoryIcon';
import { KindyRoomBackdrop, RoomTimeTheme } from '../KindyRoomBackdrop';
import { LittleMonsterRig } from '../LittleMonsterRig';
import { KindyLogo } from '../brand/KindyLogo';
import { KindyMonsterMascot2D } from '../brand/KindyMonster2DAssets';
import {
  DemoNoteItem,
  DemoTaskItem,
  formatClock,
  formatRupiah,
  INITIAL_DASHBOARD_NOTES,
  INITIAL_DASHBOARD_TASKS,
  KINDY_MOOD_MAP,
  KINDY_MOODS,
  MOOD_CONTEXT_TAGS,
  MoodType,
} from './kindyRedesignData';

export type DashboardSection =
  | 'home'
  | 'pet'
  | 'tasks'
  | 'focus'
  | 'notes'
  | 'wellness'
  | 'wallet';

interface KindyRedesignDashboardProps {
  initialSection?: DashboardSection;
  onBackToLanding?: () => void;
}

const NAV_GROUPS: {
  label: string;
  items: { id: DashboardSection; label: string; Icon: typeof Home }[];
}[] = [
  {
    label: 'Utama',
    items: [
      { id: 'home', label: 'Home', Icon: Home },
      { id: 'pet', label: 'Lemari Kindy', Icon: Shirt },
    ],
  },
  {
    label: 'Produktivitas',
    items: [
      { id: 'tasks', label: 'Task', Icon: CheckSquare },
      { id: 'focus', label: 'Focus', Icon: Timer },
      { id: 'notes', label: 'Notes', Icon: StickyNote },
    ],
  },
  {
    label: 'Keseharian',
    items: [
      { id: 'wellness', label: 'Wellness', Icon: Droplets },
      { id: 'wallet', label: 'Wallet', Icon: Wallet },
    ],
  },
];

export function KindyRedesignDashboard({
  initialSection = 'home',
  onBackToLanding,
}: KindyRedesignDashboardProps) {
  const [section, setSection] = useState<DashboardSection>(initialSection);

  // Pet & Room state synced with localStorage
  const [roomTime, setRoomTime] = useState<RoomTimeTheme>('afternoon');
  const [equipped, setEquipped] = useState<EquippedAccessories>(() => readStoredAccessories());
  const [petAction, setPetAction] = useState<MonsterActionId>('idle');
  const [petActionSeq, setPetActionSeq] = useState(0);
  const [lastTap, setLastTap] = useState<MonsterActionId | null>(null);
  const [streakCount, setStreakCount] = useState(12);

  // Mood & Breathing state
  const [todayMood, setTodayMood] = useState<MoodType>('calm');
  const [selectedContext, setSelectedContext] = useState<string>('Sekolah');
  const [breathingOpen, setBreathingOpen] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'Tarik napas pelan' | 'Tahan sebentar' | 'Hembuskan lega'>(
    'Tarik napas pelan'
  );
  const [breathCount, setBreathCount] = useState(4);

  // Tasks state
  const [tasks, setTasks] = useState<DemoTaskItem[]>(INITIAL_DASHBOARD_TASKS);
  const [newTaskText, setNewTaskText] = useState('');
  const [taskFilter, setTaskFilter] = useState<'all' | 'todo' | 'done'>('all');

  // Focus Timer state
  const [focusPresetMin, setFocusPresetMin] = useState<15 | 25 | 45>(25);
  const [focusSeconds, setFocusSeconds] = useState(25 * 60);
  const [focusRunning, setFocusRunning] = useState(false);
  const [focusMinutesToday, setFocusMinutesToday] = useState(35);

  // Notes state
  const [notes, setNotes] = useState<DemoNoteItem[]>(INITIAL_DASHBOARD_NOTES);
  const [hideNotePreviews, setHideNotePreviews] = useState(false);
  const [noteFolderFilter, setNoteFolderFilter] = useState<'Semua' | 'Kuliah' | 'Refleksi' | 'Pribadi'>(
    'Semua'
  );
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteBody, setNewNoteBody] = useState('');

  // Wellness state
  const [waterCount, setWaterCount] = useState(5);
  const [sleepHours, setSleepHours] = useState(7.5);
  const [stretchedToday, setStretchedToday] = useState(true);
  const [ateWellToday, setAteWellToday] = useState(true);

  // Wallet state
  const [hideWallet, setHideWallet] = useState(false);
  const [dailyPocket, setDailyPocket] = useState(485000);
  const [savingsPocket, setSavingsPocket] = useState(1250000);
  const [monthExpense, setMonthExpense] = useState(615000);
  const [expenseLabel, setExpenseLabel] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [transactions, setTransactions] = useState([
    { id: 'tx1', label: 'Makan siang kantin', amount: -28000, date: 'Hari ini · 12:30' },
    { id: 'tx2', label: 'Print materi tugas', amount: -12000, date: 'Hari ini · 09:15' },
    { id: 'tx3', label: 'Uang saku mingguan', amount: 350000, date: 'Senin · 08:00' },
  ]);

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ACCESSORY_STORAGE_KEY, JSON.stringify(equipped));
    } catch {
      // Ignore storage failures
    }
  }, [equipped]);

  useEffect(() => {
    if (!focusRunning) return;
    const id = window.setInterval(() => {
      setFocusSeconds((prev) => {
        if (prev <= 1) {
          setFocusRunning(false);
          setFocusMinutesToday((m) => m + focusPresetMin);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [focusRunning, focusPresetMin]);

  // 4-4-4 Breathing modal cycle
  useEffect(() => {
    if (!breathingOpen) return;
    const phases: ('Tarik napas pelan' | 'Tahan sebentar' | 'Hembuskan lega')[] = [
      'Tarik napas pelan',
      'Tahan sebentar',
      'Hembuskan lega',
    ];
    let phaseIdx = 0;
    let sec = 4;
    setBreathPhase(phases[0]);
    setBreathCount(4);
    const id = window.setInterval(() => {
      sec -= 1;
      if (sec <= 0) {
        phaseIdx = (phaseIdx + 1) % phases.length;
        sec = 4;
        setBreathPhase(phases[phaseIdx]);
      }
      setBreathCount(sec);
    }, 1000);
    return () => window.clearInterval(id);
  }, [breathingOpen]);

  const activeMood = KINDY_MOOD_MAP[todayMood];
  const openTasksCount = tasks.filter((t) => !t.done).length;
  const totalBalance = dailyPocket + savingsPocket;
  const equippedCount = countEquipped(equipped);

  const triggerPetAction = (action: MonsterActionId) => {
    if (action === 'tap_giggle' || action === 'tap_hop' || action === 'tap_wave') {
      setLastTap(action);
    }
    setPetAction(action);
    setPetActionSeq((prev) => prev + 1);
  };

  const handleTapKindy = () => {
    const nextTap = pickNextRandomTap(
      lastTap === 'tap_giggle' || lastTap === 'tap_hop' || lastTap === 'tap_wave'
        ? lastTap
        : null
    );
    triggerPetAction(nextTap);
  };

  const handleToggleAccessory = (item: AccessoryItem) => {
    setEquipped((prev) => ({
      ...prev,
      [item.slot]: prev[item.slot] === item.id ? null : item.id,
    }));
    setPetAction('tap_giggle');
    setPetActionSeq((prev) => prev + 1);
  };

  const handleAddTask = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskText.trim();
    if (!trimmed) return;
    setTasks((prev) => [
      {
        id: `t-${Date.now()}`,
        title: trimmed,
        category: 'Pribadi',
        priority: 'medium',
        dueLabel: 'Hari ini',
        done: false,
      },
      ...prev,
    ]);
    setNewTaskText('');
  };

  const handleToggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const nextDone = !t.done;
        if (nextDone) {
          setStreakCount((s) => Math.max(s, 13));
        }
        return { ...t, done: nextDone };
      })
    );
  };

  const handleAddNote = (e: FormEvent) => {
    e.preventDefault();
    const title = newNoteTitle.trim();
    const body = newNoteBody.trim();
    if (!title || !body) return;
    setNotes((prev) => [
      {
        id: `n-${Date.now()}`,
        title,
        folder: noteFolderFilter === 'Semua' ? 'Refleksi' : noteFolderFilter,
        updatedAt: 'Baru saja',
        preview: body,
      },
      ...prev,
    ]);
    setNewNoteTitle('');
    setNewNoteBody('');
  };

  const handleAddExpense = (e: FormEvent) => {
    e.preventDefault();
    const label = expenseLabel.trim();
    const numeric = Number(expenseAmount.replace(/[^0-9]/g, ''));
    if (!label || !numeric || numeric <= 0) return;
    setDailyPocket((p) => Math.max(0, p - numeric));
    setMonthExpense((m) => m + numeric);
    setTransactions((prev) => [
      { id: `tx-${Date.now()}`, label, amount: -numeric, date: 'Baru saja' },
      ...prev,
    ]);
    setExpenseLabel('');
    setExpenseAmount('');
  };

  const filteredTasks = tasks.filter((t) => {
    if (taskFilter === 'todo') return !t.done;
    if (taskFilter === 'done') return t.done;
    return true;
  });

  const filteredNotes =
    noteFolderFilter === 'Semua'
      ? notes
      : notes.filter((n) => n.folder === noteFolderFilter);

  return (
    <div className="neo-bento-card rounded-[32px] overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[760px]">
        {/* DESKTOP SIDEBAR (Calm Soft-Matte AppShell mirroring zedhaniin/kindy-web) */}
        <aside className="lg:col-span-3 bg-[#F4F6F8] border-b lg:border-b-0 lg:border-r border-[#D6E2EE] p-4 sm:p-5 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-3">
              <KindyLogo size="sm" />
              {onBackToLanding && (
                <button
                  type="button"
                  onClick={onBackToLanding}
                  className="text-[11px] font-semibold text-[#526478] hover:text-[#0F2033] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Ke Landing
                </button>
              )}
            </div>

            {/* Mobile horizontal nav + Desktop grouped nav */}
            <nav aria-label="Menu utama aplikasi Kindy" className="space-y-4">
              {NAV_GROUPS.map((group) => (
                <div key={group.label} className="space-y-1">
                  <div className="hidden lg:block px-3 font-mono text-[10px] uppercase tracking-wider text-[#7A8FA3]">
                    {group.label}
                  </div>
                  <div className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
                    {group.items.map(({ id, label, Icon }) => {
                      const active = section === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setSection(id)}
                          className={`min-h-[42px] px-3.5 py-2 rounded-2xl text-xs sm:text-[13px] font-semibold inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#0F2033] text-[#F8FAFC]'
                              : 'text-[#526478] hover:bg-[#E7F0F7] hover:text-[#0F2033]'
                          }`}
                        >
                          <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>{label}</span>
                          {id === 'tasks' && openTasksCount > 0 && (
                            <span
                              className={`ml-auto font-mono text-[11px] tabular-nums ${
                                active ? 'text-[#FEE88C]' : 'text-[#526478]'
                              }`}
                            >
                              {openTasksCount}
                            </span>
                          )}
                          {id === 'pet' && equippedCount > 0 && (
                            <span
                              className={`ml-auto font-mono text-[11px] tabular-nums ${
                                active ? 'text-[#8CCBF0]' : 'text-[#526478]'
                              }`}
                            >
                              {equippedCount}/5
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>
          </div>

          {/* Quiet user footer card */}
          <div className="hidden lg:flex items-center justify-between gap-3 pt-4 border-t border-[#D6E2EE]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-[#FEE88C] border border-[#E6CE6A] flex items-center justify-center font-bold text-xs text-[#0F2033] shrink-0">
                Z
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#0F2033] truncate">Zehan</div>
                <div className="font-mono text-[11px] text-[#526478] truncate">@zehan</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setBreathingOpen(true)}
              aria-label="Buka latihan napas tenang"
              title="Napas Sebentar"
              className="w-9 h-9 rounded-full bg-[#E7F5EE] hover:bg-[#D5ECDF] text-[#205B3E] inline-flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              <Wind className="w-4 h-4" />
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT WORKSPACE */}
        <main className="lg:col-span-9 bg-[#F8FAFC] p-5 sm:p-7 space-y-6">
          {/* TOP PERSONAL HEADER */}
          <header className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E6EEF5]">
            <div className="min-w-0">
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-[-0.025em] text-[#0F2033]">
                {section === 'home'
                  ? 'Selamat sore, Zehan'
                  : section === 'pet'
                    ? 'Lemari & Kamar Kindy'
                    : section === 'tasks'
                      ? 'Tugas Harian'
                      : section === 'focus'
                        ? 'Focus Timer'
                        : section === 'notes'
                          ? 'Notes Privat (Bebas AI)'
                          : section === 'wellness'
                            ? 'Wellness Harian'
                            : 'Wallet & Kantong'}
              </h2>
              <p className="mt-0.5 text-xs text-[#526478] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="font-mono font-semibold text-[#0F2033]">@zehan</span>
                <span aria-hidden="true">·</span>
                <span>Kamis, 31 Des 2026</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">Gentle Streak {streakCount} hari</span>
              </p>
            </div>

            <button
              type="button"
              onClick={() => setBreathingOpen(true)}
              className="min-h-[40px] px-4 rounded-full bg-[#E7F5EE] hover:bg-[#D6EDE0] border border-[#BFE0CE] text-[#205B3E] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Wind className="w-3.5 h-3.5" aria-hidden="true" />
              Napas Sebentar
            </button>
          </header>

          {/* SECTION 1: HOME DASHBOARD */}
          {section === 'home' && (
            <div className="space-y-6">
              {/* Gentle Reminder when heavy mood selected */}
              {activeMood.isNegative && (
                <div className="rounded-2xl bg-[#E7F5EE] border border-[#BFE0CE] px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5 max-w-xl">
                    <HeartHandshake className="w-4 h-4 text-[#205B3E] shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="text-xs text-[#0F2033] leading-relaxed">
                      <span className="font-bold">Hari ini rasanya lumayan berat ya.</span> Nggak
                      apa-apa banget buat istirahat bentar atau cerita pelan-pelan ke orang yang
                      kamu percaya.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBreathingOpen(true)}
                    className="min-h-[36px] px-3.5 rounded-full bg-[#0F2033] text-[#F8FAFC] text-xs font-semibold cursor-pointer"
                  >
                    Tarik Napas 1 Menit
                  </button>
                </div>
              )}

              {/* Row 1: Living 2.5D Pet Streak Stage + Mood Check-In */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                {/* Living 2.5D Pet Stage */}
                <div className="xl:col-span-7 rounded-[24px] bg-[#F4F6F8] border border-[#D6E2EE] p-4 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-[#0F2033]">Kamar Kindy</div>
                      <div className="text-[11px] text-[#526478] font-mono tabular-nums">
                        Terpanjang 19 hari · 2× Freeze tersisa
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {(
                        [
                          { id: 'morning', Icon: Sun, label: 'Pagi' },
                          { id: 'afternoon', Icon: Sunset, label: 'Sore' },
                          { id: 'night', Icon: Moon, label: 'Malam' },
                        ] as const
                      ).map(({ id, Icon, label }) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setRoomTime(id)}
                          aria-label={`Ubah suasana kamar ke ${label}`}
                          className={`w-8 h-8 rounded-full inline-flex items-center justify-center transition-colors cursor-pointer ${
                            roomTime === id
                              ? 'bg-[#0F2033] text-[#F8FAFC]'
                              : 'bg-[#F8FAFC] border border-[#D6E2EE] text-[#526478] hover:text-[#0F2033]'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setSection('pet')}
                        className="min-h-[32px] px-3 rounded-full bg-[#F8FAFC] hover:bg-[#EBF4FA] border border-[#D6E2EE] text-[11px] font-semibold text-[#0F2033] cursor-pointer"
                      >
                        Lemari
                      </button>
                    </div>
                  </div>

                  <div
                    role="button"
                    tabIndex={0}
                    aria-label="Sentuh Kindy di kamar"
                    onClick={handleTapKindy}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleTapKindy();
                      }
                    }}
                    className="relative w-full aspect-[16/10] rounded-[20px] overflow-hidden border border-[#D6E2EE] cursor-pointer select-none"
                  >
                    <KindyRoomBackdrop
                      themeId={roomTime}
                      pointerParallax={{ x: 0, y: 0 }}
                      activeAuraColor={activeMood.softSurfaceHex}
                      streakDays={streakCount}
                    />
                    <div className="absolute inset-0 flex items-end justify-center pointer-events-none pb-[3%]">
                      <div className="w-[52%] max-w-[240px]">
                        <LittleMonsterRig
                          activeAction={petAction}
                          actionTriggerId={petActionSeq}
                          pointerGaze={{ x: 0, y: 0 }}
                          equippedAccessories={equipped}
                          onActionComplete={() => setPetAction('idle')}
                        />
                      </div>
                    </div>
                  </div>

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
                      const active = petAction === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => triggerPetAction(item.id)}
                          className={`min-h-[32px] px-3 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#0F2033] border-[#0F2033] text-[#F8FAFC]'
                              : 'bg-[#F8FAFC] border-[#D6E2EE] text-[#0F2033] hover:bg-[#EBF4FA]'
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Interactive Mood Check-In Card */}
                <div className="xl:col-span-5 rounded-[24px] bg-[#F4F6F8] border border-[#D6E2EE] p-4 sm:p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#0F2033]">Mood Check-In Hari Ini</span>
                      <span
                        className="text-xs font-semibold"
                        style={{ color: activeMood.textHex }}
                      >
                        {activeMood.label}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {KINDY_MOODS.map((m) => {
                        const selected = m.key === todayMood;
                        return (
                          <button
                            key={m.key}
                            type="button"
                            onClick={() => setTodayMood(m.key)}
                            className={`min-h-[34px] px-2.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#0F2033] border-[#0F2033] text-[#F8FAFC]'
                                : 'bg-[#F8FAFC] border-[#D6E2EE] text-[#526478] hover:text-[#0F2033]'
                            }`}
                          >
                            <span
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: m.dotHex }}
                              aria-hidden="true"
                            />
                            {m.label}
                          </button>
                        );
                      })}
                    </div>

                    <div className="space-y-1.5 pt-1">
                      <div className="text-[11px] text-[#526478]">Pemicu utama (opsional):</div>
                      <div className="flex flex-wrap gap-1.5">
                        {MOOD_CONTEXT_TAGS.map((tag) => {
                          const active = selectedContext === tag;
                          return (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => setSelectedContext(tag)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#EBF6FD] border-[#8CCBF0] text-[#0F2033] font-semibold'
                                  : 'bg-[#F8FAFC] border-[#D6E2EE] text-[#526478] hover:text-[#0F2033]'
                              }`}
                            >
                              {tag}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div
                    className="rounded-2xl p-3.5 border text-xs leading-relaxed text-[#0F2033]"
                    style={{
                      backgroundColor: activeMood.softSurfaceHex,
                      borderColor: activeMood.softBorderHex,
                    }}
                  >
                    <p className="font-semibold">{activeMood.validationCopy}</p>
                    <p className="mt-1 text-[#0F2033]/80">{activeMood.kindyQuote}</p>
                  </div>
                </div>
              </div>

              {/* Row 2: Actionable Bento Modules (Tasks, Water, Focus, Wallet) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Today's Tasks */}
                <div className="rounded-[24px] bg-[#F4F6F8] border border-[#D6E2EE] p-5 space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#0F2033]">Tugas Hari Ini</span>
                    <button
                      type="button"
                      onClick={() => setSection('tasks')}
                      className="text-xs font-semibold text-[#526478] hover:text-[#0F2033] cursor-pointer"
                    >
                      Lihat semua →
                    </button>
                  </div>
                  <div className="space-y-2">
                    {tasks.slice(0, 3).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleToggleTask(t.id)}
                        className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#F8FAFC] hover:bg-[#ECF3F8] border border-[#D6E2EE] flex items-center gap-2.5 text-left transition-colors cursor-pointer"
                      >
                        <span
                          className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                            t.done
                              ? 'bg-[#5DA882] border-[#5DA882] text-white'
                              : 'bg-white border-[#B6C7D8]'
                          }`}
                        >
                          {t.done && <Check className="w-3 h-3" strokeWidth={3} />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div
                            className={`text-xs truncate ${
                              t.done ? 'line-through text-[#7B8FA3]' : 'text-[#0F2033] font-semibold'
                            }`}
                          >
                            {t.title}
                          </div>
                          <div className="text-[10px] text-[#526478]">
                            {t.category} · {t.dueLabel}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Wellness + Focus + Wallet Compact Stack */}
                <div className="space-y-4">
                  {/* Water intake */}
                  <div className="rounded-[24px] bg-[#F4F6F8] border border-[#D6E2EE] p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-bold text-[#0F2033]">
                        <Droplets className="w-4 h-4 text-[#52B3EC]" aria-hidden="true" />
                        Air Minum Hari Ini
                      </span>
                      <span className="font-mono font-bold text-[#0F2033] tabular-nums">
                        {waterCount} / 8 gelas
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#DFECF4] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#52B3EC] transition-all duration-300"
                        style={{ width: `${Math.min(100, (waterCount / 8) * 100)}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <span className="text-[11px] text-[#526478]">
                        Fokus hari ini: <strong className="font-mono text-[#0F2033] tabular-nums">{focusMinutesToday} mnt</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => setWaterCount((c) => Math.min(12, c + 1))}
                        className="min-h-[32px] px-3 rounded-full bg-[#0F2033] text-[#F8FAFC] text-[11px] font-semibold hover:bg-[#19324D] cursor-pointer"
                      >
                        +1 Gelas
                      </button>
                    </div>
                  </div>

                  {/* Wallet summary with Eye privacy toggle */}
                  <div className="rounded-[24px] bg-[#F4F6F8] border border-[#D6E2EE] p-4 flex items-center justify-between gap-4">
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-xs font-semibold text-[#526478]">Total Saldo Wallet</div>
                      <div className="font-mono text-xl font-extrabold text-[#0F2033] tabular-nums">
                        {hideWallet ? 'Rp •••••••••' : formatRupiah(totalBalance)}
                      </div>
                      <div className="text-[11px] text-[#526478] font-mono tabular-nums">
                        Pengeluaran bulan ini:{' '}
                        {hideWallet ? 'Rp ••••••' : formatRupiah(monthExpense)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setHideWallet((prev) => !prev)}
                        aria-label={hideWallet ? 'Tampilkan saldo' : 'Sembunyikan saldo'}
                        className="w-10 h-10 rounded-full bg-[#F8FAFC] hover:bg-[#EBF4FA] border border-[#D6E2EE] text-[#0F2033] inline-flex items-center justify-center cursor-pointer"
                      >
                        {hideWallet ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSection('wallet')}
                        className="min-h-[40px] px-3.5 rounded-full bg-[#F8FAFC] hover:bg-[#EBF4FA] border border-[#D6E2EE] text-xs font-semibold text-[#0F2033] cursor-pointer"
                      >
                        Detail
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 2: LEMARI KINDY (10 Mix & Match Accessories + Living 2.5D Room) */}
          {section === 'pet' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
              <div className="xl:col-span-6 space-y-3">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={handleTapKindy}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleTapKindy();
                    }
                  }}
                  className="relative w-full aspect-[4/3] rounded-[24px] overflow-hidden border border-[#D6E2EE] cursor-pointer select-none"
                >
                  <KindyRoomBackdrop
                    themeId={roomTime}
                    pointerParallax={{ x: 0, y: 0 }}
                    activeAuraColor={activeMood.softSurfaceHex}
                    streakDays={streakCount}
                  />
                  <div className="absolute inset-0 flex items-end justify-center pointer-events-none pb-[3%]">
                    <div className="w-[58%] max-w-[260px]">
                      <LittleMonsterRig
                        activeAction={petAction}
                        actionTriggerId={petActionSeq}
                        pointerGaze={{ x: 0, y: 0 }}
                        equippedAccessories={equipped}
                        onActionComplete={() => setPetAction('idle')}
                      />
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEquipped((prev) => pickRandomOutfit(prev));
                      setPetAction('tap_hop');
                      setPetActionSeq((s) => s + 1);
                    }}
                    className="min-h-[40px] px-4 rounded-full bg-[#0F2033] hover:bg-[#19324D] text-[#F8FAFC] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                    Acak Gaya
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEquipped(EMPTY_EQUIPPED);
                    }}
                    disabled={equippedCount === 0}
                    className="min-h-[40px] px-4 rounded-full bg-[#F4F6F8] hover:bg-[#EBF4FA] border border-[#D6E2EE] text-xs font-semibold text-[#526478] disabled:opacity-45 cursor-pointer"
                  >
                    Lepas Semua ({equippedCount}/5)
                  </button>
                </div>
              </div>

              <div className="xl:col-span-6 space-y-4 max-h-[560px] overflow-y-auto pr-1">
                {SLOT_SECTIONS.map((slotSec) => {
                  const items = KINDY_ACCESSORIES.filter((a) => a.slot === slotSec.slot);
                  return (
                    <div key={slotSec.slot} className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#0F2033]">{slotSec.label}</span>
                        <span className="font-mono text-[11px] text-[#526478]">{slotSec.hint}</span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {items.map((item) => {
                          const active = equipped[item.slot] === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => handleToggleAccessory(item)}
                              className={`min-h-[56px] p-2.5 rounded-2xl border text-left flex items-center gap-2 transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#EBF6FD] border-[#52B3EC] text-[#0F2033]'
                                  : 'bg-[#F4F6F8] border-[#D6E2EE] text-[#526478] hover:text-[#0F2033]'
                              }`}
                            >
                              <AccessoryIcon id={item.id} />
                              <div className="min-w-0">
                                <div className="text-[11px] font-bold text-[#0F2033] truncate">
                                  {item.label}
                                </div>
                                <div className="text-[10px] text-[#526478] truncate">
                                  {item.vibe}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SECTION 3: TASKS */}
          {section === 'tasks' && (
            <div className="space-y-4">
              <form onSubmit={handleAddTask} className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={newTaskText}
                  onChange={(e) => setNewTaskText(e.target.value)}
                  placeholder="Tambah tugas kecil baru (misal: baca 2 halaman catatan)..."
                  className="flex-1 min-h-[44px] px-4 rounded-2xl bg-[#F4F6F8] border border-[#D6E2EE] text-sm text-[#0F2033] placeholder:text-[#7A8FA3] focus:outline-2 focus:outline-[#52B3EC]"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-2xl bg-[#0F2033] hover:bg-[#19324D] text-[#F8FAFC] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  Tambah Tugas
                </button>
              </form>

              <div className="flex items-center gap-2">
                {(
                  [
                    { id: 'all', label: 'Semua' },
                    { id: 'todo', label: 'Belum' },
                    { id: 'done', label: 'Selesai' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setTaskFilter(f.id)}
                    className={`min-h-[34px] px-3.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                      taskFilter === f.id
                        ? 'bg-[#0F2033] text-[#F8FAFC]'
                        : 'bg-[#F4F6F8] border border-[#D6E2EE] text-[#526478] hover:text-[#0F2033]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="space-y-2.5">
                {filteredTasks.map((t) => (
                  <div
                    key={t.id}
                    className="rounded-2xl bg-[#F4F6F8] border border-[#D6E2EE] px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleTask(t.id)}
                      className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
                    >
                      <span
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                          t.done
                            ? 'bg-[#5DA882] border-[#5DA882] text-white'
                            : 'bg-white border-[#B6C7D8]'
                        }`}
                      >
                        {t.done && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                      </span>
                      <div className="min-w-0">
                        <div
                          className={`text-sm ${
                            t.done ? 'line-through text-[#7A8FA3]' : 'font-semibold text-[#0F2033]'
                          }`}
                        >
                          {t.title}
                        </div>
                        <div className="text-xs text-[#526478]">
                          {t.category} · {t.dueLabel}
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTasks((prev) => prev.filter((item) => item.id !== t.id))}
                      aria-label={`Hapus tugas ${t.title}`}
                      className="w-9 h-9 rounded-full hover:bg-[#FCECEB] text-[#7A8FA3] hover:text-[#822E29] inline-flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 4: FOCUS TIMER */}
          {section === 'focus' && (
            <div className="rounded-[28px] bg-[#F4F6F8] border border-[#D6E2EE] p-6 sm:p-8 flex flex-col items-center text-center gap-6">
              <KindyMonsterMascot2D pose={focusRunning ? 'idle' : 'wave'} size={104} />

              <div className="flex items-center gap-2">
                {([15, 25, 45] as const).map((min) => (
                  <button
                    key={min}
                    type="button"
                    onClick={() => {
                      setFocusRunning(false);
                      setFocusPresetMin(min);
                      setFocusSeconds(min * 60);
                    }}
                    className={`min-h-[36px] px-4 rounded-full text-xs font-semibold font-mono cursor-pointer transition-colors ${
                      focusPresetMin === min
                        ? 'bg-[#0F2033] text-[#F8FAFC]'
                        : 'bg-[#F8FAFC] border border-[#D6E2EE] text-[#526478] hover:text-[#0F2033]'
                    }`}
                  >
                    {min} mnt
                  </button>
                ))}
              </div>

              <div className="font-mono text-6xl sm:text-7xl font-extrabold tracking-tight text-[#0F2033] tabular-nums">
                {formatClock(focusSeconds)}
              </div>

              <p className="text-sm text-[#526478] max-w-sm">
                {focusRunning
                  ? 'Kindy lagi nemenin kamu fokus pelan-pelan. Nggak perlu buru-buru.'
                  : 'Pilih durasi yang paling ringan buat dimulai hari ini.'}
              </p>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setFocusRunning((r) => !r)}
                  className="min-h-[48px] px-7 rounded-full bg-[#0F2033] hover:bg-[#19324D] text-[#F8FAFC] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  {focusRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {focusRunning ? 'Jeda Sesi' : 'Mulai Fokus'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFocusRunning(false);
                    setFocusSeconds(focusPresetMin * 60);
                  }}
                  className="min-h-[48px] px-5 rounded-full bg-[#F8FAFC] hover:bg-[#EBF4FA] border border-[#D6E2EE] text-sm font-semibold text-[#0F2033] inline-flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset
                </button>
              </div>
            </div>
          )}

          {/* SECTION 5: NOTES (100% PRIVAT BEBAS AI) */}
          {section === 'notes' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['Semua', 'Kuliah', 'Refleksi', 'Pribadi'] as const).map((folder) => (
                    <button
                      key={folder}
                      type="button"
                      onClick={() => setNoteFolderFilter(folder)}
                      className={`min-h-[34px] px-3.5 rounded-full text-xs font-semibold cursor-pointer ${
                        noteFolderFilter === folder
                          ? 'bg-[#0F2033] text-[#F8FAFC]'
                          : 'bg-[#F4F6F8] border border-[#D6E2EE] text-[#526478]'
                      }`}
                    >
                      {folder}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setHideNotePreviews((prev) => !prev)}
                  className="min-h-[36px] px-3.5 rounded-full bg-[#F4F6F8] hover:bg-[#EBF4FA] border border-[#D6E2EE] text-xs font-semibold text-[#0F2033] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {hideNotePreviews ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  {hideNotePreviews ? 'Tampilkan cuplikan' : 'Sembunyikan cuplikan'}
                </button>
              </div>

              <form
                onSubmit={handleAddNote}
                className="rounded-2xl bg-[#F4F6F8] border border-[#D6E2EE] p-4 space-y-2.5"
              >
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#526478]">
                  <Lock className="w-3 h-3" aria-hidden="true" />
                  Catatan privat bebas AI · Hanya tersimpan untukmu
                </div>
                <input
                  type="text"
                  value={newNoteTitle}
                  onChange={(e) => setNewNoteTitle(e.target.value)}
                  placeholder="Judul catatan singkat..."
                  className="w-full min-h-[40px] px-3.5 rounded-xl bg-[#F8FAFC] border border-[#D6E2EE] text-sm text-[#0F2033] focus:outline-2 focus:outline-[#52B3EC]"
                />
                <textarea
                  rows={2}
                  value={newNoteBody}
                  onChange={(e) => setNewNoteBody(e.target.value)}
                  placeholder="Tulis apa yang lagi di kepalamu hari ini..."
                  className="w-full p-3.5 rounded-xl bg-[#F8FAFC] border border-[#D6E2EE] text-sm text-[#0F2033] focus:outline-2 focus:outline-[#52B3EC]"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="min-h-[38px] px-4 rounded-full bg-[#0F2033] text-[#F8FAFC] text-xs font-semibold cursor-pointer"
                  >
                    Simpan Catatan
                  </button>
                </div>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {filteredNotes.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-2xl bg-[#F4F6F8] border border-[#D6E2EE] p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#526478]">
                      <span>{n.folder}</span>
                      <span>{n.updatedAt}</span>
                    </div>
                    <h3 className="text-sm font-bold text-[#0F2033]">{n.title}</h3>
                    <p
                      className={`text-xs text-[#526478] leading-relaxed transition-all ${
                        hideNotePreviews ? 'blur-[5px] select-none' : ''
                      }`}
                    >
                      {n.preview}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 6: WELLNESS */}
          {section === 'wellness' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-[24px] bg-[#F4F6F8] border border-[#D6E2EE] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#0F2033]">Asupan Air Minum</span>
                  <span className="font-mono text-sm font-bold text-[#0F2033] tabular-nums">
                    {waterCount} / 8 gelas
                  </span>
                </div>
                <div className="h-3 rounded-full bg-[#DFECF4] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#52B3EC] transition-all duration-300"
                    style={{ width: `${Math.min(100, (waterCount / 8) * 100)}%` }}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setWaterCount((c) => Math.max(0, c - 1))}
                    className="flex-1 min-h-[42px] rounded-xl bg-[#F8FAFC] border border-[#D6E2EE] text-xs font-semibold text-[#0F2033] cursor-pointer"
                  >
                    Kurangi (-1)
                  </button>
                  <button
                    type="button"
                    onClick={() => setWaterCount((c) => Math.min(12, c + 1))}
                    className="flex-1 min-h-[42px] rounded-xl bg-[#0F2033] text-xs font-semibold text-[#F8FAFC] cursor-pointer"
                  >
                    Tambah (+1 Gelas)
                  </button>
                </div>
              </div>

              <div className="rounded-[24px] bg-[#F4F6F8] border border-[#D6E2EE] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#0F2033]">Tidur &amp; Gerak Ringan</span>
                  <span className="font-mono text-sm font-bold text-[#0F2033] tabular-nums">
                    {sleepHours} jam
                  </span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={10}
                  step={0.5}
                  value={sleepHours}
                  onChange={(e) => setSleepHours(Number(e.target.value))}
                  aria-label="Durasi tidur semalam"
                  className="w-full accent-[#52B3EC] cursor-pointer"
                />
                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setStretchedToday((v) => !v)}
                    className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#F8FAFC] border border-[#D6E2EE] flex items-center justify-between text-xs font-semibold text-[#0F2033] cursor-pointer"
                  >
                    <span>Gerak ringan / jalan santai 10 menit</span>
                    <span className={stretchedToday ? 'text-[#205B3E]' : 'text-[#7A8FA3]'}>
                      {stretchedToday ? 'Sudah ✓' : 'Belum'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAteWellToday((v) => !v)}
                    className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#F8FAFC] border border-[#D6E2EE] flex items-center justify-between text-xs font-semibold text-[#0F2033] cursor-pointer"
                  >
                    <span>Makan teratur hari ini</span>
                    <span className={ateWellToday ? 'text-[#205B3E]' : 'text-[#7A8FA3]'}>
                      {ateWellToday ? 'Sudah ✓' : 'Belum'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 7: WALLET */}
          {section === 'wallet' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-2xl bg-[#0F2033] text-[#F8FAFC] p-4 space-y-1">
                  <div className="flex items-center justify-between text-xs text-[#B6CDE0]">
                    <span>Total Saldo</span>
                    <button
                      type="button"
                      onClick={() => setHideWallet((p) => !p)}
                      aria-label={hideWallet ? 'Tampilkan nominal' : 'Sembunyikan nominal'}
                      className="cursor-pointer hover:text-white"
                    >
                      {hideWallet ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                  </div>
                  <div className="font-mono text-xl font-extrabold tabular-nums">
                    {hideWallet ? 'Rp •••••••••' : formatRupiah(totalBalance)}
                  </div>
                </div>
                <div className="rounded-2xl bg-[#F4F6F8] border border-[#D6E2EE] p-4 space-y-1">
                  <div className="text-xs text-[#526478]">Kantong Harian</div>
                  <div className="font-mono text-xl font-bold text-[#0F2033] tabular-nums">
                    {hideWallet ? 'Rp •••••••' : formatRupiah(dailyPocket)}
                  </div>
                </div>
                <div className="rounded-2xl bg-[#F4F6F8] border border-[#D6E2EE] p-4 space-y-1">
                  <div className="text-xs text-[#526478]">Kantong Tabungan</div>
                  <div className="font-mono text-xl font-bold text-[#0F2033] tabular-nums">
                    {hideWallet ? 'Rp •••••••' : formatRupiah(savingsPocket)}
                  </div>
                </div>
              </div>

              <form onSubmit={handleAddExpense} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <input
                  type="text"
                  value={expenseLabel}
                  onChange={(e) => setExpenseLabel(e.target.value)}
                  placeholder="Catat pengeluaran (misal: Kopi susu)"
                  className="sm:col-span-6 min-h-[42px] px-3.5 rounded-xl bg-[#F4F6F8] border border-[#D6E2EE] text-sm text-[#0F2033]"
                />
                <input
                  type="text"
                  inputMode="numeric"
                  value={expenseAmount}
                  onChange={(e) => setExpenseAmount(e.target.value)}
                  placeholder="Nominal Rp (misal: 18000)"
                  className="sm:col-span-4 min-h-[42px] px-3.5 rounded-xl bg-[#F4F6F8] border border-[#D6E2EE] text-sm font-mono text-[#0F2033]"
                />
                <button
                  type="submit"
                  className="sm:col-span-2 min-h-[42px] rounded-xl bg-[#0F2033] text-[#F8FAFC] text-xs font-semibold cursor-pointer"
                >
                  Catat
                </button>
              </form>

              <div className="space-y-2">
                {transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="rounded-2xl bg-[#F4F6F8] border border-[#D6E2EE] px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#0F2033]">{tx.label}</div>
                      <div className="text-[11px] text-[#526478]">{tx.date}</div>
                    </div>
                    <div
                      className={`font-mono text-sm font-bold tabular-nums ${
                        tx.amount >= 0 ? 'text-[#205B3E]' : 'text-[#0F2033]'
                      }`}
                    >
                      {hideWallet
                        ? 'Rp •••••'
                        : `${tx.amount >= 0 ? '+' : '-'}${formatRupiah(Math.abs(tx.amount))}`}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* CALM 4-4-4 BREATHING OVERLAY */}
      {breathingOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Latihan napas tenang"
          className="fixed inset-0 z-50 bg-[#0F2033]/55 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-[32px] bg-[#F8FAFC] border border-[#D6E2EE] p-7 text-center space-y-5 relative">
            <button
              type="button"
              onClick={() => setBreathingOpen(false)}
              aria-label="Tutup latihan napas"
              className="absolute top-5 right-5 w-9 h-9 rounded-full bg-[#F4F6F8] hover:bg-[#E6EEF5] text-[#526478] inline-flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="font-mono text-xs text-[#526478]">Latihan Napas 4-4-4</div>
            <div className="mx-auto w-36 h-36 rounded-full bg-[#E7F5EE] border-2 border-[#9CD4B8] flex flex-col items-center justify-center">
              <KindyMonsterMascot2D pose="cozy" size={76} />
              <span className="font-mono text-lg font-extrabold text-[#205B3E] tabular-nums">
                {breathCount}
              </span>
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-extrabold text-[#0F2033]">{breathPhase}</h3>
              <p className="text-xs text-[#526478]">
                Ikuti ritme hitungan pelan bareng Kindy. Bahu boleh dilemaskan sekarang.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setBreathingOpen(false)}
              className="min-h-[44px] px-6 rounded-full bg-[#0F2033] text-[#F8FAFC] text-xs font-semibold cursor-pointer"
            >
              Sudah Lebih Lega
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
