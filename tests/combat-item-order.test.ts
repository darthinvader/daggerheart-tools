import { describe, expect, it } from 'vitest';

import {
  encodeCombatItemDrag,
  parseCombatItemDrag,
  readCombatItemDragKey,
} from '@/components/character-sheet/sections/combat-item-reorder-chrome';
import {
  dragKeyToPanelOrder,
  mergePanelItemOrder,
  moveKeyInPanelOrder,
  sortByPanelItemOrder,
} from '@/lib/character-sheet/combat-item-order';

describe('combat item order', () => {
  it('merges stored order with live keys', () => {
    expect(mergePanelItemOrder(['b', 'a'], ['a', 'b', 'c'])).toEqual([
      'b',
      'a',
      'c',
    ]);
  });

  it('sorts items by stored order', () => {
    const items = [
      { id: 'a', label: 'A' },
      { id: 'c', label: 'C' },
      { id: 'b', label: 'B' },
    ];
    expect(
      sortByPanelItemOrder(items, item => item.id, ['c', 'a', 'b']).map(
        item => item.id
      )
    ).toEqual(['c', 'a', 'b']);
  });

  it('moves keys up and down', () => {
    const keys = ['a', 'b', 'c'];
    expect(moveKeyInPanelOrder(keys, keys, 'b', 'up')).toEqual(['b', 'a', 'c']);
    expect(moveKeyInPanelOrder(keys, keys, 'b', 'down')).toEqual([
      'a',
      'c',
      'b',
    ]);
  });

  it('reorders by drag target', () => {
    const keys = ['a', 'b', 'c', 'd'];
    expect(dragKeyToPanelOrder(keys, keys, 'd', 'b')).toEqual([
      'a',
      'd',
      'b',
      'c',
    ]);
  });

  it('encodes drag payload per panel', () => {
    expect(encodeCombatItemDrag('loadout', 'card-1')).toBe('loadout|card-1');
    expect(parseCombatItemDrag('loadout|card-1')).toEqual({
      panelId: 'loadout',
      itemKey: 'card-1',
    });
  });

  it('rejects cross-panel drag payloads', () => {
    const payload = encodeCombatItemDrag('loadout', 'card-1');
    const transfer = {
      getData: (type: string) =>
        type === 'text/combat-item-key' ? payload : '',
    } as DataTransfer;
    expect(readCombatItemDragKey(transfer, 'loadout')).toBe('card-1');
    expect(readCombatItemDragKey(transfer, 'equipment')).toBeNull();
  });
});
