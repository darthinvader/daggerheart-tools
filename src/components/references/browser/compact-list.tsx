import { useVirtualizer } from '@tanstack/react-virtual';
import { ArrowUp, Search } from 'lucide-react';
import * as React from 'react';

import { cn } from '@/lib/utils';

export interface ListGroup<T> {
  label: string;
  items: T[];
}

type VirtualRow<T> =
  | { type: 'header'; label: string; count: number; key: string }
  | { type: 'item'; item: T; key: string };

interface CompactListProps<T> {
  groups: ListGroup<T>[];
  selectedId: string | null;
  getItemId: (item: T) => string;
  renderItem: (item: T, isSelected: boolean) => React.ReactNode;
  emptyState?: React.ReactNode;
  itemCount?: number;
}

const VIRTUALIZE_THRESHOLD = 80;
const ROW_ESTIMATE = 68;
const HEADER_ESTIMATE = 32;

function buildVirtualRows<T>(
  groups: ListGroup<T>[],
  getItemId: (item: T) => string
): VirtualRow<T>[] {
  const rows: VirtualRow<T>[] = [];
  for (const group of groups) {
    rows.push({
      type: 'header',
      label: group.label,
      count: group.items.length,
      key: `header-${group.label}`,
    });
    for (const item of group.items) {
      const id = getItemId(item);
      rows.push({ type: 'item', item, key: id });
    }
  }
  return rows;
}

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

  const totalItems =
    itemCount ?? groups.reduce((s, g) => s + g.items.length, 0);

  const virtualRows = React.useMemo(
    () => buildVirtualRows(groups, getItemId),
    [groups, getItemId]
  );

  const useVirtual = virtualRows.length > VIRTUALIZE_THRESHOLD;

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Virtual known limitation
  const virtualizer = useVirtualizer({
    count: useVirtual ? virtualRows.length : 0,
    getScrollElement: () => listRef.current,
    estimateSize: index =>
      virtualRows[index]?.type === 'header' ? HEADER_ESTIMATE : ROW_ESTIMATE,
    overscan: 8,
    enabled: useVirtual,
    measureElement:
      typeof window !== 'undefined'
        ? element => element.getBoundingClientRect().height
        : undefined,
  });

  React.useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const onScroll = () => setShowBackToTop(el.scrollTop > 200);
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  React.useEffect(() => {
    if (!selectedId || !listRef.current) return;
    if (prevSelectedRef.current === selectedId) return;
    prevSelectedRef.current = selectedId;

    const el = listRef.current.querySelector(`[data-item-id="${selectedId}"]`);
    if (el) {
      el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [selectedId]);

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

  const renderRow = (row: VirtualRow<T>, isSelected: boolean) => {
    if (row.type === 'header') {
      return (
        <div
          className={cn(
            'bg-background text-muted-foreground sticky top-0 z-10 flex items-center gap-2 px-3 py-2 text-[11px] font-semibold tracking-wider uppercase',
            row.key !== virtualRows[0]?.key && 'border-t'
          )}
        >
          <span>{row.label}</span>
          <span className="text-muted-foreground/50 font-normal">
            {row.count}
          </span>
        </div>
      );
    }

    return (
      <div data-item-id={getItemId(row.item)}>
        {renderItem(row.item, isSelected)}
      </div>
    );
  };

  if (useVirtual) {
    const items = virtualizer.getVirtualItems();
    return (
      <div
        ref={listRef}
        role="listbox"
        className="relative flex flex-1 flex-col overflow-y-auto overscroll-contain"
      >
        <div
          className="relative w-full"
          style={{ height: `${virtualizer.getTotalSize()}px` }}
        >
          {items.map(virtualItem => {
            const row = virtualRows[virtualItem.index];
            if (!row) return null;
            const isSelected =
              row.type === 'item' && selectedId === getItemId(row.item);
            return (
              <div
                key={row.key}
                data-index={virtualItem.index}
                ref={virtualizer.measureElement}
                className="border-border/40 absolute top-0 left-0 w-full border-b [content-visibility:auto]"
                style={{
                  transform: `translateY(${virtualItem.start}px)`,
                }}
              >
                {renderRow(row, isSelected)}
              </div>
            );
          })}
        </div>
        <div className="h-4 shrink-0" />
        {showBackToTop && (
          <button
            type="button"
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

  return (
    <div
      ref={listRef}
      role="listbox"
      className="relative flex flex-1 flex-col overflow-y-auto overscroll-contain"
    >
      {groups.map((group, groupIndex) => (
        <div key={group.label}>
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
          {group.items.map(item => {
            const id = getItemId(item);
            const isSelected = selectedId === id;
            return (
              <div
                key={id}
                className="[contain-intrinsic-size:0_68px] [content-visibility:auto]"
              >
                {renderItem(item, isSelected)}
              </div>
            );
          })}
        </div>
      ))}
      <div className="h-4 shrink-0" />
      {showBackToTop && (
        <button
          type="button"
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
