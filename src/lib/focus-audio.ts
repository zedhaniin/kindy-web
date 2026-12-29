let sharedAudioCtx: AudioContext | null = null;
const activeAlarmTimers: number[] = [];

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedAudioCtx || sharedAudioCtx.state === "closed") {
    sharedAudioCtx = new Ctor();
  }
  return sharedAudioCtx;
}

export function unlockFocusAudio(): void {
  try {
    const ctx = getAudioContext();
    if (ctx && ctx.state === "suspended") {
      void ctx.resume();
    }
  } catch {
    // Ignore autoplay unlock errors
  }
}

function playNotes(
  notes: Array<{ freq: number; delaySec: number; durationSec: number }>,
  peakGain = 0.14
): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      void ctx.resume();
    }

    const baseTime = ctx.currentTime + 0.02;
    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(note.freq, baseTime + note.delaySec);

      const tStart = baseTime + note.delaySec;
      const tEnd = tStart + note.durationSec;

      gain.gain.setValueAtTime(0.0001, tStart);
      gain.gain.exponentialRampToValueAtTime(peakGain, tStart + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, tEnd);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(tStart);
      osc.stop(tEnd + 0.02);
    }
  } catch {
    // Ignore Web Audio failures cleanly
  }
}

export function playFocusCompleteChime(): void {
  // Warm C major ascending chime (C5 -> E5 -> G5 -> C6)
  playNotes(
    [
      { freq: 523.25, delaySec: 0, durationSec: 0.45 },
      { freq: 659.25, delaySec: 0.13, durationSec: 0.48 },
      { freq: 783.99, delaySec: 0.26, durationSec: 0.55 },
      { freq: 1046.5, delaySec: 0.4, durationSec: 0.85 },
    ],
    0.16
  );
}

export function stopFocusAlarmSequence(): void {
  if (typeof window === "undefined") return;
  while (activeAlarmTimers.length > 0) {
    const id = activeAlarmTimers.pop();
    if (id !== undefined) {
      window.clearTimeout(id);
    }
  }
}

/**
 * Plays a gentle 3-round chime spaced out so users locked into another window
 * don't miss session completion, without feeling jarring.
 */
export function playFocusAlarmSequence(): void {
  stopFocusAlarmSequence();
  playFocusCompleteChime();
  if (typeof window === "undefined") return;
  activeAlarmTimers.push(
    window.setTimeout(() => playFocusCompleteChime(), 1900),
    window.setTimeout(() => playFocusCompleteChime(), 3800)
  );
}

export function playBreakCompleteChime(): void {
  // Gentle 3-note chime (G5 -> E5 -> A5) to transition softly out of break
  playNotes(
    [
      { freq: 783.99, delaySec: 0, durationSec: 0.42 },
      { freq: 659.25, delaySec: 0.16, durationSec: 0.45 },
      { freq: 880.0, delaySec: 0.34, durationSec: 0.72 },
    ],
    0.14
  );
}
