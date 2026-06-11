import { describe, expect, it } from 'vitest';

import { resolvePanelFusionMode } from '@/lib/character-sheet/combat-grid-prefs';
import {
  getSectionGridPrefs,
  patchSectionGridPrefs,
} from '@/lib/character-sheet/section-grid';
import { DEFAULT_QUICK_VIEW_PREFERENCES } from '@/lib/schemas/quick-view';

describe('resolvePanelFusionMode', () => {
  it('inherits sheet then section defaults', () => {
    expect(resolvePanelFusionMode(false)).toBe(false);
    expect(resolvePanelFusionMode(true)).toBe(true);
    expect(resolvePanelFusionMode(false, true)).toBe(true);
    expect(resolvePanelFusionMode(true, false)).toBe(false);
  });

  it('panel override wins over section and sheet', () => {
    expect(resolvePanelFusionMode(false, false, true)).toBe(true);
    expect(resolvePanelFusionMode(true, true, false)).toBe(false);
  });
});

describe('panel fusion prefs', () => {
  it('stores sheet-wide and section overrides', () => {
    const withGlobal = {
      ...DEFAULT_QUICK_VIEW_PREFERENCES,
      gridPanelFusion: true,
    };
    expect(
      getSectionGridPrefs(withGlobal, 'build-stats').panelFusion
    ).toBeUndefined();

    const withSection = patchSectionGridPrefs(withGlobal, 'build-stats', {
      panelFusion: false,
    });
    expect(getSectionGridPrefs(withSection, 'build-stats').panelFusion).toBe(
      false
    );

    const cleared = patchSectionGridPrefs(withSection, 'build-stats', {
      panelFusion: undefined,
    });
    expect(
      getSectionGridPrefs(cleared, 'build-stats').panelFusion
    ).toBeUndefined();
  });

  it('maps combat section fusion to legacy key', () => {
    const next = patchSectionGridPrefs(
      DEFAULT_QUICK_VIEW_PREFERENCES,
      'combat',
      {
        panelFusion: true,
      }
    );
    expect(next.combatGridPanelFusion).toBe(true);
    expect(getSectionGridPrefs(next, 'combat').panelFusion).toBe(true);
  });
});
