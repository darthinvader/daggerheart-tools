/**
 * Community Tab — public homebrew content from everyone.
 *
 * Merged from the former /homebrew/browse page into the dashboard so there is
 * one homebrew workspace. Handlers (view/fork/create) are passed down from the
 * dashboard so this tab reuses the dashboard's dialogs.
 */
import { Loader2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { RefObject } from 'react';

import { HomebrewList, HomebrewToolbar } from '@/components/homebrew';
import { Button } from '@/components/ui/button';
import { TabsContent } from '@/components/ui/tabs';
import type { ListHomebrewOptions } from '@/features/homebrew/homebrew-storage-types';
import { usePublicHomebrewContentInfinite } from '@/features/homebrew/use-homebrew-query';
import type {
  HomebrewContent,
  HomebrewContentType,
} from '@/lib/schemas/homebrew';

type CommunitySort = 'recent' | 'forks' | 'name';

const SORT_CONFIG = {
  forks: { sortBy: 'fork_count', sortOrder: 'desc' },
  name: { sortBy: 'name', sortOrder: 'asc' },
  recent: { sortBy: 'created_at', sortOrder: 'desc' },
} as const satisfies Record<
  CommunitySort,
  Pick<ListHomebrewOptions, 'sortBy' | 'sortOrder'>
>;

const SORT_OPTIONS = [
  { value: 'recent', label: 'Most recent' },
  { value: 'forks', label: 'Most splits' },
  { value: 'name', label: 'Name A–Z' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Infinite Scroll Trigger
// ─────────────────────────────────────────────────────────────────────────────

interface InfiniteScrollTriggerProps {
  loadMoreRef: RefObject<HTMLDivElement | null>;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
}

function InfiniteScrollTrigger({
  loadMoreRef,
  isFetchingNextPage,
  onLoadMore,
}: InfiniteScrollTriggerProps) {
  return (
    <div ref={loadMoreRef} className="flex justify-center py-4">
      {isFetchingNextPage ? (
        <div className="text-muted-foreground flex items-center gap-1.5 text-xs">
          <Loader2 className="size-3.5 animate-spin" aria-hidden />
          Loading more...
        </div>
      ) : (
        <Button
          variant="outline"
          size="sm"
          onClick={onLoadMore}
          className="h-7 text-xs"
        >
          Load More
        </Button>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Community Tab
// ─────────────────────────────────────────────────────────────────────────────

interface CommunityTabProps {
  currentUserId: string;
  initialSearchQuery?: string;
  onView: (item: HomebrewContent) => void;
  onFork: (item: HomebrewContent) => void;
  onCreate: (type: HomebrewContentType) => void;
}

export function CommunityTab({
  currentUserId,
  initialSearchQuery = '',
  onView,
  onFork,
  onCreate,
}: CommunityTabProps) {
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [sortBy, setSortBy] = useState<CommunitySort>('recent');

  // Debounce the server-side search so typing doesn't fire a query per key.
  const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);
  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedSearch(searchQuery), 300);
    return () => clearTimeout(timeout);
  }, [searchQuery]);

  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
    usePublicHomebrewContentInfinite({
      search: debouncedSearch.trim() || undefined,
      ...SORT_CONFIG[sortBy],
    });

  const publicContent = useMemo(
    () => data?.pages.flatMap(page => page.items) ?? [],
    [data?.pages]
  );

  // Infinite scroll observer
  const loadMoreRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 }
    );

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }

    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <TabsContent value="community">
      <div className="space-y-3">
        <HomebrewToolbar
          search={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search public homebrew..."
          sort={{
            value: sortBy,
            options: SORT_OPTIONS,
            onChange: value => setSortBy(value as CommunitySort),
          }}
        />

        <HomebrewList
          items={publicContent}
          isLoading={isLoading}
          currentUserId={currentUserId}
          onView={onView}
          onFork={onFork}
          onCreate={onCreate}
          showCreateButton
          emptyMessage={
            searchQuery
              ? 'No homebrew content matches your search.'
              : 'No public homebrew content available yet. Be the first to share!'
          }
        />

        {hasNextPage && (
          <InfiniteScrollTrigger
            loadMoreRef={loadMoreRef}
            isFetchingNextPage={isFetchingNextPage}
            onLoadMore={() => fetchNextPage()}
          />
        )}
      </div>
    </TabsContent>
  );
}
