import type {
  CharacterSheetHandlers,
  CharacterSheetState,
} from '@/components/character-sheet/types';
import { LoadoutSelector } from '@/components/loadout-selector';

export function DomainsStep({
  state,
  handlers,
  campaignId,
}: {
  state: CharacterSheetState;
  handlers: CharacterSheetHandlers;
  campaignId?: string;
}) {
  return (
    <LoadoutSelector
      value={state.loadout}
      onChange={handlers.setLoadout}
      classDomains={state.classSelection?.domains ?? ['Arcana', 'Codex']}
      level={state.progression.currentLevel}
      hideHeader
      campaignId={campaignId}
    />
  );
}
