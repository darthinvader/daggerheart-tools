import type {
  CharacterSheetHandlers,
  CharacterSheetState,
} from '@/components/character-sheet/types';
import { EquipmentKitHub } from '@/components/equipment/equipment-kit-studio-parts';
import { useEquipmentKitStudioCore } from '@/components/equipment/use-equipment-kit-studio-core';

import type { CreationCapabilities } from '../creation-mode';

/**
 * Starting Gear — the same worn-gear studio used on the character sheet
 * (EquipmentKitHub: slot rows that morph into a focused picker). Rendered
 * inside `character-sheet-content` so the gear-bazaar studio CSS applies.
 */
export function EquipmentSection({
  state,
  handlers,
  capabilities,
  campaignId,
}: {
  state: CharacterSheetState;
  handlers: CharacterSheetHandlers;
  capabilities: CreationCapabilities;
  campaignId?: string;
}) {
  const studio = useEquipmentKitStudioCore(
    {
      equipment: state.equipment,
      setEquipment: handlers.setEquipment,
      gold: state.gold,
      layoutTier: 'standard',
    },
    true
  );

  return (
    <div className="creation-equipment space-y-3">
      <div className="character-sheet-content">
        <EquipmentKitHub
          studio={studio}
          campaignId={campaignId}
          characterLevel={1}
          allowedTiers={capabilities.strictValidation ? ['1'] : undefined}
          standardOnly={!capabilities.allowHomebrew}
        />
      </div>
      {capabilities.showGuidance && (
        <p className="text-muted-foreground text-xs">
          Your pack also starts with a torch, 50 feet of rope, basic supplies, a
          handful of gold, and your choice of a Minor Health or Minor Stamina
          Potion — gold is added automatically when you finish; potions and
          sundries can be added from your inventory on the sheet.
        </p>
      )}
    </div>
  );
}
