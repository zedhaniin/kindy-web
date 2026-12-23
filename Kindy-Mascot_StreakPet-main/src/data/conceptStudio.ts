export type ConceptId = 'seal' | 'monster';
export type ViewFilter = 'both' | ConceptId;
export type ArtworkKind = 'hero' | 'poses' | 'mobile';
export type MockupMoodId = 'calm' | 'anxious' | 'sad' | 'cozy' | 'hopeful';
export type CriterionId = 'warmth' | 'silhouette' | 'teenAppeal' | 'cardPeek';

export interface ArtworkItem {
  id: string;
  conceptId: ConceptId;
  kind: ArtworkKind;
  title: string;
  subtitle: string;
  aspectRatio: '1:1' | '9:16';
  src: string;
  pngFilename: string;
  details: string[];
}

export interface ConceptProfile {
  id: ConceptId;
  indexLabel: string;
  name: string;
  finishLabel: string;
  summary: string;
  heroSrc: string;
  posesSrc: string;
  mobileSrc: string;
}

export interface MockupMoodConfig {
  id: MockupMoodId;
  label: string;
  tone: 'calming' | 'soothing' | 'warm';
  glowColor: string;
  chipBg: string;
  chipBorder: string;
  headline: string;
  body: string;
  ctaLabel: string;
  completedCopy: string;
  glowNote: string;
}

export interface CriterionConfig {
  id: CriterionId;
  label: string;
  hint: string;
}

export interface VoteState {
  winner: ConceptId | null;
  criteria: Record<CriterionId, ConceptId | null>;
}

export const STUDIO_PALETTE = [
  { hex: '#F4F6F8', label: 'Off-White Canvas' },
  { hex: '#F8FAFC', label: 'Neo-Bento Card' },
  { hex: '#8CCBF0', label: 'Pastel Sky Blue' },
  { hex: '#C6E8F8', label: 'Pale Sky Glow' },
  { hex: '#FEE88C', label: 'Butter Yellow' },
  { hex: '#C6E8D6', label: 'Sage Mint' },
  { hex: '#0F2033', label: 'Deep Navy' },
] as const;

export const CONCEPTS: Record<ConceptId, ConceptProfile> = {
  seal: {
    id: 'seal',
    indexLabel: '01.',
    name: 'Chubby Baby Seal',
    finishLabel: 'Soft Matte 2.5D Clay-Vinyl',
    summary:
      'Plump capsule mochi silhouette with stubby side flippers, curled tucked tail, pale ice-blue belly, and tiny butter-yellow star charm.',
    heroSrc: '/src/assets/images/baby_seal_hero_1797912586107.jpg',
    posesSrc: '/src/assets/images/baby_seal_poses_1797912670942.jpg',
    mobileSrc: '/src/assets/images/baby_seal_mobile_ui_1797912722413.jpg',
  },
  monster: {
    id: 'monster',
    indexLabel: '02.',
    name: 'Friendly Little Monster',
    finishLabel: 'Velvety Matte 2.5D Plush-Clay',
    summary:
      'Squishy bottom-heavy pear mochi spirit with two tiny blunt butter-yellow horns, scalloped ice-blue patches, and zero scary features.',
    heroSrc: '/src/assets/images/friendly_monster_hero_1797912589410.jpg',
    posesSrc: '/src/assets/images/friendly_monster_poses_1797912716760.jpg',
    mobileSrc: '/src/assets/images/friendly_monster_mobile_ui_1797912718320.jpg',
  },
};

export const ARTWORKS: ArtworkItem[] = [
  {
    id: 'seal-hero',
    conceptId: 'seal',
    kind: 'hero',
    title: 'Baby Seal — Hero Portrait',
    subtitle: 'Front three-quarter sitting upright · Soft matte clay-vinyl',
    aspectRatio: '1:1',
    src: CONCEPTS.seal.heroSrc,
    pngFilename: 'baby-seal-hero-portrait.png',
    details: ['Baby-schema capsule silhouette', 'Butter-yellow star charm (#FEE88C)', 'Pale ice-blue belly (#C6E8F8)'],
  },
  {
    id: 'monster-hero',
    conceptId: 'monster',
    kind: 'hero',
    title: 'Friendly Little Monster — Hero Portrait',
    subtitle: 'Bottom-heavy pear mochi spirit · Velvety plush-clay',
    aspectRatio: '1:1',
    src: CONCEPTS.monster.heroSrc,
    pngFilename: 'friendly-monster-hero-portrait.png',
    details: ['Blunt butter-yellow horns (#FEE88C)', 'Scalloped sky-blue patches (#C6E8F8)', 'Sweet closed wavy smile, zero teeth'],
  },
  {
    id: 'seal-poses',
    conceptId: 'seal',
    kind: 'poses',
    title: 'Baby Seal — 2×2 Pose Sheet',
    subtitle: 'Reference-locked proportions across four emotional states',
    aspectRatio: '1:1',
    src: CONCEPTS.seal.posesSrc,
    pngFilename: 'baby-seal-2x2-poses.png',
    details: [
      'TL: Calm flipper wave greeting',
      'TR: Playful card-edge peek',
      'BL: Self-hug with sage-mint halo',
      'BR: Gentle celebration hop',
    ],
  },
  {
    id: 'monster-poses',
    conceptId: 'monster',
    kind: 'poses',
    title: 'Friendly Little Monster — 2×2 Pose Sheet',
    subtitle: 'Reference-locked proportions across four emotional states',
    aspectRatio: '1:1',
    src: CONCEPTS.monster.posesSrc,
    pngFilename: 'friendly-monster-2x2-poses.png',
    details: [
      'TL: Relaxed welcoming wave',
      'TR: Cheeky card-edge peek',
      'BL: Holding star cushion + sage halo',
      'BR: Floating proudly with cream card',
    ],
  },
  {
    id: 'seal-mobile',
    conceptId: 'seal',
    kind: 'mobile',
    title: 'Baby Seal — Mobile UI Concept',
    subtitle: '9:16 Neo-Bento check-in screen · Zero text wireframe',
    aspectRatio: '9:16',
    src: CONCEPTS.seal.mobileSrc,
    pngFilename: 'baby-seal-mobile-ui-preview.png',
    details: ['Pale sky ambient halo (#C6E8F8)', 'Soft #F8FAFC card + #D6E2EE border', 'Deep navy primary pill (#0F2033)'],
  },
  {
    id: 'monster-mobile',
    conceptId: 'monster',
    kind: 'mobile',
    title: 'Friendly Monster — Mobile UI Concept',
    subtitle: '9:16 Neo-Bento check-in screen · Zero text wireframe',
    aspectRatio: '9:16',
    src: CONCEPTS.monster.mobileSrc,
    pngFilename: 'friendly-monster-mobile-ui-preview.png',
    details: ['Pale sky ambient halo (#C6E8F8)', 'Butter & mint mood pills', 'Deep navy primary pill (#0F2033)'],
  },
];

export const MOCKUP_MOODS: MockupMoodConfig[] = [
  {
    id: 'calm',
    label: 'Calm',
    tone: 'calming',
    glowColor: '#C6E8F8',
    chipBg: '#C6E8F8',
    chipBorder: '#A9D8F1',
    headline: 'Steady and unhurried today',
    body: 'Take a quiet second to notice your breath. Nothing needs to be rushed right now.',
    ctaLabel: 'Save calm check-in',
    completedCopy: 'Check-in tucked away gently. Enjoy your calm pace.',
    glowNote: 'Sky-blue halo #C6E8F8',
  },
  {
    id: 'anxious',
    label: 'Anxious',
    tone: 'calming',
    glowColor: '#C6E8F8',
    chipBg: '#DCEFFB',
    chipBorder: '#8CCBF0',
    headline: 'A lot feels loud right now',
    body: 'Let’s slow the room down together—one 4-second inhale, one soft exhale. You are safe here.',
    ctaLabel: 'Breathe together',
    completedCopy: 'Nice and slow. Your check-in is logged with zero pressure.',
    glowNote: 'Calming sky shift #C6E8F8',
  },
  {
    id: 'sad',
    label: 'Sad',
    tone: 'soothing',
    glowColor: '#C6E8D6',
    chipBg: '#C6E8D6',
    chipBorder: '#9FD3B8',
    headline: 'Heavy days are allowed here',
    body: 'You don’t have to force a smile. I’ll just sit quietly beside you for a minute.',
    ctaLabel: 'Sit together quietly',
    completedCopy: 'Held gently for today. Rest as much as you need.',
    glowNote: 'Soothing sage shift #C6E8D6',
  },
  {
    id: 'cozy',
    label: 'Cozy',
    tone: 'soothing',
    glowColor: '#C6E8D6',
    chipBg: '#D8F1E4',
    chipBorder: '#B1DEC7',
    headline: 'Soft, safe, and recharging',
    body: 'Warm socks, quiet playlist, low-battery comfort. Good energy to protect.',
    ctaLabel: 'Log cozy moment',
    completedCopy: 'Saved to your gentle streak. Stay comfy.',
    glowNote: 'Sage-mint aura #C6E8D6',
  },
  {
    id: 'hopeful',
    label: 'Hopeful',
    tone: 'warm',
    glowColor: '#FEE88C',
    chipBg: '#FEE88C',
    chipBorder: '#F0D465',
    headline: 'A small bright spark today',
    body: 'Even tiny wins count. Want to note one gentle thing you’re looking forward to?',
    ctaLabel: 'Keep this spark',
    completedCopy: 'Spark saved for rainy days ahead.',
    glowNote: 'Butter-yellow glow #FEE88C',
  },
];

export const VOTE_CRITERIA: CriterionConfig[] = [
  {
    id: 'warmth',
    label: 'Emotional Warmth',
    hint: 'Which companion feels safer on anxious or heavy days?',
  },
  {
    id: 'silhouette',
    label: 'Silhouette Distinctiveness',
    hint: 'Which character feels more original and instantly recognizable?',
  },
  {
    id: 'teenAppeal',
    label: 'Gen Z / Teen Appeal',
    hint: 'Which mascot would teens actually keep on their home screen?',
  },
  {
    id: 'cardPeek',
    label: 'Card-Peek Charm',
    hint: 'Which one looks more delightful peeking over the neo-bento card?',
  },
];

/**
 * Same-origin HTML5 Canvas PNG exporter.
 * Draws the local same-origin asset onto an offscreen canvas and triggers a clean .png download.
 */
export async function downloadAssetAsPng(src: string, filename: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          throw new Error('Canvas 2D context unavailable');
        }
        ctx.drawImage(img, 0, 0);
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('PNG export returned empty blob'));
              return;
            }
            const url = URL.createObjectURL(blob);
            const anchor = document.createElement('a');
            anchor.href = url;
            anchor.download = filename.endsWith('.png') ? filename : `${filename}.png`;
            document.body.appendChild(anchor);
            anchor.click();
            document.body.removeChild(anchor);
            window.setTimeout(() => URL.revokeObjectURL(url), 1200);
            resolve();
          },
          'image/png',
          1
        );
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error(`Unable to load asset: ${src}`));
    img.src = src;
  });
}
