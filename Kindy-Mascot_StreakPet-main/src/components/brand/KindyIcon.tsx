import React from 'react';
import { KindyMonsterFace2D } from './KindyMonster2DAssets';

export interface KindyIconProps {
  /** Pixel width and height of the icon (defaults to 48) */
  size?: number;
  /** Visual framing for the official Monster Kindy 2D app icon */
  variant?: 'sky' | 'navy' | 'frost';
  /** Optional Tailwind or custom CSS classes */
  className?: string;
  /** Accessible label for standalone icon usage */
  title?: string;
}

/**
 * Official lineless flat-2D Monster Kindy app icon & squircle emblem (Version B).
 */
export const KindyIcon: React.FC<KindyIconProps> = ({
  size = 48,
  variant = 'sky',
  className = '',
  title = 'Logo Kindy',
}) => {
  const radiusStyle = { borderRadius: Math.round(size * 0.26) };

  if (variant === 'sky') {
    return (
      <span
        style={{ width: size, height: size, ...radiusStyle }}
        className={`inline-flex items-center justify-center overflow-hidden shrink-0 select-none ${className}`}
      >
        <KindyMonsterFace2D size={size} mood="icon" title={title} />
      </span>
    );
  }

  const bgClass = variant === 'navy' ? 'bg-[#0F2033]' : 'bg-[#EAF5FD] border border-[#D6E2EE]';

  return (
    <span
      style={{ width: size, height: size, ...radiusStyle }}
      className={`inline-flex items-center justify-center overflow-hidden shrink-0 select-none ${bgClass} ${className}`}
    >
      <KindyMonsterFace2D
        size={Math.round(size * 0.86)}
        mood="curious"
        title={title}
      />
    </span>
  );
};
