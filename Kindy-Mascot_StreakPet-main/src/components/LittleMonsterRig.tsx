import { useEffect, useRef } from 'react';
import { EMPTY_EQUIPPED, EquippedAccessories } from '../lib/kindyAccessories';
import {
  blendRigPose,
  createInitialRigPose,
  evaluateTargetPose,
  MONSTER_ACTIONS,
  MonsterActionId,
  RigPose,
} from '../lib/monsterRigEngine';

interface LittleMonsterRigProps {
  activeAction: MonsterActionId;
  actionTriggerId: number;
  pointerGaze: { x: number; y: number };
  equippedAccessories?: EquippedAccessories;
  onActionComplete: () => void;
  onProgressChange?: (progress: number) => void;
}

export function LittleMonsterRig({
  activeAction,
  actionTriggerId,
  pointerGaze,
  equippedAccessories = EMPTY_EQUIPPED,
  onActionComplete,
  onProgressChange,
}: LittleMonsterRigProps) {
  // Mutable refs for zero-re-render 60fps imperative SVG rig updates
  const activeActionRef = useRef<MonsterActionId>(activeAction);
  const actionStartRef = useRef<number>(0);
  const actionActiveRef = useRef<boolean>(false);
  const gazeRef = useRef(pointerGaze);
  const onCompleteRef = useRef(onActionComplete);
  const onProgressRef = useRef(onProgressChange);
  const poseRef = useRef<RigPose>(createInitialRigPose());

  // SVG DOM bone refs
  const shadowRef = useRef<SVGEllipseElement>(null);
  const bodyRootRef = useRef<SVGGElement>(null);
  const tuftRef = useRef<SVGGElement>(null);
  const headAccessoryRef = useRef<SVGGElement>(null);
  const leftHornRef = useRef<SVGGElement>(null);
  const rightHornRef = useRef<SVGGElement>(null);
  const leftFootRef = useRef<SVGGElement>(null);
  const rightFootRef = useRef<SVGGElement>(null);
  const leftArmRef = useRef<SVGGElement>(null);
  const rightArmRef = useRef<SVGGElement>(null);
  const faceGroupRef = useRef<SVGGElement>(null);
  const leftBrowRef = useRef<SVGRectElement>(null);
  const rightBrowRef = useRef<SVGRectElement>(null);
  const eyesNormalRef = useRef<SVGGElement>(null);
  const eyesHappyRef = useRef<SVGGElement>(null);
  const eyesDreamyRef = useRef<SVGGElement>(null);
  const eyesWinkRef = useRef<SVGGElement>(null);
  const leftEyeBlinkRef = useRef<SVGGElement>(null);
  const rightEyeBlinkRef = useRef<SVGGElement>(null);
  const pupilsRef = useRef<SVGGElement>(null);
  const winkPupilRef = useRef<SVGGElement>(null);
  const leftBlushRef = useRef<SVGEllipseElement>(null);
  const rightBlushRef = useRef<SVGEllipseElement>(null);
  const mouthWavyRef = useRef<SVGPathElement>(null);
  const mouthOpenRef = useRef<SVGGElement>(null);
  const mouthChewRef = useRef<SVGGElement>(null);
  const mouthSipRef = useRef<SVGEllipseElement>(null);
  const propGroupRef = useRef<SVGGElement>(null);
  const propBiscuitRef = useRef<SVGGElement>(null);
  const propMochiRef = useRef<SVGGElement>(null);
  const propMilkRef = useRef<SVGGElement>(null);
  const biscuitBiteMaskRef = useRef<SVGCircleElement>(null);
  const steamGroupRef = useRef<SVGGElement>(null);
  const crumbsGroupRef = useRef<SVGGElement>(null);
  const sparklesGroupRef = useRef<SVGGElement>(null);
  const handAccessoryFrontRef = useRef<SVGGElement>(null);

  useEffect(() => {
    gazeRef.current = pointerGaze;
  }, [pointerGaze]);

  useEffect(() => {
    onCompleteRef.current = onActionComplete;
  }, [onActionComplete]);

  useEffect(() => {
    onProgressRef.current = onProgressChange;
  }, [onProgressChange]);

  // Trigger a new action smoothly from the current pose without resetting rigRef!
  useEffect(() => {
    activeActionRef.current = activeAction;
    if (activeAction === 'idle') {
      actionActiveRef.current = false;
      onProgressRef.current?.(0);
    } else {
      actionStartRef.current = performance.now();
      actionActiveRef.current = true;
    }
  }, [activeAction, actionTriggerId]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let nextBlinkAt = performance.now() + 2600 + Math.random() * 2000;
    let blinkStartAt = -1;
    let lastProgressReport = 0;

    const mediaQuery =
      typeof window !== 'undefined' && window.matchMedia
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    const applyPoseToDom = (p: RigPose, timeSec: number) => {
      // Ground shadow
      if (shadowRef.current) {
        shadowRef.current.setAttribute(
          'transform',
          `translate(200 338) scale(${p.shadowScaleX.toFixed(4)} 1)`
        );
        shadowRef.current.setAttribute('opacity', p.shadowOpacity.toFixed(3));
      }

      // Main pear-mochi body root (pivoted at bottom contact center 200, 324)
      if (bodyRootRef.current) {
        bodyRootRef.current.setAttribute(
          'transform',
          `translate(${(200 + p.bodyX).toFixed(2)} ${(324 + p.bodyY).toFixed(2)}) rotate(${p.bodyRotate.toFixed(2)}) scale(${p.scaleX.toFixed(4)} ${p.scaleY.toFixed(4)}) translate(-200 -324)`
        );
      }

      // Hair tuft & crown accessory secondary follow-through
      if (tuftRef.current) {
        tuftRef.current.setAttribute(
          'transform',
          `translate(200 ${(97 + p.hornLagY * 0.7).toFixed(2)}) rotate(${p.tuftTilt.toFixed(2)}) translate(-200 -97)`
        );
      }
      if (headAccessoryRef.current) {
        headAccessoryRef.current.setAttribute(
          'transform',
          `translate(200 ${(98 + p.hornLagY * 0.65).toFixed(2)}) rotate(${(p.tuftTilt * 0.38).toFixed(2)}) translate(-200 -98)`
        );
      }

      // Butter-yellow horns with subtle vertical lag & spread
      if (leftHornRef.current) {
        leftHornRef.current.setAttribute(
          'transform',
          `translate(148 ${(115 + p.hornLagY).toFixed(2)}) rotate(${(-p.hornSpread).toFixed(2)}) translate(-148 -115)`
        );
      }
      if (rightHornRef.current) {
        rightHornRef.current.setAttribute(
          'transform',
          `translate(252 ${(115 + p.hornLagY).toFixed(2)}) rotate(${p.hornSpread.toFixed(2)}) translate(-252 -115)`
        );
      }

      // Stubby feet
      if (leftFootRef.current) {
        leftFootRef.current.setAttribute(
          'transform',
          `translate(154 ${(312 + p.leftFootY).toFixed(2)}) rotate(${p.leftFootAngle.toFixed(2)}) translate(-154 -312)`
        );
      }
      if (rightFootRef.current) {
        rightFootRef.current.setAttribute(
          'transform',
          `translate(246 ${(312 + p.rightFootY).toFixed(2)}) rotate(${p.rightFootAngle.toFixed(2)}) translate(-246 -312)`
        );
      }

      // Plump tapered-blunt organic flipper arms
      if (leftArmRef.current) {
        leftArmRef.current.setAttribute(
          'transform',
          `translate(${(116 + p.leftArmX).toFixed(2)} ${(204 + p.leftArmY).toFixed(2)}) rotate(${p.leftArmAngle.toFixed(2)}) translate(-116 -204)`
        );
      }
      if (handAccessoryFrontRef.current) {
        // Gentle pendulum sway counter-balancing arm tilt + smooth fade during two-handed mochi/milk props
        const hideForTwoHandProp =
          p.propMode === 'mochi' || p.propMode === 'milk' ? Math.max(0, 1 - p.propOpacity * 1.4) : 1;
        const gentleCradle = -p.leftArmAngle * 0.22 + Math.sin(timeSec * 2.2 - 0.35) * 2.2;
        handAccessoryFrontRef.current.setAttribute(
          'transform',
          `translate(86 256) rotate(${gentleCradle.toFixed(2)}) translate(-86 -256)`
        );
        handAccessoryFrontRef.current.setAttribute('opacity', hideForTwoHandProp.toFixed(3));
      }
      if (rightArmRef.current) {
        rightArmRef.current.setAttribute(
          'transform',
          `translate(${(284 + p.rightArmX).toFixed(2)} ${(204 + p.rightArmY).toFixed(2)}) rotate(${p.rightArmAngle.toFixed(2)}) translate(-284 -204)`
        );
      }

      // Face parallax layer
      if (faceGroupRef.current) {
        faceGroupRef.current.setAttribute(
          'transform',
          `translate(${p.faceX.toFixed(2)} ${p.faceY.toFixed(2)})`
        );
      }

      // Eyebrows
      if (leftBrowRef.current) {
        leftBrowRef.current.setAttribute(
          'transform',
          `translate(160 ${(146 + p.eyebrowLift).toFixed(2)}) rotate(${(-11 - p.eyebrowTilt).toFixed(2)}) translate(-160 -146)`
        );
      }
      if (rightBrowRef.current) {
        rightBrowRef.current.setAttribute(
          'transform',
          `translate(240 ${(146 + p.eyebrowLift).toFixed(2)}) rotate(${(11 + p.eyebrowTilt).toFixed(2)}) translate(-240 -146)`
        );
      }

      // Eye modes & blink squash
      const blinkScaleY = Math.max(0.08, 1 - p.blinkAmount * 0.92);
      if (eyesNormalRef.current) {
        eyesNormalRef.current.style.display = p.eyeMode === 'normal' ? 'inline' : 'none';
      }
      if (eyesHappyRef.current) {
        eyesHappyRef.current.style.display = p.eyeMode === 'happy' ? 'inline' : 'none';
      }
      if (eyesDreamyRef.current) {
        eyesDreamyRef.current.style.display = p.eyeMode === 'dreamy' ? 'inline' : 'none';
      }
      if (eyesWinkRef.current) {
        eyesWinkRef.current.style.display = p.eyeMode === 'wink' ? 'inline' : 'none';
      }
      if (leftEyeBlinkRef.current) {
        leftEyeBlinkRef.current.setAttribute(
          'transform',
          `translate(160 172) scale(1 ${blinkScaleY.toFixed(3)}) translate(-160 -172)`
        );
      }
      if (rightEyeBlinkRef.current) {
        rightEyeBlinkRef.current.setAttribute(
          'transform',
          `translate(240 172) scale(1 ${blinkScaleY.toFixed(3)}) translate(-240 -172)`
        );
      }
      if (pupilsRef.current) {
        pupilsRef.current.setAttribute(
          'transform',
          `translate(${p.gazeX.toFixed(2)} ${p.gazeY.toFixed(2)})`
        );
      }
      if (winkPupilRef.current) {
        winkPupilRef.current.setAttribute(
          'transform',
          `translate(${(p.gazeX * 0.65).toFixed(2)} ${(p.gazeY * 0.65).toFixed(2)})`
        );
      }

      // Blush ovals & cheek puff
      const blushScale = 1 + p.cheekPuff * 0.24;
      if (leftBlushRef.current) {
        leftBlushRef.current.setAttribute('opacity', Math.min(1, p.blushOpacity).toFixed(3));
        leftBlushRef.current.setAttribute(
          'transform',
          `translate(140 192) scale(${blushScale.toFixed(3)} ${blushScale.toFixed(3)}) translate(-140 -192)`
        );
      }
      if (rightBlushRef.current) {
        rightBlushRef.current.setAttribute('opacity', Math.min(1, p.blushOpacity).toFixed(3));
        rightBlushRef.current.setAttribute(
          'transform',
          `translate(260 192) scale(${blushScale.toFixed(3)} ${blushScale.toFixed(3)}) translate(-260 -192)`
        );
      }

      // Mouth modes
      if (mouthWavyRef.current) {
        mouthWavyRef.current.style.display = p.mouthMode === 'wavy' ? 'inline' : 'none';
      }
      if (mouthOpenRef.current) {
        mouthOpenRef.current.style.display = p.mouthMode === 'open_happy' ? 'inline' : 'none';
        const openScale = 0.65 + p.mouthOpen * 0.45;
        mouthOpenRef.current.setAttribute(
          'transform',
          `translate(200 184) scale(${(0.9 + p.mouthOpen * 0.14).toFixed(3)} ${openScale.toFixed(3)}) translate(-200 -184)`
        );
      }
      if (mouthChewRef.current) {
        mouthChewRef.current.style.display = p.mouthMode === 'chew' ? 'inline' : 'none';
        const chewSy = 0.36 + p.mouthOpen * 0.78;
        const chewSx = 1.08 - p.mouthOpen * 0.16;
        mouthChewRef.current.setAttribute(
          'transform',
          `translate(200 185) scale(${chewSx.toFixed(3)} ${chewSy.toFixed(3)}) translate(-200 -185)`
        );
      }
      if (mouthSipRef.current) {
        mouthSipRef.current.style.display = p.mouthMode === 'sip' ? 'inline' : 'none';
        const sipR = 0.8 + p.mouthOpen * 0.32;
        mouthSipRef.current.setAttribute(
          'transform',
          `translate(200 186) scale(${sipR.toFixed(3)} ${sipR.toFixed(3)}) translate(-200 -186)`
        );
      }

      // Synchronized 2.5D Food & Drink Props
      if (propGroupRef.current) {
        const showProp = p.propMode !== 'none' && p.propOpacity > 0.01;
        propGroupRef.current.style.display = showProp ? 'inline' : 'none';
        propGroupRef.current.setAttribute('opacity', p.propOpacity.toFixed(3));
        propGroupRef.current.setAttribute(
          'transform',
          `translate(${(200 + p.propX).toFixed(2)} ${(222 + p.propY).toFixed(2)}) rotate(${p.propRotate.toFixed(2)}) scale(${p.propScale.toFixed(3)})`
        );
      }
      if (propBiscuitRef.current) {
        propBiscuitRef.current.style.display = p.propMode === 'biscuit' ? 'inline' : 'none';
      }
      if (biscuitBiteMaskRef.current) {
        // Bite mark grows gently on the upper-left corner of the star biscuit
        biscuitBiteMaskRef.current.setAttribute('r', (p.biteStage * 19).toFixed(2));
      }
      if (propMochiRef.current) {
        propMochiRef.current.style.display = p.propMode === 'mochi' ? 'inline' : 'none';
      }
      if (propMilkRef.current) {
        propMilkRef.current.style.display = p.propMode === 'milk' ? 'inline' : 'none';
      }

      // Rising warm steam curls for Warm Cloud Milk
      if (steamGroupRef.current) {
        const showSteam = p.steamOpacity > 0.02;
        steamGroupRef.current.style.display = showSteam ? 'inline' : 'none';
        steamGroupRef.current.setAttribute('opacity', (p.steamOpacity * 0.85).toFixed(3));
        const steamDrift = (timeSec * 14) % 14;
        const steamSway = Math.sin(timeSec * 3.2) * 2.5;
        steamGroupRef.current.setAttribute(
          'transform',
          `translate(${steamSway.toFixed(2)} ${(-steamDrift * 0.65).toFixed(2)})`
        );
      }

      // Floating crunchy biscuit crumbs
      if (crumbsGroupRef.current) {
        const showCrumbs = p.crumbProgress > 0.02 && p.crumbProgress < 0.98;
        crumbsGroupRef.current.style.display = showCrumbs ? 'inline' : 'none';
        if (showCrumbs) {
          const c = p.crumbProgress;
          const crumbAlpha = Math.sin(c * Math.PI) * 0.9;
          crumbsGroupRef.current.setAttribute('opacity', crumbAlpha.toFixed(3));
          crumbsGroupRef.current.setAttribute(
            'transform',
            `translate(200 ${(196 + c * 22).toFixed(2)}) scale(${(0.8 + c * 0.45).toFixed(3)})`
          );
        }
      }

      // Joyful butter-yellow 4-point sparkles (matching 2x2 pose sheet motif)
      if (sparklesGroupRef.current) {
        const showSparkles = p.sparkleOpacity > 0.02;
        sparklesGroupRef.current.style.display = showSparkles ? 'inline' : 'none';
        if (showSparkles) {
          const floatY = -p.sparklePhase * 12;
          const pulse = 0.86 + Math.sin(timeSec * 7) * 0.12;
          sparklesGroupRef.current.setAttribute('opacity', p.sparkleOpacity.toFixed(3));
          sparklesGroupRef.current.setAttribute(
            'transform',
            `translate(200 ${(160 + floatY).toFixed(2)}) scale(${pulse.toFixed(3)}) translate(-200 -160)`
          );
        }
      }
    };

    const tick = (now: number) => {
      const dtSec = (now - lastTime) / 1000;
      lastTime = now;
      const timeSec = now / 1000;
      const reducedMotion = Boolean(mediaQuery?.matches);

      // Organic blink timer (every 2.8s–5.2s, ~160ms full blink)
      let blinkAmount = 0;
      if (blinkStartAt < 0 && now >= nextBlinkAt) {
        blinkStartAt = now;
      }
      if (blinkStartAt >= 0) {
        const blinkElapsed = now - blinkStartAt;
        const blinkDuration = 165;
        if (blinkElapsed < blinkDuration) {
          blinkAmount = Math.sin((blinkElapsed / blinkDuration) * Math.PI);
        } else {
          blinkStartAt = -1;
          nextBlinkAt = now + 2700 + Math.random() * 2500;
        }
      }

      // Compute normalized action progress
      const currentAction = activeActionRef.current;
      let progress = 0;
      if (currentAction !== 'idle' && actionActiveRef.current) {
        const meta = MONSTER_ACTIONS[currentAction];
        const elapsedSec = (now - actionStartRef.current) / 1000;
        progress = meta.durationSec > 0 ? elapsedSec / meta.durationSec : 1;

        if (progress >= 1) {
          actionActiveRef.current = false;
          activeActionRef.current = 'idle';
          progress = 1;
          onProgressRef.current?.(0);
          onCompleteRef.current();
        } else if (now - lastProgressReport > 48) {
          lastProgressReport = now;
          onProgressRef.current?.(progress);
        }
      }

      const target = evaluateTargetPose({
        timeSec,
        activeAction: actionActiveRef.current ? currentAction : 'idle',
        actionProgress: progress,
        pointerGazeX: gazeRef.current.x,
        pointerGazeY: gazeRef.current.y,
        blinkAmount,
        reducedMotion,
      });

      blendRigPose(poseRef.current, target, dtSec);
      applyPoseToDom(poseRef.current, timeSec);

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <svg
      viewBox="0 0 400 380"
      className="w-full h-full max-w-[390px] max-h-[370px] select-none overflow-visible"
      role="img"
      aria-label="Friendly Little Monster 2.5D animated companion"
    >
      <defs>
        {/* Soft-matte 2.5D plush-clay pear body gradient */}
        <radialGradient id="lm-body-grad" cx="38%" cy="26%" r="74%" fx="34%" fy="20%">
          <stop offset="0%" stopColor="#B8E2FA" />
          <stop offset="48%" stopColor="#8CCBF0" />
          <stop offset="82%" stopColor="#70B2DC" />
          <stop offset="100%" stopColor="#5D9CC6" />
        </radialGradient>

        {/* Bottom ambient occlusion inside torso for tactile 2.5D roundness */}
        <linearGradient id="lm-body-ao" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.18" />
          <stop offset="58%" stopColor="#8CCBF0" stopOpacity="0" />
          <stop offset="100%" stopColor="#467FA7" stopOpacity="0.34" />
        </linearGradient>

        {/* Ice-blue forehead scalloped patch */}
        <linearGradient id="lm-forehead-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E1F4FD" />
          <stop offset="100%" stopColor="#C6E8F8" />
        </linearGradient>

        {/* Ice-blue rounded belly patch */}
        <radialGradient id="lm-belly-grad" cx="46%" cy="24%" r="75%">
          <stop offset="0%" stopColor="#DFF3FC" />
          <stop offset="65%" stopColor="#C6E8F8" />
          <stop offset="100%" stopColor="#A9D4EC" />
        </radialGradient>

        {/* Blunt butter-yellow horn matte clay shading */}
        <radialGradient id="lm-horn-grad" cx="35%" cy="25%" r="75%">
          <stop offset="0%" stopColor="#FFF5BE" />
          <stop offset="58%" stopColor="#FEE88C" />
          <stop offset="100%" stopColor="#E2BE58" />
        </radialGradient>

        {/* Top 3-lobe hair tuft gradient */}
        <radialGradient id="lm-tuft-grad" cx="40%" cy="25%" r="75%">
          <stop offset="0%" stopColor="#C2E7FB" />
          <stop offset="65%" stopColor="#94D0F3" />
          <stop offset="100%" stopColor="#72B4DD" />
        </radialGradient>

        {/* Plump stubby arm clay gradient */}
        <radialGradient id="lm-arm-grad" cx="38%" cy="24%" r="76%">
          <stop offset="0%" stopColor="#B3DFF8" />
          <stop offset="55%" stopColor="#88C8EE" />
          <stop offset="100%" stopColor="#61A0CA" />
        </radialGradient>

        {/* Stubby feet deeper ambient occlusion gradient */}
        <radialGradient id="lm-foot-grad" cx="45%" cy="25%" r="72%">
          <stop offset="0%" stopColor="#7DBCE4" />
          <stop offset="100%" stopColor="#548FB8" />
        </radialGradient>

        {/* Soft peach blush radial fade */}
        <radialGradient id="lm-blush-grad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F3B88C" stopOpacity="0.88" />
          <stop offset="60%" stopColor="#F3B88C" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#F3B88C" stopOpacity="0" />
        </radialGradient>

        {/* Ground contact shadow */}
        <radialGradient id="lm-shadow-grad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#3B6280" stopOpacity="0.55" />
          <stop offset="65%" stopColor="#567C9A" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#567C9A" stopOpacity="0" />
        </radialGradient>

        {/* Classic Chocolate-Chip Cookie soft clay gradient */}
        <radialGradient id="lm-biscuit-grad" cx="35%" cy="28%" r="75%">
          <stop offset="0%" stopColor="#F6DAA0" />
          <stop offset="58%" stopColor="#DFB065" />
          <stop offset="100%" stopColor="#B8823D" />
        </radialGradient>

        {/* Mint Mochi velvety sage gradient */}
        <radialGradient id="lm-mochi-grad" cx="38%" cy="28%" r="74%">
          <stop offset="0%" stopColor="#EBF9F1" />
          <stop offset="58%" stopColor="#C6E8D6" />
          <stop offset="100%" stopColor="#94C5AB" />
        </radialGradient>

        {/* Warm Cloud Milk ceramic cup gradient */}
        <linearGradient id="lm-cup-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#F1F5F9" />
          <stop offset="100%" stopColor="#D7E2EE" />
        </linearGradient>

        {/* Soft-matte 2.5D Accessory Clay Gradients */}
        <radialGradient id="lm-acc-beanie" cx="38%" cy="24%" r="76%">
          <stop offset="0%" stopColor="#E4F6EC" />
          <stop offset="60%" stopColor="#C6E8D6" />
          <stop offset="100%" stopColor="#92C4AA" />
        </radialGradient>
        <radialGradient id="lm-acc-beret" cx="36%" cy="26%" r="76%">
          <stop offset="0%" stopColor="#FDE4D3" />
          <stop offset="60%" stopColor="#F3C5A7" />
          <stop offset="100%" stopColor="#D59A78" />
        </radialGradient>
        <radialGradient id="lm-acc-bowtie" cx="36%" cy="28%" r="75%">
          <stop offset="0%" stopColor="#FCD3CB" />
          <stop offset="58%" stopColor="#F1ABA0" />
          <stop offset="100%" stopColor="#D38073" />
        </radialGradient>
        <linearGradient id="lm-acc-scarf" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF8EE" />
          <stop offset="62%" stopColor="#F6E5D0" />
          <stop offset="100%" stopColor="#DEC2A1" />
        </linearGradient>
        <radialGradient id="lm-acc-hp" cx="35%" cy="25%" r="75%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#E7F2FA" />
          <stop offset="100%" stopColor="#BED8EC" />
        </radialGradient>
        <radialGradient id="lm-acc-bucket" cx="36%" cy="22%" r="78%">
          <stop offset="0%" stopColor="#F5FBFF" />
          <stop offset="56%" stopColor="#CBE9FA" />
          <stop offset="100%" stopColor="#94CBEB" />
        </radialGradient>
        <radialGradient id="lm-acc-plush" cx="36%" cy="24%" r="76%">
          <stop offset="0%" stopColor="#FFFDF7" />
          <stop offset="60%" stopColor="#FBF0D9" />
          <stop offset="100%" stopColor="#E6D1AE" />
        </radialGradient>
        <radialGradient id="lm-acc-lantern-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF3B0" stopOpacity="0.88" />
          <stop offset="55%" stopColor="#FEE88C" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#FEE88C" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="lm-acc-journal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A6D9F7" />
          <stop offset="65%" stopColor="#77BCE7" />
          <stop offset="100%" stopColor="#569BC8" />
        </linearGradient>

        {/* Soft-matte Outfit & Sweet Handheld Gradients */}
        <linearGradient id="lm-outfit-tux" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#233E5B" />
          <stop offset="55%" stopColor="#162B42" />
          <stop offset="100%" stopColor="#0E1E30" />
        </linearGradient>
        <linearGradient id="lm-outfit-dress" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FDE2EB" />
          <stop offset="52%" stopColor="#F7BDD0" />
          <stop offset="100%" stopColor="#E79AB5" />
        </linearGradient>
        <linearGradient id="lm-outfit-soccer-stripe" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#4CAEEB" />
          <stop offset="50%" stopColor="#8FD6FB" />
          <stop offset="100%" stopColor="#4CAEEB" />
        </linearGradient>
        <linearGradient id="lm-outfit-bball-red" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E53244" />
          <stop offset="55%" stopColor="#CE2032" />
          <stop offset="100%" stopColor="#A91625" />
        </linearGradient>
        <radialGradient id="lm-acc-lollipop" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFE1EC" />
          <stop offset="55%" stopColor="#F7A2BE" />
          <stop offset="100%" stopColor="#E07B9D" />
        </radialGradient>
        <linearGradient id="lm-acc-cone" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F4D399" />
          <stop offset="58%" stopColor="#DFB067" />
          <stop offset="100%" stopColor="#BF893E" />
        </linearGradient>

        {/* Clip path matching the exact pear-mochi body silhouette */}
        <clipPath id="lm-body-clip">
          <path d="M 200 96 C 248 96 276 132 287 186 C 299 242 308 286 278 308 C 254 324 226 324 200 324 C 174 324 146 324 122 308 C 92 286 101 242 113 186 C 124 132 152 96 200 96 Z" />
        </clipPath>

        {/* Tailored Jersey Body Cutouts (Torso-Only Fit Matching Tuxedo) */}
        <clipPath id="lm-soccer-clip">
          <path d="M 94 205 Q 134 211 172 211 L 200 229 L 228 211 Q 266 211 306 205 L 312 332 L 88 332 Z" />
        </clipPath>
        <clipPath id="lm-bball-clip">
          <path d="M 134 207 Q 146 202 159 206 L 200 237 L 241 206 Q 254 202 266 207 C 269 229 280 245 308 250 L 314 332 L 86 332 L 92 250 C 120 245 131 229 134 207 Z" />
        </clipPath>

        {/* Dynamic bite mask for Star Biscuit */}
        <mask id="lm-biscuit-mask">
          <rect x="-40" y="-40" width="80" height="80" fill="#FFFFFF" />
          <circle ref={biscuitBiteMaskRef} cx="-14" cy="-14" r="0" fill="#000000" />
        </mask>

        {/* Soft subtle matte depth shadow for props & eyebrows */}
        <filter id="lm-soft-shadow" x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#1E3F5E" floodOpacity="0.14" />
        </filter>
      </defs>

      {/* Floor Ambient Contact Shadow */}
      <ellipse
        ref={shadowRef}
        cx="0"
        cy="0"
        rx="88"
        ry="15"
        fill="url(#lm-shadow-grad)"
        transform="translate(200 338)"
        opacity="0.2"
      />

      {/* Joyful Butter-Yellow 4-Point Sparkles (matching 2x2 pose sheet motif) */}
      <g ref={sparklesGroupRef} style={{ display: 'none' }} opacity="0">
        <path
          d="M 86 138 Q 86 126 98 126 Q 86 126 86 114 Q 86 126 74 126 Q 86 126 86 138 Z"
          fill="#FEE88C"
          filter="url(#lm-soft-shadow)"
        />
        <path
          d="M 314 132 Q 314 121 325 121 Q 314 121 314 110 Q 314 121 303 121 Q 314 121 314 132 Z"
          fill="#FEE88C"
          filter="url(#lm-soft-shadow)"
        />
        <path
          d="M 68 176 Q 68 170 74 170 Q 68 170 68 164 Q 68 170 62 170 Q 68 170 68 176 Z"
          fill="#F9DC6A"
        />
        <path
          d="M 332 172 Q 332 165 339 165 Q 332 165 332 158 Q 332 165 325 165 Q 332 165 332 172 Z"
          fill="#F9DC6A"
        />
      </g>

      {/* Main Rigged Friendly Little Monster Root */}
      <g ref={bodyRootRef}>
        {/* Stubby Feet (behind lower pear contour) */}
        <g ref={leftFootRef}>
          <ellipse cx="154" cy="318" rx="22" ry="15" transform="rotate(14 154 318)" fill="url(#lm-foot-grad)" />
        </g>
        <g ref={rightFootRef}>
          <ellipse cx="246" cy="318" rx="22" ry="15" transform="rotate(-14 246 318)" fill="url(#lm-foot-grad)" />
        </g>

        {/* Top 3-Lobe Puffy Hair Tuft */}
        <g ref={tuftRef}>
          <ellipse cx="187" cy="96" rx="9" ry="7.5" transform="rotate(-24 187 96)" fill="url(#lm-tuft-grad)" />
          <ellipse cx="213" cy="96" rx="9" ry="7.5" transform="rotate(24 213 96)" fill="url(#lm-tuft-grad)" />
          <ellipse cx="200" cy="87" rx="10.5" ry="13.5" fill="url(#lm-tuft-grad)" />
        </g>

        {/* Left Blunt Butter-Yellow Horn */}
        <g ref={leftHornRef}>
          <path
            d="M 159 112 C 149 93 136 86 127 92 C 118 98 119 117 132 132 C 142 124 151 118 159 112 Z"
            fill="url(#lm-horn-grad)"
          />
        </g>

        {/* Right Blunt Butter-Yellow Horn */}
        <g ref={rightHornRef}>
          <path
            d="M 241 112 C 251 93 264 86 273 92 C 282 98 281 117 268 132 C 258 124 249 118 241 112 Z"
            fill="url(#lm-horn-grad)"
          />
        </g>

        {/* Plump Bottom-Heavy Pear-Mochi Body */}
        <path
          d="M 200 96 C 248 96 276 132 287 186 C 299 242 308 286 278 308 C 254 324 226 324 200 324 C 174 324 146 324 122 308 C 92 286 101 242 113 186 C 124 132 152 96 200 96 Z"
          fill="url(#lm-body-grad)"
        />

        {/* Clipped Interior Details: Forehead Scallops, Belly Patch & Matte Ambient Occlusion */}
        <g clipPath="url(#lm-body-clip)">
          {/* Forehead 3-Lobe Scalloped Ice-Blue Patch */}
          <path
            d="M 154 90 L 246 90 L 244 122 C 240 134 224 135 218 125 C 213 139 187 139 182 125 C 176 135 160 134 156 122 Z"
            fill="url(#lm-forehead-grad)"
          />

          {/* Large Rounded Ice-Blue Belly Patch */}
          <ellipse cx="200" cy="282" rx="68" ry="62" fill="url(#lm-belly-grad)" />

          {/* Signature 3-Lobe Scalloped Top Accent inside Belly Patch */}
          <path
            d="M 154 244 C 166 226 234 226 246 244 C 242 257 224 258 218 247 C 212 263 188 263 182 247 C 176 258 158 257 154 244 Z"
            fill="#E3F5FE"
            opacity="0.62"
          />

          {/* OUTFIT SLOT (Clipped cleanly to pear-mochi body so clothes hug Kindy & receive 2.5D shading) */}
          {equippedAccessories.outfit === 'tuxedo' && (
            <g>
              {/* Tailored Deep-Navy Tuxedo Jacket */}
              <path
                d="M 94 205 Q 200 218 306 205 L 312 332 L 88 332 Z"
                fill="url(#lm-outfit-tux)"
              />
              {/* Crisp White Tuxedo Shirt V-Front */}
              <path d="M 164 206 L 236 206 L 200 278 Z" fill="#F8FAFC" />
              <line x1="200" y1="218" x2="200" y2="275" stroke="#D5E2EE" strokeWidth="1.6" />
              {/* Sleek Satin Jacket Lapels */}
              <path
                d="M 162 206 L 146 232 L 160 238 L 154 248 L 200 282 L 164 206 Z"
                fill="#2B4B6E"
              />
              <path
                d="M 238 206 L 254 232 L 240 238 L 246 248 L 200 282 L 236 206 Z"
                fill="#2B4B6E"
              />
              {/* Center Coat Seam & Two Butter-Gold Buttons */}
              <line x1="200" y1="280" x2="200" y2="328" stroke="#0C1928" strokeWidth="2.2" />
              <circle cx="200" cy="292" r="4.2" fill="#FEE88C" stroke="#CFA93D" strokeWidth="1" />
              <circle cx="200" cy="310" r="4.2" fill="#FEE88C" stroke="#CFA93D" strokeWidth="1" />
              {/* Crisp White Breast Pocket Square */}
              <path d="M 238 250 L 250 241 L 259 250 Z" fill="#FFFFFF" />
              <line x1="234" y1="250" x2="262" y2="250" stroke="#31547A" strokeWidth="2.6" strokeLinecap="round" />
              {/* Built-in Mini Formal Bowtie (hides neatly if user stacks neck bowtie/scarf) */}
              {!equippedAccessories.neck && (
                <g transform="translate(200 218)">
                  <path d="M -3 0 L -18 -7 C -21 -3 -21 5 -18 8 L -3 2 Z" fill="#0F2033" />
                  <path d="M 3 0 L 18 -7 C 21 -3 21 5 18 8 L 3 2 Z" fill="#0F2033" />
                  <rect x="-4.5" y="-4" width="9" height="9" rx="3.5" fill="#233E5B" />
                </g>
              )}
            </g>
          )}

          {equippedAccessories.outfit === 'dress' && (
            <g>
              {/* Soft Pastel Blush-Pink Sundress Bodice & Skirt */}
              <path
                d="M 94 205 Q 200 220 306 205 L 314 332 L 86 332 Z"
                fill="url(#lm-outfit-dress)"
              />
              {/* Scalloped Cream Peter-Pan Collar Trim */}
              <path
                d="M 136 208 C 148 225 178 228 200 216 C 222 228 252 225 264 208 C 244 214 156 214 136 208 Z"
                fill="#FFF8F1"
              />
              {/* Gentle Vertical Skirt Pleat Lines */}
              <g stroke="#DE89A7" strokeWidth="2" strokeLinecap="round" opacity="0.45">
                <line x1="146" y1="260" x2="136" y2="320" />
                <line x1="173" y1="262" x2="169" y2="322" />
                <line x1="200" y1="263" x2="200" y2="323" />
                <line x1="227" y1="262" x2="231" y2="322" />
                <line x1="254" y1="260" x2="264" y2="320" />
              </g>
              {/* Butter-Yellow Waist Ribbon Sash & Cute Bow */}
              <path
                d="M 98 244 Q 200 258 302 244"
                fill="none"
                stroke="#FEE88C"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <path
                d="M 197 252 L 185 268"
                stroke="#F5D35E"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                d="M 203 252 L 215 268"
                stroke="#F5D35E"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path d="M 197 251 L 178 242 C 174 247 174 256 179 260 L 197 254 Z" fill="#FFF3B8" stroke="#E5C050" strokeWidth="1.2" />
              <path d="M 203 251 L 222 242 C 226 247 226 256 221 260 L 203 254 Z" fill="#FFF3B8" stroke="#E5C050" strokeWidth="1.2" />
              <rect x="195" y="246.5" width="10" height="11" rx="4.5" fill="#FEE88C" stroke="#E5C050" strokeWidth="1.2" />
            </g>
          )}

          {equippedAccessories.outfit === 'soccer_jersey' && (
            <g>
              {/* Clean Torso-Only Soccer Jersey (Matches Tuxedo Silhouette, Bare Flipper Arms) */}
              <g clipPath="url(#lm-soccer-clip)">
                {/* Crisp White Jersey Base */}
                <rect x="88" y="204" width="224" height="128" fill="#F8FBFE" />

                {/* 3 Signature Sky-Blue Gradient Vertical Stripes */}
                <rect x="130" y="204" width="26" height="128" fill="url(#lm-outfit-soccer-stripe)" />
                <rect x="184" y="204" width="32" height="128" fill="url(#lm-outfit-soccer-stripe)" />
                <rect x="244" y="204" width="26" height="128" fill="url(#lm-outfit-soccer-stripe)" />

                {/* Left Chest: Original Kindy Star-Sparkle Sportswear Mark */}
                <g transform="translate(169 249)">
                  <circle cx="0" cy="0" r="8.5" fill="#172B47" />
                  <path
                    d="M 0 -6.2 Q 0.4 -0.4 6.2 0 Q 0.4 0.4 0 6.2 Q -0.4 0.4 -6.2 0 Q -0.4 -0.4 0 -6.2 Z"
                    fill="#FEE88C"
                  />
                  <circle cx="0" cy="0" r="1.6" fill="#FFFFFF" />
                </g>

                {/* Center Chest: Golden Kindy Champion Star Shield */}
                <g transform="translate(200 249)">
                  <path
                    d="M -8.5 -9 L 8.5 -9 L 8.5 1 C 8.5 6.8 4 10.5 0 12 C -4 10.5 -8.5 6.8 -8.5 1 Z"
                    fill="#D8B145"
                    stroke="#FFF4C2"
                    strokeWidth="1.4"
                  />
                  <path
                    d="M -4.2 3 L -4.8 -3 L -1.8 -0.8 L 0 -4.8 L 1.8 -0.8 L 4.8 -3 L 4.2 3 Z"
                    fill="#FFF7D6"
                  />
                  <line x1="-3.5" y1="5.8" x2="3.5" y2="5.8" stroke="#FFF7D6" strokeWidth="1.3" strokeLinecap="round" />
                </g>

                {/* Right Chest: Original Kindy FC Club Crest (K Shield + 3 Stars) */}
                <g transform="translate(231 250)">
                  {/* 3 Tiny Gold Stars */}
                  <circle cx="-5.5" cy="-12.5" r="1.5" fill="#D8B145" />
                  <circle cx="0" cy="-14.6" r="1.8" fill="#D8B145" />
                  <circle cx="5.5" cy="-12.5" r="1.5" fill="#D8B145" />
                  {/* Club Shield */}
                  <path
                    d="M -8.5 -9 L 8.5 -9 L 8.5 1 C 8.5 6.5 4.2 9.8 0 11.2 C -4.2 9.8 -8.5 6.5 -8.5 1 Z"
                    fill="#172B47"
                    stroke="#D8B145"
                    strokeWidth="2"
                  />
                  {/* Sky-Blue Diagonal Sash Inside Crest */}
                  <path d="M -7 -1 L 7 -7 L 7 -2 L -7 4 Z" fill="#77CCF8" opacity="0.85" />
                  <text
                    x="0"
                    y="3.5"
                    textAnchor="middle"
                    fill="#FFF8DC"
                    fontSize="9.5"
                    fontWeight="900"
                    fontFamily="system-ui, sans-serif"
                  >
                    K
                  </text>
                </g>

                {/* Subtle Bottom Hem Trim */}
                <line x1="96" y1="319" x2="304" y2="319" stroke="#172B47" strokeWidth="3" opacity="0.18" />
              </g>

              {/* Compact Navy & Sky-Blue V-Neck Collar (Smaller Version of Basketball V-Neck) */}
              <path
                d="M 171 211 L 200 230 L 229 211"
                fill="none"
                stroke="#172B47"
                strokeWidth="7.4"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <path
                d="M 172 211 L 200 228.5 L 228 211"
                fill="none"
                stroke="#85D2FA"
                strokeWidth="2.4"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </g>
          )}

          {equippedAccessories.outfit === 'basketball_jersey' && (
            <g>
              {/* Clipped Authentic Sleeveless Tank Silhouette (Exposes Kindy's Blue Shoulders & V-Neck) */}
              <g clipPath="url(#lm-bball-clip)">
                {/* Vibrant Crimson-Red Jersey Base */}
                <rect x="86" y="204" width="228" height="128" fill="url(#lm-outfit-bball-red)" />

                {/* Subtle Vertical Mesh Pinstripes */}
                <g stroke="#8E101E" strokeWidth="1.5" opacity="0.22">
                  <line x1="138" y1="205" x2="138" y2="328" />
                  <line x1="158" y1="205" x2="158" y2="328" />
                  <line x1="178" y1="205" x2="178" y2="328" />
                  <line x1="200" y1="205" x2="200" y2="328" />
                  <line x1="222" y1="205" x2="222" y2="328" />
                  <line x1="242" y1="205" x2="242" y2="328" />
                  <line x1="262" y1="205" x2="262" y2="328" />
                </g>

                {/* Golden-Yellow & White Vertical Side Panels (Left & Right) */}
                <rect x="96" y="246" width="16" height="86" fill="#FFD22B" />
                <rect x="112" y="246" width="5" height="86" fill="#FFFFFF" />
                <rect x="288" y="246" width="16" height="86" fill="#FFD22B" />
                <rect x="283" y="246" width="5" height="86" fill="#FFFFFF" />

                {/* Athletic Arched Wordmark 'KINDY' + Bold Number '2' */}
                <text
                  x="200"
                  y="262"
                  textAnchor="middle"
                  fill="#FFD22B"
                  fontSize="16.5"
                  fontWeight="900"
                  fontStyle="italic"
                  letterSpacing="1.6"
                  fontFamily="system-ui, -apple-system, sans-serif"
                  transform="translate(1.2 1.2)"
                  opacity="0.7"
                >
                  KINDY
                </text>
                <text
                  x="200"
                  y="262"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="16.5"
                  fontWeight="900"
                  fontStyle="italic"
                  letterSpacing="1.6"
                  fontFamily="system-ui, -apple-system, sans-serif"
                >
                  KINDY
                </text>

                {/* Bold Athletic Number 2 */}
                <text
                  x="200"
                  y="305"
                  textAnchor="middle"
                  fill="#FFD22B"
                  fontSize="43"
                  fontWeight="900"
                  fontFamily="system-ui, -apple-system, sans-serif"
                  transform="translate(1.8 1.8)"
                  opacity="0.75"
                >
                  2
                </text>
                <text
                  x="200"
                  y="305"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="43"
                  fontWeight="900"
                  fontFamily="system-ui, -apple-system, sans-serif"
                >
                  2
                </text>
              </g>

              {/* Flush Double Gold + White Armhole Trims & V-Neck Collar */}
              <path
                d="M 134 206 C 131 229 120 245 92 250"
                fill="none"
                stroke="#FFD22B"
                strokeWidth="7.5"
                strokeLinecap="round"
              />
              <path
                d="M 134 206 C 131 229 120 245 92 250"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M 266 206 C 269 229 280 245 308 250"
                fill="none"
                stroke="#FFD22B"
                strokeWidth="7.5"
                strokeLinecap="round"
              />
              <path
                d="M 266 206 C 269 229 280 245 308 250"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              {/* Soft Rounded Shoulder Strap Top Seams */}
              <path d="M 134 207 Q 146 202 159 206" fill="none" stroke="#FFD22B" strokeWidth="3.2" strokeLinecap="round" />
              <path d="M 241 206 Q 254 202 266 207" fill="none" stroke="#FFD22B" strokeWidth="3.2" strokeLinecap="round" />
              {/* V-Neck Double Gold & White Binding */}
              <path
                d="M 159 206 L 200 238 L 241 206"
                fill="none"
                stroke="#FFD22B"
                strokeWidth="8.2"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <path
                d="M 160 206 L 200 236.5 L 240 206"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2.6"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </g>
          )}

          {/* Subtle Velvety Diffuse Highlight & Bottom 2.5D Roundness Shade */}
          <ellipse cx="164" cy="145" rx="54" ry="44" fill="#FFFFFF" opacity="0.16" />
          <rect x="85" y="90" width="230" height="240" fill="url(#lm-body-ao)" />
        </g>

        {/* Flared Scalloped Skirt Hem for Dress (Extends Softly Outside Lower Pear Silhouette) */}
        {equippedAccessories.outfit === 'dress' && (
          <path
            d="M 103 295 C 97 308 106 319 124 318 C 138 327 160 328 176 322 C 190 329 210 329 224 322 C 240 328 262 327 276 318 C 294 319 303 308 297 295 C 276 308 242 315 200 315 C 158 315 124 308 103 295 Z"
            fill="#F4B2C8"
          />
        )}

        {/* Expressive 2.5D Face Group */}
        <g ref={faceGroupRef}>
          {/* Soft Rounded Sky-Slate Eyebrow Pills */}
          <rect
            ref={leftBrowRef}
            x="151"
            y="142.5"
            width="18"
            height="7"
            rx="3.5"
            fill="#669BC3"
            transform="translate(160 146) rotate(-11) translate(-160 -146)"
          />
          <rect
            ref={rightBrowRef}
            x="231"
            y="142.5"
            width="18"
            height="7"
            rx="3.5"
            fill="#669BC3"
            transform="translate(240 146) rotate(11) translate(-240 -146)"
          />

          {/* Soft Warm Peach Blush Ovals */}
          <ellipse
            ref={leftBlushRef}
            cx="140"
            cy="192"
            rx="15"
            ry="9.5"
            fill="url(#lm-blush-grad)"
            opacity="0.65"
          />
          <ellipse
            ref={rightBlushRef}
            cx="260"
            cy="192"
            rx="15"
            ry="9.5"
            fill="url(#lm-blush-grad)"
            opacity="0.65"
          />

          {/* Eye Mode 1: Normal Deep Navy Oval Eyes + Specular Catchlights + Smooth Blink */}
          <g ref={eyesNormalRef}>
            <g ref={pupilsRef}>
              <g ref={leftEyeBlinkRef}>
                <ellipse cx="160" cy="172" rx="11.2" ry="13.8" fill="#0F2033" />
                <ellipse cx="161" cy="178" rx="6.5" ry="4" fill="#1E3C5C" opacity="0.65" />
                <circle cx="156.2" cy="166.5" r="3.4" fill="#FFFFFF" />
                <circle cx="164" cy="177.5" r="1.4" fill="#FFFFFF" opacity="0.55" />
              </g>
              <g ref={rightEyeBlinkRef}>
                <ellipse cx="240" cy="172" rx="11.2" ry="13.8" fill="#0F2033" />
                <ellipse cx="241" cy="178" rx="6.5" ry="4" fill="#1E3C5C" opacity="0.65" />
                <circle cx="236.2" cy="166.5" r="3.4" fill="#FFFFFF" />
                <circle cx="244" cy="177.5" r="1.4" fill="#FFFFFF" opacity="0.55" />
              </g>
            </g>
          </g>

          {/* Eye Mode 2: Happy Curved Arches (^ ^) */}
          <g ref={eyesHappyRef} style={{ display: 'none' }}>
            <path
              d="M 149 175 Q 160 161 171 175"
              fill="none"
              stroke="#0F2033"
              strokeWidth="5.8"
              strokeLinecap="round"
            />
            <path
              d="M 229 175 Q 240 161 251 175"
              fill="none"
              stroke="#0F2033"
              strokeWidth="5.8"
              strokeLinecap="round"
            />
          </g>

          {/* Eye Mode 3: Dreamy Cozy Closed Eyes (u u) for Mochi & Warm Milk */}
          <g ref={eyesDreamyRef} style={{ display: 'none' }}>
            <path
              d="M 149 171 Q 160 183 171 171"
              fill="none"
              stroke="#0F2033"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <path
              d="M 229 171 Q 240 183 251 171"
              fill="none"
              stroke="#0F2033"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
          </g>

          {/* Eye Mode 4: Playful Friendly Wink (for Tap Wave) */}
          <g ref={eyesWinkRef} style={{ display: 'none' }}>
            <g ref={winkPupilRef}>
              <ellipse cx="160" cy="172" rx="11.2" ry="13.8" fill="#0F2033" />
              <ellipse cx="161" cy="178" rx="6.5" ry="4" fill="#1E3C5C" opacity="0.65" />
              <circle cx="156.2" cy="166.5" r="3.4" fill="#FFFFFF" />
            </g>
            <path
              d="M 229 175 Q 240 161 251 175"
              fill="none"
              stroke="#0F2033"
              strokeWidth="5.8"
              strokeLinecap="round"
            />
          </g>

          {/* Mouth Mode 1: Signature Centered Wavy 'w' Smile */}
          <path
            ref={mouthWavyRef}
            d="M 184.5 182 Q 192.2 191.5 200 183.5 Q 207.8 191.5 215.5 182"
            fill="none"
            stroke="#12273D"
            strokeWidth="5.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Mouth Mode 2: Joyful Open Smile */}
          <g ref={mouthOpenRef} style={{ display: 'none' }}>
            <path
              d="M 186 180 Q 200 182 214 180 C 214 196 208 201 200 201 C 192 201 186 196 186 180 Z"
              fill="#12273D"
            />
            <ellipse cx="200" cy="195" rx="7.5" ry="4.5" fill="#EA9095" />
          </g>

          {/* Mouth Mode 3: Rhythmic Chewing Mouth */}
          <g ref={mouthChewRef} style={{ display: 'none' }}>
            <ellipse cx="200" cy="186" rx="9.5" ry="8.5" fill="#12273D" />
            <ellipse cx="200" cy="190" rx="5.5" ry="3" fill="#EA9095" />
          </g>

          {/* Mouth Mode 4: Gentle Sipping 'o' Mouth */}
          <ellipse
            ref={mouthSipRef}
            cx="200"
            cy="186"
            rx="6.2"
            ry="7"
            fill="#12273D"
            style={{ display: 'none' }}
          />

          {/* FACE SLOT ACCESSORIES (Inherit 2.5D Spherical Gaze Parallax) */}
          {equippedAccessories.face === 'bandaid' && (
            <g transform="translate(136 189) rotate(-17)" filter="url(#lm-soft-shadow)">
              <rect x="-15" y="-6.2" width="30" height="12.4" rx="6.2" fill="#FBE6CF" />
              <rect x="-6" y="-5.6" width="12" height="11.2" rx="2.2" fill="#FFF8F0" />
              <circle cx="-10" cy="-2" r="1" fill="#D2A77D" />
              <circle cx="-10" cy="2" r="1" fill="#D2A77D" />
              <circle cx="10" cy="-2" r="1" fill="#D2A77D" />
              <circle cx="10" cy="2" r="1" fill="#D2A77D" />
            </g>
          )}

          {equippedAccessories.face === 'glasses' && (
            <g>
              {/* Soft translucent lens sheen */}
              <circle cx="160" cy="172" r="20.5" fill="#E8F6FE" opacity="0.18" />
              <circle cx="240" cy="172" r="20.5" fill="#E8F6FE" opacity="0.18" />
              <path
                d="M 148 164 Q 152 158 159 158"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2.4"
                strokeLinecap="round"
                opacity="0.55"
              />
              <path
                d="M 228 164 Q 232 158 239 158"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2.4"
                strokeLinecap="round"
                opacity="0.55"
              />
              {/* Matte deep-slate circular frames & gentle curved bridge */}
              <circle cx="160" cy="172" r="20.5" fill="none" stroke="#233C56" strokeWidth="4.2" />
              <circle cx="240" cy="172" r="20.5" fill="none" stroke="#233C56" strokeWidth="4.2" />
              <path
                d="M 180.5 170 Q 200 163 219.5 170"
                fill="none"
                stroke="#233C56"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <line x1="139.5" y1="169" x2="128" y2="165" stroke="#233C56" strokeWidth="3.6" strokeLinecap="round" />
              <line x1="260.5" y1="169" x2="272" y2="165" stroke="#233C56" strokeWidth="3.6" strokeLinecap="round" />
            </g>
          )}

          {equippedAccessories.face === 'star_shades' && (
            <g filter="url(#lm-soft-shadow)">
              {/* Left & Right Playful Butter-Yellow Matte Star Shades */}
              <g transform="translate(160 172)">
                <path
                  d="M 0 -24 L 6.8 -8.2 L 24 -6.8 L 10.6 4.4 L 14.8 21.2 L 0 12 L -14.8 21.2 L -10.6 4.4 L -24 -6.8 L -6.8 -8.2 Z"
                  fill="#FEE88C"
                  stroke="#D8B03C"
                  strokeWidth="2.8"
                  strokeLinejoin="round"
                />
                <path
                  d="M 0 -17.5 L 4.8 -6.2 L 17 -5 L 7.6 3.2 L 10.5 15 L 0 8.5 L -10.5 15 L -7.6 3.2 L -17 -5 L -4.8 -6.2 Z"
                  fill="#3C5875"
                  opacity="0.72"
                />
                <path d="M -8 -6 Q -2 -11 5 -6" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
              </g>
              <g transform="translate(240 172)">
                <path
                  d="M 0 -24 L 6.8 -8.2 L 24 -6.8 L 10.6 4.4 L 14.8 21.2 L 0 12 L -14.8 21.2 L -10.6 4.4 L -24 -6.8 L -6.8 -8.2 Z"
                  fill="#FEE88C"
                  stroke="#D8B03C"
                  strokeWidth="2.8"
                  strokeLinejoin="round"
                />
                <path
                  d="M 0 -17.5 L 4.8 -6.2 L 17 -5 L 7.6 3.2 L 10.5 15 L 0 8.5 L -10.5 15 L -7.6 3.2 L -17 -5 L -4.8 -6.2 Z"
                  fill="#3C5875"
                  opacity="0.72"
                />
                <path d="M -8 -6 Q -2 -11 5 -6" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
              </g>
              <path
                d="M 183 168 Q 200 161 217 168"
                fill="none"
                stroke="#D8B03C"
                strokeWidth="4.2"
                strokeLinecap="round"
              />
            </g>
          )}

          {equippedAccessories.face === 'heart_stickers' && (
            <g>
              {/* Soft Coral-Pink Mini Heart on Left Cheek */}
              <g transform="translate(136 189) rotate(-14)">
                <path
                  d="M 0 8 C -8 2 -10 -3 -7.2 -7 C -5 -10 -1.5 -9.5 0 -6.4 C 1.5 -9.5 5 -10 7.2 -7 C 10 -3 8 2 0 8 Z"
                  fill="#F4A5B5"
                  stroke="#FFFFFF"
                  strokeWidth="1.6"
                />
              </g>
              {/* Tiny Butter-Yellow Mini Heart + Dot on Right Cheek */}
              <g transform="translate(263 189) rotate(14)">
                <path
                  d="M 0 6.5 C -6.5 1.5 -8 -2.5 -5.8 -5.6 C -4 -8 -1.2 -7.6 0 -5.2 C 1.2 -7.6 4 -8 5.8 -5.6 C 8 -2.5 6.5 1.5 0 6.5 Z"
                  fill="#FEE88C"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
                <circle cx="9.5" cy="4.5" r="2.2" fill="#F4A5B5" />
              </g>
            </g>
          )}
        </g>

        {/* NECK SLOT ACCESSORIES (Sit Cleanly Above Belly, Behind Foreground Food/Drink Props) */}
        {equippedAccessories.neck === 'scarf' && (
          <g filter="url(#lm-soft-shadow)">
            {/* Draped rounded scarf tail on right chest */}
            <path
              d="M 224 214 L 249 212 C 253 226 254 246 247 256 C 240 262 227 260 223 252 C 221 242 222 226 224 214 Z"
              fill="url(#lm-acc-scarf)"
            />
            <line x1="230" y1="248" x2="245" y2="249" stroke="#C6E8D6" strokeWidth="3.5" strokeLinecap="round" />
            {/* Plump wrapped knit collar */}
            <path
              d="M 124 203 C 156 222 244 222 276 203 C 283 209 282 222 272 228 C 238 244 162 244 128 228 C 118 222 117 209 124 203 Z"
              fill="url(#lm-acc-scarf)"
            />
            {/* Subtle cozy knit vertical ribs */}
            <g stroke="#D9BC9B" strokeWidth="2.2" strokeLinecap="round" opacity="0.65">
              <line x1="154" y1="216" x2="152" y2="233" />
              <line x1="178" y1="221" x2="177" y2="238" />
              <line x1="202" y1="222" x2="202" y2="239" />
              <line x1="226" y1="220" x2="227" y2="237" />
              <line x1="250" y1="215" x2="252" y2="232" />
            </g>
          </g>
        )}

        {equippedAccessories.neck === 'bowtie' && (
          <g filter="url(#lm-soft-shadow)">
            {/* Left & Right Plump Ribbon Loops */}
            <path
              d="M 196 214 L 166 200 C 160 206 160 225 167 231 L 196 219 Z"
              fill="url(#lm-acc-bowtie)"
            />
            <path
              d="M 204 214 L 234 200 C 240 206 240 225 233 231 L 204 219 Z"
              fill="url(#lm-acc-bowtie)"
            />
            {/* Soft inner ribbon creases */}
            <line x1="176" y1="212" x2="192" y2="216" stroke="#C87568" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
            <line x1="224" y1="212" x2="208" y2="216" stroke="#C87568" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
            {/* Center Rounded Knot */}
            <rect x="191.5" y="206.5" width="17" height="19" rx="7.5" fill="url(#lm-acc-bowtie)" />
            <ellipse cx="198" cy="212" rx="3.5" ry="2.2" fill="#FFFFFF" opacity="0.35" />
          </g>
        )}

        {equippedAccessories.neck === 'star_necklace' && (
          <g filter="url(#lm-soft-shadow)">
            {/* Soft Rounded Slate Cord */}
            <path
              d="M 134 201 Q 200 236 266 201"
              fill="none"
              stroke="#5A7E9E"
              strokeWidth="3.4"
              strokeLinecap="round"
            />
            {/* Tiny Plump Butter-Yellow Star Charm */}
            <g transform="translate(200 228) scale(0.58)">
              <path
                d="M 0 -24 C 3.8 -24 6.8 -12.5 9.8 -9.5 C 12.8 -6.5 24.5 -7.5 25.5 -3.6 C 26.5 0.3 15.8 6.8 14.8 10.8 C 13.8 14.8 18.8 24.5 14.8 26.5 C 10.8 28.5 3 19.8 0 19.8 C -3 19.8 -10.8 28.5 -14.8 26.5 C -18.8 24.5 -13.8 14.8 -14.8 10.8 C -15.8 6.8 -26.5 0.3 -25.5 -3.6 C -24.5 -7.5 -12.8 -6.5 -9.8 -9.5 C -6.8 -12.5 -3.8 -24 0 -24 Z"
                fill="url(#lm-horn-grad)"
              />
            </g>
          </g>
        )}


        {/* HEAD SLOT ACCESSORIES (Secondary Bounce & Sway Follow-Through) */}
        <g ref={headAccessoryRef}>
          {equippedAccessories.head === 'beanie' && (
            <g filter="url(#lm-soft-shadow)">
              {/* Fluffy Cream Pom-Pom */}
              <circle cx="200" cy="60" r="12.5" fill="#FFF8E6" />
              <ellipse cx="196" cy="56" rx="5" ry="3.5" fill="#FFFFFF" opacity="0.65" />
              {/* Cozy Sage-Mint Knit Dome Nestling Between Horns */}
              <path
                d="M 152 103 C 153 72 173 61 200 61 C 227 61 247 72 248 103 Z"
                fill="url(#lm-acc-beanie)"
              />
              {/* Rolled Ribbed Cream Cuff */}
              <rect x="147" y="96" width="106" height="19" rx="9.5" fill="#F4FBF7" />
              <g stroke="#B4DBC6" strokeWidth="2.4" strokeLinecap="round" opacity="0.8">
                <line x1="164" y1="98.5" x2="164" y2="112.5" />
                <line x1="182" y1="98.5" x2="182" y2="112.5" />
                <line x1="200" y1="98.5" x2="200" y2="112.5" />
                <line x1="218" y1="98.5" x2="218" y2="112.5" />
                <line x1="236" y1="98.5" x2="236" y2="112.5" />
              </g>
            </g>
          )}

          {equippedAccessories.head === 'headphones' && (
            <g filter="url(#lm-soft-shadow)">
              {/* Padded Studio Headband Arching Cleanly Over Crown */}
              <path
                d="M 116 172 C 110 86 148 64 200 64 C 252 64 290 86 284 172"
                fill="none"
                stroke="#537594"
                strokeWidth="10"
                strokeLinecap="round"
              />
              <path
                d="M 172 67 Q 200 61 228 67"
                fill="none"
                stroke="#8CCBF0"
                strokeWidth="5"
                strokeLinecap="round"
              />
              {/* Left Plush Earcup */}
              <rect x="97" y="150" width="24" height="44" rx="12" fill="url(#lm-acc-hp)" />
              <rect x="117" y="155" width="7" height="34" rx="3.5" fill="#FEE88C" />
              {/* Right Plush Earcup */}
              <rect x="279" y="150" width="24" height="44" rx="12" fill="url(#lm-acc-hp)" />
              <rect x="276" y="155" width="7" height="34" rx="3.5" fill="#FEE88C" />
            </g>
          )}

          {equippedAccessories.head === 'beret' && (
            <g transform="translate(200 88) rotate(-10) translate(-200 -88)" filter="url(#lm-soft-shadow)">
              {/* Tiny Top Beret Stem */}
              <path
                d="M 197 67 Q 198 55 206 55"
                fill="none"
                stroke="#C68967"
                strokeWidth="4.2"
                strokeLinecap="round"
              />
              {/* Soft Slanted Pastel-Peach Beret Body */}
              <path
                d="M 148 97 C 144 74 168 62 204 63 C 238 64 258 78 250 99 C 242 110 156 110 148 97 Z"
                fill="url(#lm-acc-beret)"
              />
              <ellipse cx="182" cy="78" rx="22" ry="7" transform="rotate(-12 182 78)" fill="#FFF4EC" opacity="0.4" />
            </g>
          )}

          {equippedAccessories.head === 'crown' && (
            <g filter="url(#lm-soft-shadow)">
              <path
                d="M 171 95 L 168 66 L 185 78 L 200 58 L 215 78 L 232 66 L 229 95 C 228 100 216 102 200 102 C 184 102 172 100 171 95 Z"
                fill="url(#lm-horn-grad)"
              />
              <circle cx="168.5" cy="65" r="3.6" fill="#FFF4B8" />
              <circle cx="200" cy="57" r="4.2" fill="#FFF4B8" />
              <circle cx="231.5" cy="65" r="3.6" fill="#FFF4B8" />
              <circle cx="200" cy="88" r="4.5" fill="#8CCBF0" />
            </g>
          )}

          {equippedAccessories.head === 'sprout' && (
            <g filter="url(#lm-soft-shadow)">
              <path
                d="M 200 94 Q 200 76 200 68"
                fill="none"
                stroke="#6BA785"
                strokeWidth="4.6"
                strokeLinecap="round"
              />
              <path
                d="M 199 74 C 180 74 170 60 175 51 C 187 49 199 61 199 74 Z"
                fill="#A7DABE"
              />
              <path
                d="M 201 72 C 220 72 230 57 224 49 C 212 47 201 59 201 72 Z"
                fill="#C6E8D6"
              />
            </g>
          )}

          {equippedAccessories.head === 'bucket_hat' && (
            <g filter="url(#lm-soft-shadow)">
              {/* Soft Sky-Cream Bucket Hat Crown Nestling Between Horns */}
              <path
                d="M 160 100 L 169 66 C 172 58 184 55 200 55 C 216 55 228 58 231 66 L 240 100 Z"
                fill="url(#lm-acc-bucket)"
              />
              {/* Soft Drooping Wide Brim */}
              <path
                d="M 136 108 C 141 92 167 87 200 87 C 233 87 259 92 264 108 C 266 116 239 119 200 119 C 161 119 134 116 136 108 Z"
                fill="#EBF6FD"
              />
              {/* Stitched Crown Band & Tiny White Cloud Patch */}
              <path
                d="M 160 95 Q 200 103 240 95"
                fill="none"
                stroke="#8CCBF0"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <g transform="translate(200 77)">
                <circle cx="0" cy="-1" r="6" fill="#FFFFFF" />
                <circle cx="-6" cy="1.5" r="4.5" fill="#FFFFFF" />
                <circle cx="6" cy="1.5" r="4.5" fill="#FFFFFF" />
                <rect x="-6.5" y="1" width="13" height="5" rx="2.5" fill="#FFFFFF" />
              </g>
            </g>
          )}

          {equippedAccessories.head === 'halo_cloud' && (
            <g filter="url(#lm-soft-shadow)">
              {/* Tiny Fluffy Cream Cloud Floating Gently Above Kindy's Crown */}
              <path
                d="M 166 72 C 154 72 148 64 150 55 C 152 47 160 42 169 43 C 173 30 186 24 200 25 C 213 26 223 34 226 44 C 238 43 249 50 250 59 C 251 68 243 72 232 72 Z"
                fill="#FFFDF6"
              />
              <ellipse cx="186" cy="40" rx="14" ry="5.5" transform="rotate(-14 186 40)" fill="#FFFFFF" opacity="0.7" />
              {/* Tiny Sparkling Star Droplets */}
              <path
                d="M 171 78 Q 171 83 176 83 Q 171 83 171 88 Q 171 83 166 83 Q 171 83 171 78 Z"
                fill="#FEE88C"
              />
              <circle cx="228" cy="82" r="3.4" fill="#C6E8F8" />
            </g>
          )}
        </g>

        {/* Floating Crunchy Cookie Crumbs */}
        <g ref={crumbsGroupRef} style={{ display: 'none' }} opacity="0">
          <circle cx="-18" cy="-4" r="3" fill="#DFB065" />
          <circle cx="19" cy="-2" r="2.6" fill="#6D4832" />
          <circle cx="-10" cy="9" r="2.2" fill="#C48F47" />
          <circle cx="11" cy="11" r="2.8" fill="#E9C27B" />
        </g>

        {/* Synchronized 2.5D Food & Drink Prop Layer */}
        <g ref={propGroupRef} style={{ display: 'none' }} opacity="0" filter="url(#lm-soft-shadow)">
          {/* Food 1: Classic Round Chocolate-Chip Cookie */}
          <g ref={propBiscuitRef} style={{ display: 'none' }} mask="url(#lm-biscuit-mask)">
            {/* Soft organic baked round cookie base */}
            <path
              d="M 0 -22 C 9 -23 18 -18 21 -10 C 24 -2 23 8 18 15 C 12 22 3 24 -6 22 C -15 20 -22 13 -23 4 C -24 -6 -19 -16 -11 -20 C -7 -22 -4 -22 0 -22 Z"
              fill="url(#lm-biscuit-grad)"
            />
            {/* Subtle soft baked highlight */}
            <ellipse
              cx="-6"
              cy="-9"
              rx="8.5"
              ry="4.5"
              transform="rotate(-24 -6 -9)"
              fill="#FFF6DE"
              opacity="0.34"
            />
            {/* Plump rounded dark-cocoa chocolate chips */}
            <ellipse cx="-8" cy="-6" rx="3.4" ry="2.8" transform="rotate(-14 -8 -6)" fill="#5C3B28" />
            <ellipse cx="7" cy="-9" rx="3.1" ry="2.6" transform="rotate(18 7 -9)" fill="#6C4630" />
            <ellipse cx="11" cy="4" rx="3.5" ry="2.9" transform="rotate(-10 11 4)" fill="#5C3B28" />
            <ellipse cx="-2" cy="5" rx="3.2" ry="2.7" transform="rotate(12 -2 5)" fill="#6C4630" />
            <ellipse cx="-12" cy="8" rx="2.9" ry="2.5" transform="rotate(-20 -12 8)" fill="#5C3B28" />
            <ellipse cx="2" cy="14" rx="2.6" ry="2.2" fill="#6C4630" />
          </g>

          {/* Food 2: Pillowy Sage-Mint Mochi */}
          <g ref={propMochiRef} style={{ display: 'none' }}>
            <path
              d="M -25 6 C -26 -11 -14 -21 0 -21 C 14 -21 26 -11 25 6 C 24 18 14 22 0 22 C -14 22 -24 18 -25 6 Z"
              fill="url(#lm-mochi-grad)"
            />
            <ellipse cx="-7" cy="-9" rx="7.5" ry="4" transform="rotate(-18 -7 -9)" fill="#FFFFFF" opacity="0.55" />
            <circle cx="9" cy="-4" r="2.2" fill="#7FB598" opacity="0.45" />
          </g>

          {/* Drink: Warm Cloud Milk Ceramic Mug + Steam */}
          <g ref={propMilkRef} style={{ display: 'none' }}>
            {/* Rising Warm Steam Wisps */}
            <g ref={steamGroupRef} style={{ display: 'none' }} opacity="0">
              <path
                d="M -9 -25 Q -13 -34 -8 -42"
                fill="none"
                stroke="#B9D9EE"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <path
                d="M 1 -28 Q 6 -38 0 -48"
                fill="none"
                stroke="#CBE3F4"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M 11 -25 Q 15 -34 10 -41"
                fill="none"
                stroke="#B9D9EE"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            </g>
            {/* Cup Handle */}
            <path
              d="M 20 -9 C 31 -9 31 11 20 11"
              fill="none"
              stroke="#9FD2F2"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Cup Body */}
            <path
              d="M -21 -16 L 21 -16 L 18 15 C 17 22 10 25 0 25 C -10 25 -17 22 -18 15 Z"
              fill="url(#lm-cup-grad)"
            />
            {/* Warm Milk Surface Rim */}
            <ellipse cx="0" cy="-16" rx="21" ry="5.5" fill="#F8FAFC" stroke="#D5E2EE" strokeWidth="1.5" />
            <ellipse cx="0" cy="-15.5" rx="16" ry="3.2" fill="#FFF7DF" />
            {/* Tiny Butter-Yellow Star Emblem on Mug */}
            <path
              d="M 0 -2 Q 0 5 7 5 Q 0 5 0 12 Q 0 5 -7 5 Q 0 5 0 -2 Z"
              fill="#FEE88C"
            />
          </g>
        </g>

        {/* Polished Organic Tapered-Blunt Flipper Arms (Tapered Silhouette, Smooth Blunt Rounded Tip) */}
        <g ref={leftArmRef}>
          <path
            d="M 118 195 C 106 193 96 205 88 223 C 77 247 75 266 85 275 C 95 284 111 278 120 258 C 128 238 128 197 118 195 Z"
            fill="url(#lm-arm-grad)"
          />
          <ellipse
            cx="98"
            cy="238"
            rx="6.8"
            ry="15"
            transform="rotate(22 98 238)"
            fill="#FFFFFF"
            opacity="0.16"
          />

          {/* ALL HAND SLOT ACCESSORIES (Held Visibly IN FRONT OF Kindy's Left Flipper Hand) */}
          <g ref={handAccessoryFrontRef}>
            {equippedAccessories.hand === 'lollipop' && (
              <g transform="translate(86 256) rotate(-20)" filter="url(#lm-soft-shadow)">
                {/* Rounded Cream-White Lollipop Stick */}
                <line
                  x1="0"
                  y1="-28"
                  x2="0"
                  y2="22"
                  stroke="#F8FAFC"
                  strokeWidth="6.4"
                  strokeLinecap="round"
                />
                <line
                  x1="1.2"
                  y1="-28"
                  x2="1.2"
                  y2="22"
                  stroke="#D7E2EE"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                {/* Cute Pastel Ribbon Tie on Stick */}
                <path d="M 0 -22 L -11 -27 L -11 -17 Z" fill="#8CCBF0" />
                <path d="M 0 -22 L 11 -27 L 11 -17 Z" fill="#8CCBF0" />
                <circle cx="0" cy="-22" r="3" fill="#52B3EC" />
                {/* Plump Round Swirl Candy Head */}
                <circle cx="0" cy="-50" r="24" fill="url(#lm-acc-lollipop)" stroke="#FFFFFF" strokeWidth="2.4" />
                {/* Creamy & Butter-Yellow Spiral Swirl */}
                <path
                  d="M 0 -50 C 4 -50 6 -46 3 -43 C -1 -39 -9 -41 -10 -48 C -11 -57 -2 -64 7 -62 C 17 -60 21 -48 16 -38 C 12 -31 2 -28 -6 -30"
                  fill="none"
                  stroke="#FFF9F0"
                  strokeWidth="4.4"
                  strokeLinecap="round"
                />
                <path
                  d="M -2 -51 C -6 -53 -6 -58 -1 -60 C 6 -62 14 -57 14 -49"
                  fill="none"
                  stroke="#FEE88C"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                {/* Soft Candy Specular Highlight */}
                <ellipse
                  cx="-8"
                  cy="-61"
                  rx="6.5"
                  ry="3.2"
                  transform="rotate(-28 -8 -61)"
                  fill="#FFFFFF"
                  opacity="0.7"
                />
              </g>
            )}

            {equippedAccessories.hand === 'ice_cream' && (
              <g transform="translate(86 254) rotate(-16)" filter="url(#lm-soft-shadow)">
                {/* Golden Waffle Cone */}
                <path
                  d="M -16 -8 L 16 -8 L 2.5 28 C 1.5 31 -1.5 31 -2.5 28 Z"
                  fill="url(#lm-acc-cone)"
                />
                {/* Subtle Waffle Grid Lines */}
                <g stroke="#B57E35" strokeWidth="1.4" strokeLinecap="round" opacity="0.55">
                  <line x1="-11" y1="-4" x2="6" y2="16" />
                  <line x1="-3" y1="-6" x2="10" y2="9" />
                  <line x1="11" y1="-4" x2="-6" y2="16" />
                  <line x1="3" y1="-6" x2="-10" y2="9" />
                </g>
                {/* Mint-Sage Left Scoop */}
                <circle cx="-9" cy="-16" r="13.5" fill="#C6E8D6" />
                {/* Strawberry-Pink Right Scoop */}
                <circle cx="9" cy="-16" r="13.5" fill="#F9C0D1" />
                {/* Soft Butter-Vanilla Top Scoop */}
                <circle cx="0" cy="-30" r="14.5" fill="#FFF6DE" />
                <ellipse
                  cx="-5"
                  cy="-35"
                  rx="5"
                  ry="2.6"
                  transform="rotate(-24 -5 -35)"
                  fill="#FFFFFF"
                  opacity="0.75"
                />
                {/* Scalloped Scoop Drip Rim */}
                <path
                  d="M -18 -10 Q -12 -3 -6 -10 Q 0 -3 6 -10 Q 12 -3 18 -10"
                  fill="none"
                  stroke="#F6D5DF"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                {/* Colorful Pastel Sprinkles + Cherry on Top */}
                <line x1="-8" y1="-28" x2="-4" y2="-25" stroke="#8CCBF0" strokeWidth="2.4" strokeLinecap="round" />
                <line x1="5" y1="-31" x2="9" y2="-28" stroke="#F493AC" strokeWidth="2.4" strokeLinecap="round" />
                <line x1="0" y1="-22" x2="4" y2="-20" stroke="#7AC69E" strokeWidth="2.4" strokeLinecap="round" />
                <line x1="-11" y1="-16" x2="-8" y2="-13" stroke="#FEE88C" strokeWidth="2.4" strokeLinecap="round" />
                <circle cx="1" cy="-45" r="4.6" fill="#E85A6B" />
                <circle cx="-0.5" cy="-46.5" r="1.4" fill="#FFFFFF" opacity="0.7" />
              </g>
            )}

            {equippedAccessories.hand === 'clover_umbrella' && (
              <g transform="translate(86 256) rotate(-14)" filter="url(#lm-soft-shadow)">
                {/* Curved Warm Wood Handle & Shaft */}
                <path
                  d="M 0 -76 L 0 18 C 0 30 14 30 14 19"
                  fill="none"
                  stroke="#C79E78"
                  strokeWidth="6.2"
                  strokeLinecap="round"
                />
                {/* Scalloped Sage-Mint Clover Parasol Canopy */}
                <path
                  d="M -52 -58 C -50 -92 -24 -108 0 -108 C 24 -108 50 -92 52 -58 C 38 -66 26 -64 16 -56 C 6 -65 -6 -65 -16 -56 C -26 -64 -38 -66 -52 -58 Z"
                  fill="url(#lm-acc-beanie)"
                />
                <path
                  d="M 0 -108 Q -15 -84 -16 -56"
                  fill="none"
                  stroke="#8BC2A4"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  opacity="0.7"
                />
                <path
                  d="M 0 -108 Q 15 -84 16 -56"
                  fill="none"
                  stroke="#8BC2A4"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  opacity="0.7"
                />
                <circle cx="0" cy="-111" r="4.5" fill="#FEE88C" />
              </g>
            )}

            {equippedAccessories.hand === 'star_wand' && (
              <g transform="translate(86 258) rotate(-24)" filter="url(#lm-soft-shadow)">
                {/* Flowing Sky-Blue & Coral Ribbons */}
                <path
                  d="M -1 -54 C -18 -40 -14 -24 -22 -12"
                  fill="none"
                  stroke="#8CCBF0"
                  strokeWidth="5.2"
                  strokeLinecap="round"
                />
                <path
                  d="M 2 -52 C 14 -38 11 -26 18 -16"
                  fill="none"
                  stroke="#F4B2A6"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                />
                {/* Warm Cream-Wood Wand Stick */}
                <line x1="0" y1="16" x2="0" y2="-62" stroke="#E0C39E" strokeWidth="7.5" strokeLinecap="round" />
                {/* Plump Butter-Yellow Star Head */}
                <path
                  d="M 0 -94 L 8 -76 L 27 -74 L 13 -61 L 17 -42 L 0 -52 L -17 -42 L -13 -61 L -27 -74 L -8 -76 Z"
                  fill="url(#lm-horn-grad)"
                />
                <circle cx="-4" cy="-73" r="3.5" fill="#FFFFFF" opacity="0.55" />
              </g>
            )}

            {equippedAccessories.hand === 'glow_lantern' && (
              <g transform="translate(86 258)" filter="url(#lm-soft-shadow)">
                {/* Soft Warm Glow Aura */}
                <circle cx="-4" cy="36" r="42" fill="url(#lm-acc-lantern-glow)" />
                {/* Curved Handle Hook */}
                <path
                  d="M 4 -6 C 4 -18 -14 -18 -14 -4 L -14 10"
                  fill="none"
                  stroke="#607F9C"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                />
                {/* Lantern Cap & Base */}
                <rect x="-22" y="9" width="36" height="7" rx="3.5" fill="#4E6D8A" />
                <rect x="-21" y="54" width="34" height="7" rx="3.5" fill="#4E6D8A" />
                {/* Glowing Cream-Glass Lantern Body */}
                <rect x="-22" y="15" width="36" height="40" rx="13" fill="#FFF6C8" stroke="#E5C45F" strokeWidth="2.2" />
                {/* Warm Crescent Moon Inside */}
                <circle cx="-4" cy="35" r="10.5" fill="#FEE88C" />
                <circle cx="1" cy="32" r="7.8" fill="#FFF6C8" />
              </g>
            )}

            {equippedAccessories.hand === 'mini_plush' && (
              <g transform="translate(86 254) rotate(-10)" filter="url(#lm-soft-shadow)">
                {/* Mini Cloud Bear Ears */}
                <circle cx="-14" cy="-22" r="8.5" fill="url(#lm-acc-plush)" />
                <circle cx="14" cy="-22" r="8.5" fill="url(#lm-acc-plush)" />
                <circle cx="-14" cy="-22" r="4.2" fill="#F4C7C3" opacity="0.65" />
                <circle cx="14" cy="-22" r="4.2" fill="#F4C7C3" opacity="0.65" />
                {/* Squishy Cream Plush Body */}
                <ellipse cx="0" cy="4" rx="22" ry="23" fill="url(#lm-acc-plush)" />
                <ellipse cx="-6" cy="-6" rx="7" ry="4" transform="rotate(-18 -6 -6)" fill="#FFFFFF" opacity="0.55" />
                {/* Cute Button Eyes, Blush & Smile */}
                <circle cx="-7.5" cy="-1" r="2.6" fill="#0F2033" />
                <circle cx="7.5" cy="-1" r="2.6" fill="#0F2033" />
                <ellipse cx="-12.5" cy="4" rx="3.4" ry="2" fill="#F4A8B2" opacity="0.7" />
                <ellipse cx="12.5" cy="4" rx="3.4" ry="2" fill="#F4A8B2" opacity="0.7" />
                <path d="M -3.5 4 Q 0 7.5 3.5 4" fill="none" stroke="#0F2033" strokeWidth="2.1" strokeLinecap="round" />
                {/* Tiny Mint Scarf Bow */}
                <ellipse cx="0" cy="14" rx="8" ry="3.6" fill="#C6E8D6" />
              </g>
            )}

            {equippedAccessories.hand === 'journal_book' && (
              <g transform="translate(88 258) rotate(-14)" filter="url(#lm-soft-shadow)">
                {/* Coral Bookmark Ribbon */}
                <path d="M -5 22 L -5 34 L 0 29 L 5 34 L 5 22 Z" fill="#F4B2A6" />
                {/* Soft Sky-Blue Pocket Journal Cover */}
                <rect x="-22" y="-24" width="42" height="48" rx="7.5" fill="url(#lm-acc-journal)" />
                {/* Spine Shading */}
                <rect x="-22" y="-24" width="9" height="48" rx="4" fill="#5A9FC9" />
                {/* Cream Page Edge */}
                <rect x="17" y="-20" width="4.5" height="40" rx="2" fill="#FFFDF6" />
                {/* Butter-Yellow Star Emblem */}
                <path
                  d="M 2 -11 Q 2 -2 11 -2 Q 2 -2 2 7 Q 2 -2 -7 -2 Q 2 -2 2 -11 Z"
                  fill="#FEE88C"
                />
              </g>
            )}
          </g>
        </g>
        <g ref={rightArmRef}>
          <path
            d="M 282 195 C 294 193 304 205 312 223 C 323 247 325 266 315 275 C 305 284 289 278 280 258 C 272 238 272 197 282 195 Z"
            fill="url(#lm-arm-grad)"
          />
          <ellipse
            cx="302"
            cy="238"
            rx="6.8"
            ry="15"
            transform="rotate(-22 302 238)"
            fill="#FFFFFF"
            opacity="0.15"
          />
        </g>
      </g>
    </svg>
  );
}
