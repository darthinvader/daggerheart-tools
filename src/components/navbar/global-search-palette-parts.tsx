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
import { Input } from '@/components/ui/input';
import {
  GLOBAL_SEARCH_GROUP_LABELS,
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

export interface GlobalSearchGroup {
  category: GlobalSearchCategory;
  items: GlobalSearchHit[];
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

interface SearchPaletteHeaderProps {
  query: string;
  onQueryChange: (query: string) => void;
  onClear: () => void;
  onClose: () => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
  deferredQuery: string;
  queryTokens: string[];
  approximate: boolean;
}

export function SearchPaletteHeader({
  query,
  onQueryChange,
  onClear,
  onClose,
  onKeyDown,
  inputRef,
  deferredQuery,
  queryTokens,
  approximate,
}: SearchPaletteHeaderProps) {
  return (
    <>
      <div className="flex items-center gap-2 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 sm:px-4 sm:pt-3">
        <div className="relative min-w-0 flex-1">
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            ref={inputRef}
            value={query}
            onChange={event => onQueryChange(event.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search pages, rules, SRD, homebrew..."
            className={cn(
              'h-10 border-0 pl-9 shadow-none focus-visible:ring-0',
              query ? 'pr-9' : 'pr-3'
            )}
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={onClear}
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
          onClick={onClose}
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
    </>
  );
}

interface SearchPaletteResultsProps {
  isLoading: boolean;
  referencesLoading: boolean;
  referencesReady: boolean;
  deferredQuery: string;
  flatHits: GlobalSearchHit[];
  grouped: GlobalSearchGroup[];
  hitIndexById: Map<string, number>;
  clampedActiveIndex: number;
  onGoToHit: (hit: GlobalSearchHit) => void;
}

export function SearchPaletteResults({
  isLoading,
  referencesLoading,
  referencesReady,
  deferredQuery,
  flatHits,
  grouped,
  hitIndexById,
  clampedActiveIndex,
  onGoToHit,
}: SearchPaletteResultsProps) {
  return (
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
            Search pages, rules, SRD stat blocks, homebrew, encounters, and your
            characters or campaigns.
          </p>
          <p className="flex items-center gap-2 text-xs">
            <Users className="size-3.5" />
            Sign in to search your characters, campaigns, homebrew, and saved
            encounters.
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
                onSelect={() => onGoToHit(hit)}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}
