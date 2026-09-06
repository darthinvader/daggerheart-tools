import type {
  CharacterSheetHandlers,
  CharacterSheetState,
} from '@/components/character-sheet/types';
import { TraitAllocationEditor } from '@/components/traits';

export function TraitsSection({
  state,
  handlers,
}: {
  state: CharacterSheetState;
  handlers: CharacterSheetHandlers;
}) {
  return (
    <TraitAllocationEditor
      traits={state.traits}
      onChange={handlers.setTraits}
      className={state.classSelection?.className}
    />
  );
}
