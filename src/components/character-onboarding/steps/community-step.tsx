import type {
  CharacterSheetHandlers,
  CharacterSheetState,
} from '@/components/character-sheet/types';
import { CommunitySelector } from '@/components/community-selector';

export function CommunityStep({
  state,
  handlers,
  campaignId,
}: {
  state: CharacterSheetState;
  handlers: CharacterSheetHandlers;
  campaignId?: string;
}) {
  return (
    <CommunitySelector
      value={state.community}
      onChange={handlers.setCommunity}
      campaignId={campaignId}
    />
  );
}
