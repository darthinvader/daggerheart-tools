import { useNavigate } from '@tanstack/react-router';
import {
  BookOpen,
  Compass,
  Crown,
  Loader2,
  Search,
  Swords,
  User,
  Users,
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

export function GlobalSearch() {
  const navigate = useNavigate();
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const deferredQuery = React.useDeferredValue(query);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const { search, referencesLoading, referencesReady, loadReferences } =
    useGlobalSearch();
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

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      setOpen(nextOpen);
      if (nextOpen) {
        loadReferences();
      } else {
        setQuery('');
        setActiveIndex(0);
      }
    },
    [loadReferences]
  );

  const goToHit = React.useCallback(
    (hit: GlobalSearchHit) => {
      handleOpenChange(false);
      void navigate({
        to: hit.to,
        params: hit.params,
        search: hit.search,
      });
    },
    [handleOpenChange, navigate]
  );

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const mod = event.metaKey || event.ctrlKey;
      if (mod && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen(current => {
          const next = !current;
          if (next) {
            loadReferences();
          } else {
            setQuery('');
            setActiveIndex(0);
          }
          return next;
        });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [loadReferences]);

  React.useEffect(() => {
    if (!open) return;
    const id = window.requestAnimationFrame(() => inputRef.current?.focus());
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
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => handleOpenChange(true)}
        className="text-muted-foreground hover:text-foreground hidden h-9 w-full max-w-[220px] items-center justify-start gap-2 px-3 text-sm font-normal md:flex lg:max-w-[260px]"
        aria-label="Search site"
      >
        <Search className="size-4 shrink-0" />
        <span className="flex-1 truncate text-left">Search...</span>
        <kbd className="bg-muted text-muted-foreground hidden rounded border px-1.5 py-0.5 text-[10px] lg:inline">
          ⌘K
        </kbd>
      </Button>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => handleOpenChange(true)}
        className="md:hidden"
        aria-label="Search site"
      >
        <Search className="size-5" />
      </Button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-xl">
          <DialogHeader className="space-y-0 border-b px-4 py-3">
            <DialogTitle className="sr-only">
              Search Daggerheart Tools
            </DialogTitle>
            <DialogDescription className="sr-only">
              Search pages, rules, SRD references, characters, and campaigns.
            </DialogDescription>
            <div className="relative">
              <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
              <Input
                ref={inputRef}
                value={query}
                onChange={event => {
                  setQuery(event.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleInputKeyDown}
                placeholder="Search pages, rules, SRD, characters..."
                className="h-10 border-0 pr-3 pl-9 shadow-none focus-visible:ring-0"
              />
            </div>
            {deferredQuery.trim() && queryTokens.length > 0 && (
              <p className="text-muted-foreground pt-2 text-xs">
                Searching for{' '}
                <span className="text-foreground font-medium">
                  {queryTokens.join(', ')}
                </span>
                {approximate && ' — closest matches'}
              </p>
            )}
          </DialogHeader>

          <div className="max-h-[min(60dvh,28rem)] overflow-y-auto px-2 py-2">
            {referencesLoading && !referencesReady && (
              <div className="text-muted-foreground flex items-center gap-2 px-3 py-4 text-sm">
                <Loader2 className="size-4 animate-spin" />
                Loading SRD index…
              </div>
            )}

            {!deferredQuery.trim() && (
              <div className="text-muted-foreground space-y-2 px-3 py-4 text-sm">
                <p>
                  Search navigation, rules, stat blocks, your characters, and
                  campaigns.
                </p>
                <p className="flex items-center gap-2 text-xs">
                  <Users className="size-3.5" />
                  Sign in to include characters and campaigns.
                </p>
              </div>
            )}

            {deferredQuery.trim() &&
              flatHits.length === 0 &&
              !referencesLoading && (
                <p className="text-muted-foreground px-3 py-6 text-sm">
                  No matches. Try a shorter keyword like &ldquo;hope&rdquo;,
                  &ldquo;ranger&rdquo;, or &ldquo;longsword&rdquo;.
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
    </>
  );
}
