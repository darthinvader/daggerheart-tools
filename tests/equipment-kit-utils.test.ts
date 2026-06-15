import { describe, expect, it } from 'vitest';

import type { EquipmentState } from '@/components/equipment/equipment-editor';
import { buildKitSlots } from '@/components/equipment/equipment-kit-utils';

const emptyEquipment: EquipmentState = {
  primaryWeaponMode: 'none',
  secondaryWeaponMode: 'none',
  armorMode: 'none',
  useCombatWheelchair: false,
  customSlots: [],
};

describe('buildKitSlots', () => {
  it('lists core slots and omits wheelchair when disabled', () => {
    const slots = buildKitSlots(emptyEquipment);
    expect(slots.map(slot => slot.id)).toEqual([
      'primary',
      'secondary',
      'armor',
      'custom',
    ]);
    expect(slots.every(slot => slot.empty)).toBe(true);
  });

  it('includes wheelchair slot when enabled', () => {
    const slots = buildKitSlots({
      ...emptyEquipment,
      useCombatWheelchair: true,
    });
    expect(slots.map(slot => slot.id)).toContain('wheelchair');
  });
});
