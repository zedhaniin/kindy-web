"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  FastForward,
  GripVertical,
  Maximize2,
  Minimize2,
  Pause,
  PictureInPicture2,
  Play,
  Timer,
  X,
} from "lucide-react";
import { useFocusPip } from "@/components/focus/FocusPipProvider";
import { useFocusTimer } from "@/components/focus/FocusTimerProvider";
import { formatFocusClock } from "@/lib/focus-shared";
import { cn } from "@/lib/utils";

const PILL_POS_KEY = "kindy_focus_pill_offset_v1";
const PILL_COMPACT_KEY = "kindy_focus_pill_compact_v1";

interface OffsetPoint {
  x: number;
  y: number;
}

export function FocusFloatingPill() {
  const pathname = usePathname();
  const {
    mode,
    phase,
    remainingMs,
    progressRatio,
    activeCategoryName,
    celebrationMsg,
    pauseTimer,
    resumeTimer,
    skipBreak,
    dismissCelebration,
  } = useFocusTimer();
  const { pipSupported, isPipOpen, togglePip } = useFocusPip();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const [offset, setOffset] = useState<OffsetPoint>({ x: 0, y: 0 });
  const [compact, setCompact] = useState(false);
  const [dragging, setDragging] = useState(false);

  const dragMetaRef = useRef<{
    active: boolean;
    pointerId: number;
    startClientX: number;
    startClientY: number;
    originX: number;
    originY: number;
    baseLeft: number;
    baseTop: number;
    width: number;
    height: number;
    moved: boolean;
  } | null>(null);
  const suppressNextClickRef = useRef(false);

  const clampOffsetToViewport = useCallback(
    (
      nextX: number,
      nextY: number,
      baseLeft: number,
      baseTop: number,
      width: number,
      height: number
    ): OffsetPoint => {
      if (typeof window === "undefined") return { x: nextX, y: nextY };
      const pad = 8;
      const minLeft = pad;
      const maxLeft = Math.max(pad, window.innerWidth - width - pad);
      const minTop = pad;
      const maxTop = Math.max(pad, window.innerHeight - height - pad);

      const desiredLeft = baseLeft + nextX;
      const desiredTop = baseTop + nextY;

      const clampedLeft = Math.min(maxLeft, Math.max(minLeft, desiredLeft));
      const clampedTop = Math.min(maxTop, Math.max(minTop, desiredTop));

      return {
        x: Math.round(clampedLeft - baseLeft),
        y: Math.round(clampedTop - baseTop),
      };
    },
    []
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(PILL_POS_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<OffsetPoint>;
          if (typeof parsed.x === "number" && typeof parsed.y === "number") {
            setOffset({ x: parsed.x, y: parsed.y });
          }
        }
        const savedCompact = window.localStorage.getItem(PILL_COMPACT_KEY);
        if (savedCompact === "1") {
          setCompact(true);
        }
      } catch {
        // Ignore storage errors
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      setOffset((prev) => {
        const baseLeft = rect.left - prev.x;
        const baseTop = rect.top - prev.y;
        const clamped = clampOffsetToViewport(
          prev.x,
          prev.y,
          baseLeft,
          baseTop,
          rect.width,
          rect.height
        );
        if (clamped.x === prev.x && clamped.y === prev.y) return prev;
        return clamped;
      });
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [clampOffsetToViewport]);

  function saveOffset(pt: OffsetPoint) {
    try {
      window.localStorage.setItem(PILL_POS_KEY, JSON.stringify(pt));
    } catch {
      // Ignore storage errors
    }
  }

  function handleToggleCompact() {
    setCompact((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(PILL_COMPACT_KEY, next ? "1" : "0");
      } catch {
        // Ignore
      }
      return next;
    });
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const el = containerRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    dragMetaRef.current = {
      active: true,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      originX: offset.x,
      originY: offset.y,
      baseLeft: rect.left - offset.x,
      baseTop: rect.top - offset.y,
      width: rect.width,
      height: rect.height,
      moved: false,
    };
  }

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const meta = dragMetaRef.current;
      if (!meta || !meta.active || e.pointerId !== meta.pointerId) return;

      const dx = e.clientX - meta.startClientX;
      const dy = e.clientY - meta.startClientY;

      if (!meta.moved && Math.hypot(dx, dy) < 5) {
        return;
      }

      if (!meta.moved) {
        meta.moved = true;
        setDragging(true);
      }

      const clamped = clampOffsetToViewport(
        meta.originX + dx,
        meta.originY + dy,
        meta.baseLeft,
        meta.baseTop,
        meta.width,
        meta.height
      );
      setOffset(clamped);
    };

    const handlePointerUp = (e: PointerEvent) => {
      const meta = dragMetaRef.current;
      if (!meta || !meta.active || e.pointerId !== meta.pointerId) return;

      if (meta.moved) {
        suppressNextClickRef.current = true;
        window.setTimeout(() => {
          suppressNextClickRef.current = false;
        }, 80);

        const dx = e.clientX - meta.startClientX;
        const dy = e.clientY - meta.startClientY;
        const finalPt = clampOffsetToViewport(
          meta.originX + dx,
          meta.originY + dy,
          meta.baseLeft,
          meta.baseTop,
          meta.width,
          meta.height
        );
        setOffset(finalPt);
        saveOffset(finalPt);
      }

      dragMetaRef.current = null;
      setDragging(false);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, [clampOffsetToViewport]);

  function handleClickCapture(e: React.MouseEvent) {
    if (suppressNextClickRef.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  }

  function handleResetPosition() {
    const zero = { x: 0, y: 0 };
    setOffset(zero);
    saveOffset(zero);
  }

  const onFocusPage = pathname.startsWith("/focus");
  const isActive = mode !== "idle" && phase !== "idle";

  const isBreak = mode === "break";
  const pct = Math.round(progressRatio * 100);

  return (
    <>
      {/* Fixed completion celebration toast on non-focus routes (not dragged with timer pill) */}
      {!onFocusPage && celebrationMsg && (
        <div
          aria-live="polite"
          className="fixed right-3 top-4 z-30 max-w-xs sm:right-6"
        >
          <div className="bento-card flex items-start gap-2.5 rounded-2xl border border-[var(--border-ui)] bg-[var(--mood-happy-bg)] px-3.5 py-2.5 text-xs font-semibold text-[var(--mood-happy-fg)] shadow-md">
            <span className="leading-relaxed">“{celebrationMsg}”</span>
            <button
              type="button"
              onClick={dismissCelebration}
              aria-label="Tutup pesan fokus"
              className="shrink-0 cursor-pointer rounded-md p-0.5 hover:bg-bg-base/40"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Draggable Floating Mini Pill */}
      {isActive && (
        <div
          ref={containerRef}
          aria-live="polite"
          onPointerDown={handlePointerDown}
          onClickCapture={handleClickCapture}
          style={{
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
          }}
          className={cn(
            "fixed bottom-24 right-3 z-30 max-w-[calc(100vw-1.5rem)] touch-none select-none lg:bottom-6 lg:right-6",
            dragging && "cursor-grabbing"
          )}
        >
          {compact ? (
            /* Ultra-Compact Mini Version */
            <div
              className={cn(
                "bento-card relative flex items-center gap-1.5 overflow-hidden rounded-full border border-[var(--border-ui)] bg-bg-surface py-1.5 pl-2 pr-1.5 shadow-md",
                dragging
                  ? "cursor-grabbing ring-2 ring-[var(--brand-primary)]/40"
                  : "cursor-grab"
              )}
            >
              <span
                onDoubleClick={handleResetPosition}
                title="Geser · Klik 2x reset posisi"
                aria-hidden="true"
                className="inline-flex h-6 w-3.5 shrink-0 items-center justify-center text-text-secondary/75"
              >
                <GripVertical className="h-3 w-3" />
              </span>

              <Link
                href="/focus"
                draggable={false}
                onClick={(e) => {
                  if (onFocusPage) {
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }
                }}
                className="flex items-center gap-1.5 pr-1"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-2 w-2 shrink-0 rounded-full",
                    phase === "paused"
                      ? "bg-text-secondary"
                      : isBreak
                        ? "bg-[var(--semantic-income)]"
                        : "bg-[var(--brand-primary)]"
                  )}
                />
                <span className="font-mono text-xs font-bold tabular-nums text-text-primary">
                  {formatFocusClock(remainingMs)}
                </span>
              </Link>

              <button
                type="button"
                onClick={phase === "running" ? pauseTimer : resumeTimer}
                aria-label={
                  phase === "running" ? "Jeda fokus" : "Lanjutkan fokus"
                }
                className="bento-interactive inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-text-primary"
              >
                {phase === "running" ? (
                  <Pause className="h-3 w-3" />
                ) : (
                  <Play className="h-3 w-3" />
                )}
              </button>

              <button
                type="button"
                onClick={handleToggleCompact}
                aria-label="Perbesar mini pill"
                title="Tampilkan kontrol lengkap"
                className="bento-interactive inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-text-secondary hover:text-text-primary"
              >
                <Maximize2 className="h-3 w-3" />
              </button>

              <div className="pointer-events-none absolute inset-x-3 bottom-0 h-0.5 bg-bg-sunken">
                <div
                  style={{ width: `${pct}%` }}
                  className={cn(
                    "h-full transition-[width]",
                    isBreak
                      ? "bg-[var(--semantic-income)]"
                      : "bg-[var(--brand-primary)]"
                  )}
                />
              </div>
            </div>
          ) : (
            /* Expanded Mini Pill */
            <div
              className={cn(
                "bento-card relative flex items-center gap-2 overflow-hidden rounded-2xl border border-[var(--border-ui)] bg-bg-surface px-2.5 py-2 shadow-md",
                dragging
                  ? "cursor-grabbing ring-2 ring-[var(--brand-primary)]/40"
                  : "cursor-grab"
              )}
            >
              <span
                onDoubleClick={handleResetPosition}
                title="Geser untuk pindah posisi · Klik 2x untuk reset posisi"
                aria-hidden="true"
                className="inline-flex h-7 w-4 shrink-0 items-center justify-center text-text-secondary/75"
              >
                <GripVertical className="h-3.5 w-3.5" />
              </span>

              <Link
                href="/focus"
                draggable={false}
                onClick={(e) => {
                  if (onFocusPage) {
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }
                }}
                className="flex items-center gap-2 pr-1 text-left"
              >
                <span
                  className={cn(
                    "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border border-[var(--border-soft)]",
                    isBreak
                      ? "bg-[var(--mood-calm-bg)] text-[var(--mood-calm-fg)]"
                      : "bg-[var(--brand-pastel)] text-text-primary"
                  )}
                >
                  <Timer className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-sm font-bold leading-none tabular-nums text-text-primary">
                    {formatFocusClock(remainingMs)}
                  </p>
                  <p className="mt-0.5 max-w-[115px] truncate text-[10px] font-semibold text-text-secondary">
                    {phase === "paused"
                      ? "Dijeda"
                      : isBreak
                        ? "Istirahat"
                        : activeCategoryName || "Fokus"}
                  </p>
                </div>
              </Link>

              <button
                type="button"
                onClick={phase === "running" ? pauseTimer : resumeTimer}
                aria-label={
                  phase === "running" ? "Jeda fokus" : "Lanjutkan fokus"
                }
                className="bento-interactive inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-text-primary"
              >
                {phase === "running" ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
              </button>

              {isBreak && (
                <button
                  type="button"
                  onClick={skipBreak}
                  aria-label="Lewati istirahat"
                  title="Lewati istirahat"
                  className="bento-interactive inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-text-secondary hover:text-text-primary"
                >
                  <FastForward className="h-3.5 w-3.5" />
                </button>
              )}

              {pipSupported && (
                <button
                  type="button"
                  onClick={() => void togglePip()}
                  aria-label={
                    isPipOpen ? "Tutup Mini-Player" : "Buka Mini-Player"
                  }
                  title={
                    isPipOpen
                      ? "Tutup Mini-Player"
                      : "Buka Mini-Player (PiP)"
                  }
                  className={cn(
                    "bento-interactive inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl",
                    isPipOpen
                      ? "border-[var(--brand-primary)] bg-[var(--brand-pastel)] text-text-primary"
                      : "text-text-secondary hover:text-text-primary"
                  )}
                >
                  <PictureInPicture2 className="h-3.5 w-3.5" />
                </button>
              )}

              <button
                type="button"
                onClick={handleToggleCompact}
                aria-label="Perkecil mini pill"
                title="Minimize pill"
                className="bento-interactive inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-text-secondary hover:text-text-primary"
              >
                <Minimize2 className="h-3.5 w-3.5" />
              </button>

              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-bg-sunken">
                <div
                  style={{ width: `${pct}%` }}
                  className={cn(
                    "h-full transition-[width]",
                    isBreak
                      ? "bg-[var(--semantic-income)]"
                      : "bg-[var(--brand-primary)]"
                  )}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
