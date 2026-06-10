import type { LayoutItem } from 'react-grid-layout';
import { describe, expect, it } from 'vitest';

import {
  computeLayerAdjust,
  findAdjacentOverlapSwap,
  layoutItemsOverlap,
} from '@/lib/character-sheet/combat-grid-layers';

const overlapA: LayoutItem = { i: 'vitals', x: 0, y: 0, w: 10, h: 4 };
const overlapB: LayoutItem = { i: 'traits', x: 5, y: 1, w: 10, h: 4 };
const farItem: LayoutItem = { i: 'actions', x: 40, y: 20, w: 8, h: 4 };

describe('combat-grid-layers', () => {
  it('detects overlapping layout items', () => {
    expect(layoutItemsOverlap(overlapA, overlapB)).toBe(true);
    expect(layoutItemsOverlap(overlapA, farItem)).toBe(false);
  });

  it('swaps on hover when overlapping panels differ by one layer', () => {
    const layout = [overlapA, overlapB];
    const auto = new Map([
      ['vitals', 5],
      ['traits', 6],
    ]);

    const swap = findAdjacentOverlapSwap('vitals', layout, {}, auto);
    expect(swap).toEqual({
      a: 'vitals',
      b: 'traits',
      layerA: 6,
      layerB: 5,
    });
  });

  it('bring forward swaps with overlapping panel one layer above', () => {
    const layout = [overlapA, overlapB];
    const auto = new Map([
      ['vitals', 5],
      ['traits', 6],
    ]);

    const result = computeLayerAdjust('vitals', 'forward', layout, {}, auto);
    expect(result).toEqual({
      kind: 'swap',
      a: 'vitals',
      b: 'traits',
      layerA: 6,
      layerB: 5,
    });
  });

  it('send back sets a lower layer when no adjacent overlap target exists', () => {
    const layout = [overlapA, farItem];
    const auto = new Map([
      ['vitals', 8],
      ['actions', 3],
    ]);

    const result = computeLayerAdjust('vitals', 'back', layout, {}, auto);
    expect(result).toEqual({ kind: 'set', layerZ: 7 });
  });
});
