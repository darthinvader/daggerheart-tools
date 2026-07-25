/**
 * Homebrew History Panel
 *
 * Linear revision timeline for a homebrew item. Shown in the view/edit panel
 * so authors can see how released content changed over time.
 */
import { Clock, History } from 'lucide-react';

import { useHomebrewRevisions } from '@/features/homebrew/use-homebrew-query';
import { cn } from '@/lib/utils';

interface HomebrewHistoryPanelProps {
  homebrewId: string;
}

function formatRevisionTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function HomebrewHistoryPanel({
  homebrewId,
}: HomebrewHistoryPanelProps) {
  const {
    data: revisions,
    isLoading,
    isError,
  } = useHomebrewRevisions(homebrewId);

  // History is best-effort — if the query is denied or fails, hide the panel
  // rather than showing a misleading "no changes" state.
  if (isError) return null;

  if (isLoading) {
    return (
      <div className="gm-surface-card h-full rounded-lg p-3">
        <p className="text-muted-foreground text-xs">Loading history…</p>
      </div>
    );
  }

  if (!revisions || revisions.length === 0) {
    return (
      <div className="gm-surface-card h-full rounded-lg p-3">
        <div className="mb-2 flex items-center gap-1.5">
          <History className="size-3.5 text-violet-500" aria-hidden />
          <h3 className="text-[11px] font-semibold tracking-wide uppercase">
            History
          </h3>
        </div>
        <p className="text-muted-foreground text-xs">
          No changes recorded yet. History is captured each time this item is
          updated.
        </p>
      </div>
    );
  }

  return (
    <div className="gm-surface-card flex h-full flex-col rounded-lg">
      <div className="border-border/60 flex items-center gap-1.5 border-b p-3">
        <History className="size-3.5 text-violet-500" aria-hidden />
        <h3 className="text-[11px] font-semibold tracking-wide uppercase">
          History
        </h3>
        <span className="bg-background/60 ml-auto rounded px-1 text-[10px] leading-4 font-medium tabular-nums">
          {revisions.length}
        </span>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        <ol className="relative space-y-4 pl-4">
          {revisions.map((revision, index) => (
            <li
              key={revision.id}
              className={cn(
                'relative',
                index !== revisions.length - 1 &&
                  'after:bg-border/60 after:absolute after:top-4 after:left-[-13px] after:h-[calc(100%+1rem)] after:w-px'
              )}
            >
              <span
                className={cn(
                  'ring-background absolute top-1 left-[-17px] size-2 rounded-full ring-2',
                  index === 0 ? 'bg-violet-500' : 'bg-muted-foreground/40'
                )}
              />
              <p className="text-xs font-medium">
                {revision.changeSummary ?? 'Updated'}
              </p>
              <p className="text-muted-foreground mt-0.5 flex items-center gap-1 text-[11px]">
                <Clock className="size-3" aria-hidden />
                {formatRevisionTime(revision.createdAt)}
              </p>
              {revision.snapshot.name && (
                <p className="text-muted-foreground mt-1 truncate text-[11px]">
                  {revision.snapshot.name}
                </p>
              )}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
