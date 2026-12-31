"use client";

import {
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";

export interface KindySpendingCategory {
  id: string;
  name: string;
  amount: number;
  color: string;
}

const SIZE = 200;
const C = SIZE / 2;
const R = 74;
const STROKE = 20;
const GAP = 2.6;
const RATE = 11;
const DAMPING = 0.78;
const PROJECT = 0.2;
const TAP_SLOP = 5;

function wrap(deg: number) {
  return ((((deg + 180) % 360) + 360) % 360) - 180;
}

function polar(deg: number, r = R) {
  const rad = (deg * Math.PI) / 180;
  return [C + r * Math.sin(rad), C - r * Math.cos(rad)] as const;
}

function arcPath(from: number, to: number) {
  const [x0, y0] = polar(from);
  const [x1, y1] = polar(to);
  const large = to - from > 180 ? 1 : 0;
  return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${R} ${R} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}

function sliceAt(spans: { from: number; to: number }[], deg: number) {
  const a = ((deg % 360) + 360) % 360;
  const idx = spans.findIndex((s) => a >= s.from && a < s.to);
  return idx === -1 ? 0 : idx;
}

function springStep(
  state: { a: number; v: number },
  target: number,
  dt: number
) {
  const slices = Math.ceil(dt / (1 / 240));
  const h = dt / slices;
  for (let i = 0; i < slices; i++) {
    const accel =
      -RATE * RATE * (state.a - target) - 2 * DAMPING * RATE * state.v;
    state.v += accel * h;
    state.a += state.v * h;
  }
  return Math.abs(state.a - target) < 0.05 && Math.abs(state.v) < 2;
}

function formatIdr(amount: number, compact?: boolean): string {
  if (compact && amount >= 1_000_000) {
    return `Rp ${(amount / 1_000_000).toFixed(1)}jt`;
  }
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}

/**
 * Interactive damped-spring spending / pocket ring adapted from KokonutUI Spending Ring.
 * Users can drag/spin the ring directly, tap any legend item, or use Arrow keys.
 */
export function SpendingRingCard({
  title = "Distribusi Dompet",
  subtitle = "Putar cincin atau klik kategori untuk lihat porsinya.",
  categories,
  hideAmounts = false,
  darkCard = false,
  compact = false,
  variant = "bold",
  className,
}: {
  title?: string;
  subtitle?: string;
  categories: KindySpendingCategory[];
  hideAmounts?: boolean;
  darkCard?: boolean;
  compact?: boolean;
  variant?: "bold" | "soft";
  className?: string;
}) {
  const isSoft = variant === "soft";
  const safeCategories = useMemo(
    () =>
      categories.filter((c) => c.amount > 0).length > 0
        ? categories.filter((c) => c.amount > 0)
        : [{ id: "empty", name: "Belum ada data", amount: 1, color: "#64B8E8" }],
    [categories]
  );

  const hasData = categories.some((c) => c.amount > 0);
  const total = safeCategories.reduce((sum, c) => sum + c.amount, 0);

  const spans = useMemo(() => {
    return safeCategories.reduce<{ from: number; to: number; mid: number }[]>(
      (acc, c) => {
        const from = acc.length ? acc[acc.length - 1].to : 0;
        const sweep = total
          ? (c.amount / total) * 360
          : 360 / safeCategories.length;
        acc.push({ from, to: from + sweep, mid: from + sweep / 2 });
        return acc;
      },
      []
    );
  }, [safeCategories, total]);

  const [selected, setSelected] = useState(0);
  const [dragging, setDragging] = useState(false);

  const safeSelected = Math.min(selected, Math.max(0, safeCategories.length - 1));
  const ringRef = useRef<SVGGElement>(null);
  const selectedRef = useRef(safeSelected);

  const sim = useRef({
    a: -(spans[0]?.mid ?? 0),
    v: 0,
    target: -(spans[0]?.mid ?? 0),
    raf: 0,
    last: 0,
    coast: false,
    drag: null as null | {
      id: number;
      angle: number;
      time: number;
      moved: number;
      x: number;
      y: number;
    },
  });

  const paint = useCallback(() => {
    ringRef.current?.setAttribute(
      "transform",
      `rotate(${sim.current.a.toFixed(3)} ${C} ${C})`
    );
  }, []);

  const track = useCallback(() => {
    const idx = sliceAt(spans, -sim.current.a);
    if (idx !== selectedRef.current) {
      selectedRef.current = idx;
      setSelected(idx);
    }
  }, [spans]);

  const tickRef = useRef<(now: number) => void>(() => {});

  useEffect(() => {
    tickRef.current = (now: number) => {
      const s = sim.current;
      s.raf = 0;
      if (s.drag) return;
      const dt = s.last ? Math.min((now - s.last) / 1000, 1 / 30) : 1 / 60;
      s.last = now;
      const state = { a: s.a, v: s.v };
      const settled = springStep(state, s.target, dt);
      s.a = settled ? s.target : state.a;
      s.v = settled ? 0 : state.v;
      paint();
      if (s.coast) track();
      if (settled) {
        s.last = 0;
        s.coast = false;
      } else {
        s.raf = requestAnimationFrame((t) => tickRef.current(t));
      }
    };
  }, [paint, track]);

  const turnTo = useCallback(
    (index: number, rest = sim.current.a, coast = false) => {
      const s = sim.current;
      const safeIdx = Math.min(index, Math.max(0, spans.length - 1));
      const goal = -(spans[safeIdx]?.mid ?? 0);
      s.target = rest + wrap(goal - rest);
      s.coast = coast;
      if (!coast) {
        selectedRef.current = safeIdx;
        setSelected(safeIdx);
      }
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        s.a = s.target;
        s.v = 0;
        s.coast = false;
        paint();
        if (coast) track();
        return;
      }
      if (!s.raf) {
        s.last = 0;
        s.raf = requestAnimationFrame((t) => tickRef.current(t));
      }
    },
    [paint, spans, track]
  );

  useEffect(() => {
    const s = sim.current;
    if (s.drag) return;
    const goal = -(spans[safeSelected]?.mid ?? 0);
    s.target = s.a + wrap(goal - s.a);
    if (!s.raf) {
      s.last = 0;
      s.raf = requestAnimationFrame((t) => tickRef.current(t));
    }
  }, [spans, safeSelected]);

  useEffect(() => {
    paint();
    const s = sim.current;
    return () => {
      if (s.raf) cancelAnimationFrame(s.raf);
    };
  }, [paint]);

  function pointerAngle(el: HTMLElement, x: number, y: number) {
    const rect = el.getBoundingClientRect();
    return (
      (Math.atan2(x - (rect.left + rect.width / 2), -(y - (rect.top + rect.height / 2))) *
        180) /
      Math.PI
    );
  }

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || safeCategories.length <= 1) return;
    const s = sim.current;
    if (s.raf) {
      cancelAnimationFrame(s.raf);
      s.raf = 0;
    }
    s.v = 0;
    s.drag = {
      id: e.pointerId,
      angle: pointerAngle(e.currentTarget, e.clientX, e.clientY),
      time: performance.now(),
      moved: 0,
      x: e.clientX,
      y: e.clientY,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    const s = sim.current;
    if (!s.drag || s.drag.id !== e.pointerId) return;
    const nextAngle = pointerAngle(e.currentTarget, e.clientX, e.clientY);
    const delta = wrap(nextAngle - s.drag.angle);
    const now = performance.now();
    const dt = Math.max((now - s.drag.time) / 1000, 1 / 240);
    s.v = s.v * 0.4 + (delta / dt) * 0.6;
    s.a += delta;
    s.drag.angle = nextAngle;
    s.drag.time = now;
    s.drag.moved += Math.hypot(e.clientX - s.drag.x, e.clientY - s.drag.y);
    s.drag.x = e.clientX;
    s.drag.y = e.clientY;
    paint();
    track();
  }

  function handlePointerRelease(e: PointerEvent<HTMLDivElement>) {
    const s = sim.current;
    if (!s.drag || s.drag.id !== e.pointerId) return;
    const { moved, x, y } = s.drag;
    s.drag = null;
    setDragging(false);

    if (moved < TAP_SLOP) {
      const clickedAngle = pointerAngle(e.currentTarget, x, y) - s.a;
      turnTo(sliceAt(spans, clickedAngle));
      return;
    }
    const projected = s.a + s.v * PROJECT;
    turnTo(sliceAt(spans, -projected), projected, true);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (safeCategories.length <= 1) return;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      turnTo((safeSelected + 1) % safeCategories.length);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      turnTo((safeSelected - 1 + safeCategories.length) % safeCategories.length);
    }
  }

  const current = safeCategories[safeSelected] ?? safeCategories[0];
  const share = hasData && total > 0 ? Math.round((current.amount / total) * 100) : 0;

  return (
    <div
      className={cn(
        "flex flex-col gap-3",
        compact
          ? ""
          : darkCard
            ? isSoft
              ? "rounded-[28px] border-2 border-[#1E3A54] border-b-[4px] border-b-[#07131F] bg-[#0F2033] p-5 text-[#F8FAFC]"
              : "rounded-[28px] border-2 border-[#0F2033] bg-[#0F2033] p-5 text-[#F8FAFC] shadow-[0_6px_0_#006BA0]"
            : isSoft
              ? "duo-card rounded-[28px] p-5 text-[#0F2033]"
              : "rounded-[28px] border-2 border-[#0F2033] bg-[#F8FAFC] p-5 shadow-[0_5px_0_#0F2033]",
        className
      )}
    >
      {!compact && (
        <div>
          <h2
            className={cn(
              "font-[family-name:var(--font-fredoka)] text-base font-bold",
              darkCard ? "text-[#F8FAFC]" : "text-[#0F2033]"
            )}
          >
            {title}
          </h2>
          <p
            className={cn(
              "text-xs",
              darkCard ? "text-[#C6E8F8]/85" : "text-[#3C5269]"
            )}
          >
            {subtitle}
          </p>
        </div>
      )}

      <div
        className={cn(
          "flex items-center gap-4",
          compact ? "flex-row" : "flex-col sm:flex-row sm:gap-6"
        )}
      >
        {/* Interactive Spinning Ring */}
        <div
          role="slider"
          tabIndex={0}
          aria-label={title}
          aria-valuemin={1}
          aria-valuemax={safeCategories.length}
          aria-valuenow={safeSelected + 1}
          aria-valuetext={
            hasData
              ? `${current.name}, ${hideAmounts ? "nominal disamarkan" : formatIdr(current.amount)} (${share}%)`
              : "Belum ada transaksi"
          }
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerRelease}
          onPointerCancel={handlePointerRelease}
          onLostPointerCapture={handlePointerRelease}
          onKeyDown={handleKeyDown}
          className={cn(
            "relative aspect-square shrink-0 touch-none select-none rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#006BA0]",
            compact ? "w-[138px]" : "w-[152px]",
            safeCategories.length > 1
              ? dragging
                ? "cursor-grabbing"
                : "cursor-grab"
              : "cursor-default"
          )}
        >
          <svg
            aria-hidden="true"
            className="size-full"
            viewBox={`0 0 ${SIZE} ${SIZE}`}
          >
            {/* Base track circle so empty or thin gaps sit on a soft blue rail */}
            <circle
              cx={C}
              cy={C}
              r={R}
              fill="none"
              stroke={darkCard ? "#1B3249" : "#E4EFF8"}
              strokeWidth={STROKE}
            />
            <g ref={ringRef}>
              {spans.map((span, idx) => {
                const cat = safeCategories[idx];
                const active = idx === safeSelected;
                const width = span.to - span.from;
                if (width <= 0) return null;
                if (width >= 359.5) {
                  return (
                    <circle
                      key={cat.id}
                      cx={C}
                      cy={C}
                      r={R}
                      fill="none"
                      stroke={cat.color}
                      strokeWidth={active ? STROKE + 4 : STROKE}
                      className="transition-[stroke-width,opacity] duration-200"
                    />
                  );
                }
                const gap = safeCategories.length > 1 ? Math.min(GAP, width * 0.55) : 0;
                return (
                  <path
                    key={cat.id}
                    d={arcPath(span.from + gap / 2, span.to - gap / 2)}
                    fill="none"
                    stroke={cat.color}
                    strokeWidth={active ? STROKE + 4 : STROKE}
                    className={cn(
                      "transition-[stroke-width,opacity] duration-200",
                      !active && "opacity-45"
                    )}
                  />
                );
              })}
            </g>

            {/* Top Selection Pointer */}
            <path
              d={`M${C - 5} 3 L${C + 5} 3 L${C} 10 Z`}
              className={darkCard ? "fill-[#FEE88C]" : "fill-[#006BA0]"}
            />
          </svg>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-3 text-center">
            <span
              className={cn(
                "max-w-full truncate text-[10px] font-bold",
                darkCard ? "text-[#C6E8F8]" : "text-text-secondary"
              )}
            >
              {hasData ? current.name : "Kosong"}
            </span>
            <span
              className={cn(
                "mt-0.5 font-mono font-bold tabular-nums leading-tight",
                compact ? "text-xs" : "text-sm",
                darkCard ? "text-[#F8FAFC]" : "text-text-primary"
              )}
            >
              {!hasData
                ? "Rp 0"
                : hideAmounts
                  ? "Rp ••••"
                  : formatIdr(current.amount, compact)}
            </span>
            {hasData && (
              <span
                className={cn(
                  "mt-0.5 font-mono text-[10px] font-semibold tabular-nums",
                  darkCard ? "text-[#FEE88C]" : "text-text-secondary"
                )}
              >
                {share}%
              </span>
            )}
          </div>
        </div>

        {/* Clickable Category List */}
        <ul className="min-w-0 flex-1 space-y-1.5">
          {safeCategories.slice(0, 5).map((cat, idx) => {
            const active = idx === safeSelected;
            return (
              <li key={cat.id}>
                <button
                  type="button"
                  onClick={() => turnTo(idx)}
                  aria-pressed={active}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between gap-2 rounded-full border-[1.5px] px-3 py-1.5 text-left text-[11px] transition-colors",
                    darkCard
                      ? active
                        ? "border-[#FEE88C] bg-[#17293B] text-[#F8FAFC]"
                        : "border-[#6E97B8]/35 bg-[#17293B]/65 text-[#C6E8F8] hover:border-[#6E97B8] hover:bg-[#17293B]"
                      : active
                        ? "border-[#52B3EC] bg-[#E4F5FE] text-[#004E75]"
                        : "border-[#DCE6F0] bg-[#FCFEFF] text-[#3C5269] hover:border-[#7EBCE0] hover:text-[#0F2033]"
                  )}
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: cat.color }}
                      className="h-2 w-2 shrink-0 rounded-full"
                    />
                    <span className="truncate font-semibold">{cat.name}</span>
                  </span>
                  <span className="shrink-0 font-mono font-bold tabular-nums">
                    {!hasData
                      ? "Rp 0"
                      : hideAmounts
                        ? "••••"
                        : formatIdr(cat.amount, true)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
