import { useCallback } from 'react';

import type {
  CharacterSheetHandlers,
  CharacterSheetState,
} from '@/components/character-sheet/types';
import { LoadoutSelector } from '@/components/loadout-selector';
import type { HomebrewDomainCardContent } from '@/lib/schemas/homebrew';

import type { CreationCapabilities } from '../creation-mode';
import { useSaveToHomebrewLibrary } from '../use-save-to-homebrew-library';

export function DomainsSection({
  state,
  handlers,
  campaignId,
  capabilities,
}: {
  state: CharacterSheetState;
  handlers: CharacterSheetHandlers;
  campaignId?: string;
  capabilities: CreationCapabilities;
}) {
  const { saveToLibrary, isSavingToLibrary, canSaveToLibrary } =
    useSaveToHomebrewLibrary();
  const handleSaveCustomToLibrary = useCallback(
    (content: HomebrewDomainCardContent) => {
      saveToLibrary({
        contentType: 'domain_card',
        content,
        name: content.name,
        description: content.description,
      });
    },
    [saveToLibrary]
  );

  const classDomains = state.classSelection?.domains;
  if (!classDomains) {
    return (
      <div className="bg-muted/30 text-muted-foreground rounded-lg border border-dashed p-6 text-center text-sm">
        Choose your class first — your class decides which two domains you can
        pick cards from.
      </div>
    );
  }
  return (
    <LoadoutSelector
      value={state.loadout}
      onChange={handlers.setLoadout}
      classDomains={classDomains}
      level={state.progression.currentLevel}
      hideHeader
      campaignId={campaignId}
      vanillaOnly={!capabilities.allowHomebrew}
      hideHigherLevelToggle={!capabilities.allowHomebrew}
      onSaveCustomToLibrary={
        capabilities.allowCustom && canSaveToLibrary
          ? handleSaveCustomToLibrary
          : undefined
      }
      saveCustomToLibraryPending={isSavingToLibrary}
    />
  );
}
