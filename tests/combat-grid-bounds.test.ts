import { describe, expect, it } from 'vitest';

import {
  clampCombatLayoutItem,
  COMBAT_GRID_STORAGE_COLS,
  isLayoutItemWithinCols,
  layoutItemRightEdge,
} from '@/lib/character-sheet/combat-grid-prefs';
import {
  applySectionPanelLayoutChange,
  clampSectionGridLayout,
} from '@/lib/character-sheet/section-grid/layout';

const COLS = COMBAT_GRID_STORAGE_COLS;

describe('combat grid horizontal bounds', () => {
  it('keeps x + w within column count after clamp', () => {
    const cases = [
      { i: 'a', x: 0, y: 0, w: 101, h: 10 },
      { i: 'b', x: 12, y: 0, w: 100, h: 10 },
      { i: 'c', x: 99, y: 0, w: 5, h: 10 },
      { i: 'd', x: -3, y: 0, w: 40, h: 10 },
      { i: 'e', x: 50, y: 0, w: 51, h: 10 },
    ];

    for (const item of cases) {
      const clamped = clampCombatLayoutItem(item, COLS);
      expect(isLayoutItemWithinCols(clamped, COLS)).toBe(true);
      expect(layoutItemRightEdge(clamped)).toBeLessThanOrEqual(COLS);
    }
  });

  it('allows full-width panels at x = 0', () => {
    const clamped = clampCombatLayoutItem(
      { i: 'full', x: 0, y: 0, w: COLS, h: 20 },
      COLS
    );
    expect(clamped).toMatchObject({ x: 0, w: COLS });
    expect(layoutItemRightEdge(clamped)).toBe(COLS);
  });

  it('clamps section grid layouts on normalize', () => {
    const layout = clampSectionGridLayout([
      { i: 'gold', x: 80, y: 0, w: 30, h: 20, minW: 1, minH: 1 },
      { i: 'shop', x: 0, y: 0, w: COLS, h: 20, minW: 1, minH: 1 },
    ]);
    for (const item of layout) {
      expect(layoutItemRightEdge(item)).toBeLessThanOrEqual(COLS);
    }
  });

  it('clamps off-grid resize commits when dragging east', () => {
    const stored = [
      { i: 'training', x: 0, y: 0, w: 50, h: 28, minW: 1, minH: 1 },
    ];
    const next = applySectionPanelLayoutChange(stored, ['training'], {
      i: 'training',
      x: 0,
      y: 0,
      w: COLS + 1,
      h: 28,
    });
    expect(next[0]?.w).toBe(COLS);
    expect(layoutItemRightEdge(next[0]!)).toBe(COLS);
  });

  it('slides x left when resize would overflow the right edge', () => {
    const stored = [
      { i: 'vitals', x: 40, y: 0, w: 40, h: 10, minW: 1, minH: 1 },
    ];
    const next = applySectionPanelLayoutChange(stored, ['vitals'], {
      i: 'vitals',
      x: 40,
      y: 0,
      w: 70,
      h: 10,
    });
    expect(layoutItemRightEdge(next[0]!)).toBeLessThanOrEqual(COLS);
    expect(next[0]?.x).toBe(30);
    expect(next[0]?.w).toBe(70);
  });
});
