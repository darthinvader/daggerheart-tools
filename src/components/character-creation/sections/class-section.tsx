import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import { useCallback } from 'react';

import type {
  CharacterSheetHandlers,
  CharacterSheetState,
} from '@/components/character-sheet/types';
import { ClassSelector } from '@/components/class-selector';
import type { ClassFormData } from '@/components/homebrew';
import {
  type ClassDraft,
  type ClassSelection,
} from '@/lib/schemas/class-selection';
import type { HomebrewContent } from '@/lib/schemas/homebrew';
import { seedIdentityFromClass } from '@/lib/utils/class-identity-seed';

import type { CreationCapabilities } from '../creation-mode';
import { useSaveToHomebrewLibrary } from '../use-save-to-homebrew-library';

export function ClassSection({
  classDraft,
  handlers,
  state,
  classCompleteRef,
  setClassCanProceed,
  capabilities,
}: {
  classDraft: ClassDraft;
  handlers: CharacterSheetHandlers;
  state: CharacterSheetState;
  classCompleteRef: MutableRefObject<{
    complete: () => ClassSelection | null;
  } | null>;
  setClassCanProceed: Dispatch<SetStateAction<boolean>>;
  capabilities: CreationCapabilities;
}) {
  const handleClassComplete = useCallback(
    (selection: ClassSelection | null) => {
      handlers.setClassSelection(selection);
      if (selection?.className) {
        handlers.setIdentity({
          ...state.identity,
          ...seedIdentityFromClass(selection.className, state.identity),
        });
      }
    },
    [handlers, state.identity]
  );

  const { saveToLibrary, isSavingToLibrary, canSaveToLibrary } =
    useSaveToHomebrewLibrary();
  const handleSaveCustomToLibrary = useCallback(
    (content: ClassFormData) => {
      saveToLibrary({
        contentType: 'class',
        content: content as HomebrewContent['content'],
        name: content.name,
        description: content.description,
      });
    },
    [saveToLibrary]
  );

  return (
    <ClassSelector
      value={classDraft}
      onComplete={handleClassComplete}
      hideCompleteButton
      completeRef={classCompleteRef}
      onValidityChange={setClassCanProceed}
      allowedModes={capabilities.allowHomebrew ? undefined : ['standard']}
      inlineSubclassPicker
      seedFromSelection={state.classSelection}
      hideMulticlass={!capabilities.allowCustom}
      onSaveCustomToLibrary={
        capabilities.allowCustom && canSaveToLibrary
          ? handleSaveCustomToLibrary
          : undefined
      }
      saveCustomToLibraryPending={isSavingToLibrary}
    />
  );
}
