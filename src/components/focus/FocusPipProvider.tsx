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
import { CheckCircle2, FastForward, Pause, Play, X } from "lucide-react";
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

  // Inner Neo-Bento card
  ctx.fillStyle = surface;
  ctx.beginPath();
  ctx.roundRect(14, 14, w - 28, h - 28, 22);
  ctx.fill();

  // Status pill
  ctx.fillStyle = accent;
  ctx.font = "600 13px sans-serif";
  ctx.textAlign = "center";
  const statusText =
    params.phase === "idle"
      ? "SIAP FOKUS"
      : params.phase === "paused"
        ? `DIJEDA · ${params.label.toUpperCase()}`
        : params.mode === "break"
          ? "ISTIRAHAT LEMBUT"
          : params.label.toUpperCase();
  ctx.fillText(statusText, w / 2, 48);

  // Clock text
  ctx.fillStyle = fg;
  ctx.font = "700 54px monospace";
  ctx.fillText(params.clock, w / 2, 112);

  // Progress bar
  const barX = 40;
  const barY = 136;
  const barW = w - 80;
  const barH = 8;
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
  ctx.font = "500 11px sans-serif";
  ctx.fillText("Kindy Focus Mini-Player", w / 2, 158);
}

export function FocusPipProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const {
    mode,
    phase,
    remainingMs,
    progressRatio,
    activeCategoryName,
    canEarlyComplete,
    startFocus,
    pauseTimer,
    resumeTimer,
    completeEarly,
    skipBreak,
  } = useFocusTimer();

  const [pipSupported, setPipSupported] = useState(false);
  const [pipMode, setPipMode] = useState<"none" | "document" | "video">("none");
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
        typeof document !== "undefined" && Boolean(document.pictureInPictureEnabled);
      setPipSupported(hasDocPip || hasVideoPip);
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
      void document.exitPictureInPicture().catch(() => {});
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setPipMode("none");
  }, []);

  // Keep canvas fallback synced whenever timer updates
  const clockText = formatFocusClock(remainingMs);
  const labelText =
    mode === "break" ? "Istirahat" : activeCategoryName || "Fokus Tenang";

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

  // Cleanup on unmount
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
        const pipWin = await docPip.requestWindow({
          width: 310,
          height: 210,
        });

        // Copy styles & dark/light class cleanly
        if (document.documentElement.classList.contains("dark")) {
          pipWin.document.documentElement.classList.add("dark");
        }
        pipWin.document.title = "Kindy Focus Mini-Player";

        const styleLinks = document.querySelectorAll(
          'link[rel="stylesheet"], style'
        );
        styleLinks.forEach((node) => {
          pipWin.document.head.appendChild(node.cloneNode(true));
        });

        pipWin.document.body.className =
          "bg-bg-base text-text-primary m-0 p-3 flex min-h-screen items-center justify-center";

        const rootEl = pipWin.document.createElement("div");
        rootEl.className = "w-full";
        pipWin.document.body.appendChild(rootEl);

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
  }, [clockText, closePip, labelText, mode, phase, pipMode, progressRatio]);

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

  return (
    <FocusPipContext.Provider value={value}>
      {children}

      {/* Hidden Canvas + Video host for non-Chromium PiP fallback */}
      <div className="pointer-events-none fixed -left-[9999px] -top-[9999px] h-0 w-0 overflow-hidden opacity-0">
        <canvas ref={canvasRef} width={320} height={180} />
        <video ref={videoRef} playsInline muted width={320} height={180} />
      </div>

      {/* Document PiP React Portal */}
      {pipMode === "document" &&
        pipPortalRoot &&
        createPortal(
          <div className="bento-card w-full space-y-3 rounded-2xl border border-[var(--border-ui)] bg-bg-surface p-4 text-center">
            <div className="flex items-center justify-between gap-2">
              <span
                className={
                  mode === "break"
                    ? "rounded-full bg-[var(--mood-calm-bg)] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[var(--mood-calm-fg)]"
                    : "rounded-full bg-[var(--brand-pastel)] px-2.5 py-0.5 font-mono text-[10px] font-bold text-text-primary"
                }
              >
                {phase === "paused"
                  ? "DIJEDA"
                  : mode === "break"
                    ? "ISTIRAHAT"
                    : labelText}
              </span>
              <button
                type="button"
                onClick={closePip}
                aria-label="Tutup jendela mini"
                className="cursor-pointer rounded-lg p-1 text-text-secondary hover:text-text-primary"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="font-mono text-4xl font-bold tracking-tight tabular-nums text-text-primary">
              {clockText}
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg-sunken">
              <div
                style={{ width: `${Math.round(progressRatio * 100)}%` }}
                className={
                  mode === "break"
                    ? "h-full rounded-full bg-[var(--semantic-income)] transition-[width]"
                    : "h-full rounded-full bg-[var(--brand-primary)] transition-[width]"
                }
              />
            </div>

            <div className="flex items-center justify-center gap-2 pt-1">
              {phase === "running" ? (
                <button
                  type="button"
                  onClick={pauseTimer}
                  className="bento-interactive inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-text-primary"
                >
                  <Pause className="h-3.5 w-3.5" />
                  <span>Jeda</span>
                </button>
              ) : phase === "paused" ? (
                <button
                  type="button"
                  onClick={resumeTimer}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-ui)] bg-[var(--brand-primary)] px-3.5 py-1.5 text-xs font-semibold text-[var(--brand-on-primary)]"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Lanjut</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startFocus}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-ui)] bg-[var(--brand-primary)] px-3.5 py-1.5 text-xs font-semibold text-[var(--brand-on-primary)]"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Mulai</span>
                </button>
              )}

              {mode === "break" && (
                <button
                  type="button"
                  onClick={skipBreak}
                  className="bento-interactive inline-flex cursor-pointer items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold text-text-secondary"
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
            </div>
          </div>,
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
