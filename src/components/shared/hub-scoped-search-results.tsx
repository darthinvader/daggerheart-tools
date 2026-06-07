import { Link } from '@tanstack/react-router';
import {
  Beaker,
  BookOpen,
  Compass,
  Crown,
  Loader2,
  Search,
  Swords,
  User,
} from 'lucide-react';

import { groupHubSearchHits } from '@/lib/global-search/hub-scopes';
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

interface HubScopedSearchResultsProps {
  hits: GlobalSearchHit[];
  scope: 'rules' | 'references';
  approximate?: boolean;
  queryTokens?: string[];
  loading?: boolean;
  loadingLabel?: string;
  emptyQueryHint?: string;
  className?: string;
}

function HubSearchResultLink({ hit }: { hit: GlobalSearchHit }) {
  const Icon = CATEGORY_ICONS[hit.category] ?? Search;

  return (
    <Link
      to={hit.to}
      params={hit.params}
      search={hit.search}
      className="hover:bg-accent flex w-full items-start gap-3 rounded-md px-3 py-2.5 text-left transition-colors"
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
    </Link>
  );
}

export function HubScopedSearchResults({
  hits,
  scope,
  approximate = false,
  queryTokens = [],
  loading = false,
  loadingLabel = 'Loading search index…',
  emptyQueryHint,
  className,
}: HubScopedSearchResultsProps) {
  const grouped = groupHubSearchHits(hits, scope);

  if (loading) {
    return (
      <div
        className={cn(
          'text-muted-foreground flex items-center gap-2 border-t pt-5 text-sm',
          className
        )}
      >
        <Loader2 className="size-4 animate-spin" />
        {loadingLabel}
      </div>
    );
  }

  if (hits.length === 0) {
    return (
      <p
        className={cn(
          'text-muted-foreground border-t pt-5 text-center text-sm',
          className
        )}
      >
        {emptyQueryHint ??
          'No matches. Try a shorter keyword or different audience.'}
      </p>
    );
  }

  return (
    <div className={cn('space-y-4 border-t pt-5', className)}>
      {queryTokens.length > 0 && (
        <p className="text-muted-foreground text-xs">
          Searching for:{' '}
          <span className="text-foreground font-medium">
            {queryTokens.join(', ')}
          </span>
          {approximate && (
            <span>
              {' '}
              — closest matches; try shorter keywords if these look off.
            </span>
          )}
        </p>
      )}

      {grouped.map(group => (
        <div key={group.category} className="space-y-1">
          <h3 className="text-muted-foreground px-3 text-[11px] font-semibold tracking-wide uppercase">
            {GLOBAL_SEARCH_GROUP_LABELS[group.category]}
          </h3>
          <div className="space-y-0.5">
            {group.items.map(hit => (
              <HubSearchResultLink key={hit.id} hit={hit} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
