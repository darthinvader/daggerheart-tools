import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import { useCallback } from 'react';

import type {
  CharacterSheetHandlers,
  CharacterSheetState,
} from '@/components/character-sheet/types';
import { ClassSelector } from '@/components/class-selector';
import {
  type ClassDraft,
  type ClassSelection,
} from '@/lib/schemas/class-selection';
import { seedIdentityFromClass } from '@/lib/utils/class-identity-seed';

export function ClassStep({
  classDraft,
  handlers,
  state,
  classCompleteRef,
  setClassCanProceed,
}: {
  classDraft: ClassDraft;
  handlers: CharacterSheetHandlers;
  state: CharacterSheetState;
  classCompleteRef: MutableRefObject<{
    complete: () => ClassSelection | null;
  } | null>;
  setClassCanProceed: Dispatch<SetStateAction<boolean>>;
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

  return (
    <ClassSelector
      value={classDraft}
      onComplete={handleClassComplete}
      hideCompleteButton
      completeRef={classCompleteRef}
      onValidityChange={setClassCanProceed}
    />
  );
}
