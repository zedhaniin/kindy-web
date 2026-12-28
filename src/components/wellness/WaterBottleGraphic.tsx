"use client";

import {
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";

const COLUMNS = 18;
const STEP = 1 / 120;
const SPREAD = 2300;
const RESTORE = 19;
const SURFACE_DAMPING = 2.3;
const LEVEL_STIFFNESS = 92;
const LEVEL_DAMPING = 11.5;
const SLOSH = 2.6;
const STIR = 14;
const MAX_WAVE = 16;
const RIM_OFFSET = 3;
const BUBBLES = 7;
const BUBBLE_RATE = 0.08;
const REST_EPSILON = 0.02;

// Interior SVG dimensions matching bottle body rect x=20..88, y=28..166
const SVG_X0 = 18;
const SVG_W = 72;
const SVG_TOP = 28;
const SVG_BOTTOM = 168;
const SVG_FILL_H = 136;

interface Bubble {
  x: number;
  y: number;
  r: number;
  speed: number;
  phase: number;
  alive: boolean;
}

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function buildWavePath(
  heights: Float64Array,
  levelY: number,
  lift: number
): string {
  let d = "";
  for (let i = 0; i < COLUMNS; i++) {
    const t = i / (COLUMNS - 1);
    const x = SVG_X0 + t * SVG_W;
    const y = clamp(levelY + heights[i] - lift, SVG_TOP - 22, SVG_BOTTOM + 6);
    d += i === 0 ? `M ${x.toFixed(1)} ${y.toFixed(1)}` : ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  d += ` L ${(SVG_X0 + SVG_W).toFixed(1)} ${SVG_BOTTOM + 8} L ${SVG_X0} ${SVG_BOTTOM + 8} Z`;
  return d;
}

interface BottleSim {
  heights: Float64Array;
  speeds: Float64Array;
  level: number;
  levelSpeed: number;
  target: number;
  bubbles: Bubble[];
  spawn: number;
  raf: number;
  last: number;
  carry: number;
  time: number;
  pointerId: number;
  startY: number;
  lastX: number;
  moved: number;
  dragPercent: number;
  visible: boolean;
  reduceMotion: boolean;
}

function createInitialBottleSim(initialLevel: number): BottleSim {
  return {
    heights: new Float64Array(COLUMNS),
    speeds: new Float64Array(COLUMNS),
    level: initialLevel,
    levelSpeed: 0,
    target: initialLevel,
    bubbles: Array.from(
      { length: BUBBLES },
      (): Bubble => ({ x: 0, y: 0, r: 0, speed: 0, phase: 0, alive: false })
    ),
    spawn: 0,
    raf: 0,
    last: 0,
    carry: 0,
    time: 0,
    pointerId: -1,
    startY: 0,
    lastX: 0,
    moved: 0,
    dragPercent: initialLevel,
    visible: true,
    reduceMotion: false,
  };
}

function spawnBottleBubbles(s: BottleSim, dt: number) {
  s.spawn += Math.max(0, s.levelSpeed) * BUBBLE_RATE * dt;
  while (s.spawn >= 1) {
    s.spawn -= 1;
    const free = s.bubbles.find((b) => !b.alive);
    if (!free) {
      s.spawn = 0;
      break;
    }
    free.alive = true;
    free.x = 28 + Math.random() * 52;
    free.y = SVG_BOTTOM - 8;
    free.r = 1.6 + Math.random() * 2;
    free.speed = 46 + Math.random() * 44;
    free.phase = Math.random() * Math.PI * 2;
  }
}

function advanceBottleBubbles(s: BottleSim, dt: number): number {
  const levelY = SVG_BOTTOM - 2 - (clamp(s.level, 0, 100) / 100) * SVG_FILL_H;
  let alive = 0;
  for (const b of s.bubbles) {
    if (!b.alive) continue;
    b.y -= b.speed * dt;
    const col = clamp(
      Math.round(((b.x - SVG_X0) / SVG_W) * (COLUMNS - 1)),
      0,
      COLUMNS - 1
    );
    if (b.y - b.r <= levelY + s.heights[col]) {
      b.alive = false;
      s.speeds[col] += b.r * 5;
    } else {
      alive++;
    }
  }
  return alive;
}

function stepBottleWave(s: BottleSim): number {
  const { heights, speeds } = s;

  const force =
    (s.target - s.level) * LEVEL_STIFFNESS - s.levelSpeed * LEVEL_DAMPING;
  s.levelSpeed += force * STEP;
  s.level += s.levelSpeed * STEP;

  let energy = Math.abs(s.target - s.level) + Math.abs(s.levelSpeed) * 0.1;
  for (let i = 0; i < COLUMNS; i++) {
    const left = heights[i > 0 ? i - 1 : i];
    const right = heights[i < COLUMNS - 1 ? i + 1 : i];
    const accel =
      (left + right - 2 * heights[i]) * SPREAD -
      heights[i] * RESTORE -
      speeds[i] * SURFACE_DAMPING;
    speeds[i] += accel * STEP;
  }
  for (let i = 0; i < COLUMNS; i++) {
    heights[i] = clamp(heights[i] + speeds[i] * STEP, -MAX_WAVE, MAX_WAVE);
    energy = Math.max(
      energy,
      Math.abs(heights[i]),
      Math.abs(speeds[i]) * 0.1
    );
  }
  s.time += STEP;
  return energy;
}

export interface WaterBottleGraphicProps {
  percent: number;
  completed: boolean;
  onAddGlass: () => void;
  /** Optional continuous drag handler (0..100). Enables vertical liquid drag in addition to tap +1. */
  onDragPercent?: (nextPercent: number) => void;
  /** Optional commit handler fired when drag ends or keyboard steps. */
  onCommitPercent?: (nextPercent: number) => void;
  sizeClassName?: string;
}

/**
 * Interactive Kindy water bottle combining our bottle silhouette with
 * KokonutUI/ReactBits 1D shallow-water spring physics, slosh tilt, meniscus rim, and bubbles.
 */
export function WaterBottleGraphic({
  percent,
  completed,
  onAddGlass,
  onDragPercent,
  onCommitPercent,
  sizeClassName,
}: WaterBottleGraphicProps) {
  const uid = useId().replace(/:/g, "");
  const clipId = `bottle-clip-${uid}`;
  const gradId = `bottle-grad-${uid}`;

  const clamped = Math.round(clamp(percent, 0, 100));
  const [dragging, setDragging] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const liquidPathRef = useRef<SVGPathElement>(null);
  const rimPathRef = useRef<SVGPathElement>(null);
  const bubbleRefs = useRef<(SVGCircleElement | null)[]>([]);
  const badgeRef = useRef<HTMLSpanElement>(null);

  const interactiveDrag = Boolean(onDragPercent || onCommitPercent);

  const sim = useRef<BottleSim | null>(null);
  if (sim.current === null) {
    sim.current = createInitialBottleSim(clamped);
  }

  const getSim = useCallback(() => {
    if (!sim.current) {
      sim.current = createInitialBottleSim(clamped);
    }
    return sim.current;
  }, [clamped]);

  const draw = useCallback(() => {
    const s = sim.current;
    if (!s) return;
    const levelY = SVG_BOTTOM - 2 - (clamp(s.level, 0, 100) / 100) * SVG_FILL_H;

    if (liquidPathRef.current) {
      liquidPathRef.current.setAttribute(
        "d",
        buildWavePath(s.heights, levelY, 0)
      );
    }
    if (rimPathRef.current) {
      rimPathRef.current.setAttribute(
        "d",
        buildWavePath(s.heights, levelY, s.level > 0.5 ? RIM_OFFSET : 0)
      );
    }

    s.bubbles.forEach((b, i) => {
      const node = bubbleRefs.current[i];
      if (!node) return;
      if (!b.alive) {
        node.setAttribute("opacity", "0");
        return;
      }
      const sway = Math.sin(s.time * 6.5 + b.phase) * 2.2;
      node.setAttribute("cx", (b.x + sway).toFixed(1));
      node.setAttribute("cy", b.y.toFixed(1));
      node.setAttribute("r", b.r.toFixed(1));
      node.setAttribute("opacity", "0.52");
    });

    if (badgeRef.current) {
      badgeRef.current.textContent = `${Math.round(clamp(s.level, 0, 100))}%`;
    }
  }, []);

  const disturb = useCallback((clientX: number, strength: number, radius = 2) => {
    const rect = rootRef.current?.getBoundingClientRect();
    const s = sim.current;
    if (!rect || rect.width <= 0 || !s) return;
    const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
    const center = Math.round(ratio * (COLUMNS - 1));
    for (let i = center - radius; i <= center + radius; i++) {
      if (i >= 0 && i < COLUMNS) {
        const weight = 1 - Math.abs(i - center) / (radius + 1);
        s.speeds[i] += strength * weight;
      }
    }
  }, []);

  const tickRef = useRef<(now: number) => void>(() => {});

  const wake = useCallback(() => {
    const s = sim.current;
    if (s && !s.raf && s.visible) {
      s.raf = requestAnimationFrame((t) => tickRef.current(t));
    }
  }, []);

  useEffect(() => {
    tickRef.current = (now: number) => {
      const s = sim.current;
      if (!s) return;
      s.raf = 0;
      const elapsed = s.last ? Math.min((now - s.last) / 1000, 0.05) : STEP;
      s.last = now;
      s.carry += elapsed;

      let energy = s.carry >= STEP ? 0 : Number.POSITIVE_INFINITY;
      while (s.carry >= STEP) {
        energy = Math.max(energy, stepBottleWave(s));
        s.carry -= STEP;
      }

      spawnBottleBubbles(s, elapsed);
      const aliveBubbles = advanceBottleBubbles(s, elapsed);
      draw();

      const busy =
        s.pointerId >= 0 || aliveBubbles > 0 || energy > REST_EPSILON;
      if (busy && s.visible) {
        s.raf = requestAnimationFrame((t) => tickRef.current(t));
      } else {
        s.last = 0;
        if (!busy) {
          s.level = s.target;
          s.levelSpeed = 0;
          s.heights.fill(0);
          s.speeds.fill(0);
          draw();
        }
      }
    };
  }, [draw]);

  useEffect(() => {
    const s = getSim();
    if (s.pointerId >= 0) return;
    const prev = s.target;
    s.target = clamped;

    if (s.reduceMotion) {
      s.level = clamped;
      s.levelSpeed = 0;
      draw();
      return;
    }

    if (prev !== clamped) {
      const rect = rootRef.current?.getBoundingClientRect();
      if (rect) {
        disturb(rect.left + rect.width * 0.5, clamped > prev ? 95 : -75, 4);
      }
      wake();
    } else {
      draw();
    }
  }, [clamped, disturb, draw, getSim, wake]);

  useEffect(() => {
    const s = getSim();
    const root = rootRef.current;
    if (!root) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    s.reduceMotion = motionQuery.matches;
    const onMotion = () => {
      s.reduceMotion = motionQuery.matches;
    };
    motionQuery.addEventListener("change", onMotion);

    let onScreen = true;
    const pause = () => {
      if (!s.visible && s.raf) {
        cancelAnimationFrame(s.raf);
        s.raf = 0;
        s.last = 0;
      } else if (s.visible) {
        wake();
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      s.visible = onScreen && !document.hidden;
      pause();
    });
    observer.observe(root);

    const onVisibility = () => {
      s.visible = onScreen && !document.hidden;
      pause();
    };
    document.addEventListener("visibilitychange", onVisibility);

    draw();

    return () => {
      motionQuery.removeEventListener("change", onMotion);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      if (s.raf) {
        cancelAnimationFrame(s.raf);
        s.raf = 0;
      }
    };
  }, [draw, getSim, wake]);

  function percentAt(clientY: number): number {
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect || rect.height <= 0) return clamped;
    // Map interior bottle area cleanly (roughly top 16% to bottom 88%)
    const top = rect.top + rect.height * 0.16;
    const height = rect.height * 0.72;
    return Math.round(clamp((1 - (clientY - top) / height) * 100, 0, 100));
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    const s = getSim();
    s.pointerId = event.pointerId;
    s.startY = event.clientY;
    s.lastX = event.clientX;
    s.moved = 0;
    s.dragPercent = s.target;
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
    disturb(event.clientX, 105, 3);
    wake();
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const s = getSim();
    const dx = s.lastX ? event.clientX - s.lastX : 0;
    s.lastX = event.clientX;

    if (s.pointerId === event.pointerId) {
      s.moved += Math.abs(dx) + Math.abs(event.clientY - s.startY) * 0.25;
      // Slosh liquid columns proportionally to sideways pull
      for (let i = 0; i < COLUMNS; i++) {
        s.speeds[i] += ((i / (COLUMNS - 1)) * 2 - 1) * dx * SLOSH;
      }

      if (interactiveDrag && s.moved >= 6) {
        const nextPct = percentAt(event.clientY);
        s.dragPercent = nextPct;
        s.target = nextPct;
        onDragPercent?.(nextPct);
      }
      wake();
      return;
    }

    if (event.pointerType === "mouse" && dx !== 0) {
      disturb(event.clientX, Math.abs(dx) * STIR * 0.4, 2);
      wake();
    }
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    const s = getSim();
    if (s.pointerId !== event.pointerId) return;
    const wasTap = s.moved < 8;
    s.pointerId = -1;
    setDragging(false);

    if (wasTap) {
      onAddGlass();
      disturb(event.clientX, 130, 4);
    } else if (interactiveDrag) {
      onCommitPercent?.(s.dragPercent);
    }
    wake();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onAddGlass();
      return;
    }
    if (!interactiveDrag) return;

    const delta =
      event.key === "ArrowUp" || event.key === "ArrowRight"
        ? 12.5
        : event.key === "ArrowDown" || event.key === "ArrowLeft"
          ? -12.5
          : 0;
    if (!delta) return;

    event.preventDefault();
    const nextPct = Math.round(clamp(clamped + delta, 0, 100));
    getSim().target = nextPct;
    onDragPercent?.(nextPct);
    onCommitPercent?.(nextPct);
    wake();
  }

  const initialLevelY = SVG_BOTTOM - 2 - (clamped / 100) * SVG_FILL_H;
  const flatD = buildWavePath(new Float64Array(COLUMNS), initialLevelY, 0);
  const flatRimD = buildWavePath(
    new Float64Array(COLUMNS),
    initialLevelY,
    clamped > 0 ? RIM_OFFSET : 0
  );

  return (
    <div
      ref={rootRef}
      role="slider"
      tabIndex={0}
      aria-label={`Botol air (${clamped}% terisi). Klik untuk tambah 1 gelas${interactiveDrag ? " atau geser ke atas/bawah" : ""}`}
      aria-orientation="vertical"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      title={
        interactiveDrag
          ? "Klik untuk +1 gelas atau tarik naik-turun"
          : "Klik botol untuk +1 gelas air"
      }
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onLostPointerCapture={handlePointerUp}
      onKeyDown={handleKeyDown}
      className={cn(
        "group relative flex shrink-0 touch-none select-none flex-col items-center rounded-3xl p-2 transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-[var(--brand-primary)]",
        interactiveDrag
          ? dragging
            ? "cursor-grabbing"
            : "cursor-ns-resize"
          : "cursor-pointer active:scale-[0.97]"
      )}
    >
      <svg
        width="108"
        height="176"
        viewBox="0 0 108 176"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={cn("drop-shadow-xs", sizeClassName)}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x="20" y="28" width="68" height="138" rx="20" />
          </clipPath>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor={completed ? "#49C580" : "#56B7EA"}
            />
            <stop
              offset="100%"
              stopColor={completed ? "#18864D" : "#006BA0"}
            />
          </linearGradient>
        </defs>

        {/* Bottle Cap & Neck */}
        <rect
          x="36"
          y="4"
          width="36"
          height="14"
          rx="5"
          fill="#0F2033"
          className="dark:fill-[#64B8E8]"
        />
        <rect
          x="32"
          y="18"
          width="44"
          height="8"
          rx="4"
          fill="var(--bg-sunken)"
          stroke="var(--border-ui)"
          strokeWidth="1.5"
        />

        {/* Bottle Interior Background */}
        <rect
          x="20"
          y="28"
          width="68"
          height="138"
          rx="20"
          fill="var(--bg-base)"
        />

        {/* Slosh & Spring Wave Simulation clipped inside Bottle Silhouette */}
        <g clipPath={`url(#${clipId})`}>
          {/* Lighter Meniscus Band riding above the surface */}
          <path
            ref={rimPathRef}
            d={flatRimD}
            fill={completed ? "#7CE0A6" : "#9AD9FA"}
            opacity="0.72"
          />

          {/* Main Liquid Body */}
          <path ref={liquidPathRef} d={flatD} fill={`url(#${gradId})`} />

          {/* Dynamic Rising Bubbles */}
          {Array.from({ length: BUBBLES }, (_, idx) => (
            <circle
              key={`bottle-bubble-${idx}`}
              ref={(el) => {
                bubbleRefs.current[idx] = el;
              }}
              cx="50"
              cy="140"
              r="2"
              fill="#FDFEFF"
              opacity="0"
            />
          ))}
        </g>

        {/* Glass Measurement Lines */}
        <line
          x1="72"
          y1="62"
          x2="82"
          y2="62"
          stroke="var(--border-ui)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <line
          x1="68"
          y1="97"
          x2="82"
          y2="97"
          stroke="var(--border-ui)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <line
          x1="72"
          y1="132"
          x2="82"
          y2="132"
          stroke="var(--border-ui)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Glass Reflection Highlight */}
        <path
          d="M 29 44 L 29 144"
          stroke="#FDFEFF"
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.48"
        />

        {/* Crisp Bottle Outer Frame */}
        <rect
          x="20"
          y="28"
          width="68"
          height="138"
          rx="20"
          stroke="var(--border-ui)"
          strokeWidth="2"
        />
      </svg>

      <span
        ref={badgeRef}
        className="mt-1 rounded-full border border-[var(--border-soft)] bg-bg-base px-2.5 py-0.5 font-mono text-[11px] font-bold tabular-nums text-text-primary"
      >
        {clamped}%
      </span>
    </div>
  );
}
