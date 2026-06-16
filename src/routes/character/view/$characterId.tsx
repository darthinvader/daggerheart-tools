import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { lazy, Suspense, useCallback } from 'react';

import { CharacterSheetSkeleton } from '@/components/character-sheet/character-sheet-skeleton';
import {
  type CharacterSectionId,
  characterSectionSearchSchema,
} from '@/lib/character-sheet/search-schema';
import { preloadGameDataLookups } from '@/lib/data/game-data-preload';

const CharacterSheet = lazy(() =>
  import('@/components/character-sheet/character-sheet').then(m => ({
    default: m.CharacterSheet,
  }))
);

export type CharacterTab = CharacterSectionId;

export const Route = createFileRoute('/character/view/$characterId')({
  component: CharacterViewPage,
  validateSearch: characterSectionSearchSchema,
  loader: () => {
    void preloadGameDataLookups();
  },
});

function CharacterViewPage() {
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
        readOnly
      />
    </Suspense>
  );
}
