import { useCallback, useEffect, useRef, useState } from 'react';
import { Hand, Moon, Plus, RotateCcw, Shuffle, Sun, Sunset, Volume2, VolumeX } from 'lucide-react';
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
} from '../lib/kindyAccessories';
import {
  FEED_ACTIONS,
  FeedActionId,
  MONSTER_ACTIONS,
  MonsterActionId,
  pickNextRandomTap,
  TAP_ACTIONS,
  TapActionId,
} from '../lib/monsterRigEngine';
import { playEquipCue, playMonsterCue } from '../lib/monsterSound';
import { AccessoryIcon } from './AccessoryIcon';
import {
  KindyRoomBackdrop,
  ROOM_THEME_LIST,
  ROOM_THEMES,
  RoomTimeTheme,
} from './KindyRoomBackdrop';
import { LittleMonsterRig } from './LittleMonsterRig';

const SOUND_STORAGE_KEY = 'little_monster_sound_enabled_v1';
const ROOM_TIME_STORAGE_KEY = 'kindy_room_time_theme_v1';
const STREAK_STORAGE_KEY = 'kindy_wall_streak_v1';

interface StreakRecord {
  count: number;
  lastDate: string | null;
}

function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function readStoredStreak(): StreakRecord {
  try {
    const raw = window.localStorage.getItem(STREAK_STORAGE_KEY);
    if (!raw) return { count: 4, lastDate: null };
    const parsed = JSON.parse(raw) as Partial<StreakRecord>;
    const count =
      typeof parsed.count === 'number' && Number.isFinite(parsed.count) && parsed.count >= 0
        ? Math.min(999, Math.floor(parsed.count))
        : 4;
    const lastDate = typeof parsed.lastDate === 'string' ? parsed.lastDate : null;
    return { count, lastDate };
  } catch {
    return { count: 4, lastDate: null };
  }
}

interface TapRipple {
  id: number;
  xPct: number;
  yPct: number;
  color: string;
}

interface MonsterPlaygroundProps {
  externalTapTrigger: number;
}

function TreatIcon({ id }: { id: FeedActionId }) {
  if (id === 'eat_biscuit') {
    return (
      <svg viewBox="0 0 40 40" className="w-9 h-9 shrink-0" aria-hidden="true">
        <path
          d="M 20 6 C 26 5.5 32 9 34 14.5 C 36 20 35 26.5 31 31 C 26.5 35.5 19.5 36.5 14 34.5 C 8 32.5 5 26.5 5.5 20 C 6 13.5 10.5 7.5 16.5 6.2 C 17.8 6 19 6 20 6 Z"
          fill="#E2B46B"
          stroke="#C28E44"
          strokeWidth="1.2"
        />
        <ellipse cx="16" cy="13" rx="4.5" ry="2.2" transform="rotate(-20 16 13)" fill="#FFF5DA" opacity="0.4" />
        <circle cx="15" cy="17" r="2.1" fill="#5D3C29" />
        <circle cx="24.5" cy="14.5" r="2" fill="#6D4732" />
        <circle cx="26.5" cy="23" r="2.2" fill="#5D3C29" />
        <circle cx="18.5" cy="24.5" r="2" fill="#6D4732" />
        <circle cx="12.5" cy="26" r="1.8" fill="#5D3C29" />
      </svg>
    );
  }
  if (id === 'eat_mochi') {
    return (
      <svg viewBox="0 0 40 40" className="w-9 h-9 shrink-0" aria-hidden="true">
        <path
          d="M 6 24 C 5 14 12 8 20 8 C 28 8 35 14 34 24 C 33 31 28 33 20 33 C 12 33 7 31 6 24 Z"
          fill="#C6E8D6"
          stroke="#98C8AE"
          strokeWidth="1.2"
        />
        <ellipse cx="16" cy="15" rx="4.5" ry="2.4" transform="rotate(-18 16 15)" fill="#FFFFFF" opacity="0.7" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 40" className="w-9 h-9 shrink-0" aria-hidden="true">
      <path d="M 15 9 Q 13 5 16 3" fill="none" stroke="#8CCBF0" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M 22 8 Q 25 4 21 2" fill="none" stroke="#8CCBF0" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M 29 17 C 35 17 35 27 29 27"
        fill="none"
        stroke="#8CCBF0"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M 9 13 L 29 13 L 27.5 29 C 27 33 23.5 34.5 19 34.5 C 14.5 34.5 11 33 10.5 29 Z"
        fill="#F8FAFC"
        stroke="#B8CDE0"
        strokeWidth="1.4"
      />
      <ellipse cx="19" cy="13" rx="10" ry="2.8" fill="#FFF7DE" stroke="#B8CDE0" strokeWidth="1.2" />
      <path d="M 19 20 Q 19 23.5 22.5 23.5 Q 19 23.5 19 27 Q 19 23.5 15.5 23.5 Q 19 23.5 19 20 Z" fill="#FEE88C" />
    </svg>
  );
}

function TimeThemeIcon({ id }: { id: RoomTimeTheme }) {
  if (id === 'morning') return <Sun className="w-3.5 h-3.5 shrink-0" />;
  if (id === 'afternoon') return <Sunset className="w-3.5 h-3.5 shrink-0" />;
  return <Moon className="w-3.5 h-3.5 shrink-0" />;
}

function readStoredRoomTime(): RoomTimeTheme {
  try {
    const saved = window.localStorage.getItem(ROOM_TIME_STORAGE_KEY);
    if (saved === 'morning' || saved === 'afternoon' || saved === 'night') {
      return saved;
    }
    return 'morning';
  } catch {
    return 'morning';
  }
}

export function MonsterPlayground({ externalTapTrigger }: MonsterPlaygroundProps) {
  const [activeAction, setActiveAction] = useState<MonsterActionId>('idle');
  const [actionTriggerId, setActionTriggerId] = useState(0);
  const [actionProgress, setActionProgress] = useState(0);
  const [pointerGaze, setPointerGaze] = useState({ x: 0, y: 0 });
  const [tapCount, setTapCount] = useState(0);
  const [feedCount, setFeedCount] = useState(0);
  const [ripples, setRipples] = useState<TapRipple[]>([]);
  const [roomTime, setRoomTime] = useState<RoomTimeTheme>(() => readStoredRoomTime());
  const [streak, setStreak] = useState<StreakRecord>(() => readStoredStreak());
  const [dockTab, setDockTab] = useState<'actions' | 'wardrobe'>('actions');
  const [equippedAccessories, setEquippedAccessories] = useState<EquippedAccessories>(() =>
    readStoredAccessories()
  );
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(SOUND_STORAGE_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const lastTapRef = useRef<TapActionId | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const rippleIdRef = useRef(0);
  const initialExternalRef = useRef(externalTapTrigger);

  const todayKey = getTodayDateKey();
  const checkedInToday = streak.lastDate === todayKey;

  useEffect(() => {
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, String(soundEnabled));
    } catch {
      // Ignore storage failures
    }
  }, [soundEnabled]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ROOM_TIME_STORAGE_KEY, roomTime);
    } catch {
      // Ignore storage failures
    }
  }, [roomTime]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(streak));
    } catch {
      // Ignore storage failures
    }
  }, [streak]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ACCESSORY_STORAGE_KEY, JSON.stringify(equippedAccessories));
    } catch {
      // Ignore storage failures
    }
  }, [equippedAccessories]);

  const spawnRipple = useCallback((xPct: number, yPct: number, color: string) => {
    const id = ++rippleIdRef.current;
    setRipples((prev) => [...prev.slice(-3), { id, xPct, yPct, color }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((item) => item.id !== id));
    }, 620);
  }, []);

  const triggerAction = useCallback(
    (actionId: MonsterActionId, coords?: { xPct: number; yPct: number }) => {
      setActiveAction(actionId);
      setActionTriggerId((prev) => prev + 1);
      if (actionId === 'idle') {
        setActionProgress(0);
        return;
      }

      const meta = MONSTER_ACTIONS[actionId];
      playMonsterCue(actionId, soundEnabled);

      if (meta.category === 'tap') {
        lastTapRef.current = actionId as TapActionId;
        setTapCount((prev) => prev + 1);
      } else if (meta.category === 'food' || meta.category === 'drink') {
        setFeedCount((prev) => prev + 1);
        setStreak((prev) =>
          prev.lastDate === todayKey
            ? prev
            : { count: Math.min(999, prev.count + 1), lastDate: todayKey }
        );
      }

      spawnRipple(coords?.xPct ?? 50, coords?.yPct ?? 52, meta.auraColor);
    },
    [soundEnabled, spawnRipple, todayKey]
  );

  const handleIncrementStreak = useCallback(() => {
    setStreak((prev) => ({
      count: Math.min(999, prev.count + 1),
      lastDate: todayKey,
    }));
    triggerAction('tap_hop', { xPct: 50, yPct: 52 });
  }, [todayKey, triggerAction]);

  const handleResetStreak = useCallback(() => {
    setStreak({ count: 0, lastDate: null });
  }, []);

  const handleToggleAccessory = useCallback(
    (item: AccessoryItem) => {
      const isCurrentlyEquipped = equippedAccessories[item.slot] === item.id;
      playEquipCue(!isCurrentlyEquipped, soundEnabled);
      setEquippedAccessories((prev) => ({
        ...prev,
        [item.slot]: prev[item.slot] === item.id ? null : item.id,
      }));
    },
    [equippedAccessories, soundEnabled]
  );

  const handleRandomOutfit = useCallback(() => {
    setEquippedAccessories((prev) => pickRandomOutfit(prev));
    triggerAction('tap_hop', { xPct: 50, yPct: 52 });
  }, [triggerAction]);

  const handleClearAccessories = useCallback(() => {
    playEquipCue(false, soundEnabled);
    setEquippedAccessories(EMPTY_EQUIPPED);
  }, [soundEnabled]);

  const handleRandomTap = useCallback(
    (coords?: { xPct: number; yPct: number }) => {
      const nextTap = pickNextRandomTap(lastTapRef.current);
      triggerAction(nextTap, coords);
    },
    [triggerAction]
  );

  // Sync with top bar primary CTA ("Tap Monster")
  useEffect(() => {
    if (externalTapTrigger !== initialExternalRef.current) {
      initialExternalRef.current = externalTapTrigger;
      handleRandomTap({ xPct: 50, yPct: 56 });
    }
  }, [externalTapTrigger, handleRandomTap]);

  const handleStagePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const normX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const normY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    setPointerGaze({
      x: Math.max(-1, Math.min(1, normX)),
      y: Math.max(-1, Math.min(1, normY)),
    });
  };

  const handleStagePointerLeave = () => {
    setPointerGaze({ x: 0, y: 0 });
  };

  const handleStageClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (rect && rect.width > 0 && rect.height > 0) {
      const xPct = Math.max(12, Math.min(88, ((event.clientX - rect.left) / rect.width) * 100));
      const yPct = Math.max(14, Math.min(86, ((event.clientY - rect.top) / rect.height) * 100));
      handleRandomTap({ xPct, yPct });
    } else {
      handleRandomTap();
    }
  };

  const handleStageKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleRandomTap({ xPct: 50, yPct: 56 });
    }
  };

  const handleActionComplete = useCallback(() => {
    setActiveAction('idle');
    setActionProgress(0);
  }, []);

  const currentMeta = MONSTER_ACTIONS[activeAction];
  const currentRoom = ROOM_THEMES[roomTime];
  const isNight = currentRoom.isDark;
  const equippedCount = countEquipped(equippedAccessories);

  return (
    <section id="stage" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch scroll-mt-24">
      {/* Left Column (7/12): Interactive 2.5D Cozy Bedroom Stage */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        <div
          className={`neo-bento-card rounded-[28px] p-4 sm:p-5 flex flex-col justify-between flex-1 relative overflow-hidden transition-colors duration-700 ${
            isNight ? 'border-[#2F4866]' : 'border-[#D6E2EE]'
          }`}
        >
          {/* Full-Bleed 60fps 2.5D Layered Cozy Bedroom Backdrop (Lemari, Jendela, Kalender Streak, Kasur, Karpet) */}
          <KindyRoomBackdrop
            themeId={roomTime}
            pointerParallax={pointerGaze}
            activeAuraColor={currentMeta.auraColor}
            streakDays={streak.count}
          />

          {/* Top Stage Controls: Adaptive Status Metadata + Pagi/Sore/Malam Switcher + Sound */}
          <div className="relative z-10 flex flex-wrap items-start justify-between gap-3">
            <div
              className={`rounded-2xl px-3.5 py-2.5 backdrop-blur-md border transition-colors duration-500 max-w-md ${
                isNight
                  ? 'bg-[#122236]/75 border-[#3A5678]/65 text-[#F4F6F8]'
                  : 'bg-[#F8FAFC]/80 border-[#D6E2EE]/85 text-[#0F2033]'
              }`}
            >
              <div
                className={`text-xs font-mono flex flex-wrap items-center gap-x-2 gap-y-0.5 ${
                  isNight ? 'text-[#B9D6EC]' : 'text-[#526478]'
                }`}
              >
                <span className={`font-semibold ${isNight ? 'text-[#F8FAFC]' : 'text-[#0F2033]'}`}>
                  {currentMeta.categoryLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span>{currentMeta.label}</span>
                <span aria-hidden="true">·</span>
                <span>Kamar {currentRoom.label}</span>
              </div>
              <p
                className={`text-xs mt-1 leading-relaxed ${
                  isNight ? 'text-[#D6E6F4]' : 'text-[#526478]'
                }`}
              >
                {currentMeta.caption}
              </p>
            </div>

            {/* Right Controls: Pagi | Sore | Malam Switcher + Audio Toggle */}
            <div className="flex items-center gap-2 shrink-0">
              <div
                role="radiogroup"
                aria-label="Pilih suasana waktu kamar Kindy"
                className={`rounded-full p-1 inline-flex items-center gap-0.5 border backdrop-blur-md transition-colors duration-500 ${
                  isNight
                    ? 'bg-[#122236]/80 border-[#3A5678]/70'
                    : 'bg-[#F8FAFC]/85 border-[#D6E2EE]'
                }`}
              >
                {ROOM_THEME_LIST.map((themeId) => {
                  const item = ROOM_THEMES[themeId];
                  const isActive = roomTime === themeId;
                  return (
                    <button
                      key={themeId}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      onClick={() => setRoomTime(themeId)}
                      className={`min-h-[38px] px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#0F2033] ${
                        isActive
                          ? isNight
                            ? 'bg-[#FEE88C] text-[#0F2033]'
                            : 'bg-[#0F2033] text-[#F8FAFC]'
                          : isNight
                            ? 'text-[#C8DFEF] hover:text-[#F8FAFC]'
                            : 'text-[#526478] hover:text-[#0F2033]'
                      }`}
                    >
                      <TimeThemeIcon id={themeId} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setSoundEnabled((prev) => !prev)}
                aria-pressed={soundEnabled}
                aria-label={soundEnabled ? 'Matikan efek suara' : 'Aktifkan efek suara'}
                className={`min-h-[44px] min-w-[44px] rounded-full border backdrop-blur-md inline-flex items-center justify-center cursor-pointer transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-[#0F2033] ${
                  isNight
                    ? 'bg-[#122236]/80 hover:bg-[#1C3350] border-[#3A5678]/70 text-[#F8FAFC]'
                    : 'bg-[#F8FAFC]/85 hover:bg-[#EBF2F8] border-[#D6E2EE] text-[#0F2033]'
                }`}
              >
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className={`w-4 h-4 ${isNight ? 'text-[#8FAAC4]' : 'text-[#526478]'}`} />
                )}
              </button>
            </div>
          </div>

          {/* Interactive Clickable / Tappable 2.5D Rig Canvas Positioned on Bedroom Rug */}
          <div
            ref={stageRef}
            role="button"
            tabIndex={0}
            aria-label="Sentuh Kindy untuk memicu reaksi acak"
            onClick={handleStageClick}
            onKeyDown={handleStageKeyDown}
            onPointerMove={handleStagePointerMove}
            onPointerLeave={handleStagePointerLeave}
            className="relative mt-2 mb-1 flex-1 min-h-[340px] sm:min-h-[395px] flex items-end justify-center pb-2 cursor-pointer select-none rounded-[20px] focus-visible:outline-2 focus-visible:outline-[#0F2033] focus-visible:outline-offset-2"
          >
            {/* Subtle Tap Ripples */}
            {ripples.map((ripple) => (
              <span
                key={ripple.id}
                aria-hidden="true"
                className="pointer-events-none absolute w-20 h-20 -ml-10 -mt-10 rounded-full border-2 monster-tap-ripple"
                style={{
                  left: `${ripple.xPct}%`,
                  top: `${ripple.yPct}%`,
                  borderColor: ripple.color === '#FEE88C' ? '#E4C158' : '#8CCBF0',
                }}
              />
            ))}

            {/* 60fps Soft-Matte 2.5D Rigged Kindy Seated Naturally on the Rug */}
            <div className="relative z-10 w-[265px] h-[255px] sm:w-[305px] sm:h-[292px] flex items-center justify-center pointer-events-none translate-y-2">
              <LittleMonsterRig
                activeAction={activeAction}
                actionTriggerId={actionTriggerId}
                pointerGaze={pointerGaze}
                equippedAccessories={equippedAccessories}
                onActionComplete={handleActionComplete}
                onProgressChange={setActionProgress}
              />
            </div>
          </div>

          {/* Bottom Stage Prompt & Smooth Blend Progress Hairline (Contrast-Adaptive) */}
          <div
            className={`relative z-10 space-y-2 rounded-2xl px-3.5 py-2.5 backdrop-blur-md border transition-colors duration-500 ${
              isNight
                ? 'bg-[#122236]/75 border-[#3A5678]/65'
                : 'bg-[#F8FAFC]/80 border-[#D6E2EE]/85'
            }`}
          >
            <div
              className={`flex items-center justify-between gap-3 text-xs ${
                isNight ? 'text-[#CFE1F1]' : 'text-[#526478]'
              }`}
            >
              <span className="truncate">{currentRoom.windowSummary}</span>
              <span className="font-mono tabular-nums text-[11px] whitespace-nowrap shrink-0">
                {activeAction === 'idle'
                  ? 'Idle 60fps'
                  : `${Math.round(actionProgress * 100)}% → Idle`}
              </span>
            </div>

            <div
              className={`h-1.5 w-full rounded-full overflow-hidden ${
                isNight ? 'bg-[#263F5D]' : 'bg-[#E3ECF4]'
              }`}
            >
              <div
                className="h-full rounded-full transition-[width,background-color] duration-100 ease-out"
                style={{
                  width: activeAction === 'idle' ? '100%' : `${Math.max(4, Math.round(actionProgress * 100))}%`,
                  backgroundColor:
                    activeAction === 'idle'
                      ? isNight
                        ? '#8CCBF0'
                        : '#A8D8F3'
                      : currentMeta.auraColor === '#FEE88C'
                        ? '#E9C95A'
                        : currentMeta.auraColor === '#C6E8D6'
                          ? '#7DC4A0'
                          : '#8CCBF0',
                }}
              />
            </div>
          </div>
        </div>

        {/* Ergonomic Thumb-Zone Primary Action Strip (Minimum 48px Height) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <button
            type="button"
            onClick={() => handleRandomTap({ xPct: 50, yPct: 56 })}
            className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#0F2033] hover:bg-[#19324D] active:scale-[0.98] text-[#F8FAFC] text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#0F2033] focus-visible:outline-offset-2"
          >
            <Hand className="w-4 h-4 shrink-0" />
            <span>Sentuh Acak</span>
          </button>

          {FEED_ACTIONS.map((feedId) => {
            const meta = MONSTER_ACTIONS[feedId];
            const isPlaying = activeAction === feedId;
            return (
              <button
                key={feedId}
                type="button"
                onClick={() => triggerAction(feedId, { xPct: 50, yPct: 58 })}
                aria-pressed={isPlaying}
                className={`min-h-[48px] px-3.5 py-2.5 rounded-2xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-[0.98] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#0F2033] ${
                  isPlaying
                    ? 'bg-[#0F2033] border-[#0F2033] text-[#F8FAFC]'
                    : 'bg-[#F8FAFC] border-[#D6E2EE] text-[#0F2033] hover:bg-[#EEF4FA]'
                }`}
              >
                <span>{meta.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Column (5/12): Tabbed Control Dock (Aksi & Makan | Lemari Aksesoris) */}
      <aside className="lg:col-span-5 neo-bento-card rounded-[28px] p-5 sm:p-6 flex flex-col justify-between gap-5">
        {/* Top Segmented Dock Tab Switcher */}
        <div
          role="tablist"
          aria-label="Pilih tab kontrol Kindy"
          className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-[#EEF3F8] border border-[#D6E2EE]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={dockTab === 'actions'}
            onClick={() => setDockTab('actions')}
            className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#0F2033] ${
              dockTab === 'actions'
                ? 'bg-[#0F2033] text-[#F8FAFC] shadow-xs'
                : 'text-[#526478] hover:text-[#0F2033]'
            }`}
          >
            Aksi &amp; Makan
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={dockTab === 'wardrobe'}
            onClick={() => setDockTab('wardrobe')}
            className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#0F2033] inline-flex items-center justify-center gap-1.5 ${
              dockTab === 'wardrobe'
                ? 'bg-[#0F2033] text-[#F8FAFC] shadow-xs'
                : 'text-[#526478] hover:text-[#0F2033]'
            }`}
          >
            <span>Lemari Aksesoris</span>
            <span
              className={`font-mono text-[11px] tabular-nums ${
                dockTab === 'wardrobe' ? 'text-[#C6E8F8]' : 'text-[#526478]'
              }`}
            >
              {equippedCount}/3
            </span>
          </button>
        </div>

        {dockTab === 'actions' ? (
          <div className="flex flex-col justify-between gap-6 flex-1">
            {/* 01. 3 Feed & Drink Actions (2 Foods + 1 Drink) */}
            <div id="treats" className="space-y-3.5 scroll-mt-24">
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <h2 className="text-base sm:text-lg font-bold tracking-[-0.02em] text-[#0F2033]">
                    01. Beri Makan &amp; Minum
                  </h2>
                  <p className="text-xs text-[#526478] mt-0.5">
                    Dua makanan dan satu minuman hangat—semua menyambung halus ke Idle.
                  </p>
                </div>
                <span className="font-mono text-[11px] text-[#526478] whitespace-nowrap">
                  2 Makan · 1 Minum
                </span>
              </div>

              <div className="space-y-2.5">
                {FEED_ACTIONS.map((feedId) => {
                  const meta = MONSTER_ACTIONS[feedId];
                  const isPlaying = activeAction === feedId;
                  return (
                    <button
                      key={feedId}
                      type="button"
                      onClick={() => triggerAction(feedId, { xPct: 50, yPct: 58 })}
                      aria-pressed={isPlaying}
                      className={`w-full min-h-[68px] p-3.5 rounded-2xl border text-left flex items-center gap-3.5 cursor-pointer transition-all active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-[#0F2033] ${
                        isPlaying
                          ? 'border-[#0F2033] shadow-sm'
                          : 'bg-[#F4F6F8] border-[#D6E2EE] hover:bg-[#ECF3F9]'
                      }`}
                      style={isPlaying ? { backgroundColor: meta.accentBg } : undefined}
                    >
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border"
                        style={{
                          backgroundColor: '#F8FAFC',
                          borderColor: isPlaying ? meta.accentBorder : '#D6E2EE',
                        }}
                      >
                        <TreatIcon id={feedId} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-[#0F2033] truncate">
                            {meta.label}
                          </span>
                          <span className="font-mono text-[11px] text-[#526478] whitespace-nowrap shrink-0">
                            {meta.categoryLabel}
                          </span>
                        </div>
                        <p className="text-xs text-[#526478] leading-snug mt-0.5 line-clamp-2">
                          {meta.caption}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <hr className="border-[#D6E2EE]" />

            {/* 02. 3 Tap Reactions (Randomized on Character + Direct Inspector Triggers) */}
            <div id="taps" className="space-y-3.5 scroll-mt-24">
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <h2 className="text-base sm:text-lg font-bold tracking-[-0.02em] text-[#0F2033]">
                    02. Tiga Reaksi Sentuhan
                  </h2>
                  <p className="text-xs text-[#526478] mt-0.5">
                    Pencet Kindy untuk acak otomatis tanpa berulang, atau uji satuan di bawah.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => triggerAction('idle')}
                  disabled={activeAction === 'idle'}
                  className="min-h-[36px] px-2.5 rounded-lg text-xs font-semibold text-[#526478] hover:text-[#0F2033] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer disabled:cursor-default transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0F2033]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Idle</span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {TAP_ACTIONS.map((tapId, index) => {
                  const meta = MONSTER_ACTIONS[tapId];
                  const isPlaying = activeAction === tapId;
                  return (
                    <button
                      key={tapId}
                      type="button"
                      onClick={() => triggerAction(tapId, { xPct: 50, yPct: 56 })}
                      aria-pressed={isPlaying}
                      className={`min-h-[64px] px-3 py-2.5 rounded-2xl border text-left flex flex-col justify-between cursor-pointer transition-all active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-[#0F2033] ${
                        isPlaying
                          ? 'bg-[#0F2033] border-[#0F2033] text-[#F8FAFC]'
                          : 'bg-[#F4F6F8] border-[#D6E2EE] text-[#0F2033] hover:bg-[#ECF3F9]'
                      }`}
                    >
                      <span
                        className={`font-mono text-[10px] ${
                          isPlaying ? 'text-[#C6E8F8]' : 'text-[#526478]'
                        }`}
                      >
                        0{index + 1}.
                      </span>
                      <span className="text-xs font-bold leading-tight">{meta.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <hr className="border-[#D6E2EE]" />

            {/* 03. Wall Streak Calendar Control & Unboxed Interaction Metrics */}
            <div className="space-y-3.5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] text-[#526478]">Kalender Streak di Tembok</div>
                  <div className="mt-0.5 flex items-baseline gap-2">
                    <span className="font-mono text-lg font-bold tabular-nums text-[#0F2033]">
                      {streak.count} hari
                    </span>
                    <span className="text-xs text-[#526478]">
                      {checkedInToday ? '· check-in hari ini tercatat' : '· beri makan atau tambah +1'}
                    </span>
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleIncrementStreak}
                    className="min-h-[38px] px-3 rounded-xl bg-[#0F2033] hover:bg-[#19324D] active:scale-[0.98] text-[#F8FAFC] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#0F2033]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+1 Hari</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetStreak}
                    disabled={streak.count === 0}
                    aria-label="Reset streak kalender"
                    className="min-h-[38px] px-2.5 rounded-xl bg-[#F4F6F8] hover:bg-[#E6EEF6] border border-[#D6E2EE] text-[#526478] hover:text-[#0F2033] disabled:opacity-40 text-xs font-semibold inline-flex items-center justify-center cursor-pointer disabled:cursor-default transition-colors focus-visible:outline-2 focus-visible:outline-[#0F2033]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-2 border-t border-[#E6EEF5] text-left">
                <div>
                  <div className="text-[11px] text-[#526478]">Sentuhan</div>
                  <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-[#0F2033]">
                    {tapCount}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#526478]">Makan &amp; Minum</div>
                  <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-[#0F2033]">
                    {feedCount}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#526478]">Suasana Kamar</div>
                  <div className="mt-0.5 font-mono text-sm font-semibold text-[#0F2033] truncate">
                    {currentRoom.label}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Tab 2: Lemari Aksesoris (10 Mix & Match Items by Head / Face / Neck) */
          <div className="flex flex-col justify-between gap-4 flex-1">
            {/* Wardrobe Header + Quick Mix & Match Controls */}
            <div className="flex flex-wrap items-start justify-between gap-2.5">
              <div>
                <h2 className="text-base sm:text-lg font-bold tracking-[-0.02em] text-[#0F2033]">
                  Lemari Aksesoris Kindy
                </h2>
                <p className="text-xs text-[#526478] mt-0.5">
                  Mix &amp; Match per area (Kepala, Wajah, Leher) — ketuk ulang untuk melepas.
                </p>
              </div>

              <div className="inline-flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleRandomOutfit}
                  className="min-h-[38px] px-3 rounded-xl bg-[#0F2033] hover:bg-[#19324D] active:scale-[0.98] text-[#F8FAFC] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#0F2033]"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Acak Gaya</span>
                </button>
                <button
                  type="button"
                  onClick={handleClearAccessories}
                  disabled={equippedCount === 0}
                  className="min-h-[38px] px-3 rounded-xl bg-[#F4F6F8] hover:bg-[#E6EEF6] border border-[#D6E2EE] text-[#526478] hover:text-[#0F2033] disabled:opacity-40 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:cursor-default transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#0F2033]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Lepas</span>
                </button>
              </div>
            </div>

            {/* Grouped Mix & Match Slots: Kepala (5), Wajah (2), Leher (3) */}
            <div className="space-y-4">
              {SLOT_SECTIONS.map((section) => {
                const items = KINDY_ACCESSORIES.filter((acc) => acc.slot === section.slot);
                const activeId = equippedAccessories[section.slot];
                const activeItem = items.find((acc) => acc.id === activeId);

                return (
                  <div key={section.slot} className="space-y-2">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-bold tracking-[-0.01em] text-[#0F2033]">
                        {section.label}
                        <span className="font-normal text-[#526478] ml-1.5">· {section.hint}</span>
                      </span>
                      <span className="font-mono text-[11px] text-[#526478] truncate">
                        {activeItem ? activeItem.label : 'Kosong'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {items.map((item) => {
                        const isEquipped = activeId === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleToggleAccessory(item)}
                            aria-pressed={isEquipped}
                            className={`min-h-[58px] px-2.5 py-2 rounded-2xl border text-left flex items-center gap-2.5 cursor-pointer transition-all active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-[#0F2033] ${
                              isEquipped
                                ? 'bg-[#0F2033] border-[#0F2033] text-[#F8FAFC] shadow-xs'
                                : 'bg-[#F4F6F8] border-[#D6E2EE] text-[#0F2033] hover:bg-[#ECF3F9]'
                            }`}
                          >
                            <div
                              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                                isEquipped
                                  ? 'bg-[#F8FAFC] border-[#8CCBF0]'
                                  : 'bg-[#F8FAFC] border-[#D6E2EE]'
                              }`}
                            >
                              <AccessoryIcon id={item.id} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold leading-tight truncate">
                                {item.label}
                              </div>
                              <div
                                className={`text-[11px] leading-snug mt-0.5 truncate ${
                                  isEquipped ? 'text-[#C6E8F8]' : 'text-[#526478]'
                                }`}
                              >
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

            {/* Unboxed Active Outfit Summary */}
            <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[#E6EEF5] text-left">
              {SLOT_SECTIONS.map((section) => {
                const activeId = equippedAccessories[section.slot];
                const label =
                  KINDY_ACCESSORIES.find((acc) => acc.id === activeId)?.label ?? '—';
                return (
                  <div key={section.slot} className="min-w-0">
                    <div className="text-[11px] text-[#526478]">{section.label}</div>
                    <div className="mt-0.5 text-xs font-semibold text-[#0F2033] truncate">
                      {label}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </aside>
    </section>
  );
}
