import { ArrowUp, Search } from 'lucide-react';
import * as React from 'react';

import { cn } from '@/lib/utils';

export interface ListGroup<T> {
  label: string;
  items: T[];
}

interface CompactListProps<T> {
  groups: ListGroup<T>[];
  selectedId: string | null;
  getItemId: (item: T) => string;
  renderItem: (item: T, isSelected: boolean) => React.ReactNode;
  emptyState?: React.ReactNode;
  itemCount?: number;
}

/**
 * Scrollable list with sticky category headers.
 *
 * Key behaviors:
 * - Single scroll container (the list itself)
 * - Sticky headers use solid background (no blur — blur is expensive and looks muddy)
 * - Selected item is scrolled into view automatically
 * - Group dividers are subtle (1px border) not heavy visual separators
 */
export function CompactList<T>({
  groups,
  selectedId,
  getItemId,
  renderItem,
  emptyState,
  itemCount,
}: CompactListProps<T>) {
  const listRef = React.useRef<HTMLDivElement>(null);
  const prevSelectedRef = React.useRef<string | null>(null);
  const [showBackToTop, setShowBackToTop] = React.useState(false);

  // Show/hide back-to-top based on scroll
  React.useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const onScroll = () => setShowBackToTop(el.scrollTop > 200);
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll selected item into view when selection changes via keyboard
  React.useEffect(() => {
    if (!selectedId || !listRef.current) return;
    // Only scroll if selection actually changed (not on every render)
    if (prevSelectedRef.current === selectedId) return;
    prevSelectedRef.current = selectedId;

    const el = listRef.current.querySelector(`[data-item-id="${selectedId}"]`);
    if (el) {
      el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [selectedId]);

  const totalItems =
    itemCount ?? groups.reduce((s, g) => s + g.items.length, 0);

  if (groups.length === 0 || totalItems === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6">
        {emptyState ?? (
          <>
            <Search className="text-muted-foreground/30 size-10" />
            <div className="text-center">
              <p className="text-muted-foreground text-sm font-medium">
                No items found
              </p>
              <p className="text-muted-foreground/60 mt-1 text-xs">
                Try adjusting your search or filters
              </p>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div
      ref={listRef}
      role="listbox"
      className="relative flex flex-1 flex-col overflow-y-auto overscroll-contain"
    >
      {groups.map((group, groupIndex) => (
        <div key={group.label}>
          {/* Sticky category header */}
          <div
            className={cn(
              'bg-background text-muted-foreground sticky top-0 z-10 flex items-center gap-2 px-3 py-2 text-[11px] font-semibold tracking-wider uppercase',
              groupIndex > 0 && 'border-t'
            )}
          >
            <span>{group.label}</span>
            <span className="text-muted-foreground/50 font-normal">
              {group.items.length}
            </span>
          </div>

          {/* Group items */}
          <div className="divide-border/40 divide-y">
            {group.items.map(item => {
              const id = getItemId(item);
              const isSelected = selectedId === id;
              return (
                <React.Fragment key={id}>
                  {renderItem(item, isSelected)}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      ))}

      {/* Bottom padding for mobile safe area */}
      <div className="h-4 shrink-0" />

      {/* Back to top button */}
      {showBackToTop && (
        <button
          onClick={() =>
            listRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
          }
          className="bg-background/90 border-border/50 text-muted-foreground hover:text-foreground absolute right-3 bottom-6 z-20 flex size-8 items-center justify-center rounded-full border shadow-sm backdrop-blur-sm transition-colors"
          aria-label="Back to top"
        >
          <ArrowUp className="size-3.5" />
        </button>
      )}
    </div>
  );
}
