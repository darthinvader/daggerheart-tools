import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { lazy, Suspense, useCallback } from 'react';
import { CharacterSheetSkeleton } from '@/components/character-sheet/character-sheet-skeleton';
import { RouteErrorFallback } from '@/components/ui/route-error-fallback';
import { fetchCharacter } from '@/lib/api/characters';
import { characterQueryKeys, queryClient } from '@/lib/api/query-client';
import {
  type CharacterSectionId,
  characterSectionSearchSchema,
} from '@/lib/character-sheet/search-schema';
import { preloadGameDataLookups } from '@/lib/data/game-data-preload';

const CharacterSheet = lazy(() =>
  import('@/components/character-sheet/character-sheet')
    .then(m => ({
      default: m.CharacterSheet,
    }))
    .catch(() => ({
      default: () => (
        <div className="p-8 text-center text-red-500">
          Failed to load character sheet. Please refresh the page.
        </div>
      ),
    }))
);

type CharacterTab = CharacterSectionId;

export const Route = createFileRoute('/character/$characterId')({
  component: CharacterPage,
  errorComponent: ({ error }) => <RouteErrorFallback error={error} />,
  validateSearch: characterSectionSearchSchema,
  // Pre-fetch character data in parallel with the lazy-loaded component chunk.
  // This eliminates the waterfall: chunk download → render → fetch → render.
  loader: ({ params }) => {
    void preloadGameDataLookups();
    // Pre-fetch only: swallow rejections here — the component's own query
    // surfaces the error state (and RouteErrorFallback) on real navigation.
    void queryClient
      .ensureQueryData({
        queryKey: characterQueryKeys.detail(params.characterId),
        queryFn: () => fetchCharacter(params.characterId),
      })
      .catch(() => {});
  },
});

function CharacterPage() {
  const { characterId } = Route.useParams();
  const { tab, zone } = Route.useSearch();
  const navigate = useNavigate();

  const handleTabChange = useCallback(
    (newTab: string, newZone?: string) => {
      void navigate({
        to: '.',
        search: {
          tab: newTab as CharacterTab,
          zone: newZone,
        },
        replace: true,
      });
    },
    [navigate]
  );

  return (
    <Suspense fallback={<CharacterSheetSkeleton />}>
      <CharacterSheet
        characterId={characterId}
        activeTab={tab}
        activeZone={zone}
        onTabChange={handleTabChange}
      />
    </Suspense>
  );
}
