import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

import type { EntityListViewMode } from './entity-list-toolbar';

export function EntitySplitLayout({
  viewMode,
  list,
  detail,
  emptyDetail,
  className,
}: {
  viewMode: EntityListViewMode;
  list: ReactNode;
  detail: ReactNode | null;
  emptyDetail?: ReactNode;
  className?: string;
}) {
  const splitActive = viewMode === 'split';

  if (!splitActive) {
    return <div className={cn('space-y-3', className)}>{list}</div>;
  }

  return (
    <div
      className={cn(
        'grid gap-4 md:grid-cols-[minmax(220px,280px)_minmax(0,1fr)]',
        className
      )}
    >
      <aside
        className="border-border/60 bg-muted/20 max-h-[min(70vh,42rem)] space-y-1 overflow-y-auto rounded-xl border p-2 md:sticky md:top-2"
        aria-label="Entity list"
      >
        {list}
      </aside>
      <div className="min-w-0">
        {detail ?? emptyDetail ?? (
          <div className="border-border/60 text-muted-foreground flex min-h-[12rem] items-center justify-center rounded-xl border border-dashed p-8 text-center text-sm">
            Select an entry from the list to edit details
          </div>
        )}
      </div>
    </div>
  );
}
