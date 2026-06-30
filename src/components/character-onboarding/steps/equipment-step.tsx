import type {
  CharacterSheetHandlers,
  CharacterSheetState,
} from '@/components/character-sheet/types';
import { EquipmentDisplay } from '@/components/equipment';

export function EquipmentStep({
  state,
  handlers,
}: {
  state: CharacterSheetState;
  handlers: CharacterSheetHandlers;
}) {
  return (
    <EquipmentDisplay
      equipment={state.equipment}
      onChange={handlers.setEquipment}
      allowedTiers={['1']}
    />
  );
}
