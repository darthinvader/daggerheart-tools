import type { CSSProperties } from 'react';
import { cn } from '@/lib/utils';
import type { TraitVisual } from '@/lib/utils/identity-trait-visuals';

export function IdentityTraitSwatch({
  visual,
  className,
  size = 'md',
}: {
  visual: TraitVisual;
  className?: string;
  size?: 'sm' | 'md';
}) {
  if (visual.variant === 'muted') {
    return (
      <span
        className={cn(
          'identity-trait-swatch identity-trait-swatch-muted',
          size === 'sm' && 'identity-trait-swatch-sm',
          className
        )}
        aria-hidden
      />
    );
  }

  if (visual.variant === 'split' && visual.swatch && visual.swatchSecondary) {
    return (
      <span
        className={cn(
          'identity-trait-swatch identity-trait-swatch-split',
          size === 'sm' && 'identity-trait-swatch-sm',
          className
        )}
        style={{
          background: `linear-gradient(135deg, ${visual.swatch} 0 50%, ${visual.swatchSecondary} 50% 100%)`,
        }}
        aria-hidden
      />
    );
  }

  if (!visual.swatch) return null;

  return (
    <span
      className={cn(
        'identity-trait-swatch',
        visual.variant === 'glow' && 'identity-trait-swatch-glow',
        size === 'sm' && 'identity-trait-swatch-sm',
        className
      )}
      style={{ '--trait-swatch': visual.swatch } as CSSProperties}
      aria-hidden
    />
  );
}
