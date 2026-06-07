import { useVirtualizer } from '@tanstack/react-virtual';
import { ArrowUp, Search } from 'lucide-react';
import * as React from 'react';

import { cn, scrollContainerToTop } from '@/lib/utils';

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

const VIRTUALIZE_THRESHOLD = 16;
const ROW_ESTIMATE = 76;
const HEADER_ESTIMATE = 34;

function ListScrollShell({
  listRef,
  showBackToTop,
  onBackToTop,
  children,
}: {
  listRef: React.RefObject<HTMLDivElement | null>;
  showBackToTop: boolean;
  onBackToTop: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        ref={listRef}
        role="listbox"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain [overflow-anchor:none]"
      >
        {children}
      </div>
      {showBackToTop && (
        <div className="border-border/40 bg-background/95 shrink-0 border-t px-2 py-1.5 backdrop-blur-sm">
          <button
            type="button"
            onClick={onBackToTop}
            className="text-muted-foreground hover:text-foreground hover:bg-muted/60 flex w-full items-center justify-center gap-1.5 rounded-md py-1 text-xs font-medium transition-colors"
            aria-label="Back to top of list"
          >
            <ArrowUp className="size-3.5" />
            Back to top
          </button>
        </div>
      )}
    </div>
  );
}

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
    overscan: 5,
    enabled: useVirtual,
    measureElement: element => element.getBoundingClientRect().height,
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

    if (useVirtual) {
      const index = virtualRows.findIndex(
        row => row.type === 'item' && getItemId(row.item) === selectedId
      );
      if (index >= 0) {
        virtualizer.scrollToIndex(index, { align: 'auto' });
        return;
      }
    }

    const el = listRef.current.querySelector(`[data-item-id="${selectedId}"]`);
    el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [selectedId, useVirtual, virtualRows, getItemId, virtualizer]);

  const scrollToTop = React.useCallback(() => {
    const el = listRef.current;
    if (!el) return;

    if (useVirtual) {
      // Let virtualizer reconcile sizes while scrolling — avoids instant remount flash.
      virtualizer.scrollToIndex(0, { align: 'start', behavior: 'smooth' });
      return;
    }

    scrollContainerToTop(el);
  }, [useVirtual, virtualizer]);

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

  const renderVirtualRow = (row: VirtualRow<T>, isSelected: boolean) => {
    if (row.type === 'header') {
      return (
        <div
          className={cn(
            'bg-background text-muted-foreground flex items-center gap-2 px-3 py-2 text-[11px] font-semibold tracking-wider uppercase',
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
      <ListScrollShell
        listRef={listRef}
        showBackToTop={showBackToTop}
        onBackToTop={scrollToTop}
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
                ref={virtualizer.measureElement}
                data-index={virtualItem.index}
                className="absolute top-0 left-0 w-full"
                style={{
                  transform: `translateY(${virtualItem.start}px)`,
                }}
              >
                {renderVirtualRow(row, isSelected)}
              </div>
            );
          })}
        </div>
      </ListScrollShell>
    );
  }

  return (
    <ListScrollShell
      listRef={listRef}
      showBackToTop={showBackToTop}
      onBackToTop={scrollToTop}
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
                className="[contain-intrinsic-size:0_72px] [content-visibility:auto]"
              >
                {renderItem(item, isSelected)}
              </div>
            );
          })}
        </div>
      ))}
    </ListScrollShell>
  );
}
