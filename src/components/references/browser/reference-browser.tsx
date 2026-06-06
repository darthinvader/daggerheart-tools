import { Copy, Search, SlidersHorizontal } from 'lucide-react';
import * as React from 'react';

import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
import { Input } from '@/components/ui/input';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn, copyToClipboard } from '@/lib/utils';

import { BrowserDetailPanel } from './browser-detail-panel';
import { CompactList, type ListGroup } from './compact-list';
import { FilterChipBar } from './filter-chip-bar';
import { type FilterChip, useBrowserFilter } from './use-browser-filter';
import { useBrowserSelection } from './use-browser-selection';
import { useRecentItems } from './use-recent-items';

interface ReferenceBrowserProps<T> {
  items: T[];
  groups: ListGroup<T>[];
  getItemId: (item: T) => string;
  getItemName?: (item: T) => string;
  renderListItem: (
    item: T,
    isSelected: boolean,
    onClick: () => void
  ) => React.ReactNode;
  renderDetail: (item: T) => React.ReactNode;
  renderDetailCopyText?: (item: T) => string;
  filterChips?: FilterChip[];
  onFilterToggle?: (chipId: string) => void;
  onClearFilters?: () => void;
  title?: string;
  itemCount?: number;
  totalCount?: number;
  emptyState?: React.ReactNode;
  detailTitle?: (item: T) => React.ReactNode;
  detailSubtitle?: (item: T) => React.ReactNode;
  className?: string;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  routeName: string;
  /** Extra content rendered above the list (e.g. sort controls) */
  listHeader?: React.ReactNode;
  /** Extra content rendered in the detail panel footer area */
  detailFooter?: (item: T) => React.ReactNode;
  /** Extra action buttons rendered in the detail panel header (e.g. compare toggle) */
  detailHeader?: (item: T) => React.ReactNode;
}

/**
 * Main reference browser shell component.
 *
 * Key UX decisions:
 * - Desktop: Always has a selection (auto-selects first item). Never shows empty panel.
 * - Mobile: Full-screen list, bottom drawer for detail.
 * - Recent items tracked per route via localStorage.
 * - Copy-to-clipboard available in detail header when renderDetailCopyText is provided.
 */
export function ReferenceBrowser<T>({
  items,
  groups,
  getItemId,
  getItemName,
  renderListItem,
  renderDetail,
  renderDetailCopyText,
  filterChips = [],
  onFilterToggle,
  onClearFilters,
  title,
  itemCount,
  totalCount,
  emptyState,
  detailTitle,
  detailSubtitle,
  className,
  searchQuery: externalSearchQuery,
  onSearchChange: externalOnSearchChange,
  routeName,
  listHeader,
  detailFooter,
  detailHeader,
}: ReferenceBrowserProps<T>) {
  const isMobile = useIsMobile();
  const [mobileDetailOpen, setMobileDetailOpen] = React.useState(false);

  const { selectedId, selectedItem, selectItem, selectById, clearSelection } =
    useBrowserSelection({ items, getItemId });

  const { recordView } = useRecentItems(routeName);

  const internalFilter = useBrowserFilter({
    filterChips,
    onFilterToggle,
    onClearFilters,
  });

  const searchQuery = externalSearchQuery ?? internalFilter.searchQuery;
  const setSearchQuery =
    externalOnSearchChange ?? internalFilter.setSearchQuery;
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  // Keyboard shortcuts
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // / focuses search
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const target = e.target as HTMLElement;
        if (
          target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable
        ) {
          return;
        }
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      // Esc clears search and filters
      if (e.key === 'Escape') {
        const target = e.target as HTMLElement;
        if (target.tagName === 'INPUT') {
          if (searchQuery) {
            setSearchQuery('');
          } else {
            (target as HTMLInputElement).blur();
          }
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchQuery, setSearchQuery]);
  const deferredQuery =
    externalSearchQuery !== undefined
      ? externalSearchQuery
      : internalFilter.deferredQuery;
  const activeFilterCount = internalFilter.activeFilterCount;
  const hasActiveFilters =
    internalFilter.hasActiveFilters || deferredQuery.length > 0;
  const clearAll = () => {
    internalFilter.clearAll();
    externalOnSearchChange?.('');
  };

  // Auto-select first item on desktop when appropriate
  React.useEffect(() => {
    if (isMobile) return;
    if (items.length === 0) return;

    // If current selection is still valid, keep it
    if (selectedId && items.some(item => getItemId(item) === selectedId)) {
      return;
    }

    // Otherwise select first item
    selectItem(items[0]);
  }, [items, isMobile, selectedId, getItemId, selectItem]);

  const handleSelect = React.useCallback(
    (item: T) => {
      const id = getItemId(item);
      if (selectedId === id) {
        if (isMobile) {
          clearSelection();
          setMobileDetailOpen(false);
        }
      } else {
        selectItem(item);
        recordView(id, getItemName?.(item) ?? id);
        if (isMobile) {
          setMobileDetailOpen(true);
        }
      }
    },
    [
      selectedId,
      getItemId,
      getItemName,
      selectItem,
      clearSelection,
      isMobile,
      recordView,
    ]
  );

  const handleCloseDetail = React.useCallback(() => {
    clearSelection();
    setMobileDetailOpen(false);
  }, [clearSelection]);

  const displayCount = itemCount ?? items.length;
  const displayTotal = totalCount ?? items.length;
  const isFiltered = displayCount < displayTotal;

  const selectedCopyText =
    selectedItem && renderDetailCopyText
      ? renderDetailCopyText(selectedItem)
      : undefined;

  return (
    <div
      className={cn('flex min-h-0 flex-1 flex-col overflow-hidden', className)}
    >
      {/* Top bar: search + filters */}
      <div className="shrink-0 border-b">
        {/* Search row */}
        <div className="flex items-center gap-2 px-3 py-2.5">
          <div className="relative flex-1">
            <Search className="text-muted-foreground/60 absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
            <Input
              ref={searchInputRef}
              placeholder="Search... (press / to focus)"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="h-9 pl-9 text-sm"
            />
            {deferredQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-0.5 text-lg leading-none transition-colors"
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>

          {/* Mobile filter drawer trigger */}
          {isMobile && filterChips.length > 0 && (
            <Drawer>
              <DrawerTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="size-9 shrink-0"
                >
                  <SlidersHorizontal className="size-4" />
                </Button>
              </DrawerTrigger>
              <DrawerContent>
                <DrawerHeader className="pb-2">
                  <DrawerTitle>Filters</DrawerTitle>
                </DrawerHeader>
                <div className="px-4 pb-6">
                  <div className="flex flex-wrap gap-2">
                    {filterChips.map(chip => (
                      <button
                        key={chip.id}
                        onClick={() => onFilterToggle?.(chip.id)}
                        className={cn(
                          'rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
                          chip.active
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted text-muted-foreground'
                        )}
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>
                  {hasActiveFilters && (
                    <Button
                      variant="ghost"
                      className="mt-4 w-full"
                      onClick={clearAll}
                    >
                      Clear all filters
                    </Button>
                  )}
                </div>
              </DrawerContent>
            </Drawer>
          )}
        </div>

        {/* Filter chips (desktop) */}
        {!isMobile && filterChips.length > 0 && (
          <FilterChipBar
            chips={filterChips}
            onToggle={id => onFilterToggle?.(id)}
            onClear={clearAll}
            activeCount={activeFilterCount}
            hasSearch={deferredQuery.length > 0}
          />
        )}

        {/* List header (sort controls, etc.) */}
        {listHeader && <div className="border-t px-3 py-2">{listHeader}</div>}

        {/* Result count */}
        <div className="border-t px-3 py-1.5">
          <p className="text-muted-foreground/70 text-[11px]">
            {isFiltered ? (
              <>
                <span className="text-foreground font-semibold">
                  {displayCount}
                </span>
                {' of '}
                {displayTotal} {title ?? 'items'}
              </>
            ) : (
              <>
                {displayCount} {title ?? 'items'}
              </>
            )}
          </p>
        </div>
      </div>

      {/* Main content area */}
      <div className="flex min-h-0 flex-1">
        {/* List panel */}
        <div
          className={cn(
            'flex min-h-0 flex-col overflow-hidden',
            isMobile ? 'w-full' : 'w-[360px] shrink-0 border-r xl:w-[400px]'
          )}
        >
          <CompactList
            groups={groups}
            selectedId={selectedId}
            getItemId={getItemId}
            renderItem={(item, isSelected) =>
              renderListItem(item, isSelected, () => handleSelect(item))
            }
            emptyState={emptyState}
            itemCount={displayCount}
          />
        </div>

        {/* Detail panel (desktop only) */}
        {!isMobile && (
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            {selectedItem ? (
              <BrowserDetailPanel
                title={detailTitle?.(selectedItem) ?? getItemId(selectedItem)}
                subtitle={detailSubtitle?.(selectedItem)}
                onClose={handleCloseDetail}
                showClose={false}
                copyText={selectedCopyText}
                copyLabel="Copy stats"
                headerActions={
                  selectedItem ? detailHeader?.(selectedItem) : undefined
                }
              >
                {renderDetail(selectedItem)}
                {detailFooter?.(selectedItem) && (
                  <div className="mt-4 border-t pt-4">
                    {detailFooter(selectedItem)}
                  </div>
                )}
              </BrowserDetailPanel>
            ) : (
              <EmptyDetailState title={title} />
            )}
          </div>
        )}
      </div>

      {/* Mobile detail drawer */}
      {isMobile && selectedItem && (
        <Drawer open={mobileDetailOpen} onOpenChange={setMobileDetailOpen}>
          <DrawerContent className="max-h-[92vh]">
            <DrawerHeader className="flex flex-row items-start justify-between gap-3 border-b pb-3">
              <div className="min-w-0 flex-1">
                <DrawerTitle className="text-left text-base">
                  {detailTitle?.(selectedItem) ?? getItemId(selectedItem)}
                </DrawerTitle>
                {detailSubtitle?.(selectedItem) && (
                  <p className="text-muted-foreground text-left text-xs">
                    {detailSubtitle(selectedItem)}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {selectedCopyText && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-7"
                    onClick={() => {
                      void copyToClipboard(
                        selectedCopyText,
                        'Copied to clipboard'
                      );
                    }}
                    title="Copy stats"
                  >
                    <Copy className="size-3.5" />
                  </Button>
                )}
                {selectedItem && detailHeader?.(selectedItem)}
              </div>
            </DrawerHeader>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
              {renderDetail(selectedItem)}
              {detailFooter?.(selectedItem) && (
                <div className="mt-4 border-t pt-4">
                  {detailFooter(selectedItem)}
                </div>
              )}
            </div>
          </DrawerContent>
        </Drawer>
      )}
    </div>
  );
}

function EmptyDetailState({ title }: { title?: string }) {
  return (
    <div className="text-muted-foreground/60 flex flex-1 flex-col items-center justify-center gap-3 p-8">
      <Search className="size-10 opacity-20" />
      <p className="text-sm">Select an item to view details</p>
      <div className="flex items-center gap-1.5 text-xs opacity-60">
        <kbd className="border-border/50 bg-muted rounded px-1 py-0.5 font-mono text-[10px]">
          ↑↓
        </kbd>
        <span>to navigate</span>
        <span className="mx-1">·</span>
        <kbd className="border-border/50 bg-muted rounded px-1 py-0.5 font-mono text-[10px]">
          /
        </kbd>
        <span>to search</span>
      </div>
    </div>
  );
}
