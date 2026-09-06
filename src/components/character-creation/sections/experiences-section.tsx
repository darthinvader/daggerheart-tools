import type {
  CharacterSheetHandlers,
  CharacterSheetState,
} from '@/components/character-sheet/types';
import { ExperiencesCreationEditor } from '@/components/experiences';

export function ExperiencesSection({
  state,
  handlers,
}: {
  state: CharacterSheetState;
  handlers: CharacterSheetHandlers;
}) {
  return (
    <ExperiencesCreationEditor
      experiences={state.experiences}
      onChange={handlers.setExperiences}
    />
  );
}
