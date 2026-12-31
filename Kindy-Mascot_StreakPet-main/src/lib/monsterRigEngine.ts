export type MonsterActionId =
  | 'idle'
  | 'tap_hop'
  | 'tap_wave'
  | 'tap_giggle'
  | 'eat_biscuit'
  | 'eat_mochi'
  | 'drink_milk';

export type TapActionId = 'tap_hop' | 'tap_wave' | 'tap_giggle';
export type FeedActionId = 'eat_biscuit' | 'eat_mochi' | 'drink_milk';

export type EyeMode = 'normal' | 'happy' | 'dreamy' | 'wink';
export type MouthMode = 'wavy' | 'open_happy' | 'chew' | 'sip';
export type PropMode = 'none' | 'biscuit' | 'mochi' | 'milk';

export interface MonsterActionMeta {
  id: MonsterActionId;
  category: 'idle' | 'tap' | 'food' | 'drink';
  categoryLabel: string;
  label: string;
  shortLabel: string;
  caption: string;
  durationSec: number;
  auraColor: string;
  accentBg: string;
  accentBorder: string;
}

export const TAP_ACTIONS: TapActionId[] = ['tap_hop', 'tap_wave', 'tap_giggle'];
export const FEED_ACTIONS: FeedActionId[] = ['eat_biscuit', 'eat_mochi', 'drink_milk'];

export const MONSTER_ACTIONS: Record<MonsterActionId, MonsterActionMeta> = {
  idle: {
    id: 'idle',
    category: 'idle',
    categoryLabel: 'Idle',
    label: 'Napas Tenang',
    shortLabel: 'Idle',
    caption: 'Bernapas pelan, berkedip alami, dan mengikuti arah pandang dengan lembut.',
    durationSec: 0,
    auraColor: '#C6E8F8',
    accentBg: '#E6F4FC',
    accentBorder: '#B9DFF5',
  },
  tap_hop: {
    id: 'tap_hop',
    category: 'tap',
    categoryLabel: 'Sentuhan 1',
    label: 'Loncat Kenyal',
    shortLabel: 'Loncat',
    caption: 'Menekuk pelan lalu melompat ceria dengan kilau bintang kuning sebelum mendarat empuk.',
    durationSec: 1.55,
    auraColor: '#FEE88C',
    accentBg: '#FEF7D6',
    accentBorder: '#F2DC78',
  },
  tap_wave: {
    id: 'tap_wave',
    category: 'tap',
    categoryLabel: 'Sentuhan 2',
    label: 'Sapa Ramah',
    shortLabel: 'Sapa',
    caption: 'Miring manja sambil melambaikan tangan dua kali dan mengedipkan satu mata hangat.',
    durationSec: 1.85,
    auraColor: '#C6E8F8',
    accentBg: '#E3F3FC',
    accentBorder: '#AEDAF3',
  },
  tap_giggle: {
    id: 'tap_giggle',
    category: 'tap',
    categoryLabel: 'Sentuhan 3',
    label: 'Geli Tertawa',
    shortLabel: 'Tertawa',
    caption: 'Goyang perut kanan-kiri penuh tawa dengan pipi merona hangat dan kepakan tangan mungil.',
    durationSec: 1.75,
    auraColor: '#FEE88C',
    accentBg: '#FEF6D4',
    accentBorder: '#F2DC78',
  },
  eat_biscuit: {
    id: 'eat_biscuit',
    category: 'food',
    categoryLabel: 'Makanan 1',
    label: 'Cookies Cokelat',
    shortLabel: 'Cookies',
    caption: 'Mengunyah renyah cookies cokelat panggang dengan pipi menggembung dan remah kecil.',
    durationSec: 2.85,
    auraColor: '#FEE88C',
    accentBg: '#FEF6D4',
    accentBorder: '#F1D972',
  },
  eat_mochi: {
    id: 'eat_mochi',
    category: 'food',
    categoryLabel: 'Makanan 2',
    label: 'Mochi Mint',
    shortLabel: 'Mochi',
    caption: 'Memeluk mochi sage-mint empuk dengan kedua tangan, mengunyah lembut sambil bergoyang nyaman.',
    durationSec: 3.0,
    auraColor: '#C6E8D6',
    accentBg: '#E2F4EA',
    accentBorder: '#A9D9BF',
  },
  drink_milk: {
    id: 'drink_milk',
    category: 'drink',
    categoryLabel: 'Minuman',
    label: 'Susu Hangat',
    shortLabel: 'Susu',
    caption: 'Menyeruput dua tegukan susu hangat berasap halus hingga bahu rileks dan aura menghangat.',
    durationSec: 3.1,
    auraColor: '#FEE88C',
    accentBg: '#E6F4FC',
    accentBorder: '#B7DEF3',
  },
};

export interface RigPose {
  bodyX: number;
  bodyY: number;
  scaleX: number;
  scaleY: number;
  bodyRotate: number;
  faceX: number;
  faceY: number;
  hornLagY: number;
  hornSpread: number;
  tuftTilt: number;
  leftArmAngle: number;
  rightArmAngle: number;
  leftArmX: number;
  leftArmY: number;
  rightArmX: number;
  rightArmY: number;
  leftFootAngle: number;
  rightFootAngle: number;
  leftFootY: number;
  rightFootY: number;
  eyebrowLift: number;
  eyebrowTilt: number;
  blinkAmount: number;
  gazeX: number;
  gazeY: number;
  mouthOpen: number;
  cheekPuff: number;
  blushOpacity: number;
  shadowScaleX: number;
  shadowOpacity: number;
  propOpacity: number;
  propX: number;
  propY: number;
  propRotate: number;
  propScale: number;
  biteStage: number;
  sparkleOpacity: number;
  sparklePhase: number;
  crumbProgress: number;
  steamOpacity: number;
  eyeMode: EyeMode;
  mouthMode: MouthMode;
  propMode: PropMode;
}

export function createInitialRigPose(): RigPose {
  return {
    bodyX: 0,
    bodyY: 0,
    scaleX: 1,
    scaleY: 1,
    bodyRotate: 0,
    faceX: 0,
    faceY: 0,
    hornLagY: 0,
    hornSpread: 0,
    tuftTilt: 0,
    leftArmAngle: 0,
    rightArmAngle: 0,
    leftArmX: 0,
    leftArmY: 0,
    rightArmX: 0,
    rightArmY: 0,
    leftFootAngle: 0,
    rightFootAngle: 0,
    leftFootY: 0,
    rightFootY: 0,
    eyebrowLift: 0,
    eyebrowTilt: 0,
    blinkAmount: 0,
    gazeX: 0,
    gazeY: 0,
    mouthOpen: 0,
    cheekPuff: 0,
    blushOpacity: 0.65,
    shadowScaleX: 1,
    shadowOpacity: 0.2,
    propOpacity: 0,
    propX: 0,
    propY: 36,
    propRotate: 0,
    propScale: 0.72,
    biteStage: 0,
    sparkleOpacity: 0,
    sparklePhase: 0,
    crumbProgress: 0,
    steamOpacity: 0,
    eyeMode: 'normal',
    mouthMode: 'wavy',
    propMode: 'none',
  };
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Smooth bell envelope: 0 at start, rises to 1 by enterEnd, holds until exitStart, eases back to 0 at 1.
 */
function envelope(t: number, enterEnd = 0.14, exitStart = 0.82): number {
  if (t <= 0 || t >= 1) return 0;
  const enter = smoothstep(0, enterEnd, t);
  const exit = 1 - smoothstep(exitStart, 1, t);
  return enter * exit;
}

/**
 * Smart non-repeating random selection across the 3 tap reactions.
 */
export function pickNextRandomTap(lastTap: TapActionId | null): TapActionId {
  const pool = lastTap ? TAP_ACTIONS.filter((id) => id !== lastTap) : TAP_ACTIONS;
  const index = Math.floor(Math.random() * pool.length);
  return pool[index] ?? 'tap_hop';
}

/**
 * Evaluates the live continuous target RigPose by layering the always-running Idle clock
 * with the active action curve (when activeAction !== 'idle').
 * Because every action curve starts at 0 and decays smoothly to 0, transitions into and out
 * of Idle are 100% continuous with zero frame snaps.
 */
export function evaluateTargetPose(params: {
  timeSec: number;
  activeAction: MonsterActionId;
  actionProgress: number; // 0..1 when active, 0 when idle
  pointerGazeX: number; // -1..1
  pointerGazeY: number; // -1..1
  blinkAmount: number; // 0..1
  reducedMotion: boolean;
}): RigPose {
  const { timeSec, activeAction, actionProgress, pointerGazeX, pointerGazeY, blinkAmount, reducedMotion } = params;
  const motionScale = reducedMotion ? 0.35 : 1;

  // 1. CONTINUOUS IDLE LAYER (always alive underneath)
  const breathWave = Math.sin(timeSec * 2.15); // ~2.9s calm breath cycle
  const breathLag = Math.sin(timeSec * 2.15 - 0.55); // secondary follow-through
  const swayWave = Math.sin(timeSec * 1.05); // ~6s gentle weight shift

  const pose = createInitialRigPose();
  pose.bodyX = swayWave * 2.4 * motionScale;
  pose.bodyY = breathWave * -2.6 * motionScale;
  pose.scaleY = 1 + breathWave * 0.022 * motionScale;
  pose.scaleX = 1 - breathWave * 0.017 * motionScale;
  pose.bodyRotate = swayWave * 1.35 * motionScale;

  // Subtle 2.5D spherical face parallax
  pose.faceX = swayWave * 1.6 * motionScale + pointerGazeX * 3.6;
  pose.faceY = breathWave * -1.4 * motionScale + pointerGazeY * 2.4;

  // Secondary follow-through on horns and 3-lobe hair tuft
  pose.hornLagY = breathLag * -2.2 * motionScale;
  pose.hornSpread = breathWave * 1.1 * motionScale;
  pose.tuftTilt = swayWave * 3.8 * motionScale + breathLag * 2.0 * motionScale;

  // Relaxed breathing arms
  pose.leftArmAngle = 2.2 + breathWave * 3.4 * motionScale + swayWave * 1.5 * motionScale;
  pose.rightArmAngle = -2.2 - breathWave * 3.4 * motionScale + swayWave * 1.5 * motionScale;
  pose.leftArmY = breathWave * -1.2 * motionScale;
  pose.rightArmY = breathWave * -1.2 * motionScale;

  // Grounded shadow follows height subtly
  pose.shadowScaleX = 1 - breathWave * 0.025 * motionScale;
  pose.shadowOpacity = 0.21 - breathWave * 0.018 * motionScale;

  // Pointer gaze & natural blink
  pose.gazeX = pointerGazeX * 4.2;
  pose.gazeY = pointerGazeY * 2.8;
  pose.blinkAmount = blinkAmount;
  pose.eyebrowLift = -breathWave * 0.8 * motionScale;
  pose.blushOpacity = 0.64;

  if (activeAction === 'idle' || actionProgress >= 1) {
    return pose;
  }

  const t = clamp01(actionProgress);

  // 2. ADDITIVE / CROSSFADED ACTION LAYER
  if (activeAction === 'tap_hop') {
    const env = envelope(t, 0.1, 0.86);
    // Phase A: anticipation squish (0..0.22)
    const anticipation = Math.sin(clamp01(t / 0.22) * Math.PI) * (t < 0.22 ? 1 : 0);
    // Phase B: airborne joyful arc (0.18..0.68)
    const airT = clamp01((t - 0.18) / 0.5);
    const jumpArc = t >= 0.18 && t <= 0.68 ? Math.sin(airT * Math.PI) : 0;
    // Phase C: squishy cushioned landing (0.64..0.95)
    const landT = clamp01((t - 0.64) / 0.31);
    const landingSquish = t >= 0.64 && t <= 0.95 ? Math.sin(landT * Math.PI) * Math.exp(-landT * 1.5) : 0;

    pose.bodyY += (anticipation * 10 - jumpArc * 44 + landingSquish * 11) * motionScale;
    pose.scaleY += (-anticipation * 0.12 + jumpArc * 0.09 - landingSquish * 0.11) * motionScale;
    pose.scaleX += (anticipation * 0.12 - jumpArc * 0.07 + landingSquish * 0.11) * motionScale;
    pose.bodyRotate += Math.sin(t * Math.PI * 2) * 3.8 * env * motionScale;

    pose.hornLagY += (anticipation * 3.5 - jumpArc * 5 + landingSquish * 6) * motionScale;
    pose.hornSpread += jumpArc * 6 * motionScale;
    pose.tuftTilt += Math.sin(t * Math.PI * 3) * 10 * env * motionScale;

    // Outstretched happy arms in the air
    pose.leftArmAngle += (anticipation * 14 + jumpArc * 56 - landingSquish * 10) * motionScale;
    pose.rightArmAngle += (-anticipation * 14 - jumpArc * 56 + landingSquish * 10) * motionScale;
    pose.leftArmY -= jumpArc * 8 * motionScale;
    pose.rightArmY -= jumpArc * 8 * motionScale;

    // Dangling happy feet
    pose.leftFootAngle += jumpArc * 16 * motionScale;
    pose.rightFootAngle -= jumpArc * 16 * motionScale;
    pose.leftFootY += jumpArc * 5 * motionScale;
    pose.rightFootY += jumpArc * 5 * motionScale;

    // Face & expression
    pose.faceY -= jumpArc * 4 * motionScale;
    pose.eyebrowLift -= (jumpArc * 5 + anticipation * 1.5) * motionScale;
    pose.blushOpacity = 0.64 + env * 0.28;
    pose.mouthOpen = jumpArc * 0.95;
    if (t > 0.14 && t < 0.78) {
      pose.eyeMode = 'happy';
      pose.mouthMode = 'open_happy';
      pose.blinkAmount = 0;
    }

    // Sparkles bloom at apex
    pose.sparkleOpacity = smoothstep(0.18, 0.34, t) * (1 - smoothstep(0.62, 0.88, t));
    pose.sparklePhase = t;

    // Ground shadow shrinks during jump
    pose.shadowScaleX = Math.max(0.58, pose.shadowScaleX - jumpArc * 0.34 * motionScale + landingSquish * 0.08);
    pose.shadowOpacity = Math.max(0.08, pose.shadowOpacity - jumpArc * 0.11 * motionScale);
  } else if (activeAction === 'tap_wave') {
    const env = envelope(t, 0.15, 0.8);
    // Double rhythmic wave on the right arm (like the TL pose in the 2x2 sheet!)
    const waveOsc = Math.sin(clamp01((t - 0.18) / 0.62) * Math.PI * 4) * envelope(t, 0.2, 0.78);

    pose.bodyX -= env * 6 * motionScale;
    pose.bodyY -= env * 4.5 * motionScale;
    pose.bodyRotate -= env * 6.5 * motionScale;
    pose.scaleY += env * 0.03 * motionScale;
    pose.scaleX -= env * 0.02 * motionScale;

    // Right arm lifts high and waves cheerfully
    pose.rightArmAngle = -112 * env + waveOsc * 22 * motionScale;
    pose.rightArmX += env * 7 * motionScale;
    pose.rightArmY -= env * 22 * motionScale;

    // Left arm rests slightly outward for balance
    pose.leftArmAngle += env * 12 * motionScale;

    // Curious friendly tilt & wink
    pose.faceX -= env * 3 * motionScale;
    pose.faceY -= env * 2 * motionScale;
    pose.hornLagY -= env * 2.5 * motionScale;
    pose.tuftTilt -= env * 9 * motionScale;
    pose.eyebrowLift -= env * 4.2 * motionScale;
    pose.eyebrowTilt += env * 5 * motionScale;
    pose.blushOpacity = 0.64 + env * 0.22;

    if (t > 0.16 && t < 0.82) {
      pose.eyeMode = 'wink';
      pose.mouthMode = 'wavy';
      pose.blinkAmount = 0;
    }

    pose.sparkleOpacity = env * 0.55;
    pose.sparklePhase = t * 0.85;
  } else if (activeAction === 'tap_giggle') {
    const env = envelope(t, 0.12, 0.82);
    const wiggle = Math.sin(t * Math.PI * 8) * env;
    const bounce = Math.abs(Math.sin(t * Math.PI * 6)) * env;

    pose.bodyX += wiggle * 7.5 * motionScale;
    pose.bodyY -= bounce * 8 * motionScale;
    pose.bodyRotate += wiggle * 6.2 * motionScale;
    pose.scaleX += (0.055 * env - bounce * 0.04) * motionScale;
    pose.scaleY += (-0.045 * env + bounce * 0.05) * motionScale;

    // Both stubby arms flutter playfully near the scalloped belly
    pose.leftArmAngle = -28 * env + wiggle * 18 * motionScale;
    pose.rightArmAngle = 28 * env + wiggle * 18 * motionScale;
    pose.leftArmX += env * 9 * motionScale;
    pose.rightArmX -= env * 9 * motionScale;
    pose.leftArmY -= bounce * 5 * motionScale;
    pose.rightArmY -= bounce * 5 * motionScale;

    pose.leftFootAngle += wiggle * 10 * motionScale;
    pose.rightFootAngle -= wiggle * 10 * motionScale;

    pose.hornLagY -= bounce * 4 * motionScale;
    pose.tuftTilt -= wiggle * 12 * motionScale;

    pose.faceX += wiggle * 3.5 * motionScale;
    pose.faceY -= bounce * 2.5 * motionScale;
    pose.eyebrowLift -= env * 3 * motionScale;
    pose.blushOpacity = 0.64 + env * 0.36;
    pose.cheekPuff = env * 0.55;
    pose.mouthOpen = 0.55 * env + bounce * 0.4;

    if (t > 0.1 && t < 0.84) {
      pose.eyeMode = 'happy';
      pose.mouthMode = 'open_happy';
      pose.blinkAmount = 0;
    }

    pose.sparkleOpacity = env * 0.85;
    pose.sparklePhase = t * 1.25;
  } else if (activeAction === 'eat_biscuit') {
    // Food 1: Crunchy Star Biscuit
    const env = envelope(t, 0.1, 0.86);
    const propIn = smoothstep(0.02, 0.16, t);
    const propOut = 1 - smoothstep(0.7, 0.82, t);
    const chewPhase = clamp01((t - 0.2) / 0.52);
    const isChewing = t >= 0.2 && t <= 0.74;
    const chewOsc = isChewing ? Math.sin(chewPhase * Math.PI * 6) : 0;
    const chewAbs = isChewing ? Math.abs(chewOsc) : 0;

    // Satisfied mini-bounce at the end (0.76..0.94)
    const happyEndT = clamp01((t - 0.75) / 0.21);
    const happyHop = t >= 0.75 && t <= 0.96 ? Math.sin(happyEndT * Math.PI) : 0;

    // Body crunch rhythm + happy finish bounce
    pose.bodyY += (chewAbs * 3.8 - happyHop * 14) * motionScale;
    pose.scaleX += (chewAbs * 0.048 - happyHop * 0.04) * motionScale;
    pose.scaleY += (-chewAbs * 0.04 + happyHop * 0.055) * motionScale;
    pose.bodyRotate += (chewOsc * 2.4 + (t < 0.24 ? -3 * propIn : 0)) * motionScale;

    // Right arm brings Star Biscuit cleanly up toward mouth
    const holdWeight = propIn * (1 - smoothstep(0.72, 0.86, t));
    pose.rightArmAngle = 46 * holdWeight - chewAbs * 8 * motionScale - happyHop * 34 * motionScale;
    pose.rightArmX -= holdWeight * 22 * motionScale;
    pose.rightArmY -= holdWeight * 24 * motionScale;
    pose.leftArmAngle += (-14 * holdWeight + happyHop * 34) * motionScale;
    pose.leftArmX += holdWeight * 8 * motionScale;

    // Face leans slightly forward to nibble, cheeks puff while chewing
    pose.faceY += (chewAbs * 2.2 - happyHop * 3) * motionScale;
    pose.cheekPuff = isChewing ? 0.55 + chewAbs * 0.45 : happyHop * 0.25;
    pose.blushOpacity = 0.64 + env * 0.28;
    pose.eyebrowLift -= (happyHop * 4.5 + chewAbs * 1.5) * motionScale;
    pose.hornLagY += (chewAbs * 2.2 - happyHop * 3.5) * motionScale;
    pose.tuftTilt += chewOsc * 5 * motionScale;

    pose.mouthOpen = isChewing ? 0.25 + chewAbs * 0.72 : happyHop * 0.7;
    if (isChewing) {
      pose.eyeMode = 'happy';
      pose.mouthMode = 'chew';
      pose.blinkAmount = 0;
    } else if (happyHop > 0.15) {
      pose.eyeMode = 'happy';
      pose.mouthMode = 'open_happy';
      pose.blinkAmount = 0;
    }

    // Star biscuit prop motion & bite shrinkage
    pose.propMode = 'biscuit';
    pose.propOpacity = propIn * propOut;
    pose.propX = 28 - propIn * 16 + chewOsc * 2.5;
    pose.propY = 48 - propIn * 40 - chewAbs * 3.5;
    pose.propRotate = -18 + propIn * 14 + chewOsc * 8;
    const biteShrink = smoothstep(0.24, 0.72, t);
    pose.propScale = (0.72 + propIn * 0.28) * (1 - biteShrink * 0.55);
    pose.biteStage = biteShrink;

    // Crumbs scatter during bites + celebratory sparkle at finish
    pose.crumbProgress = isChewing ? chewPhase : 0;
    pose.sparkleOpacity = happyHop * 0.9;
    pose.sparklePhase = happyEndT;
  } else if (activeAction === 'eat_mochi') {
    // Food 2: Pillowy Mint Mochi (soft chewy sway + dreamy closed eyes)
    const env = envelope(t, 0.12, 0.86);
    const holdIn = smoothstep(0.03, 0.18, t);
    const holdOut = 1 - smoothstep(0.76, 0.9, t);
    const holdWeight = holdIn * holdOut;

    const chewPhase = clamp01((t - 0.18) / 0.62);
    const isChewing = t >= 0.18 && t <= 0.82;
    const softChew = isChewing ? Math.sin(chewPhase * Math.PI * 5) : 0;
    const dreamySway = Math.sin(chewPhase * Math.PI * 2.5) * env;

    // Soft cozy swaying chew
    pose.bodyX += dreamySway * 6.5 * motionScale;
    pose.bodyY += Math.abs(softChew) * 3.0 * motionScale;
    pose.bodyRotate += dreamySway * 5.2 * motionScale;
    pose.scaleX += (0.04 * env + Math.abs(softChew) * 0.035) * motionScale;
    pose.scaleY += (-0.035 * env - Math.abs(softChew) * 0.03) * motionScale;

    // Both stubby arms hug inward cradling the mint mochi in front of the belly/mouth
    pose.leftArmAngle = -42 * holdWeight - Math.abs(softChew) * 5 * motionScale;
    pose.rightArmAngle = 42 * holdWeight + Math.abs(softChew) * 5 * motionScale;
    pose.leftArmX += holdWeight * 22 * motionScale;
    pose.rightArmX -= holdWeight * 22 * motionScale;
    pose.leftArmY -= holdWeight * 17 * motionScale;
    pose.rightArmY -= holdWeight * 17 * motionScale;

    // Dreamy face & warm rosy blush
    pose.faceX += dreamySway * 3 * motionScale;
    pose.faceY += (holdWeight * 3.5 + Math.abs(softChew) * 1.8) * motionScale;
    pose.cheekPuff = isChewing ? 0.45 + Math.abs(softChew) * 0.4 : 0;
    pose.blushOpacity = 0.64 + env * 0.34;
    pose.eyebrowLift += env * 1.6 * motionScale; // relaxed soft eyebrows
    pose.hornLagY += Math.abs(softChew) * 2.2 * motionScale;
    pose.tuftTilt -= dreamySway * 7 * motionScale;

    pose.mouthOpen = isChewing ? 0.2 + Math.abs(softChew) * 0.45 : 0;
    if (t > 0.14 && t < 0.86) {
      pose.eyeMode = 'dreamy';
      pose.mouthMode = isChewing ? 'chew' : 'wavy';
      pose.blinkAmount = 0;
    }

    // Mint Mochi prop squishes gently between both arms
    pose.propMode = 'mochi';
    pose.propOpacity = holdWeight;
    pose.propX = dreamySway * 3.5;
    pose.propY = 52 - holdIn * 36 + Math.abs(softChew) * 2.5;
    pose.propRotate = dreamySway * 4;
    const biteShrink = smoothstep(0.24, 0.78, t);
    pose.propScale = (0.78 + holdIn * 0.24) * (1 - biteShrink * 0.42);
    pose.biteStage = biteShrink;

    pose.sparkleOpacity = smoothstep(0.35, 0.55, t) * (1 - smoothstep(0.75, 0.92, t)) * 0.7;
    pose.sparklePhase = t;
  } else if (activeAction === 'drink_milk') {
    // Drink: Warm Cloud Milk (gentle 2-sip cozy mug with rising steam)
    const env = envelope(t, 0.12, 0.86);
    const holdIn = smoothstep(0.03, 0.18, t);
    const holdOut = 1 - smoothstep(0.78, 0.92, t);
    const holdWeight = holdIn * holdOut;

    // Two distinct slow sips: Sip 1 (0.20..0.44), Sip 2 (0.50..0.72)
    const sip1 = t >= 0.2 && t <= 0.44 ? Math.sin(((t - 0.2) / 0.24) * Math.PI) : 0;
    const sip2 = t >= 0.5 && t <= 0.72 ? Math.sin(((t - 0.5) / 0.22) * Math.PI) : 0;
    const sipDepth = Math.max(sip1, sip2);
    // Warm cozy exhale sigh after sipping (0.72..0.92)
    const warmSigh = t >= 0.72 && t <= 0.94 ? Math.sin(((t - 0.72) / 0.22) * Math.PI) : 0;

    pose.bodyY += (sipDepth * 2.5 - warmSigh * 4.5) * motionScale;
    pose.bodyRotate += (-sipDepth * 4.5 + warmSigh * 2.2) * motionScale;
    pose.scaleY += (-sipDepth * 0.028 + warmSigh * 0.035) * motionScale;
    pose.scaleX += (sipDepth * 0.025 - warmSigh * 0.022) * motionScale;

    // Both arms cradle the mug and lift slightly higher during each sip
    pose.leftArmAngle = -44 * holdWeight - sipDepth * 14 * motionScale;
    pose.rightArmAngle = 44 * holdWeight + sipDepth * 14 * motionScale;
    pose.leftArmX += holdWeight * 24 * motionScale;
    pose.rightArmX -= holdWeight * 24 * motionScale;
    pose.leftArmY -= (holdWeight * 16 + sipDepth * 12) * motionScale;
    pose.rightArmY -= (holdWeight * 16 + sipDepth * 12) * motionScale;

    // Relaxed sipping face
    pose.faceY += (sipDepth * 3 - warmSigh * 2) * motionScale;
    pose.blushOpacity = 0.64 + (env * 0.24 + warmSigh * 0.16);
    pose.eyebrowLift += (sipDepth * 1.8 - warmSigh * 2.5) * motionScale;
    pose.hornLagY += (sipDepth * 2 - warmSigh * 2.5) * motionScale;

    pose.mouthOpen = sipDepth * 0.75;
    if (sipDepth > 0.15) {
      pose.eyeMode = 'dreamy';
      pose.mouthMode = 'sip';
      pose.blinkAmount = 0;
    } else if (warmSigh > 0.15) {
      pose.eyeMode = 'happy';
      pose.mouthMode = 'wavy';
      pose.blinkAmount = 0;
    } else if (t > 0.14 && t < 0.8) {
      pose.eyeMode = 'dreamy';
      pose.mouthMode = 'wavy';
      pose.blinkAmount = 0;
    }

    // Warm Ceramic Mug prop tilts gently during sips
    pose.propMode = 'milk';
    pose.propOpacity = holdWeight;
    pose.propX = 2;
    pose.propY = 58 - holdIn * 36 - sipDepth * 12;
    pose.propRotate = -sipDepth * 15;
    pose.propScale = 0.8 + holdIn * 0.2;
    pose.steamOpacity = holdWeight * (1 - sipDepth * 0.35);

    pose.sparkleOpacity = warmSigh * 0.85;
    pose.sparklePhase = t;
  }

  return pose;
}

const NUMERIC_KEYS: (keyof RigPose)[] = [
  'bodyX',
  'bodyY',
  'scaleX',
  'scaleY',
  'bodyRotate',
  'faceX',
  'faceY',
  'hornLagY',
  'hornSpread',
  'tuftTilt',
  'leftArmAngle',
  'rightArmAngle',
  'leftArmX',
  'leftArmY',
  'rightArmX',
  'rightArmY',
  'leftFootAngle',
  'rightFootAngle',
  'leftFootY',
  'rightFootY',
  'eyebrowLift',
  'eyebrowTilt',
  'blinkAmount',
  'gazeX',
  'gazeY',
  'mouthOpen',
  'cheekPuff',
  'blushOpacity',
  'shadowScaleX',
  'shadowOpacity',
  'propOpacity',
  'propX',
  'propY',
  'propRotate',
  'propScale',
  'biteStage',
  'sparkleOpacity',
  'sparklePhase',
  'crumbProgress',
  'steamOpacity',
];

/**
 * Exponential smoothing / critically damped blend step.
 * Guarantees buttery 60fps transitions even if user interrupts mid-animation.
 */
export function blendRigPose(current: RigPose, target: RigPose, dtSec: number): RigPose {
  const safeDt = Math.min(0.05, Math.max(0.001, dtSec));
  // Smooth organic responsiveness (~13 rad/s for body/limbs, slightly snappier for blink/mouth)
  const smoothFactor = 1 - Math.exp(-13.5 * safeDt);
  const fastFactor = 1 - Math.exp(-22 * safeDt);

  for (const key of NUMERIC_KEYS) {
    const currVal = current[key] as number;
    const targVal = target[key] as number;
    const alpha =
      key === 'blinkAmount' || key === 'mouthOpen' || key === 'propOpacity'
        ? fastFactor
        : smoothFactor;
    (current as unknown as Record<string, number>)[key] = currVal + (targVal - currVal) * alpha;
  }

  current.eyeMode = target.eyeMode;
  current.mouthMode = target.mouthMode;
  // Keep previous prop visible while fading out smoothly
  if (target.propMode !== 'none') {
    current.propMode = target.propMode;
  } else if (current.propOpacity < 0.03) {
    current.propMode = 'none';
  }

  return current;
}
