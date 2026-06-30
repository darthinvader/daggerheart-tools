import { describe, expect, it } from 'vitest';

import {
  mapClassSelectionToApi,
  mapEquipmentToApi,
  mapInventoryToApi,
  mapQuickViewToApi,
  mapResourcesToApi,
} from '@/components/character-sheet/character-record-bridge';
import { DEFAULT_EQUIPMENT_STATE } from '@/components/equipment/constants';
import { DEFAULT_RESOURCES_STATE } from '@/components/resources';
import { DEFAULT_QUICK_VIEW_PREFERENCES } from '@/lib/schemas/quick-view';

describe('character-record-bridge mappers', () => {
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

  it('mapQuickViewToApi strips legacy combat grid keys', () => {
    const result = mapQuickViewToApi({
      ...DEFAULT_QUICK_VIEW_PREFERENCES,
      combatGridDensity: 'fine',
      combatGridFreeLayout: false,
      combatGridGapPx: 12,
      combatGridPanelAccents: { traits: 'gold' },
    });

    expect(result.quickView).toBeDefined();
    expect(result.quickView).not.toHaveProperty('combatGridDensity');
    expect(result.quickView).not.toHaveProperty('combatGridFreeLayout');
    expect(result.quickView).not.toHaveProperty('combatGridGapPx');
    expect(result.quickView).not.toHaveProperty('combatGridPanelAccents');
    expect(result.quickView?.combatGridPanelChrome?.traits?.accent).toBe(
      'gold'
    );
  });

  it('mapClassSelectionToApi persists joined multiclass classDraft names', () => {
    const result = mapClassSelectionToApi({
      mode: 'standard',
      className: 'Ranger',
      subclassName: 'Beastbound',
      domains: ['Bone', 'Arcana'],
      isHomebrew: false,
      isCustom: false,
      classes: [
        { className: 'Ranger', subclassName: 'Beastbound' },
        { className: 'Wizard', subclassName: 'School of War' },
      ],
    });

    expect(result.classDraft?.className).toBe('Ranger / Wizard');
    expect(result.classDraft?.subclassName).toBe('Beastbound / School of War');
  });
});
