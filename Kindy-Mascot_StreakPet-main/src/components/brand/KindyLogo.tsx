import React from 'react';
import { KindyWordmark2D } from './Kindy2DAssets';
import { KindyIcon } from './KindyIcon';
import { KindyMonsterFace2D, KindyMonsterMascot2D } from './KindyMonster2DAssets';

export interface KindyLogoProps {
  /** Preset size for the brand lockup (defaults to 'md') */
  size?: 'sm' | 'md' | 'lg';
  /** Horizontal lockup for top bars, stacked emblem lockup, or full-body mascot banner */
  layout?: 'horizontal' | 'stacked' | 'mascot';
  /** Surface tone for contrast pairing (defaults to 'light') */
  tone?: 'light' | 'sky' | 'dark';
  /** Optional explicit override for the Kindy mark pixel size */
  iconSize?: number;
  /** Optional extra classes on the lockup wrapper */
  className?: string;
}

const HORIZONTAL_SIZES = {
  sm: { icon: 32, text: 'text-[23px]', gap: 'gap-2.5' },
  md: { icon: 42, text: 'text-[31px]', gap: 'gap-3' },
  lg: { icon: 54, text: 'text-[40px]', gap: 'gap-3.5' },
} as const;

const STACKED_SIZES = {
  sm: { icon: 80, text: 'text-[30px]', gap: 'gap-2' },
  md: { icon: 112, text: 'text-[40px]', gap: 'gap-2.5' },
  lg: { icon: 138, text: 'text-[48px]', gap: 'gap-3' },
} as const;

const MASCOT_SIZES = {
  sm: { mascot: 68, text: 'text-[32px]', gap: 'gap-2.5' },
  md: { mascot: 92, text: 'text-[44px]', gap: 'gap-3' },
  lg: { mascot: 118, text: 'text-[54px]', gap: 'gap-4' },
} as const;

/**
 * Official lineless flat-2D Monster Kindy brand lockup system (Version B).
 */
export const KindyLogo: React.FC<KindyLogoProps> = ({
  size = 'md',
  layout = 'horizontal',
  tone = 'light',
  iconSize,
  className = '',
}) => {
  const wordmarkColor =
    tone === 'sky' || tone === 'dark' ? 'text-[#FFFFFF]' : 'text-[#2997DA]';

  if (layout === 'stacked') {
    const preset = STACKED_SIZES[size];
    return (
      <span
        className={`inline-flex flex-col items-center ${preset.gap} select-none whitespace-nowrap shrink-0 ${className}`}
        aria-label="kindy"
      >
        <KindyMonsterFace2D
          size={iconSize ?? preset.icon}
          mood="curious"
          title="Logo Kindy 2D"
        />
        <KindyWordmark2D colorClass={wordmarkColor} sizeClass={preset.text} />
      </span>
    );
  }

  if (layout === 'mascot') {
    const preset = MASCOT_SIZES[size];
    return (
      <span
        className={`inline-flex items-center ${preset.gap} select-none whitespace-nowrap shrink-0 ${className}`}
        aria-label="kindy"
      >
        <KindyMonsterMascot2D
          size={iconSize ?? preset.mascot}
          pose="celebrate"
          title="Maskot Kindy 2D melompat"
        />
        <KindyWordmark2D colorClass={wordmarkColor} sizeClass={preset.text} />
      </span>
    );
  }

  const preset = HORIZONTAL_SIZES[size];
  return (
    <span
      className={`inline-flex items-center ${preset.gap} select-none whitespace-nowrap shrink-0 ${className}`}
      aria-label="kindy"
    >
      <KindyIcon
        size={iconSize ?? preset.icon}
        variant={tone === 'dark' ? 'navy' : 'sky'}
        title="Logo Kindy 2D"
      />
      <KindyWordmark2D
        colorClass={tone === 'light' ? 'text-[#0F2033]' : wordmarkColor}
        sizeClass={preset.text}
      />
    </span>
  );
};
