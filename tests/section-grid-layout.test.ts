import { describe, expect, it } from 'vitest';

import { COMBAT_GRID_STORAGE_COLS } from '@/lib/character-sheet/combat-grid-prefs';
import {
  applySectionPanelLayoutChange,
  clampSectionGridLayout,
  createDefaultSectionLayout,
  getSectionGridConfig,
  getSectionGridPrefs,
  migrateSectionGridsPrefs,
  normalizeSectionGridLayout,
  restoreSectionPanel,
  SECTION_GRID_PREFS_VERSION,
  shelfSectionPanel,
} from '@/lib/character-sheet/section-grid';
import { normalizeQuickViewPreferences } from '@/lib/schemas/quick-view';

describe('section grid layout', () => {
  it('creates a default layout for multiple panels', () => {
    const layout = createDefaultSectionLayout(['a', 'b', 'c'], {
      cols: 3,
      tileW: 33,
      tileH: 20,
    });
    expect(layout).toHaveLength(3);
    expect(layout[0]).toMatchObject({ i: 'a', x: 0, y: 0 });
    expect(layout[2]).toMatchObject({ i: 'c', x: 66, y: 0 });
  });

  it('normalizes stored layout against panel registry', () => {
    const panelIds = ['heritage', 'vitals'] as const;
    const defaultLayout = createDefaultSectionLayout(panelIds);
    const stored = [
      { i: 'vitals', x: 10, y: 5, w: 40, h: 30, minW: 1, minH: 1 },
    ];
    const merged = normalizeSectionGridLayout(stored, panelIds, defaultLayout);
    const vitals = merged.find(item => item.i === 'vitals');
    expect(vitals?.x).toBe(10);
    expect(merged.some(item => item.i === 'heritage')).toBe(true);
  });

  it('shelves and restores panels', () => {
    expect(shelfSectionPanel([], 'vitals')).toEqual(['vitals']);
    expect(restoreSectionPanel(['vitals', 'traits'], 'vitals')).toEqual([
      'traits',
    ]);
  });

  it('clampSectionGridLayout preserves non-combat panel ids', () => {
    const layout = createDefaultSectionLayout([
      'gold',
      'shop',
      'kit',
      'inventory',
    ]);
    const clamped = clampSectionGridLayout(layout);
    expect(clamped.map(item => item.i)).toEqual([
      'gold',
      'shop',
      'kit',
      'inventory',
    ]);
  });

  it('clamps off-grid drag results when saving a panel move', () => {
    const stored = [
      { i: 'training', x: 0, y: 0, w: 100, h: 28, minW: 1, minH: 1 },
    ];
    const next = applySectionPanelLayoutChange(stored, ['training'], {
      i: 'training',
      x: 12,
      y: 0,
      w: 100,
      h: 28,
    });
    expect(next[0]?.x).toBe(0);
    expect(next[0]?.w).toBe(COMBAT_GRID_STORAGE_COLS);
  });

  it('defaults every grid section to visible panels when sectionGrids is empty', () => {
    const qv = normalizeQuickViewPreferences({});
    for (const sectionId of [
      'equipment',
      'rest',
      'build-stats',
      'features',
      'identity',
      'domain',
    ] as const) {
      const prefs = getSectionGridPrefs(qv, sectionId);
      const config = getSectionGridConfig(sectionId);
      expect(prefs.shelved).toEqual([]);
      expect(prefs.layout.length).toBeGreaterThanOrEqual(
        config.panelIds.length
      );
      for (const panelId of config.panelIds) {
        expect(prefs.layout.some(item => item.i === panelId)).toBe(true);
      }
    }
  });

  it('resets over-shelved section grids on prefs version bump', () => {
    const migrated = migrateSectionGridsPrefs(
      {
        'build-stats': {
          shelved: ['ancestry', 'traits', 'thresholds', 'core'],
          locked: false,
          showLabels: true,
          panelRadius: 'rounded',
          panelScroll: true,
        },
        rest: {
          shelved: ['recovery', 'downtime'],
          locked: false,
          showLabels: true,
          panelRadius: 'rounded',
          panelScroll: true,
        },
      },
      0
    );
    expect(migrated.sectionGridPrefsVersion).toBe(SECTION_GRID_PREFS_VERSION);
    expect(migrated.sectionGrids['build-stats']?.shelved).toEqual([
      'traits',
      'thresholds',
      'core',
    ]);
    // Legacy recovery + downtime shelves every rest panel after split.
    expect(migrated.sectionGrids.rest?.shelved).toEqual([]);
  });

  it('maps legacy rest recovery shelved id to short-rest and long-rest', () => {
    const qv = normalizeQuickViewPreferences({
      sectionGrids: {
        rest: {
          shelved: ['recovery'],
          locked: false,
          showLabels: true,
          panelRadius: 'rounded',
          panelScroll: true,
        },
      },
      sectionGridPrefsVersion: 2,
    });
    const prefs = getSectionGridPrefs(qv, 'rest');
    expect(prefs.shelved).toEqual(['short-rest', 'long-rest']);
    expect(prefs.layout.some(item => item.i === 'short-rest')).toBe(true);
    expect(prefs.layout.some(item => item.i === 'long-rest')).toBe(true);
  });
});
