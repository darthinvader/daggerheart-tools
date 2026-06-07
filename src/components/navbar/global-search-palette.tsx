import { useNavigate } from '@tanstack/react-router';
import {
  Beaker,
  BookOpen,
  Compass,
  Crown,
  Loader2,
  Search,
  Swords,
  User,
  Users,
  X,
} from 'lucide-react';
import * as React from 'react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useGlobalSearch } from '@/features/global-search/use-global-search';
import {
  GLOBAL_SEARCH_GROUP_LABELS,
  GLOBAL_SEARCH_GROUP_ORDER,
  type GlobalSearchCategory,
  type GlobalSearchHit,
} from '@/lib/global-search/types';
import { cn } from '@/lib/utils';

const CATEGORY_ICONS: Partial<
  Record<GlobalSearchCategory, React.ComponentType<{ className?: string }>>
> = {
  navigation: Compass,
  guide: BookOpen,
  character: User,
  campaign: Crown,
  homebrew: Beaker,
  encounter: Swords,
  'rules-page': BookOpen,
  'rules-section': BookOpen,
  'reference-page': Swords,
  'reference-item': Swords,
};

function groupHits(hits: GlobalSearchHit[]) {
  const groups = new Map<GlobalSearchCategory, GlobalSearchHit[]>();

  for (const hit of hits) {
    const bucket = groups.get(hit.category) ?? [];
    bucket.push(hit);
    groups.set(hit.category, bucket);
  }

  return GLOBAL_SEARCH_GROUP_ORDER.flatMap(category => {
    const items = groups.get(category);
    if (!items?.length) return [];
    return [{ category, items }];
  });
}

function GlobalSearchResultRow({
  hit,
  active,
  onSelect,
}: {
  hit: GlobalSearchHit;
  active: boolean;
  onSelect: () => void;
}) {
  const Icon = CATEGORY_ICONS[hit.category] ?? Search;

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'hover:bg-accent flex w-full items-start gap-3 rounded-md px-3 py-2 text-left transition-colors',
        active && 'bg-accent'
      )}
    >
      <Icon className="text-muted-foreground mt-0.5 size-4 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{hit.title}</span>
        {hit.subtitle && (
          <span className="text-muted-foreground block truncate text-xs">
            {hit.subtitle}
          </span>
        )}
      </span>
      <span className="text-muted-foreground/70 shrink-0 text-[10px] tracking-wide uppercase">
        {GLOBAL_SEARCH_GROUP_LABELS[hit.category]}
      </span>
    </button>
  );
}

interface GlobalSearchPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  query: string;
  onQueryChange: (query: string) => void;
  onNavigateComplete?: () => void;
}

export function GlobalSearchPalette({
  open,
  onOpenChange,
  query,
  onQueryChange,
  onNavigateComplete,
}: GlobalSearchPaletteProps) {
  const navigate = useNavigate();
  const deferredQuery = React.useDeferredValue(query);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const dialogInputRef = React.useRef<HTMLInputElement>(null);

  const paletteActive = open || query.length > 0;

  const {
    search,
    referencesLoading,
    referencesReady,
    userContentLoading,
    publicHomebrewLoading,
    loadReferences,
  } = useGlobalSearch({ active: paletteActive, query: deferredQuery });

  const { hits, approximate, queryTokens } = React.useMemo(
    () => search(deferredQuery),
    [search, deferredQuery]
  );

  const grouped = React.useMemo(() => groupHits(hits), [hits]);
  const flatHits = React.useMemo(
    () => grouped.flatMap(group => group.items),
    [grouped]
  );

  const hitIndexById = React.useMemo(() => {
    const map = new Map<string, number>();
    flatHits.forEach((hit, index) => map.set(hit.id, index));
    return map;
  }, [flatHits]);

  const clampedActiveIndex = Math.min(
    activeIndex,
    Math.max(flatHits.length - 1, 0)
  );

  const isLoading =
    (referencesLoading && !referencesReady) ||
    userContentLoading ||
    publicHomebrewLoading;

  React.useEffect(() => {
    if (open) loadReferences();
  }, [open, loadReferences]);

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      onOpenChange(nextOpen);
      if (!nextOpen) setActiveIndex(0);
    },
    [onOpenChange]
  );

  const goToHit = React.useCallback(
    (hit: GlobalSearchHit) => {
      handleOpenChange(false);
      onQueryChange('');
      onNavigateComplete?.();
      void navigate({
        to: hit.to,
        params: hit.params,
        search: hit.search,
      });
    },
    [handleOpenChange, navigate, onNavigateComplete, onQueryChange]
  );

  React.useEffect(() => {
    if (!open) return;
    const id = window.requestAnimationFrame(() =>
      dialogInputRef.current?.focus()
    );
    return () => window.cancelAnimationFrame(id);
  }, [open]);

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex(index =>
        Math.min(index + 1, Math.max(flatHits.length - 1, 0))
      );
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex(index => Math.max(index - 1, 0));
      return;
    }
    if (event.key === 'Enter' && flatHits[clampedActiveIndex]) {
      event.preventDefault();
      goToHit(flatHits[clampedActiveIndex]);
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      handleOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        className={cn(
          'flex flex-col gap-0 overflow-hidden rounded-none border-0 p-0',
          'max-sm:data-[state=closed]:animate-none max-sm:data-[state=open]:animate-none',
          'max-sm:fixed! max-sm:inset-0! max-sm:h-dvh! max-sm:max-h-dvh! max-sm:w-full! max-sm:max-w-none! max-sm:translate-none! max-sm:scale-100!',
          'sm:top-[50%] sm:left-[50%] sm:h-auto sm:max-h-[min(60dvh,28rem)] sm:max-w-xl sm:translate-x-[-50%] sm:translate-y-[-50%] sm:rounded-lg sm:border'
        )}
      >
        <DialogHeader className="shrink-0 space-y-0 border-b p-0 text-left">
          <DialogTitle className="sr-only">
            Search Daggerheart Tools
          </DialogTitle>
          <DialogDescription className="sr-only">
            Search pages, rules, SRD references, homebrew, encounters,
            characters, and campaigns.
          </DialogDescription>
          <div className="flex items-center gap-2 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 sm:px-4 sm:pt-3">
            <div className="relative min-w-0 flex-1">
              <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
              <Input
                ref={dialogInputRef}
                value={query}
                onChange={event => {
                  onQueryChange(event.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleInputKeyDown}
                placeholder="Search pages, rules, SRD, homebrew..."
                className={cn(
                  'h-10 border-0 pl-9 shadow-none focus-visible:ring-0',
                  query ? 'pr-9' : 'pr-3'
                )}
              />
              {query.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onQueryChange('');
                    setActiveIndex(0);
                    dialogInputRef.current?.focus();
                  }}
                  className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-0.5 transition-colors"
                  aria-label="Clear search"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-9 shrink-0"
              onClick={() => handleOpenChange(false)}
              aria-label="Close search"
            >
              <X className="size-4" />
            </Button>
          </div>
          {deferredQuery.trim() && queryTokens.length > 0 && (
            <p className="text-muted-foreground border-t px-3 py-2 text-xs sm:px-4">
              Searching for{' '}
              <span className="text-foreground font-medium">
                {queryTokens.join(', ')}
              </span>
              {approximate && ' — closest matches'}
            </p>
          )}
        </DialogHeader>

        <div
          id="global-search-results"
          className="min-h-0 flex-1 overflow-y-auto px-2 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
        >
          {isLoading && (
            <div className="text-muted-foreground flex items-center gap-2 px-3 py-4 text-sm">
              <Loader2 className="size-4 animate-spin" />
              {referencesLoading && !referencesReady
                ? 'Loading SRD index…'
                : 'Updating results…'}
            </div>
          )}

          {!deferredQuery.trim() && (
            <div className="text-muted-foreground space-y-2 px-3 py-4 text-sm">
              <p>
                Search pages, rules, SRD stat blocks, homebrew, encounters, and
                your characters or campaigns.
              </p>
              <p className="flex items-center gap-2 text-xs">
                <Users className="size-3.5" />
                Sign in to search your characters, campaigns, homebrew, and
                saved encounters.
              </p>
            </div>
          )}

          {deferredQuery.trim() && flatHits.length === 0 && !isLoading && (
            <p className="text-muted-foreground px-3 py-6 text-sm">
              No matches. Try &ldquo;hope&rdquo;, &ldquo;ranger&rdquo;,
              &ldquo;goblin&rdquo;, or an encounter name.
            </p>
          )}

          {grouped.map(group => (
            <div key={group.category} className="mb-2">
              <p className="text-muted-foreground px-3 py-1.5 text-[11px] font-semibold tracking-wide uppercase">
                {GLOBAL_SEARCH_GROUP_LABELS[group.category]}
              </p>
              {group.items.map(hit => {
                const index = hitIndexById.get(hit.id) ?? 0;
                return (
                  <GlobalSearchResultRow
                    key={hit.id}
                    hit={hit}
                    active={index === clampedActiveIndex}
                    onSelect={() => goToHit(hit)}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
