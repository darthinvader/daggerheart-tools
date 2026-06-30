import { AncestrySelector } from '@/components/ancestry-selector';
import type {
  CharacterSheetHandlers,
  CharacterSheetState,
} from '@/components/character-sheet/types';

export function AncestryStep({
  state,
  handlers,
  campaignId,
}: {
  state: CharacterSheetState;
  handlers: CharacterSheetHandlers;
  campaignId?: string;
}) {
  return (
    <AncestrySelector
      value={state.ancestry}
      onChange={handlers.setAncestry}
      campaignId={campaignId}
    />
  );
}
