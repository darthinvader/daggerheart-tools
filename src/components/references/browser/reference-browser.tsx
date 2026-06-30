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
import { type FilterChip, FilterChipBar } from './filter-chip-bar';
import { ReferenceListRow } from './reference-list-row';
import { getFilterChipTooltip } from './reference-tooltips';
import { useBrowserFilter } from './use-browser-filter';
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
  detailMeta?: (item: T) => React.ReactNode;
  className?: string;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  /** Meaningful tokens after stop-word removal (from parent search pipeline). */
  searchQueryTokens?: string[];
  searchApproximate?: boolean;
  routeName: string;
  initialSelectedId?: string | null;
  onSelectionChange?: (id: string | null) => void;
  /** Extra content rendered above the list (e.g. sort controls) */
  listHeader?: React.ReactNode;
  /** Extra content rendered in the detail panel footer area */
  detailFooter?: (item: T) => React.ReactNode;
  /** Extra action buttons rendered in the detail panel header (e.g. compare toggle) */
  detailHeader?: (item: T) => React.ReactNode;
}

// ─── Hooks ───

function useBrowserKeyboardShortcuts(
  searchQuery: string,
  setSearchQuery: (q: string) => void,
  searchInputRef: React.RefObject<HTMLInputElement | null>
) {
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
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
  }, [searchQuery, setSearchQuery, searchInputRef]);
}

function useBrowserHandlers<T>(
  getItemId: (item: T) => string,
  getItemName: ((item: T) => string) | undefined,
  selectedId: string | null,
  isMobile: boolean,
  selectItem: (item: T) => void,
  clearSelection: () => void,
  recordView: (id: string, name: string) => void,
  setMobileDetailOpen: (open: boolean) => void
) {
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
      setMobileDetailOpen,
    ]
  );

  const handleCloseDetail = React.useCallback(() => {
    clearSelection();
    setMobileDetailOpen(false);
  }, [clearSelection, setMobileDetailOpen]);

  return { handleSelect, handleCloseDetail };
}

// ─── Sub-components ───

interface DetailPanelProps<T> {
  item: T;
  getItemId: (item: T) => string;
  detailTitle?: (item: T) => React.ReactNode;
  detailSubtitle?: (item: T) => React.ReactNode;
  detailMeta?: (item: T) => React.ReactNode;
  renderDetail: (item: T) => React.ReactNode;
  detailFooter?: (item: T) => React.ReactNode;
  detailHeader?: (item: T) => React.ReactNode;
  copyText?: string;
  onClose: () => void;
}

const MemoizedDetailContent = React.memo(function MemoizedDetailContent<T>({
  item,
  renderDetail,
}: {
  item: T;
  renderDetail: (item: T) => React.ReactNode;
}) {
  return <>{renderDetail(item)}</>;
}) as <T>(props: {
  item: T;
  renderDetail: (item: T) => React.ReactNode;
}) => React.ReactNode;

function BrowserDesktopDetailPanel<T>({
  item,
  getItemId,
  detailTitle,
  detailSubtitle,
  detailMeta,
  renderDetail,
  detailFooter,
  detailHeader,
  copyText,
  onClose: _onClose,
}: DetailPanelProps<T> & { detailMeta?: (item: T) => React.ReactNode }) {
  return (
    <BrowserDetailPanel
      title={detailTitle?.(item) ?? getItemId(item)}
      subtitle={detailSubtitle?.(item)}
      meta={detailMeta?.(item)}
      copyText={copyText}
      copyLabel="Copy stats"
      headerActions={detailHeader?.(item)}
    >
      <MemoizedDetailContent item={item} renderDetail={renderDetail} />
      {detailFooter?.(item) && (
        <div className="mt-4 border-t pt-4">{detailFooter(item)}</div>
      )}
    </BrowserDetailPanel>
  );
}

function BrowserMobileDetailDrawer<T>({
  item,
  open,
  onOpenChange,
  getItemId,
  detailTitle,
  detailSubtitle,
  detailMeta,
  renderDetail,
  detailFooter,
  detailHeader,
  copyText,
}: DetailPanelProps<T> & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[92vh]">
        <DrawerHeader className="flex flex-row items-start justify-between gap-3 border-b pb-3">
          <div className="min-w-0 flex-1 space-y-1">
            <DrawerTitle className="text-left text-base">
              {detailTitle?.(item) ?? getItemId(item)}
            </DrawerTitle>
            {detailSubtitle?.(item) && (
              <p className="text-muted-foreground text-left text-xs">
                {detailSubtitle(item)}
              </p>
            )}
            {detailMeta?.(item) && (
              <div className="pt-0.5">{detailMeta(item)}</div>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {copyText && (
              <Button
                variant="ghost"
                size="icon"
                className="size-7"
                onClick={() => {
                  void copyToClipboard(copyText, 'Copied to clipboard');
                }}
                title="Copy stats"
              >
                <Copy className="size-3.5" />
              </Button>
            )}
            {detailHeader?.(item)}
          </div>
        </DrawerHeader>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
          <MemoizedDetailContent item={item} renderDetail={renderDetail} />
          {detailFooter?.(item) && (
            <div className="mt-4 border-t pt-4">{detailFooter(item)}</div>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
}

interface FilterDrawerProps {
  chips: FilterChip[];
  hasActiveFilters: boolean;
  onToggle: (id: string) => void;
  onClear: () => void;
  listHeader?: React.ReactNode;
  activeFilterCount: number;
}

function MobileFilterDrawer({
  chips,
  hasActiveFilters,
  onToggle,
  onClear,
  listHeader,
  activeFilterCount,
}: FilterDrawerProps) {
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="relative size-9 shrink-0"
          aria-label="Open filters and sort"
        >
          <SlidersHorizontal className="size-4" />
          {activeFilterCount > 0 && (
            <span className="bg-primary text-primary-foreground absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full text-[10px] font-bold">
              {activeFilterCount}
            </span>
          )}
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader className="pb-2">
          <DrawerTitle>Refine results</DrawerTitle>
        </DrawerHeader>
        <div className="space-y-4 px-4 pb-6">
          {listHeader && <div>{listHeader}</div>}
          <div className="flex flex-wrap gap-2">
            {chips.map(chip => {
              const tooltip = chip.description ?? getFilterChipTooltip(chip.id);
              return (
                <button
                  key={chip.id}
                  type="button"
                  aria-pressed={chip.active}
                  title={tooltip}
                  onClick={() => onToggle(chip.id)}
                  className={cn(
                    'rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
                    chip.active
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                  )}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
          {hasActiveFilters && (
            <Button variant="ghost" className="w-full" onClick={onClear}>
              Clear all filters
            </Button>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
}

function RecentItemsBar({
  items,
  selectedId,
  onSelect,
}: {
  items: { id: string; name: string }[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  if (items.length === 0) return null;

  return (
    <div className="border-border/60 flex items-center gap-2 border-b px-3 py-2">
      <span className="text-muted-foreground shrink-0 text-[10px] font-semibold tracking-wide uppercase">
        Recent
      </span>
      <div className="scrollbar-hide flex gap-1.5 overflow-x-auto">
        {items.map(item => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            className={cn(
              'shrink-0 rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
              selectedId === item.id
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            )}
          >
            {item.name}
          </button>
        ))}
      </div>
    </div>
  );
}

interface TopBarProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  deferredQuery: string;
  isMobile: boolean;
  filterChips: FilterChip[];
  hasActiveFilters: boolean;
  activeFilterCount: number;
  onFilterToggle?: (id: string) => void;
  onClear: () => void;
  listHeader?: React.ReactNode;
  displayCount: number;
  displayTotal: number;
  title?: string;
  searchQueryTokens?: string[];
  searchApproximate?: boolean;
}

function BrowserTopBar({
  searchQuery,
  setSearchQuery,
  searchInputRef,
  deferredQuery,
  isMobile,
  filterChips,
  hasActiveFilters,
  activeFilterCount,
  onFilterToggle,
  onClear,
  listHeader,
  displayCount,
  displayTotal,
  title,
  searchQueryTokens = [],
  searchApproximate = false,
}: TopBarProps) {
  const isFiltered = displayCount < displayTotal;
  return (
    <div className="shrink-0 border-b">
      {/* Search row */}
      <div className="flex items-center gap-2 px-3 py-2.5">
        <div className="relative flex-1">
          <Search className="text-muted-foreground/60 absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
          <Input
            ref={searchInputRef}
            placeholder={
              isMobile ? 'Search...' : 'Search... (press / to focus)'
            }
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="h-9 pl-9 text-sm"
            title={isMobile ? undefined : 'Press / to focus search'}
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
        {isMobile && (filterChips.length > 0 || listHeader) && (
          <MobileFilterDrawer
            chips={filterChips}
            hasActiveFilters={hasActiveFilters}
            onToggle={id => onFilterToggle?.(id)}
            onClear={onClear}
            listHeader={listHeader}
            activeFilterCount={activeFilterCount}
          />
        )}
      </div>

      {deferredQuery.trim() && searchQueryTokens.length > 0 && (
        <p className="text-muted-foreground px-3 pb-2 text-[11px]">
          Searching for:{' '}
          <span className="text-foreground font-medium">
            {searchQueryTokens.join(', ')}
          </span>
          {searchApproximate && (
            <span>
              {' '}
              — closest matches; try shorter keywords if these look off.
            </span>
          )}
        </p>
      )}

      {/* Filter chips (desktop) */}
      {!isMobile && filterChips.length > 0 && (
        <FilterChipBar
          chips={filterChips}
          onToggle={id => onFilterToggle?.(id)}
          onClear={onClear}
          activeCount={activeFilterCount}
          hasSearch={deferredQuery.length > 0}
        />
      )}

      {/* List header (sort controls, etc.) — desktop only; mobile uses refine drawer */}
      {!isMobile && listHeader && (
        <div className="border-t px-3 py-2">{listHeader}</div>
      )}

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
  );
}

// ─── Main component ───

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
  detailMeta,
  className,
  searchQuery: externalSearchQuery,
  onSearchChange: externalOnSearchChange,
  searchQueryTokens,
  searchApproximate,
  routeName,
  initialSelectedId,
  onSelectionChange,
  listHeader,
  detailFooter,
  detailHeader,
}: ReferenceBrowserProps<T>) {
  const isMobile = useIsMobile();
  const [mobileDetailOpen, setMobileDetailOpen] = React.useState(false);
  const detailReady = true;

  const handleSelectionChange = React.useCallback(
    (item: T | null) => {
      onSelectionChange?.(item ? getItemId(item) : null);
    },
    [onSelectionChange, getItemId]
  );

  const { selectedId, selectedItem, selectItem, clearSelection, selectById } =
    useBrowserSelection({
      items,
      getItemId,
      initialId: initialSelectedId,
      autoSelectFirst: !isMobile,
      onSelect: handleSelectionChange,
    });

  const { recent: recentItems, recordView } = useRecentItems(routeName);

  const internalFilter = useBrowserFilter({
    filterChips,
    onFilterToggle,
    onClearFilters,
  });

  const searchQuery = externalSearchQuery ?? internalFilter.searchQuery;
  const setSearchQuery =
    externalOnSearchChange ?? internalFilter.setSearchQuery;
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  useBrowserKeyboardShortcuts(searchQuery, setSearchQuery, searchInputRef);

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

  const { handleSelect, handleCloseDetail } = useBrowserHandlers(
    getItemId,
    getItemName,
    selectedId,
    isMobile,
    selectItem,
    clearSelection,
    recordView,
    setMobileDetailOpen
  );

  const displayCount = itemCount ?? items.length;
  const displayTotal = totalCount ?? items.length;

  const selectedCopyText =
    selectedItem && renderDetailCopyText
      ? renderDetailCopyText(selectedItem)
      : undefined;

  return (
    <div
      className={cn('flex min-h-0 flex-1 flex-col overflow-hidden', className)}
    >
      <BrowserTopBar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        searchInputRef={searchInputRef}
        deferredQuery={deferredQuery}
        isMobile={isMobile}
        filterChips={filterChips}
        hasActiveFilters={hasActiveFilters}
        activeFilterCount={activeFilterCount}
        onFilterToggle={onFilterToggle}
        onClear={clearAll}
        listHeader={listHeader}
        displayCount={displayCount}
        displayTotal={displayTotal}
        title={title}
        searchQueryTokens={searchQueryTokens}
        searchApproximate={searchApproximate}
      />

      <RecentItemsBar
        items={recentItems}
        selectedId={selectedId}
        onSelect={id => {
          const item = items.find(i => getItemId(i) === id);
          if (item) handleSelect(item);
          else selectById(id);
        }}
      />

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
            renderItem={(item, isSelected) => (
              <ReferenceListRow
                item={item}
                isSelected={isSelected}
                onSelect={handleSelect}
                renderListItem={renderListItem}
              />
            )}
            emptyState={emptyState}
            itemCount={displayCount}
          />
        </div>

        {/* Detail panel (desktop only) */}
        {!isMobile && (
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            {selectedItem && detailReady ? (
              <BrowserDesktopDetailPanel
                item={selectedItem}
                getItemId={getItemId}
                detailTitle={detailTitle}
                detailSubtitle={detailSubtitle}
                detailMeta={detailMeta}
                renderDetail={renderDetail}
                detailFooter={detailFooter}
                detailHeader={detailHeader}
                copyText={selectedCopyText}
                onClose={handleCloseDetail}
              />
            ) : selectedItem ? (
              <DetailPanelPlaceholder />
            ) : (
              <EmptyDetailState title={title} />
            )}
          </div>
        )}
      </div>

      {/* Mobile detail drawer */}
      {isMobile && selectedItem && (
        <BrowserMobileDetailDrawer
          item={selectedItem}
          open={mobileDetailOpen}
          onOpenChange={setMobileDetailOpen}
          getItemId={getItemId}
          detailTitle={detailTitle}
          detailSubtitle={detailSubtitle}
          detailMeta={detailMeta}
          renderDetail={renderDetail}
          detailFooter={detailFooter}
          detailHeader={detailHeader}
          copyText={selectedCopyText}
          onClose={handleCloseDetail}
        />
      )}
    </div>
  );
}

function DetailPanelPlaceholder() {
  return (
    <div className="text-muted-foreground/50 flex flex-1 items-center justify-center p-8">
      <p className="text-sm">Loading details…</p>
    </div>
  );
}

function EmptyDetailState({ title: _title }: { title?: string }) {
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
