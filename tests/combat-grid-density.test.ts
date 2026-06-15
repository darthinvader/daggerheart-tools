import { describe, expect, it } from 'vitest';

import {
  autoLayoutCombatGridLayout,
  compactCombatGridLayout,
  layoutsHaveOverlaps,
} from '@/lib/character-sheet/combat-grid-auto-layout';
import {
  applyCombatPanelLayoutChange,
  COMBAT_PANEL_IDS,
  DEFAULT_COMBAT_GRID_LAYOUT,
  normalizeCombatGridLayout,
} from '@/lib/character-sheet/combat-grid-layout';
import {
  COMBAT_GRID_COLS,
  COMBAT_GRID_STORAGE_COLS,
  COMBAT_GRID_STORAGE_ROWS,
  COMBAT_PANEL_NEUTRAL_STRIPE,
  computeCombatColWidth,
  computeCombatGridContentRows,
  computeCombatGridPixelHeight,
  computeCombatRowHeight,
  getCombatGridGapSpacingFromPx,
  getCombatGridPanelRadiusValue,
  normalizeLayoutToCanonicalStorage,
  resolveCombatGridFontSizePx,
  resolveCombatGridFreeLayout,
  resolveCombatGridGapXPx,
  resolveCombatGridGapYPx,
  resolveCombatGridHeaderFontSizePx,
  resolveEffectiveItemStripeColor,
  resolvePanelContentGapPx,
  resolvePanelFontSizePx,
  resolvePanelHeaderFontSizePx,
  resolvePanelPaddingPx,
  scaleLayoutForDisplay,
  scaleLayoutForStorage,
} from '@/lib/character-sheet/combat-grid-prefs';

describe('combat grid density', () => {
  it('keeps canonical storage on 100 columns', () => {
    const layout = normalizeCombatGridLayout(
      DEFAULT_COMBAT_GRID_LAYOUT,
      'ultra'
    );
    const maxExtent = Math.max(...layout.map(item => item.x + item.w));
    expect(maxExtent).toBeLessThanOrEqual(COMBAT_GRID_STORAGE_COLS);
  });

  it('uses a single 100-column display grid', () => {
    expect(COMBAT_GRID_COLS).toBe(100);
    const stored = normalizeCombatGridLayout(
      DEFAULT_COMBAT_GRID_LAYOUT,
      'ultra'
    );
    const display = scaleLayoutForDisplay(stored, 'ultra');
    expect(display).toEqual(stored);
  });

  it('computes column width from container width', () => {
    expect(computeCombatColWidth(1000, 6)).toBe(9);
    expect(computeCombatColWidth(0, 0)).toBe(12);
    expect(computeCombatColWidth(100, 0)).toBe(8);
  });

  it('computes row height from container height independently of width', () => {
    expect(COMBAT_GRID_STORAGE_ROWS).toBe(100);
    expect(computeCombatRowHeight(1000, 6)).toBe(9);
    expect(computeCombatRowHeight(0, 0)).toBe(12);
    expect(computeCombatRowHeight(100, 0)).toBe(8);
    expect(computeCombatColWidth(1200, 6)).toBe(11);
    expect(computeCombatRowHeight(1000, 6)).toBe(9);
  });

  it('computes content rows from layout extent', () => {
    const layout = normalizeCombatGridLayout(
      DEFAULT_COMBAT_GRID_LAYOUT,
      'ultra'
    );
    const rows = computeCombatGridContentRows(layout);
    expect(rows).toBeGreaterThan(10);
    expect(computeCombatGridPixelHeight(rows, 20, 8, 6)).toBe(
      rows * 20 + (rows - 1) * 8 + 12
    );
  });

  it('uses compact default widths and top-row heights', () => {
    const layout = normalizeCombatGridLayout(
      DEFAULT_COMBAT_GRID_LAYOUT,
      'ultra'
    );
    const vitals = layout.find(item => item.i === 'vitals');
    const scores = layout.find(item => item.i === 'scores');
    const battle = layout.find(item => item.i === 'battle-scores');
    const experiences = layout.find(item => item.i === 'experiences');
    const ancestry = layout.find(item => item.i === 'ancestry-features');
    const community = layout.find(item => item.i === 'community-features');
    const loadout = layout.find(item => item.i === 'loadout');
    const equipment = layout.find(item => item.i === 'equipment');
    const actions = layout.find(item => item.i === 'actions');
    expect(vitals?.w).toBe(18);
    expect(scores?.w).toBe(18);
    expect(vitals?.h).toBe(8);
    expect(scores?.h).toBe(8);
    expect(battle?.h).toBe(10);
    expect(experiences?.h).toBe(8);
    expect(ancestry?.h).toBe(7);
    expect(community?.h).toBe(7);
    expect(community?.w).toBe(9);
    expect(loadout?.h).toBe(21);
    expect(equipment?.h).toBe(11);
    expect(equipment?.w).toBe(29);
    expect(actions?.w).toBe(17);
    expect(actions?.h).toBe(8);
  });

  it('allows 1x1 cells in ultra display mode', () => {
    const stored = normalizeCombatGridLayout(
      DEFAULT_COMBAT_GRID_LAYOUT,
      'ultra'
    );
    const display = scaleLayoutForDisplay(stored, 'ultra');
    const tiny = {
      ...display[0],
      w: 1,
      h: 1,
      minW: 1,
      minH: 1,
    };
    const roundTrip = scaleLayoutForStorage(
      [tiny, ...display.slice(1)],
      'ultra'
    );
    expect(roundTrip[0]?.w).toBe(1);
    expect(roundTrip[0]?.h).toBe(1);
  });

  it('quarters width coordinates for coarse display (legacy scaling)', () => {
    const stored = normalizeCombatGridLayout(
      DEFAULT_COMBAT_GRID_LAYOUT,
      'coarse'
    );
    const vitals = stored.find(item => item.i === 'vitals');
    expect(vitals).toBeDefined();

    const display = scaleLayoutForDisplay(stored, 'coarse');
    const displayVitals = display.find(item => item.i === 'vitals');
    expect(displayVitals?.x).toBe(Math.round((vitals?.x ?? 0) / 4));
    expect(displayVitals?.w).toBe(Math.round((vitals?.w ?? 0) / 4));
    expect(
      (displayVitals?.x ?? 0) + (displayVitals?.w ?? 0)
    ).toBeLessThanOrEqual(12);
  });

  it('halves width coordinates for fine display (legacy scaling)', () => {
    const stored = normalizeCombatGridLayout(
      DEFAULT_COMBAT_GRID_LAYOUT,
      'fine'
    );
    const display = scaleLayoutForDisplay(stored, 'fine');
    const vitals = stored.find(item => item.i === 'vitals');
    const displayVitals = display.find(item => item.i === 'vitals');
    expect(displayVitals?.w).toBe(Math.round((vitals?.w ?? 0) / 2));
    expect(
      (displayVitals?.x ?? 0) + (displayVitals?.w ?? 0)
    ).toBeLessThanOrEqual(24);
  });

  it('round-trips coarse drag results back to canonical storage', () => {
    const stored = normalizeCombatGridLayout(
      DEFAULT_COMBAT_GRID_LAYOUT,
      'coarse'
    );
    const display = scaleLayoutForDisplay(stored, 'coarse');
    const roundTrip = scaleLayoutForStorage(display, 'coarse');
    const vitals = stored.find(item => item.i === 'vitals');
    const back = roundTrip.find(entry => entry.i === 'vitals');

    expect(vitals).toBeDefined();
    expect(back?.x).toBe(vitals?.x);
    expect(back?.y).toBe(vitals?.y);
    expect(Math.abs((back?.w ?? 0) - (vitals?.w ?? 0))).toBeLessThanOrEqual(2);
    expect(Math.abs((back?.h ?? 0) - (vitals?.h ?? 0))).toBeLessThanOrEqual(2);
  });

  it('migrates legacy 12-col saves to 100-col storage', () => {
    const legacy12 = DEFAULT_COMBAT_GRID_LAYOUT.map(item => ({
      ...item,
      x: Math.round(item.x / 8),
      y: Math.round(item.y / 8),
      w: Math.max(1, Math.round(item.w / 8)),
      h: Math.max(1, Math.round(item.h / 8)),
      minW: item.minW ? Math.max(1, Math.round(item.minW / 8)) : undefined,
      minH: item.minH ? Math.max(1, Math.round(item.minH / 8)) : undefined,
    }));
    const migrated = normalizeLayoutToCanonicalStorage(legacy12);
    const maxExtent = Math.max(...migrated.map(item => item.x + item.w));
    expect(maxExtent).toBeLessThanOrEqual(COMBAT_GRID_STORAGE_COLS);
    const vitalsW = migrated.find(item => item.i === 'vitals')?.w ?? 0;
    expect(vitalsW).toBeGreaterThanOrEqual(17);
    expect(vitalsW).toBeLessThanOrEqual(19);
  });

  it('migrates 48-col saves to 100-col storage', () => {
    const legacy48 = DEFAULT_COMBAT_GRID_LAYOUT.map(item => ({
      ...item,
      x: Math.round(item.x * 0.48),
      y: Math.round(item.y * 0.48),
      w: Math.max(1, Math.round(item.w * 0.48)),
      h: Math.max(1, Math.round(item.h * 0.48)),
    }));
    const migrated = normalizeLayoutToCanonicalStorage(legacy48);
    const vitalsW = migrated.find(item => item.i === 'vitals')?.w ?? 0;
    expect(vitalsW).toBeGreaterThanOrEqual(17);
    expect(vitalsW).toBeLessThanOrEqual(19);
  });

  it('always enables free layout', () => {
    expect(resolveCombatGridFreeLayout({ combatGridDensity: 'ultra' })).toBe(
      true
    );
    expect(
      resolveCombatGridFreeLayout({
        combatGridDensity: 'fine',
        combatGridFreeLayout: false,
      })
    ).toBe(true);
    expect(resolveCombatGridFreeLayout({ combatGridDensity: 'fine' })).toBe(
      true
    );
  });

  it('maps gap px to margin and padding per axis', () => {
    expect(getCombatGridGapSpacingFromPx(8, 4).margin).toEqual([8, 4]);
    expect(getCombatGridGapSpacingFromPx(0, 0).margin).toEqual([0, 0]);
    expect(getCombatGridGapSpacingFromPx(12, 8).padding).toEqual([9, 6]);
  });

  it('resolves legacy unified gap to both axes', () => {
    expect(resolveCombatGridGapXPx({ combatGridGapPx: 15 })).toBe(15);
    expect(resolveCombatGridGapYPx({ combatGridGapPx: 15 })).toBe(15);
    expect(resolveCombatGridGapXPx({ combatGridGap: 'loose' })).toBe(12);
    expect(
      resolveCombatGridGapXPx({ combatGridGapXPx: 6, combatGridGapPx: 15 })
    ).toBe(6);
  });

  it('maps panel radius presets', () => {
    expect(getCombatGridPanelRadiusValue('none')).toBe('0');
    expect(getCombatGridPanelRadiusValue('rounded')).toBe('0.5rem');
  });

  it('resolves list stripe independently from header stripe', () => {
    expect(
      resolveEffectiveItemStripeColor(
        { loadout: { accent: 'rose', itemAccent: 'sky' } },
        {},
        'loadout'
      )
    ).toBe('#0ea5e9');

    expect(
      resolveEffectiveItemStripeColor(
        { loadout: { accent: 'rose' } },
        {},
        'loadout'
      )
    ).toBe('#f43f5e');

    expect(
      resolveEffectiveItemStripeColor({}, {}, 'loadout', {
        itemAccent: 'emerald',
      })
    ).toBe('#10b981');

    expect(resolveEffectiveItemStripeColor({}, {}, 'loadout')).toBe(
      COMBAT_PANEL_NEUTRAL_STRIPE
    );

    expect(
      resolveEffectiveItemStripeColor(
        { loadout: { itemAccentHex: '#000000' } },
        {},
        'loadout'
      )
    ).toBe('#000000');
  });

  it('resolves per-panel spacing with defaults', () => {
    expect(resolvePanelPaddingPx(undefined, 'vitals')).toBe(6);
    expect(resolvePanelContentGapPx(undefined, 'vitals')).toBe(10);
    expect(resolvePanelPaddingPx({ vitals: { paddingPx: 10 } }, 'vitals')).toBe(
      10
    );
  });

  it('resolves global combat subsection font size with defaults and clamping', () => {
    expect(resolveCombatGridFontSizePx(undefined)).toBe(11);
    expect(resolveCombatGridFontSizePx({ combatGridFontSizePx: 12 })).toBe(12);
    expect(resolveCombatGridFontSizePx({ combatGridFontSizePx: 24 })).toBe(18);
    expect(resolveCombatGridFontSizePx({ combatGridFontSizePx: 3 })).toBe(8);
    expect(resolveCombatGridFontSizePx({ combatGridFontSizePx: null })).toBe(
      11
    );
  });

  it('resolves per-panel font size from override or global default', () => {
    expect(resolvePanelFontSizePx(undefined, 'loadout')).toBe(11);
    expect(resolvePanelFontSizePx(undefined, 'loadout', 14)).toBe(14);
    expect(
      resolvePanelFontSizePx({ loadout: { fontSizePx: 12 } }, 'loadout', 10)
    ).toBe(12);
    expect(
      resolvePanelFontSizePx({ loadout: { fontSizePx: 12 } }, 'vitals', 11)
    ).toBe(11);
    expect(
      resolvePanelFontSizePx({ loadout: { fontSizePx: 22 } }, 'loadout', 11)
    ).toBe(18);
    expect(
      resolvePanelFontSizePx({ loadout: { accent: 'rose' } }, 'loadout', 11)
    ).toBe(11);
  });

  it('resolves global and per-panel header font size', () => {
    expect(resolveCombatGridHeaderFontSizePx(undefined)).toBe(8);
    expect(
      resolveCombatGridHeaderFontSizePx({ combatGridHeaderFontSizePx: 10 })
    ).toBe(10);
    expect(resolvePanelHeaderFontSizePx(undefined, 'equipment')).toBe(8);
    expect(resolvePanelHeaderFontSizePx(undefined, 'equipment', 9)).toBe(9);
    expect(
      resolvePanelHeaderFontSizePx(
        { equipment: { headerFontSizePx: 12 } },
        'equipment',
        8
      )
    ).toBe(12);
  });

  it('applyCombatPanelLayoutChange only updates the moved panel', () => {
    const layout = normalizeCombatGridLayout(
      DEFAULT_COMBAT_GRID_LAYOUT,
      'ultra'
    );
    const community = layout.find(item => item.i === 'community-features');
    const loadout = layout.find(item => item.i === 'loadout');
    expect(community).toBeDefined();
    expect(loadout).toBeDefined();

    const next = applyCombatPanelLayoutChange(
      layout,
      new Set(['community-features', 'loadout']),
      {
        i: 'loadout',
        x: loadout!.x,
        y: 200,
        w: loadout!.w,
        h: loadout!.h,
      }
    );

    expect(next.find(item => item.i === 'loadout')?.y).toBe(200);
    expect(next.find(item => item.i === 'community-features')?.y).toBe(
      community!.y
    );
  });

  it('auto layout reflows active panels into semantic rows without overlap', () => {
    const messy = normalizeCombatGridLayout(
      DEFAULT_COMBAT_GRID_LAYOUT,
      'ultra'
    ).map(item => ({
      ...item,
      y: item.y + 100,
      w: Math.round(item.w * 1.5),
      h: Math.round(item.h * 1.5),
    }));

    const laidOut = autoLayoutCombatGridLayout(messy, {
      shelved: ['companion', 'beastform'],
    });

    const active = laidOut.filter(
      item => item.i !== 'companion' && item.i !== 'beastform'
    );
    const vitals = active.find(item => item.i === 'vitals');
    const scores = active.find(item => item.i === 'scores');
    const classFeatures = active.find(item => item.i === 'class-features');

    expect(vitals?.y).toBe(0);
    expect(vitals?.x).toBe(0);
    expect(scores?.y).toBe(0);
    expect(scores?.x).toBe(vitals?.w);
    expect(classFeatures?.y).toBeGreaterThan(0);
    expect(layoutsHaveOverlaps(active)).toBe(false);

    // Resets distorted sizes back to template defaults
    expect(vitals?.w).toBe(18);
    expect(vitals?.h).toBe(8);
  });

  it('compact gaps pulls panels upward without overlap', () => {
    const gapped = normalizeCombatGridLayout(
      DEFAULT_COMBAT_GRID_LAYOUT,
      'ultra'
    ).map(item => ({
      ...item,
      y: item.y + 40,
    }));

    const compacted = compactCombatGridLayout(gapped);
    const vitals = compacted.find(item => item.i === 'vitals');
    expect(vitals?.y).toBe(0);
    expect(layoutsHaveOverlaps(compacted)).toBe(false);
  });

  it('auto layout parks shelved panels below the active grid', () => {
    const laidOut = autoLayoutCombatGridLayout(DEFAULT_COMBAT_GRID_LAYOUT, {
      shelved: ['actions'],
      visible: COMBAT_PANEL_IDS.filter(id => id !== 'actions'),
    });

    const actions = laidOut.find(item => item.i === 'actions');
    const vitals = laidOut.find(item => item.i === 'vitals');
    expect(actions).toBeDefined();
    expect(vitals).toBeDefined();
    expect(actions!.y).toBeGreaterThan(vitals!.y + vitals!.h);
  });
});
