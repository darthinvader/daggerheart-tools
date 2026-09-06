import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { lazy, Suspense, useEffect } from 'react';
import { z } from 'zod';

import {
  type CreationMode,
  loadCreationMode,
  saveCreationDismissed,
  saveCreationMode,
} from '@/components/character-creation/creation-mode';
import { CreationPageSkeleton } from '@/components/character-creation/creation-page-skeleton';
import { RouteErrorFallback } from '@/components/ui/route-error-fallback';
import { fetchCharacter } from '@/lib/api/characters';
import { characterQueryKeys, queryClient } from '@/lib/api/query-client';
import { preloadGameDataLookups } from '@/lib/data/game-data-preload';

const CharacterCreationPage = lazy(() =>
  import('@/components/character-creation/character-creation-page')
    .then(m => ({
      default: m.CharacterCreationPage,
    }))
    .catch(() => ({
      default: () => (
        <div className="p-8 text-center text-red-500">
          Failed to load character creation. Please refresh the page.
        </div>
      ),
    }))
);

const creationSearchSchema = z.object({
  mode: z.enum(['starter', 'advanced']).optional().catch(undefined),
});

export const Route = createFileRoute('/character/$characterId_/create')({
  component: CharacterCreationRoute,
  errorComponent: ({ error }) => <RouteErrorFallback error={error} />,
  validateSearch: creationSearchSchema,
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

function CharacterCreationRoute() {
  const { characterId } = Route.useParams();
  const { mode: searchMode } = Route.useSearch();
  const navigate = useNavigate();

  const mode: CreationMode =
    searchMode ?? loadCreationMode(characterId) ?? 'starter';

  // Persist the effective mode so revisits without ?mode= keep the choice.
  useEffect(() => {
    saveCreationMode(characterId, mode);
  }, [characterId, mode]);

  const handleModeChange = (nextMode: CreationMode) => {
    saveCreationMode(characterId, nextMode);
    void navigate({
      to: '/character/$characterId/create',
      params: { characterId },
      search: { mode: nextMode },
      replace: true,
    });
  };

  const handleOpenSheet = () => {
    void navigate({
      to: '/character/$characterId',
      params: { characterId },
      search: { tab: 'build-stats', zone: undefined },
    });
  };

  // Dismissal stops the sheet from bouncing straight back to creation.
  const handleFinishLater = () => {
    saveCreationDismissed(characterId);
    handleOpenSheet();
  };

  return (
    <Suspense fallback={<CreationPageSkeleton />}>
      <CharacterCreationPage
        characterId={characterId}
        mode={mode}
        onModeChange={handleModeChange}
        onFinish={handleOpenSheet}
        onFinishLater={handleFinishLater}
      />
    </Suspense>
  );
}
