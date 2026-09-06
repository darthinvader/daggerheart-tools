import { useCallback } from 'react';

import { AncestrySelector } from '@/components/ancestry-selector';
import type {
  CharacterSheetHandlers,
  CharacterSheetState,
} from '@/components/character-sheet/types';
import type { AncestryFormData } from '@/components/homebrew';
import type { HomebrewContent } from '@/lib/schemas/homebrew';

import { CREATION_GLOSSARY } from '../creation-glossary';
import type { CreationCapabilities } from '../creation-mode';
import { useSaveToHomebrewLibrary } from '../use-save-to-homebrew-library';

export function AncestrySection({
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
    (content: AncestryFormData) => {
      saveToLibrary({
        contentType: 'ancestry',
        content: content as HomebrewContent['content'],
        name: content.name,
        description: content.description,
      });
    },
    [saveToLibrary]
  );

  return (
    <AncestrySelector
      value={state.ancestry}
      onChange={handlers.setAncestry}
      campaignId={campaignId}
      allowedModes={
        capabilities.allowHomebrew ? undefined : ['standard', 'mixed']
      }
      modeHints={
        capabilities.showGuidance
          ? {
              standard: CREATION_GLOSSARY.ancestryStandardTab,
              mixed: CREATION_GLOSSARY.mixedAncestry,
            }
          : undefined
      }
      onSaveCustomToLibrary={
        capabilities.allowCustom && canSaveToLibrary
          ? handleSaveCustomToLibrary
          : undefined
      }
      saveCustomToLibraryPending={isSavingToLibrary}
    />
  );
}
