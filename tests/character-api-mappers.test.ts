import { describe, expect, it } from 'vitest';

import {
  mapEquipmentToApi,
  mapInventoryToApi,
  mapResourcesToApi,
} from '@/components/character-sheet/character-api-mappers';
import { DEFAULT_EQUIPMENT_STATE } from '@/components/equipment/constants';
import { DEFAULT_RESOURCES_STATE } from '@/components/resources';

describe('character-api-mappers', () => {
  it('mapEquipmentToApi preserves server items and consumables', () => {
    const serverEquipment = {
      items: [{ id: 'potion', name: 'Healing Potion' }],
      consumables: { potion: 2 },
    };

    const result = mapEquipmentToApi(
      DEFAULT_EQUIPMENT_STATE,
      serverEquipment as never
    );

    expect(result.equipment?.items).toEqual(serverEquipment.items);
    expect(result.equipment?.consumables).toEqual(serverEquipment.consumables);
  });

  it('mapInventoryToApi preserves server metadata and weight', () => {
    const serverInventory = {
      metadata: { source: 'campaign-shop' },
      currentWeight: 12,
    };

    const result = mapInventoryToApi(
      {
        items: [],
        maxSlots: 50,
        unlimitedSlots: false,
        unlimitedQuantity: false,
      },
      serverInventory as never
    );

    expect(result.inventory?.metadata).toEqual(serverInventory.metadata);
    expect(result.inventory?.currentWeight).toBe(12);
  });

  it('mapResourcesToApi merges legacy resource fields from server', () => {
    const serverResources = {
      evasion: 14,
      proficiency: 2,
      hp: { current: 8, max: 8 },
    };

    const result = mapResourcesToApi(
      DEFAULT_RESOURCES_STATE,
      {
        handfuls: 1,
        bags: 0,
        chests: 0,
        coins: 0,
        showCoins: false,
        displayDenomination: 'handfuls',
      },
      serverResources as never
    );

    expect(result.resources?.evasion).toBe(14);
    expect(result.resources?.proficiency).toBe(2);
    expect(result.resources?.hp).toEqual(DEFAULT_RESOURCES_STATE.hp);
  });
});
