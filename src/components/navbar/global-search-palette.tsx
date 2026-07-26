import { useNavigate } from '@tanstack/react-router';
import * as React from 'react';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useGlobalSearch } from '@/features/global-search/use-global-search';
import {
  GLOBAL_SEARCH_GROUP_ORDER,
  type GlobalSearchCategory,
  type GlobalSearchHit,
} from '@/lib/global-search/types';
import { cn } from '@/lib/utils';

import {
  type GlobalSearchGroup,
  SearchPaletteHeader,
  SearchPaletteResults,
} from './global-search-palette-parts';

function groupHits(hits: GlobalSearchHit[]): GlobalSearchGroup[] {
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

  const handleQueryChange = React.useCallback(
    (nextQuery: string) => {
      onQueryChange(nextQuery);
      setActiveIndex(0);
    },
    [onQueryChange]
  );

  const handleClearQuery = React.useCallback(() => {
    handleQueryChange('');
    dialogInputRef.current?.focus();
  }, [handleQueryChange]);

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
          <SearchPaletteHeader
            query={query}
            onQueryChange={handleQueryChange}
            onClear={handleClearQuery}
            onClose={() => handleOpenChange(false)}
            onKeyDown={handleInputKeyDown}
            inputRef={dialogInputRef}
            deferredQuery={deferredQuery}
            queryTokens={queryTokens}
            approximate={approximate}
          />
        </DialogHeader>

        <SearchPaletteResults
          isLoading={isLoading}
          referencesLoading={referencesLoading}
          referencesReady={referencesReady}
          deferredQuery={deferredQuery}
          flatHits={flatHits}
          grouped={grouped}
          hitIndexById={hitIndexById}
          clampedActiveIndex={clampedActiveIndex}
          onGoToHit={goToHit}
        />
      </DialogContent>
    </Dialog>
  );
}
