import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

/** Shared shell for inline kit slot editors (SRD, homebrew, custom). */
export function EquipmentSlotStudio({
  children,
  studio = true,
  className,
}: {
  children: ReactNode;
  studio?: boolean;
  className?: string;
}) {
  if (!studio) {
    return (
      <div className={cn('flex min-h-0 flex-1 flex-col space-y-4', className)}>
        {children}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'equipment-slot-studio flex min-h-0 flex-1 flex-col gap-1.5',
        className
      )}
    >
      {children}
    </div>
  );
}
