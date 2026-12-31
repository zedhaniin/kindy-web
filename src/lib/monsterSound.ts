import type { MonsterActionId } from "./monsterRigEngine";

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtor) return null;
    try {
      audioCtx = new AudioCtor();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {
      // Ignore autoplay restrictions
    });
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  opts: {
    freqStart: number;
    freqEnd?: number;
    startOffset?: number;
    duration: number;
    gainPeak: number;
    type?: OscillatorType;
  }
) {
  const now = ctx.currentTime + (opts.startOffset ?? 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = opts.type ?? "sine";
  osc.frequency.setValueAtTime(opts.freqStart, now);
  if (opts.freqEnd !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(40, opts.freqEnd),
      now + opts.duration
    );
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(
    opts.gainPeak,
    now + Math.min(0.02, opts.duration * 0.25)
  );
  gain.gain.exponentialRampToValueAtTime(0.0001, now + opts.duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + opts.duration + 0.02);
}

/**
 * Synthesizes soft, calming tactile chimes for tap and feeding interactions.
 * Zero external audio assets needed.
 */
export function playMonsterCue(
  action: MonsterActionId,
  enabled: boolean
): void {
  if (!enabled || action === "idle") return;
  const ctx = getAudioContext();
  if (!ctx) return;

  if (action === "tap_hop") {
    playTone(ctx, {
      freqStart: 320,
      freqEnd: 590,
      duration: 0.16,
      gainPeak: 0.08,
      type: "sine",
    });
    playTone(ctx, {
      freqStart: 660,
      freqEnd: 784,
      startOffset: 0.11,
      duration: 0.18,
      gainPeak: 0.055,
      type: "triangle",
    });
  } else if (action === "tap_wave") {
    playTone(ctx, {
      freqStart: 440,
      freqEnd: 466,
      duration: 0.14,
      gainPeak: 0.06,
      type: "sine",
    });
    playTone(ctx, {
      freqStart: 587,
      freqEnd: 659,
      startOffset: 0.12,
      duration: 0.22,
      gainPeak: 0.065,
      type: "sine",
    });
  } else if (action === "tap_giggle") {
    playTone(ctx, {
      freqStart: 520,
      freqEnd: 620,
      duration: 0.09,
      gainPeak: 0.055,
      type: "sine",
    });
    playTone(ctx, {
      freqStart: 600,
      freqEnd: 720,
      startOffset: 0.09,
      duration: 0.09,
      gainPeak: 0.055,
      type: "sine",
    });
    playTone(ctx, {
      freqStart: 680,
      freqEnd: 820,
      startOffset: 0.18,
      duration: 0.12,
      gainPeak: 0.05,
      type: "triangle",
    });
  } else if (action === "eat_biscuit") {
    playTone(ctx, {
      freqStart: 280,
      freqEnd: 170,
      startOffset: 0.45,
      duration: 0.06,
      gainPeak: 0.05,
      type: "triangle",
    });
    playTone(ctx, {
      freqStart: 310,
      freqEnd: 190,
      startOffset: 0.78,
      duration: 0.06,
      gainPeak: 0.05,
      type: "triangle",
    });
    playTone(ctx, {
      freqStart: 295,
      freqEnd: 185,
      startOffset: 1.12,
      duration: 0.06,
      gainPeak: 0.045,
      type: "triangle",
    });
    playTone(ctx, {
      freqStart: 587,
      freqEnd: 880,
      startOffset: 2.1,
      duration: 0.22,
      gainPeak: 0.055,
      type: "sine",
    });
  } else if (action === "eat_biscuit_cozy") {
    playTone(ctx, {
      freqStart: 260,
      freqEnd: 330,
      startOffset: 0.35,
      duration: 0.14,
      gainPeak: 0.05,
      type: "sine",
    });
    playTone(ctx, {
      freqStart: 330,
      freqEnd: 392,
      startOffset: 0.9,
      duration: 0.18,
      gainPeak: 0.045,
      type: "sine",
    });
    playTone(ctx, {
      freqStart: 523,
      freqEnd: 523,
      startOffset: 1.65,
      duration: 0.35,
      gainPeak: 0.045,
      type: "sine",
    });
  } else if (action === "drink_milk") {
    playTone(ctx, {
      freqStart: 340,
      freqEnd: 460,
      startOffset: 0.58,
      duration: 0.22,
      gainPeak: 0.045,
      type: "sine",
    });
    playTone(ctx, {
      freqStart: 370,
      freqEnd: 510,
      startOffset: 1.48,
      duration: 0.22,
      gainPeak: 0.045,
      type: "sine",
    });
    playTone(ctx, {
      freqStart: 523,
      freqEnd: 659,
      startOffset: 2.2,
      duration: 0.34,
      gainPeak: 0.05,
      type: "sine",
    });
  }
}

export function playEquipCue(isEquipping: boolean, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  if (isEquipping) {
    playTone(ctx, {
      freqStart: 480,
      freqEnd: 640,
      duration: 0.11,
      gainPeak: 0.05,
      type: "sine",
    });
    playTone(ctx, {
      freqStart: 720,
      freqEnd: 784,
      startOffset: 0.07,
      duration: 0.12,
      gainPeak: 0.04,
      type: "triangle",
    });
  } else {
    playTone(ctx, {
      freqStart: 460,
      freqEnd: 330,
      duration: 0.1,
      gainPeak: 0.04,
      type: "sine",
    });
  }
}
