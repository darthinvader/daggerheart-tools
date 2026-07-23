/**
 * Shared compact card shell for roster PCs, foes, and picker tiles.
 */
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

export function BattleUnitCardShell({
  borderClass,
  bgClass,
  isSelected,
  isSpotlight,
  isDimmed,
  className,
  children,
}: {
  borderClass: string;
  bgClass?: string;
  isSelected?: boolean;
  isSpotlight?: boolean;
  isDimmed?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        'battle-unit-card relative overflow-hidden rounded-lg border border-l-4 transition-all hover:shadow-sm',
        borderClass,
        bgClass,
        isSelected && 'ring-primary shadow-sm ring-2',
        isSpotlight && 'shadow-md ring-2 ring-amber-400/70',
        isDimmed && 'opacity-60 grayscale-[0.25]',
        className
      )}
    >
      <div className="p-2">{children}</div>
    </div>
  );
}
