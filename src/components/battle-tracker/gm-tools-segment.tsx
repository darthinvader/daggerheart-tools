/**
 * Shared chrome for GM table-controls: one neutral surface per tool, uniform
 * height, color only on icons/values inside. `ToolsDivider` separates the
 * logical groups (resources / rolls / rules / session / environment).
 */
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

export const toolsSegmentLabelClass =
  'text-muted-foreground text-[10px] font-semibold tracking-wider uppercase';

export function ToolsSegment({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        'bg-muted/40 flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-2',
        className
      )}
    >
      {children}
    </div>
  );
}

export function ToolsDivider() {
  return (
    <div
      aria-hidden="true"
      className="bg-muted-foreground/30 mx-0.5 h-4 w-px shrink-0"
    />
  );
}
