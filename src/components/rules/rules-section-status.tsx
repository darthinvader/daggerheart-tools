import { Check } from 'lucide-react';

import { cn } from '@/lib/utils';

export type SectionReadState = 'unread' | 'read' | 'recent';

interface RulesSectionStatusProps {
  state: SectionReadState;
  index: number;
  size?: 'sm' | 'md';
  showTrailingTick?: boolean;
  className?: string;
}

export function getSectionReadState(
  isRead: boolean,
  isRecent: boolean
): SectionReadState {
  if (!isRead) return 'unread';
  if (isRecent) return 'recent';
  return 'read';
}

export function RulesSectionStatus({
  state,
  index,
  size = 'md',
  showTrailingTick = true,
  className,
}: RulesSectionStatusProps) {
  const dim = size === 'sm' ? 'size-5' : 'size-6';
  const iconDim = size === 'sm' ? 'size-3' : 'size-3.5';

  return (
    <div className={cn('flex shrink-0 items-center gap-2', className)}>
      <span
        className={cn(
          'flex items-center justify-center rounded-full font-semibold',
          dim,
          size === 'sm' ? 'text-[10px]' : 'text-xs',
          state === 'unread' && 'bg-muted text-muted-foreground',
          state === 'read' &&
            'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
          state === 'recent' &&
            'bg-emerald-500/25 text-emerald-500 shadow-sm ring-2 ring-emerald-400/60 dark:text-emerald-300'
        )}
        title={
          state === 'recent'
            ? 'Recently read'
            : state === 'read'
              ? 'Read'
              : undefined
        }
      >
        {state === 'unread' ? (
          index + 1
        ) : (
          <Check className={cn(iconDim, state === 'recent' && 'stroke-[3]')} />
        )}
      </span>
      {showTrailingTick && state !== 'unread' && (
        <Check
          className={cn(
            'shrink-0',
            size === 'sm' ? 'size-3.5' : 'size-4',
            state === 'recent'
              ? 'text-emerald-400 drop-shadow-[0_0_6px_rgba(52,211,153,0.55)]'
              : 'text-emerald-600/70 dark:text-emerald-500/70'
          )}
          aria-hidden
        />
      )}
    </div>
  );
}
