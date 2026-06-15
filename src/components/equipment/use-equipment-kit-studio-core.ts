import { useCallback, useMemo } from 'react';

import { usePickerReset } from '@/components/inventory/use-item-picker';
import type { RestStudioLayout } from '@/components/rest/rest-studio-context';
import { useStudioDensity } from '@/components/rest/rest-studio-panel-shell';
import { resolveGoldDisplayPrefs } from '@/features/shop/gold-math';
import type { Gold } from '@/lib/schemas/character-state';

import type { EquipmentState } from './equipment-editor';
import { buildKitSlots } from './equipment-kit-utils';
import { useEquipmentEditor } from './use-equipment-editor';

export interface EquipmentKitStudioCoreInput {
  equipment: EquipmentState;
  setEquipment: (equipment: EquipmentState) => void;
  gold: Gold;
  campaignShowCoins?: boolean;
  layoutTier: RestStudioLayout;
}

export function useEquipmentKitStudioCore(
  {
    equipment,
    setEquipment,
    gold,
    campaignShowCoins,
    layoutTier,
  }: EquipmentKitStudioCoreInput,
  active: boolean
) {
  const editor = useEquipmentEditor(equipment, setEquipment);

  usePickerReset(active, () => {
    if (editor.editingSection) {
      editor.closeSection();
    }
  });

  const slots = useMemo(() => buildKitSlots(equipment), [equipment]);
  const filledCount = useMemo(
    () => slots.filter(slot => !slot.empty).length,
    [slots]
  );

  const goldDisplay = useMemo(
    () => resolveGoldDisplayPrefs(gold, campaignShowCoins),
    [gold, campaignShowCoins]
  );

  const { compact, sliver } = useStudioDensity(layoutTier);

  const toggleWheelchair = useCallback(
    (enabled: boolean) => {
      setEquipment({ ...equipment, useCombatWheelchair: enabled });
    },
    [equipment, setEquipment]
  );

  return {
    ...editor,
    slots,
    filledCount,
    goldDisplay,
    toggleWheelchair,
    useCombatWheelchair: equipment.useCombatWheelchair,
    compact,
    sliver,
    layoutTier,
  };
}

export type EquipmentKitStudioCore = ReturnType<
  typeof useEquipmentKitStudioCore
>;
