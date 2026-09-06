import type { MutableRefObject } from 'react';

import type {
  CharacterSheetHandlers,
  CharacterSheetState,
} from '@/components/character-sheet/types';
import { IdentityForm } from '@/components/identity-editor';

export function IdentitySection({
  state,
  handlers,
  identityFormRef,
  classSelectionName,
}: {
  state: CharacterSheetState;
  handlers: CharacterSheetHandlers;
  identityFormRef: MutableRefObject<{ submit: () => void } | null>;
  classSelectionName?: string;
}) {
  return (
    <IdentityForm
      key={state.identity.name || 'identity'}
      defaultValues={state.identity}
      onSubmit={handlers.setIdentity}
      hideButtons
      formRef={identityFormRef}
      classSelectionName={classSelectionName}
    />
  );
}
