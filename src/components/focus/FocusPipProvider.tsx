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
import { createPortal } from "react-dom";
import {
  CheckCircle2,
  FastForward,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Timer,
} from "lucide-react";
import { useFocusTimer } from "@/components/focus/FocusTimerProvider";
import { formatFocusClock } from "@/lib/focus-shared";

interface DocumentPictureInPictureApi {
  requestWindow: (options?: {
    width?: number;
    height?: number;
  }) => Promise<Window>;
}

interface FocusPipContextValue {
  pipSupported: boolean;
  pipMode: "none" | "document" | "video";
  isPipOpen: boolean;
  togglePip: () => Promise<void>;
  closePip: () => void;
}

const PIP_COMPACT_KEY = "kindy_focus_pip_compact_v1";
const FocusPipContext = createContext<FocusPipContextValue | null>(null);

function drawPipCanvas(
  canvas: HTMLCanvasElement,
  params: {
    clock: string;
    label: string;
    mode: "idle" | "focus" | "break";
    phase: "idle" | "running" | "paused";
    progressRatio: number;
    isDark: boolean;
  }
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;

  const bg = params.isDark ? "#121E2B" : "#F4F6F8";
  const surface = params.isDark ? "#1C2E40" : "#FDFEFF";
  const fg = params.isDark ? "#F0F5F9" : "#1D2832";
  const muted = params.isDark ? "#9FB3C7" : "#4E5F71";
  const accent =
    params.mode === "break"
      ? params.isDark
        ? "#5AD48D"
        : "#18864D"
      : params.isDark
        ? "#64B8E8"
        : "#006BA0";

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = surface;
  ctx.beginPath();
  ctx.roundRect(10, 10, w - 20, h - 20, 18);
  ctx.fill();

  ctx.fillStyle = accent;
  ctx.font = "600 12px sans-serif";
  ctx.textAlign = "center";
  const statusText =
    params.phase === "idle"
      ? "SIAP FOKUS"
      : params.phase === "paused"
        ? `DIJEDA · ${params.label.toUpperCase()}`
        : params.mode === "break"
          ? "ISTIRAHAT LEMBUT"
          : params.label.toUpperCase();
  ctx.fillText(statusText, w / 2, 38);

  ctx.fillStyle = fg;
  ctx.font = "700 46px monospace";
  ctx.fillText(params.clock, w / 2, 92);

  const barX = 28;
  const barY = 110;
  const barW = w - 56;
  const barH = 7;
  ctx.fillStyle = params.isDark ? "#25394D" : "#E1E7ED";
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 4);
  ctx.fill();

  const fillW = Math.max(4, Math.round(barW * params.progressRatio));
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.roundRect(barX, barY, fillW, barH, 4);
  ctx.fill();

  ctx.fillStyle = muted;
  ctx.font = "500 10px sans-serif";
  ctx.fillText("Kindy Focus", w / 2, 132);
}

export function FocusPipProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const {
    mode,
    phase,
    durationMinutes,
    activeDurationMinutes,
    activeBreakMinutes,
    remainingMs,
    progressRatio,
    activeCategoryName,
    canEarlyComplete,
    startFocus,
    pauseTimer,
    resumeTimer,
    resetTimer,
    completeEarly,
    skipBreak,
  } = useFocusTimer();

  const [pipSupported, setPipSupported] = useState(false);
  const [pipMode, setPipMode] = useState<"none" | "document" | "video">("none");
  const [pipCompact, setPipCompact] = useState(false);
  const [pipPortalRoot, setPipPortalRoot] = useState<HTMLElement | null>(null);

  const docPipWinRef = useRef<Window | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const hasDocPip =
        typeof window !== "undefined" && "documentPictureInPicture" in window;
      const hasVideoPip =
        typeof document !== "undefined" &&
        Boolean(document.pictureInPictureEnabled);
      setPipSupported(hasDocPip || hasVideoPip);

      try {
        const savedCompact = window.localStorage.getItem(PIP_COMPACT_KEY);
        if (savedCompact === "1") {
          setPipCompact(true);
        }
      } catch {
        // Ignore storage error
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const closePip = useCallback(() => {
    if (docPipWinRef.current) {
      try {
        docPipWinRef.current.close();
      } catch {
        // Ignore
      }
      docPipWinRef.current = null;
      setPipPortalRoot(null);
    }

    if (typeof document !== "undefined" && document.pictureInPictureElement) {
      void document.exitPictureInPicture().catch(() => { });
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setPipMode("none");
  }, []);

  const handleTogglePipCompact = useCallback(() => {
    setPipCompact((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(PIP_COMPACT_KEY, next ? "1" : "0");
      } catch {
        // Ignore
      }
      const win = docPipWinRef.current;
      if (win && !win.closed) {
        try {
          if (next) {
            win.resizeTo(272, 84);
          } else {
            win.resizeTo(296, 174);
          }
        } catch {
          // Some browsers restrict programmatic resize
        }
      }
      return next;
    });
  }, []);

  // Keep canvas fallback synced whenever timer updates
  const clockText = formatFocusClock(remainingMs);
  const labelText =
    mode === "break" ? "Istirahat" : activeCategoryName || "Fokus Tenang";
  const targetMins =
    mode === "break"
      ? activeBreakMinutes
      : phase === "idle"
        ? durationMinutes
        : activeDurationMinutes;

  useEffect(() => {
    if (pipMode !== "video" || !canvasRef.current) return;
    const isDark = document.documentElement.classList.contains("dark");
    drawPipCanvas(canvasRef.current, {
      clock: clockText,
      label: labelText,
      mode,
      phase,
      progressRatio,
      isDark,
    });
  }, [clockText, labelText, mode, phase, pipMode, progressRatio]);

  useEffect(() => {
    return () => {
      closePip();
    };
  }, [closePip]);

  const togglePip = useCallback(async () => {
    if (pipMode !== "none") {
      closePip();
      return;
    }

    // 1. Prefer Document Picture-in-Picture (Chromium Desktop)
    const docPip = (
      window as unknown as {
        documentPictureInPicture?: DocumentPictureInPictureApi;
      }
    ).documentPictureInPicture;

    if (docPip) {
      try {
        const initWidth = pipCompact ? 272 : 296;
        const initHeight = pipCompact ? 84 : 174;
        const pipWin = await docPip.requestWindow({
          width: initWidth,
          height: initHeight,
        });

        // Copy full html classes (light/dark + Next/Google font variables!)
        pipWin.document.documentElement.className =
          document.documentElement.className;
        pipWin.document.title = "Kindy Focus";

        const styleNodes = document.querySelectorAll(
          'link[rel="stylesheet"], style'
        );
        styleNodes.forEach((node) => {
          pipWin.document.head.appendChild(node.cloneNode(true));
        });

        pipWin.document.body.className =
          "bg-bg-surface text-text-primary m-0 p-0 h-screen w-screen overflow-hidden antialiased select-none";

        const rootEl = pipWin.document.createElement("div");
        rootEl.className = "h-full w-full";
        pipWin.document.body.appendChild(rootEl);

        // Auto-adapt layout if user drags window height manually
        pipWin.addEventListener("resize", () => {
          if (pipWin.innerHeight < 120) {
            setPipCompact(true);
          } else if (pipWin.innerHeight > 145) {
            setPipCompact(false);
          }
        });

        docPipWinRef.current = pipWin;
        setPipPortalRoot(rootEl);
        setPipMode("document");

        pipWin.addEventListener("pagehide", () => {
          docPipWinRef.current = null;
          setPipPortalRoot(null);
          setPipMode("none");
        });
        return;
      } catch {
        // Fall through to canvas video fallback
      }
    }

    // 2. Canvas + hidden <video> PiP Fallback (Firefox / Safari)
    if (
      typeof document !== "undefined" &&
      document.pictureInPictureEnabled &&
      canvasRef.current &&
      videoRef.current
    ) {
      try {
        const isDark = document.documentElement.classList.contains("dark");
        drawPipCanvas(canvasRef.current, {
          clock: clockText,
          label: labelText,
          mode,
          phase,
          progressRatio,
          isDark,
        });

        const stream = canvasRef.current.captureStream(2);
        streamRef.current = stream;
        const video = videoRef.current;
        video.srcObject = stream;
        video.muted = true;
        await video.play();
        await video.requestPictureInPicture();
        setPipMode("video");

        const onLeave = () => {
          if (streamRef.current) {
            streamRef.current.getTracks().forEach((t) => t.stop());
            streamRef.current = null;
          }
          setPipMode("none");
          video.removeEventListener("leavepictureinpicture", onLeave);
        };
        video.addEventListener("leavepictureinpicture", onLeave);
      } catch {
        closePip();
      }
    }
  }, [
    clockText,
    closePip,
    labelText,
    mode,
    phase,
    pipCompact,
    pipMode,
    progressRatio,
  ]);

  const value = useMemo<FocusPipContextValue>(
    () => ({
      pipSupported,
      pipMode,
      isPipOpen: pipMode !== "none",
      togglePip,
      closePip,
    }),
    [closePip, pipMode, pipSupported, togglePip]
  );

  const isBreak = mode === "break";
  const pct = Math.round(progressRatio * 100);

  return (
    <FocusPipContext.Provider value={value}>
      {children}

      {/* Hidden Canvas + Video host for non-Chromium PiP fallback */}
      <div className="pointer-events-none fixed -left-[9999px] -top-[9999px] h-0 w-0 overflow-hidden opacity-0">
        <canvas ref={canvasRef} width={300} height={150} />
        <video ref={videoRef} playsInline muted width={300} height={150} />
      </div>

      {/* Document PiP React Portal */}
      {pipMode === "document" &&
        pipPortalRoot &&
        createPortal(
          pipCompact ? (
            /* Full-bleed Mini Mode matching in-app Floating Pill */
            <div className="relative flex h-full w-full items-center justify-between gap-2 bg-bg-surface px-3.5 py-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className={
                    isBreak
                      ? "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[var(--border-ui)] bg-[var(--mood-calm-bg)] text-[var(--mood-calm-fg)]"
                      : "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[var(--border-ui)] bg-[var(--brand-pastel)] text-text-primary"
                  }
                >
                  <Timer className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="font-mono text-lg font-bold leading-none tracking-tight tabular-nums text-text-primary">
                    {clockText}
                  </div>
                  <p className="mt-1 truncate text-[11px] font-medium leading-none text-text-secondary">
                    {phase === "paused"
                      ? "Dijeda"
                      : isBreak
                        ? "Istirahat"
                        : labelText}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {phase === "running" ? (
                  <button
                    type="button"
                    onClick={pauseTimer}
                    aria-label="Jeda timer"
                    className="bento-interactive inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-2xl text-text-primary"
                  >
                    <Pause className="h-4 w-4" />
                  </button>
                ) : phase === "paused" ? (
                  <button
                    type="button"
                    onClick={resumeTimer}
                    aria-label="Lanjutkan timer"
                    className="bento-interactive inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-2xl text-text-primary"
                  >
                    <Play className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={startFocus}
                    aria-label="Mulai fokus"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-2xl border border-[var(--border-ui)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                  >
                    <Play className="h-4 w-4" />
                  </button>
                )}

                {mode === "break" && (
                  <button
                    type="button"
                    onClick={skipBreak}
                    aria-label="Lewati istirahat"
                    title="Lewati istirahat"
                    className="bento-interactive inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-2xl text-text-secondary hover:text-text-primary"
                  >
                    <FastForward className="h-4 w-4" />
                  </button>
                )}

                {mode === "focus" && canEarlyComplete && (
                  <button
                    type="button"
                    onClick={() => void completeEarly()}
                    aria-label="Selesai lebih awal"
                    title="Selesai lebih awal"
                    className="bento-interactive inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-2xl bg-[var(--mood-calm-bg)] text-[var(--mood-calm-fg)]"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleTogglePipCompact}
                  aria-label="Perbesar tampilan PiP"
                  title="Tampilan Standar"
                  className="bento-interactive inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-2xl text-text-secondary hover:text-text-primary"
                >
                  <Maximize2 className="h-4 w-4" />
                </button>
              </div>

              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-bg-sunken">
                <div
                  style={{ width: `${pct}%` }}
                  className={
                    isBreak
                      ? "h-full bg-[var(--semantic-income)] transition-[width]"
                      : "h-full bg-[var(--brand-primary)] transition-[width]"
                  }
                />
              </div>
            </div>
          ) : (
            /* Full-bleed Standard Mode */
            <div className="flex h-full w-full flex-col justify-between bg-bg-surface p-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-1.5">
                  <span
                    className={
                      isBreak
                        ? "inline-flex items-center gap-1.5 rounded-full border-2 border-[var(--border-ui)] bg-[var(--mood-calm-bg)] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[var(--mood-calm-fg)]"
                        : "inline-flex items-center gap-1.5 rounded-full border-2 border-[var(--border-ui)] bg-[var(--brand-pastel)] px-2.5 py-0.5 font-mono text-[10px] font-bold text-text-primary"
                    }
                  >
                    <Timer className="h-3 w-3" />
                    <span className="truncate">
                      {phase === "paused"
                        ? `Dijeda · ${labelText}`
                        : isBreak
                          ? "Istirahat"
                          : labelText}
                    </span>
                  </span>
                  <span className="font-mono text-[10px] text-text-secondary tabular-nums">
                    {targetMins}m
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleTogglePipCompact}
                  aria-label="Perkecil tampilan PiP"
                  title="Minimize ke versi kecil"
                  className="bento-interactive inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-xl text-text-secondary hover:text-text-primary"
                >
                  <Minimize2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="text-center">
                <div className="font-mono text-4xl font-bold leading-none tracking-tight tabular-nums text-text-primary">
                  {clockText}
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-bg-sunken">
                  <div
                    style={{ width: `${pct}%` }}
                    className={
                      isBreak
                        ? "h-full rounded-full bg-[var(--semantic-income)] transition-[width]"
                        : "h-full rounded-full bg-[var(--brand-primary)] transition-[width]"
                    }
                  />
                </div>
              </div>

              <div className="flex items-center justify-center gap-1.5">
                {phase === "running" ? (
                  <button
                    type="button"
                    onClick={pauseTimer}
                    className="bento-interactive inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-semibold text-text-primary"
                  >
                    <Pause className="h-3.5 w-3.5" />
                    <span>Jeda</span>
                  </button>
                ) : phase === "paused" ? (
                  <button
                    type="button"
                    onClick={resumeTimer}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[var(--border-ui)] bg-[var(--brand-primary)] py-1.5 text-xs font-semibold text-[var(--brand-on-primary)]"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>Lanjut</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={startFocus}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[var(--border-ui)] bg-[var(--brand-primary)] py-1.5 text-xs font-semibold text-[var(--brand-on-primary)]"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>Mulai Fokus</span>
                  </button>
                )}

                {mode === "break" && (
                  <button
                    type="button"
                    onClick={skipBreak}
                    className="bento-interactive inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[var(--mood-calm-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--mood-calm-fg)]"
                  >
                    <FastForward className="h-3.5 w-3.5" />
                    <span>Lewati</span>
                  </button>
                )}

                {mode === "focus" && canEarlyComplete && (
                  <button
                    type="button"
                    onClick={() => void completeEarly()}
                    className="bento-interactive inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[var(--mood-calm-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--mood-calm-fg)]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Selesai</span>
                  </button>
                )}

                {mode === "focus" && phase !== "idle" && (
                  <button
                    type="button"
                    onClick={resetTimer}
                    aria-label="Batal atau reset"
                    title="Batal / Reset"
                    className="bento-interactive inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-text-secondary"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ),
          pipPortalRoot
        )}
    </FocusPipContext.Provider>
  );
}

export function useFocusPip(): FocusPipContextValue {
  const ctx = useContext(FocusPipContext);
  if (!ctx) {
    throw new Error("useFocusPip must be used within FocusPipProvider");
  }
  return ctx;
}
