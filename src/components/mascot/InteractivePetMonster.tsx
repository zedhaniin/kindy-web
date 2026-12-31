"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { LittleMonsterRig } from "@/components/mascot/LittleMonsterRig";
import {
  MONSTER_ACTIONS,
  type MonsterActionId,
  pickNextRandomTap,
  type TapActionId,
} from "@/lib/monsterRigEngine";
import { playMonsterCue } from "@/lib/monsterSound";
import { resolveEquippedAccessories } from "@/lib/pet-streak-shared";
import { cn } from "@/lib/utils";

const PET_SOUND_KEY = "kindy_pet_sound_v1";
const soundListeners = new Set<() => void>();

function subscribePetSound(callback: () => void) {
  soundListeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === PET_SOUND_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    soundListeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getPetSoundSnapshot(): boolean {
  try {
    return window.localStorage.getItem(PET_SOUND_KEY) !== "false";
  } catch {
    return true;
  }
}

export function usePetSound(): [boolean, () => void] {
  const enabled = useSyncExternalStore(
    subscribePetSound,
    getPetSoundSnapshot,
    () => true
  );

  const toggleSound = useCallback(() => {
    const next = !getPetSoundSnapshot();
    try {
      window.localStorage.setItem(PET_SOUND_KEY, String(next));
    } catch {
      // Ignore storage errors
    }
    soundListeners.forEach((cb) => cb());
  }, []);

  return [enabled, toggleSound];
}

interface TapRipple {
  id: number;
  xPct: number;
  yPct: number;
  color: string;
}

export interface InteractivePetMonsterProps {
  petName: string;
  equippedHead?: string | null;
  equippedNeck?: string | null;
  soundEnabled?: boolean;
  externalAction?: { id: MonsterActionId; triggerId: number } | null;
  externalPointerGaze?: { x: number; y: number } | null;
  onTapAction?: (action: TapActionId) => void;
  onActionChange?: (action: MonsterActionId) => void;
  className?: string;
}

/**
 * Interactive 60fps Kindy Pet stage combining idle breathing/blinking,
 * pointer gaze tracking, random tap reactions, and feed/drink props.
 */
export function InteractivePetMonster({
  petName,
  equippedHead,
  equippedNeck,
  soundEnabled = true,
  externalAction,
  externalPointerGaze,
  onTapAction,
  onActionChange,
  className,
}: InteractivePetMonsterProps) {
  const [activeAction, setActiveAction] = useState<MonsterActionId>("idle");
  const [actionTriggerId, setActionTriggerId] = useState(0);
  const [pointerGaze, setPointerGaze] = useState({ x: 0, y: 0 });
  const [ripples, setRipples] = useState<TapRipple[]>([]);

  const stageRef = useRef<HTMLDivElement>(null);
  const lastTapRef = useRef<TapActionId | null>(null);
  const rippleIdRef = useRef(0);
  const lastExternalTriggerRef = useRef<number | null>(null);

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
      onActionChange?.(actionId);
      if (actionId === "idle") return;

      const meta = MONSTER_ACTIONS[actionId];
      playMonsterCue(actionId, soundEnabled);
      if (meta.category === "tap") {
        lastTapRef.current = actionId as TapActionId;
      }
      spawnRipple(coords?.xPct ?? 50, coords?.yPct ?? 50, meta.auraColor);
    },
    [onActionChange, soundEnabled, spawnRipple]
  );

  // Sync externally triggered actions (feeding food/drink, equipping accessories)
  useEffect(() => {
    if (!externalAction) return;
    if (lastExternalTriggerRef.current === externalAction.triggerId) return;
    lastExternalTriggerRef.current = externalAction.triggerId;
    const isFeed =
      externalAction.id === "eat_biscuit" ||
      externalAction.id === "eat_biscuit_cozy" ||
      externalAction.id === "drink_milk";
    queueMicrotask(() => {
      triggerAction(externalAction.id, { xPct: 50, yPct: isFeed ? 54 : 46 });
    });
  }, [externalAction, triggerAction]);

  function handleRandomTap(coords?: { xPct: number; yPct: number }) {
    const nextTap = pickNextRandomTap(lastTapRef.current);
    triggerAction(nextTap, coords);
    onTapAction?.(nextTap);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const normX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const normY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setPointerGaze({
      x: Math.max(-1, Math.min(1, normX)),
      y: Math.max(-1, Math.min(1, normY)),
    });
  }

  function handleClick(e: React.MouseEvent<HTMLDivElement>) {
    const rect = stageRef.current?.getBoundingClientRect();
    if (rect && rect.width > 0 && rect.height > 0) {
      const xPct = Math.max(
        14,
        Math.min(86, ((e.clientX - rect.left) / rect.width) * 100)
      );
      const yPct = Math.max(
        16,
        Math.min(84, ((e.clientY - rect.top) / rect.height) * 100)
      );
      handleRandomTap({ xPct, yPct });
    } else {
      handleRandomTap();
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleRandomTap({ xPct: 50, yPct: 48 });
    }
  }

  const handleActionComplete = useCallback(() => {
    setActiveAction("idle");
    onActionChange?.("idle");
  }, [onActionChange]);

  const effectiveGaze = externalPointerGaze ?? pointerGaze;
  const equippedAccessories = resolveEquippedAccessories(
    equippedHead,
    equippedNeck
  );

  return (
    <div
      ref={stageRef}
      role="button"
      tabIndex={0}
      aria-label={`Sentuh ${petName} untuk interaksi acak`}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setPointerGaze({ x: 0, y: 0 })}
      className={cn(
        "relative flex cursor-pointer select-none items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#006BA0]",
        className
      )}
    >
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          aria-hidden="true"
          className="monster-tap-ripple pointer-events-none absolute -mt-9 -ml-9 h-18 w-18 rounded-full border-2"
          style={{
            left: `${ripple.xPct}%`,
            top: `${ripple.yPct}%`,
            borderColor:
              ripple.color === "#FEE88C" ? "#CFA019" : "#4BA3D6",
          }}
        />
      ))}

      <LittleMonsterRig
        activeAction={activeAction}
        actionTriggerId={actionTriggerId}
        pointerGaze={effectiveGaze}
        onActionComplete={handleActionComplete}
        equippedAccessories={equippedAccessories}
        ariaLabel={`${petName} — ${MONSTER_ACTIONS[activeAction].label}`}
      />
    </div>
  );
}
