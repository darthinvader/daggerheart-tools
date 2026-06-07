import type * as React from 'react';

import { cn } from '@/lib/utils';

interface DetailMetaBadgesProps {
  children: React.ReactNode;
  className?: string;
}

/** Compact badge row for reference detail panels (replaces large gradient hero cards). */
export function DetailMetaBadges({
  children,
  className,
}: DetailMetaBadgesProps) {
  return (
    <div
      className={cn(
        'border-border/60 mb-4 flex flex-wrap items-center gap-2 border-b pb-3',
        className
      )}
    >
      {children}
    </div>
  );
}
