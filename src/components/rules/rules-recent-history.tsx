import { Link } from '@tanstack/react-router';
import { ChevronDown, Clock } from 'lucide-react';
import * as React from 'react';

import { useRulesProgress } from '@/components/rules/rules-progress-context';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import type { RulesProgressTrack } from '@/lib/rules-progress/types';
import { cn } from '@/lib/utils';

export function RulesResumeBar({
  track,
  pageId,
  className,
  onJump,
}: {
  track: RulesProgressTrack;
  /** When set, only sections from this topic are shown. */
  pageId?: string;
  className?: string;
  onJump?: (pageId: string, sectionId: string) => void;
}) {
  const { getRecentReads } = useRulesProgress();
  const [open, setOpen] = React.useState(false);

  const items = React.useMemo(() => {
    const limit = pageId ? 12 : 6;
    return getRecentReads(track, limit).filter(
      item => !pageId || item.pageId === pageId
    );
  }, [getRecentReads, pageId, track]);

  if (items.length === 0) return null;

  const label = pageId ? 'On this topic' : 'Resume';

  return (
    <Collapsible open={open} onOpenChange={setOpen} className={className}>
      <div className="border-border/50 flex items-center border-b px-3 py-1 lg:px-6">
        <CollapsibleTrigger className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 text-[11px] transition-colors">
          <Clock className="size-3 shrink-0" />
          <span>{label}</span>
          <span className="text-muted-foreground/70 tabular-nums">
            ({items.length})
          </span>
          <ChevronDown
            className={cn('size-3 transition-transform', open && 'rotate-180')}
          />
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent>
        <div className="flex scrollbar-none gap-1.5 overflow-x-auto px-3 py-2 lg:px-6">
          {items.map(item => (
            <ResumeChip
              key={`${item.pageId}:${item.sectionId}:${item.readAt}`}
              item={item}
              showPage={!pageId}
              onJump={onJump}
            />
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

function ResumeChip({
  item,
  showPage,
  onJump,
}: {
  item: {
    pageId: string;
    sectionId: string;
    sectionTitle: string;
    pageTitle: string;
  };
  showPage: boolean;
  onJump?: (pageId: string, sectionId: string) => void;
}) {
  const className =
    'hover:border-primary/40 shrink-0 rounded-md border bg-background/80 px-2 py-1 text-left text-[11px] transition-colors';

  if (onJump) {
    return (
      <button
        type="button"
        onClick={() => onJump(item.pageId, item.sectionId)}
        className={className}
      >
        {showPage && (
          <span className="text-muted-foreground block truncate">
            {item.pageTitle}
          </span>
        )}
        <span className="block max-w-[9rem] truncate font-medium">
          {item.sectionTitle}
        </span>
      </button>
    );
  }

  return (
    <Link
      to={`/rules/${item.pageId}?section=${encodeURIComponent(item.sectionId)}`}
      className={className}
    >
      {showPage && (
        <span className="text-muted-foreground block truncate">
          {item.pageTitle}
        </span>
      )}
      <span className="block max-w-[9rem] truncate font-medium">
        {item.sectionTitle}
      </span>
    </Link>
  );
}

/** @deprecated Use RulesResumeBar */
export const RulesRecentHistoryBar = RulesResumeBar;
