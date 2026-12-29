"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  playBreakCompleteChime,
  playFocusAlarmSequence,
  stopFocusAlarmSequence,
  unlockFocusAudio,
} from "@/lib/focus-audio";
import { formatFocusClock, type FocusSessionDto } from "@/lib/focus-shared";
import {
  formatFocusTitle,
  updateDynamicFavicon,
} from "@/lib/focus-tab-ux";

export type FocusTimerMode = "idle" | "focus" | "break";
export type FocusTimerPhase = "idle" | "running" | "paused";

interface PersistedActiveState {
  mode: Exclude<FocusTimerMode, "idle">;
  phase: Exclude<FocusTimerPhase, "idle">;
  startedAtMs: number;
  endAtMs: number;
  pausedRemainingMs: number;
  activeDurationMinutes: number;
  activeBreakMinutes: number;
  activeCategoryId: string | null;
  activeCategoryName: string | null;
  activeTaskId: string | null;
}

interface PersistedPrefs {
  durationMinutes: number;
  breakMinutes: number;
  autoStartBreak: boolean;
  keepScreenAwake: boolean;
  soundMuted: boolean;
  selectedCategoryId: string | null;
  selectedCategoryName: string | null;
  selectedTaskId: string;
}

interface FocusTimerContextValue {
  mode: FocusTimerMode;
  phase: FocusTimerPhase;
  durationMinutes: number;
  breakMinutes: number;
  autoStartBreak: boolean;
  keepScreenAwake: boolean;
  soundMuted: boolean;
  wakeLockSupported: boolean;
  wakeLockActive: boolean;
  notificationPermission: NotificationPermission | "unsupported";
  selectedCategoryId: string | null;
  selectedCategoryName: string | null;
  selectedTaskId: string;
  activeDurationMinutes: number;
  activeBreakMinutes: number;
  activeCategoryName: string | null;
  remainingMs: number;
  elapsedFocusMs: number;
  progressRatio: number;
  canEarlyComplete: boolean;
  celebrationMsg: string | null;
  lastSavedSession: FocusSessionDto | null;
  recentCompletedSessions: FocusSessionDto[];
  setDurationMinutes: (mins: number) => void;
  setBreakMinutes: (mins: number) => void;
  setAutoStartBreak: (val: boolean) => void;
  setKeepScreenAwake: (val: boolean) => void;
  setSoundMuted: (val: boolean) => void;
  setSelectedCategory: (id: string | null, name: string | null) => void;
  setSelectedTaskId: (id: string) => void;
  startFocus: () => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  resetTimer: () => void;
  completeEarly: () => Promise<void>;
  skipBreak: () => void;
  dismissCelebration: () => void;
}

const FocusTimerContext = createContext<FocusTimerContextValue | null>(null);

function activeKey(userId: string) {
  return `kindy_focus_active_v2_${userId}`;
}

function prefsKey(userId: string) {
  return `kindy_focus_prefs_v2_${userId}`;
}

export function FocusTimerProvider({
  userId,
  children,
}: {
  userId: string;
  children: React.ReactNode;
}) {
  // Preferences
  const [durationMinutes, setDurationMinutesState] = useState(25);
  const [breakMinutes, setBreakMinutesState] = useState(5);
  const [autoStartBreak, setAutoStartBreakState] = useState(true);
  const [keepScreenAwake, setKeepScreenAwakeState] = useState(true);
  const [soundMuted, setSoundMutedState] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null
  );
  const [selectedCategoryName, setSelectedCategoryName] = useState<
    string | null
  >(null);
  const [selectedTaskId, setSelectedTaskIdState] = useState("");

  // Active engine state
  const [mode, setMode] = useState<FocusTimerMode>("idle");
  const [phase, setPhase] = useState<FocusTimerPhase>("idle");
  const [startedAtMs, setStartedAtMs] = useState<number | null>(null);
  const [endAtMs, setEndAtMs] = useState<number | null>(null);
  const [remainingMs, setRemainingMs] = useState(25 * 60 * 1000);
  const [activeDurationMinutes, setActiveDurationMinutes] = useState(25);
  const [activeBreakMinutes, setActiveBreakMinutes] = useState(5);
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [activeCategoryName, setActiveCategoryName] = useState<string | null>(
    null
  );
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);

  // Environment / feedback state
  const [wakeLockSupported, setWakeLockSupported] = useState(false);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | "unsupported"
  >("unsupported");
  const [celebrationMsg, setCelebrationMsg] = useState<string | null>(null);
  const [lastSavedSession, setLastSavedSession] =
    useState<FocusSessionDto | null>(null);
  const [recentCompletedSessions, setRecentCompletedSessions] = useState<
    FocusSessionDto[]
  >([]);

  const workerRef = useRef<Worker | null>(null);
  const wakeLockSentinelRef = useRef<WakeLockSentinel | null>(null);
  const completingRef = useRef(false);
  const soundMutedRef = useRef(soundMuted);
  const autoStartBreakRef = useRef(autoStartBreak);
  const stateRef = useRef({
    mode,
    phase,
    startedAtMs,
    endAtMs,
    remainingMs,
    durationMinutes,
    activeDurationMinutes,
    activeBreakMinutes,
    activeCategoryId,
    activeCategoryName,
    activeTaskId,
  });

  useEffect(() => {
    soundMutedRef.current = soundMuted;
    autoStartBreakRef.current = autoStartBreak;
    stateRef.current = {
      mode,
      phase,
      startedAtMs,
      endAtMs,
      remainingMs,
      durationMinutes,
      activeDurationMinutes,
      activeBreakMinutes,
      activeCategoryId,
      activeCategoryName,
      activeTaskId,
    };
  });

  const persistActive = useCallback(
    (next: PersistedActiveState | null) => {
      try {
        if (!next) {
          window.localStorage.removeItem(activeKey(userId));
        } else {
          window.localStorage.setItem(activeKey(userId), JSON.stringify(next));
        }
      } catch {
        // Ignore storage errors
      }
    },
    [userId]
  );

  const persistPrefs = useCallback(
    (next: PersistedPrefs) => {
      try {
        window.localStorage.setItem(prefsKey(userId), JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
    },
    [userId]
  );

  const savePrefsPatch = useCallback(
    (patch: Partial<PersistedPrefs>) => {
      const merged: PersistedPrefs = {
        durationMinutes,
        breakMinutes,
        autoStartBreak,
        keepScreenAwake,
        soundMuted,
        selectedCategoryId,
        selectedCategoryName,
        selectedTaskId,
        ...patch,
      };
      persistPrefs(merged);
    },
    [
      autoStartBreak,
      breakMinutes,
      durationMinutes,
      keepScreenAwake,
      persistPrefs,
      selectedCategoryId,
      selectedCategoryName,
      selectedTaskId,
      soundMuted,
    ]
  );

  const sendOsNotification = useCallback((title: string, body: string) => {
    try {
      if (
        typeof window === "undefined" ||
        !("Notification" in window) ||
        Notification.permission !== "granted"
      ) {
        return;
      }

      if ("serviceWorker" in navigator) {
        void navigator.serviceWorker
          .getRegistration("/sw.js")
          .then((reg) => {
            if (reg) {
              return reg.showNotification(title, {
                body,
                icon: "/icon.png",
                badge: "/icon.png",
                tag: "kindy-focus-timer",
                requireInteraction: true,
                data: { url: "/focus" },
              });
            }
            const n = new Notification(title, {
              body,
              icon: "/icon.png",
              tag: "kindy-focus-timer",
            });
            n.onclick = () => {
              window.focus();
              n.close();
            };
            return undefined;
          })
          .catch(() => {
            const n = new Notification(title, {
              body,
              icon: "/icon.png",
              tag: "kindy-focus-timer",
            });
            n.onclick = () => {
              window.focus();
              n.close();
            };
          });
        return;
      }

      const n = new Notification(title, {
        body,
        icon: "/icon.png",
        tag: "kindy-focus-timer",
      });
      n.onclick = () => {
        window.focus();
        n.close();
      };
    } catch {
      // Ignore notification construction issues
    }
  }, []);

  const persistCompletedFocusToServer = useCallback(
    async (params: {
      categoryId: string | null;
      taskId: string | null;
      durationMinutes: number;
      breakMinutes: number;
      startedAtMs: number;
      endedAtMs: number;
    }) => {
      try {
        const res = await fetch("/api/focus/sessions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            categoryId: params.categoryId,
            taskId: params.taskId,
            durationMinutes: Math.max(1, Math.min(240, params.durationMinutes)),
            breakMinutes: Math.max(0, Math.min(60, params.breakMinutes)),
            startedAtMs: params.startedAtMs,
            endedAtMs: params.endedAtMs,
            status: "completed",
          }),
        });
        const data = (await res.json()) as {
          session?: FocusSessionDto;
          affirmation?: { message?: string };
        };
        if (res.ok && data.session) {
          setLastSavedSession(data.session);
          setRecentCompletedSessions((prev) => [data.session!, ...prev]);
          setCelebrationMsg(
            data.affirmation?.message ??
              "Sesi fokus selesai! Pelan-pelan istirahat dan apresiasi usahamu hari ini."
          );
        } else {
          setCelebrationMsg(
            "Sesi fokus selesai! Istirahat sebentar dan minum air ya."
          );
        }
      } catch {
        setCelebrationMsg(
          "Sesi fokus selesai! Istirahat sebentar dan minum air ya."
        );
      }
    },
    []
  );

  const handleFocusReachedZero = useCallback(
    async (snapshot: {
      startedAtMs: number;
      endAtMs: number;
      activeDurationMinutes: number;
      activeBreakMinutes: number;
      activeCategoryId: string | null;
      activeCategoryName: string | null;
      activeTaskId: string | null;
    }, suppressAlerts = false) => {
      if (completingRef.current) return;
      completingRef.current = true;

      try {
        const shouldStartBreak =
          autoStartBreakRef.current && snapshot.activeBreakMinutes > 0;
        const now = Date.now();
        const breakTotalMs = snapshot.activeBreakMinutes * 60 * 1000;

        if (!suppressAlerts) {
          if (!soundMutedRef.current) {
            playFocusAlarmSequence();
          }
          sendOsNotification(
            "Sesi Fokus Selesai!",
            shouldStartBreak
              ? `Keren! Waktunya istirahat lembut selama ${snapshot.activeBreakMinutes} menit.`
              : "Keren! Kamu sudah menyelesaikan sesi fokusmu hari ini."
          );
        }

        if (shouldStartBreak) {
          const breakEndAt = snapshot.endAtMs + breakTotalMs;
          const breakLeft = Math.max(0, breakEndAt - now);

          if (breakLeft > 1500) {
            setMode("break");
            setPhase("running");
            setStartedAtMs(snapshot.endAtMs);
            setEndAtMs(breakEndAt);
            setRemainingMs(breakLeft);
            persistActive({
              mode: "break",
              phase: "running",
              startedAtMs: snapshot.endAtMs,
              endAtMs: breakEndAt,
              pausedRemainingMs: breakLeft,
              activeDurationMinutes: snapshot.activeDurationMinutes,
              activeBreakMinutes: snapshot.activeBreakMinutes,
              activeCategoryId: snapshot.activeCategoryId,
              activeCategoryName: snapshot.activeCategoryName,
              activeTaskId: snapshot.activeTaskId,
            });
          } else {
            persistActive(null);
            setMode("idle");
            setPhase("idle");
            setStartedAtMs(null);
            setEndAtMs(null);
            setRemainingMs(stateRef.current.durationMinutes * 60 * 1000);
          }
        } else {
          persistActive(null);
          setMode("idle");
          setPhase("idle");
          setStartedAtMs(null);
          setEndAtMs(null);
          setRemainingMs(stateRef.current.durationMinutes * 60 * 1000);
        }

        await persistCompletedFocusToServer({
          categoryId: snapshot.activeCategoryId,
          taskId: snapshot.activeTaskId,
          durationMinutes: snapshot.activeDurationMinutes,
          breakMinutes: snapshot.activeBreakMinutes,
          startedAtMs: snapshot.startedAtMs,
          endedAtMs: snapshot.endAtMs,
        });
      } finally {
        completingRef.current = false;
      }
    },
    [persistActive, persistCompletedFocusToServer, sendOsNotification]
  );

  const handleBreakReachedZero = useCallback(
    (suppressAlerts = false) => {
      if (completingRef.current) return;
      completingRef.current = true;
      try {
        persistActive(null);
        setMode("idle");
        setPhase("idle");
        setStartedAtMs(null);
        setEndAtMs(null);
        setRemainingMs(stateRef.current.durationMinutes * 60 * 1000);

        if (!suppressAlerts) {
          if (!soundMutedRef.current) {
            playBreakCompleteChime();
          }
          sendOsNotification(
            "Waktu Istirahat Selesai",
            "Pelan-pelan lanjut kalau sudah siap ya, nggak usah terburu-buru."
          );
          setCelebrationMsg(
            "Istirahat selesai! Mulai sesi baru lagi kapan pun kamu siap."
          );
        }
      } finally {
        completingRef.current = false;
      }
    },
    [persistActive, sendOsNotification]
  );

  const evaluateTick = useCallback(
    (now: number) => {
      const s = stateRef.current;
      if (s.phase !== "running" || s.endAtMs === null || s.mode === "idle") {
        return;
      }
      const left = Math.max(0, s.endAtMs - now);
      setRemainingMs(left);

      if (left <= 0) {
        if (s.mode === "focus") {
          void handleFocusReachedZero({
            startedAtMs:
              s.startedAtMs ?? now - s.activeDurationMinutes * 60 * 1000,
            endAtMs: s.endAtMs,
            activeDurationMinutes: s.activeDurationMinutes,
            activeBreakMinutes: s.activeBreakMinutes,
            activeCategoryId: s.activeCategoryId,
            activeCategoryName: s.activeCategoryName,
            activeTaskId: s.activeTaskId,
          });
        } else if (s.mode === "break") {
          handleBreakReachedZero();
        }
      }
    },
    [handleBreakReachedZero, handleFocusReachedZero]
  );

  // Hydrate browser capabilities, preferences & active timer on mount
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setWakeLockSupported(
        typeof navigator !== "undefined" && "wakeLock" in navigator
      );
      setNotificationPermission(
        typeof window !== "undefined" && "Notification" in window
          ? Notification.permission
          : "unsupported"
      );

      let loadedDuration = 25;
      try {
        const rawPrefs = window.localStorage.getItem(prefsKey(userId));
        if (rawPrefs) {
          const prefs = JSON.parse(rawPrefs) as Partial<PersistedPrefs>;
          if (
            typeof prefs.durationMinutes === "number" &&
            prefs.durationMinutes >= 1 &&
            prefs.durationMinutes <= 180
          ) {
            loadedDuration = prefs.durationMinutes;
            setDurationMinutesState(prefs.durationMinutes);
          }
          if (typeof prefs.breakMinutes === "number") {
            setBreakMinutesState(prefs.breakMinutes);
          }
          if (typeof prefs.autoStartBreak === "boolean") {
            setAutoStartBreakState(prefs.autoStartBreak);
          }
          if (typeof prefs.keepScreenAwake === "boolean") {
            setKeepScreenAwakeState(prefs.keepScreenAwake);
          }
          if (typeof prefs.soundMuted === "boolean") {
            setSoundMutedState(prefs.soundMuted);
          }
          if (prefs.selectedCategoryId !== undefined) {
            setSelectedCategoryId(prefs.selectedCategoryId);
          }
          if (prefs.selectedCategoryName !== undefined) {
            setSelectedCategoryName(prefs.selectedCategoryName);
          }
          if (typeof prefs.selectedTaskId === "string") {
            setSelectedTaskIdState(prefs.selectedTaskId);
          }
        }
      } catch {
        // Ignore prefs parse error
      }

      try {
        const rawActive = window.localStorage.getItem(activeKey(userId));
        if (!rawActive) {
          setRemainingMs(loadedDuration * 60 * 1000);
          return;
        }
        const saved = JSON.parse(rawActive) as PersistedActiveState;
        const now = Date.now();

        setActiveDurationMinutes(saved.activeDurationMinutes);
        setActiveBreakMinutes(saved.activeBreakMinutes);
        setActiveCategoryId(saved.activeCategoryId);
        setActiveCategoryName(saved.activeCategoryName);
        setActiveTaskId(saved.activeTaskId);

        if (saved.phase === "running") {
          const left = saved.endAtMs - now;
          if (left > 0) {
            setMode(saved.mode);
            setPhase("running");
            setStartedAtMs(saved.startedAtMs);
            setEndAtMs(saved.endAtMs);
            setRemainingMs(left);
          } else if (saved.mode === "focus") {
            void handleFocusReachedZero(saved, true);
          } else {
            handleBreakReachedZero(true);
          }
        } else {
          setMode(saved.mode);
          setPhase("paused");
          setStartedAtMs(saved.startedAtMs);
          setEndAtMs(null);
          setRemainingMs(saved.pausedRemainingMs);
        }
      } catch {
        setRemainingMs(loadedDuration * 60 * 1000);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, [handleBreakReachedZero, handleFocusReachedZero, userId]);

  // Dedicated Web Worker tick loop (with fallback interval) + visibility catch-up
  useEffect(() => {
    if (phase !== "running") {
      workerRef.current?.postMessage({ type: "STOP" });
      return;
    }

    let fallbackInterval: number | null = null;
    try {
      if (!workerRef.current && typeof Worker !== "undefined") {
        const worker = new Worker("/workers/focus-timer.worker.js");
        worker.onmessage = (event: MessageEvent<{ type?: string; now?: number }>) => {
          if (event.data?.type === "TICK") {
            evaluateTick(event.data.now ?? Date.now());
          }
        };
        workerRef.current = worker;
      }

      if (workerRef.current) {
        workerRef.current.postMessage({ type: "START", intervalMs: 250 });
      } else {
        fallbackInterval = window.setInterval(
          () => evaluateTick(Date.now()),
          250
        );
      }
    } catch {
      fallbackInterval = window.setInterval(
        () => evaluateTick(Date.now()),
        250
      );
    }

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        evaluateTick(Date.now());
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      workerRef.current?.postMessage({ type: "STOP" });
      if (fallbackInterval !== null) {
        window.clearInterval(fallbackInterval);
      }
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [evaluateTick, phase]);

  // Cleanup worker on full unmount
  useEffect(() => {
    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, []);

  // Screen Wake Lock manager
  useEffect(() => {
    let cancelled = false;

    async function releaseWakeLock() {
      const sentinel = wakeLockSentinelRef.current;
      wakeLockSentinelRef.current = null;
      if (sentinel) {
        try {
          await sentinel.release();
        } catch {
          // Already released
        }
      }
      if (!cancelled) {
        setWakeLockActive(false);
      }
    }

    async function acquireWakeLock() {
      if (
        cancelled ||
        phase !== "running" ||
        !keepScreenAwake ||
        typeof navigator === "undefined" ||
        !("wakeLock" in navigator) ||
        document.visibilityState !== "visible"
      ) {
        await releaseWakeLock();
        return;
      }

      if (wakeLockSentinelRef.current && !wakeLockSentinelRef.current.released) {
        setWakeLockActive(true);
        return;
      }

      try {
        const sentinel = await navigator.wakeLock.request("screen");
        if (cancelled) {
          await sentinel.release();
          return;
        }
        wakeLockSentinelRef.current = sentinel;
        setWakeLockActive(true);
        sentinel.addEventListener("release", () => {
          if (!cancelled) {
            setWakeLockActive(false);
          }
        });
      } catch {
        if (!cancelled) {
          setWakeLockActive(false);
        }
      }
    }

    void acquireWakeLock();

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void acquireWakeLock();
      } else {
        void releaseWakeLock();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisibility);
      void releaseWakeLock();
    };
  }, [keepScreenAwake, phase]);

  // Dynamic Document Title + Dynamic Canvas Favicon
  const formattedClock = formatFocusClock(remainingMs);
  useEffect(() => {
    const title = formatFocusTitle({
      mode,
      phase,
      formattedClock,
      categoryName: activeCategoryName,
    });
    document.title = title;

    const favStatus =
      phase === "idle" || mode === "idle"
        ? "idle"
        : phase === "paused"
          ? "paused"
          : mode === "break"
            ? "break"
            : "focus";
    void updateDynamicFavicon(favStatus);
  }, [activeCategoryName, formattedClock, mode, phase]);

  // Actions
  const setDurationMinutes = useCallback(
    (mins: number) => {
      const clamped = Math.max(1, Math.min(180, mins));
      setDurationMinutesState(clamped);
      savePrefsPatch({ durationMinutes: clamped });
      if (stateRef.current.phase === "idle") {
        setRemainingMs(clamped * 60 * 1000);
      }
    },
    [savePrefsPatch]
  );

  const setBreakMinutes = useCallback(
    (mins: number) => {
      const clamped = Math.max(0, Math.min(60, mins));
      setBreakMinutesState(clamped);
      savePrefsPatch({ breakMinutes: clamped });
    },
    [savePrefsPatch]
  );

  const setAutoStartBreak = useCallback(
    (val: boolean) => {
      setAutoStartBreakState(val);
      savePrefsPatch({ autoStartBreak: val });
    },
    [savePrefsPatch]
  );

  const setKeepScreenAwake = useCallback(
    (val: boolean) => {
      setKeepScreenAwakeState(val);
      savePrefsPatch({ keepScreenAwake: val });
    },
    [savePrefsPatch]
  );

  const setSoundMuted = useCallback(
    (val: boolean) => {
      setSoundMutedState(val);
      savePrefsPatch({ soundMuted: val });
    },
    [savePrefsPatch]
  );

  const setSelectedCategory = useCallback(
    (id: string | null, name: string | null) => {
      setSelectedCategoryId(id);
      setSelectedCategoryName(name);
      savePrefsPatch({ selectedCategoryId: id, selectedCategoryName: name });
    },
    [savePrefsPatch]
  );

  const setSelectedTaskId = useCallback(
    (id: string) => {
      setSelectedTaskIdState(id);
      savePrefsPatch({ selectedTaskId: id });
    },
    [savePrefsPatch]
  );

  const startFocus = useCallback(() => {
    stopFocusAlarmSequence();
    setCelebrationMsg(null);
    unlockFocusAudio();

    if (
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "default"
    ) {
      void Notification.requestPermission().then((perm) => {
        setNotificationPermission(perm);
      });
    }

    const now = Date.now();
    const msToRun = durationMinutes * 60 * 1000;
    const targetEnd = now + msToRun;

    setMode("focus");
    setPhase("running");
    setStartedAtMs(now);
    setEndAtMs(targetEnd);
    setRemainingMs(msToRun);
    setActiveDurationMinutes(durationMinutes);
    setActiveBreakMinutes(breakMinutes);
    setActiveCategoryId(selectedCategoryId);
    setActiveCategoryName(selectedCategoryName);
    setActiveTaskId(selectedTaskId || null);

    persistActive({
      mode: "focus",
      phase: "running",
      startedAtMs: now,
      endAtMs: targetEnd,
      pausedRemainingMs: msToRun,
      activeDurationMinutes: durationMinutes,
      activeBreakMinutes: breakMinutes,
      activeCategoryId: selectedCategoryId,
      activeCategoryName: selectedCategoryName,
      activeTaskId: selectedTaskId || null,
    });
  }, [
    breakMinutes,
    durationMinutes,
    persistActive,
    selectedCategoryId,
    selectedCategoryName,
    selectedTaskId,
  ]);

  const pauseTimer = useCallback(() => {
    const s = stateRef.current;
    if (s.phase !== "running" || s.endAtMs === null || s.mode === "idle") {
      return;
    }
    const left = Math.max(0, s.endAtMs - Date.now());
    setRemainingMs(left);
    setEndAtMs(null);
    setPhase("paused");

    persistActive({
      mode: s.mode,
      phase: "paused",
      startedAtMs: s.startedAtMs ?? Date.now(),
      endAtMs: Date.now() + left,
      pausedRemainingMs: left,
      activeDurationMinutes: s.activeDurationMinutes,
      activeBreakMinutes: s.activeBreakMinutes,
      activeCategoryId: s.activeCategoryId,
      activeCategoryName: s.activeCategoryName,
      activeTaskId: s.activeTaskId,
    });
  }, [persistActive]);

  const resumeTimer = useCallback(() => {
    const s = stateRef.current;
    if (s.phase !== "paused" || s.mode === "idle") return;
    unlockFocusAudio();

    const now = Date.now();
    const targetEnd = now + s.remainingMs;
    setEndAtMs(targetEnd);
    setPhase("running");

    persistActive({
      mode: s.mode,
      phase: "running",
      startedAtMs: s.startedAtMs ?? now,
      endAtMs: targetEnd,
      pausedRemainingMs: s.remainingMs,
      activeDurationMinutes: s.activeDurationMinutes,
      activeBreakMinutes: s.activeBreakMinutes,
      activeCategoryId: s.activeCategoryId,
      activeCategoryName: s.activeCategoryName,
      activeTaskId: s.activeTaskId,
    });
  }, [persistActive]);

  const resetTimer = useCallback(() => {
    stopFocusAlarmSequence();
    persistActive(null);
    setMode("idle");
    setPhase("idle");
    setStartedAtMs(null);
    setEndAtMs(null);
    setRemainingMs(stateRef.current.durationMinutes * 60 * 1000);
  }, [persistActive]);

  const completeEarly = useCallback(async () => {
    const s = stateRef.current;
    if (s.mode !== "focus" || completingRef.current) return;

    const totalMs = s.activeDurationMinutes * 60 * 1000;
    const elapsedMs = Math.max(0, totalMs - s.remainingMs);
    if (elapsedMs < 60_000) {
      return;
    }

    completingRef.current = true;
    try {
      const actualMins = Math.max(1, Math.round(elapsedMs / 60_000));
      const now = Date.now();

      persistActive(null);
      setMode("idle");
      setPhase("idle");
      setStartedAtMs(null);
      setEndAtMs(null);
      setRemainingMs(s.durationMinutes * 60 * 1000);

      if (!soundMutedRef.current) {
        playFocusAlarmSequence();
      }

      await persistCompletedFocusToServer({
        categoryId: s.activeCategoryId,
        taskId: s.activeTaskId,
        durationMinutes: actualMins,
        breakMinutes: s.activeBreakMinutes,
        startedAtMs: s.startedAtMs ?? now - elapsedMs,
        endedAtMs: now,
      });
    } finally {
      completingRef.current = false;
    }
  }, [persistActive, persistCompletedFocusToServer]);

  const skipBreak = useCallback(() => {
    if (stateRef.current.mode !== "break") return;
    stopFocusAlarmSequence();
    persistActive(null);
    setMode("idle");
    setPhase("idle");
    setStartedAtMs(null);
    setEndAtMs(null);
    setRemainingMs(stateRef.current.durationMinutes * 60 * 1000);
  }, [persistActive]);

  const dismissCelebration = useCallback(() => {
    stopFocusAlarmSequence();
    setCelebrationMsg(null);
  }, []);

  const totalPhaseMs =
    mode === "break"
      ? Math.max(1, activeBreakMinutes) * 60 * 1000
      : Math.max(1, phase === "idle" ? durationMinutes : activeDurationMinutes) *
        60 *
        1000;

  const elapsedFocusMs =
    mode === "focus" && phase !== "idle"
      ? Math.max(0, activeDurationMinutes * 60 * 1000 - remainingMs)
      : 0;

  const canEarlyComplete = mode === "focus" && elapsedFocusMs >= 60_000;

  const progressRatio =
    phase === "idle"
      ? 0
      : Math.min(1, Math.max(0, 1 - remainingMs / totalPhaseMs));

  const value = useMemo<FocusTimerContextValue>(
    () => ({
      mode,
      phase,
      durationMinutes,
      breakMinutes,
      autoStartBreak,
      keepScreenAwake,
      soundMuted,
      wakeLockSupported,
      wakeLockActive,
      notificationPermission,
      selectedCategoryId,
      selectedCategoryName,
      selectedTaskId,
      activeDurationMinutes,
      activeBreakMinutes,
      activeCategoryName,
      remainingMs,
      elapsedFocusMs,
      progressRatio,
      canEarlyComplete,
      celebrationMsg,
      lastSavedSession,
      recentCompletedSessions,
      setDurationMinutes,
      setBreakMinutes,
      setAutoStartBreak,
      setKeepScreenAwake,
      setSoundMuted,
      setSelectedCategory,
      setSelectedTaskId,
      startFocus,
      pauseTimer,
      resumeTimer,
      resetTimer,
      completeEarly,
      skipBreak,
      dismissCelebration,
    }),
    [
      activeBreakMinutes,
      activeCategoryName,
      activeDurationMinutes,
      autoStartBreak,
      breakMinutes,
      canEarlyComplete,
      celebrationMsg,
      completeEarly,
      dismissCelebration,
      durationMinutes,
      elapsedFocusMs,
      keepScreenAwake,
      lastSavedSession,
      recentCompletedSessions,
      mode,
      notificationPermission,
      pauseTimer,
      phase,
      progressRatio,
      remainingMs,
      resetTimer,
      resumeTimer,
      selectedCategoryId,
      selectedCategoryName,
      selectedTaskId,
      setAutoStartBreak,
      setBreakMinutes,
      setDurationMinutes,
      setKeepScreenAwake,
      setSelectedCategory,
      setSelectedTaskId,
      setSoundMuted,
      skipBreak,
      soundMuted,
      startFocus,
      wakeLockActive,
      wakeLockSupported,
    ]
  );

  return (
    <FocusTimerContext.Provider value={value}>
      {children}
    </FocusTimerContext.Provider>
  );
}

export function useFocusTimer(): FocusTimerContextValue {
  const ctx = useContext(FocusTimerContext);
  if (!ctx) {
    throw new Error("useFocusTimer must be used within FocusTimerProvider");
  }
  return ctx;
}
