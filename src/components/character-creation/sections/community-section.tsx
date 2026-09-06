import { useCallback } from 'react';

import type {
  CharacterSheetHandlers,
  CharacterSheetState,
} from '@/components/character-sheet/types';
import { CommunitySelector } from '@/components/community-selector';
import type { CommunityFormData } from '@/components/homebrew';
import type { HomebrewContent } from '@/lib/schemas/homebrew';

import type { CreationCapabilities } from '../creation-mode';
import { useSaveToHomebrewLibrary } from '../use-save-to-homebrew-library';

export function CommunitySection({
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
    (content: CommunityFormData) => {
      saveToLibrary({
        contentType: 'community',
        content: content as HomebrewContent['content'],
        name: content.name,
        description: content.description,
      });
    },
    [saveToLibrary]
  );

  return (
    <CommunitySelector
      value={state.community}
      onChange={handlers.setCommunity}
      campaignId={campaignId}
      allowedModes={capabilities.allowHomebrew ? undefined : ['standard']}
      onSaveCustomToLibrary={
        capabilities.allowCustom && canSaveToLibrary
          ? handleSaveCustomToLibrary
          : undefined
      }
      saveCustomToLibraryPending={isSavingToLibrary}
    />
  );
}
