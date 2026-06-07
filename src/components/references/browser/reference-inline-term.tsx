import type * as React from 'react';

import { SmartTooltip } from '@/components/ui/smart-tooltip';
import { cn } from '@/lib/utils';

const TERM_CLASS =
  'cursor-help font-inherit not-italic underline decoration-dotted decoration-muted-foreground/45 underline-offset-[3px] hover:decoration-foreground/55 transition-colors';

interface RefTermProps {
  hint: string;
  children: React.ReactNode;
  className?: string;
  side?: 'top' | 'right' | 'bottom' | 'left';
  /** Hide dotted underline until hover — good for badges and stat labels */
  subtle?: boolean;
}

const SUBTLE_CLASS =
  'cursor-help font-inherit not-italic underline decoration-transparent underline-offset-[3px] hover:decoration-muted-foreground/50';

/** Inline glossary term — hover or focus the word for a short definition. */
export function RefTerm({
  hint,
  children,
  className,
  side = 'top',
  subtle = false,
}: RefTermProps) {
  return (
    <SmartTooltip content={hint} side={side}>
      <dfn
        className={cn(subtle ? SUBTLE_CLASS : TERM_CLASS, className)}
        tabIndex={0}
      >
        {children}
      </dfn>
    </SmartTooltip>
  );
}
