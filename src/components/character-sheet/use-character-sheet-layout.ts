import { useCallback, useEffect, useLayoutEffect } from 'react';

import { autoLayoutCombatGridLayout } from '@/lib/character-sheet/combat-grid-auto-layout';
import {
  COMBAT_PANEL_IDS,
  type CombatPanelId,
  DEFAULT_COMBAT_GRID_LAYOUT,
  normalizeCombatGridLayout,
} from '@/lib/character-sheet/combat-grid-layout';
import { restoreCombatPanel } from '@/lib/character-sheet/combat-grid-prefs';
import type { GridSectionId } from '@/lib/character-sheet/section-grid';
import {
  type CharacterSectionId,
  DEFAULT_DESKTOP_SECTION,
  DEFAULT_MOBILE_SECTION,
} from '@/lib/character-sheet/sections';
import {
  normalizeQuickViewPreferences,
  type QuickViewPreferences,
} from '@/lib/schemas/quick-view';
import { restoreSectionGridPanel } from './sections/sheet-section-grid-shell';
import type { CharacterSheetHandlers, CharacterSheetState } from './types.ts';

/** RGL grids re-measure on window resize — nudge them when the sidebar toggles. */
export function useSidebarResizeSync(sidebarCollapsed: boolean) {
  useLayoutEffect(() => {
    window.dispatchEvent(new Event('resize'));
  }, [sidebarCollapsed]);
}

export function useSheetSectionNavigation(
  isCompactSheet: boolean,
  activeSection: CharacterSectionId,
  onTabChange: (tab: string, zone?: string) => void
) {
  useEffect(() => {
    if (!isCompactSheet && activeSection === 'quick') {
      onTabChange(DEFAULT_DESKTOP_SECTION);
    }
  }, [isCompactSheet, activeSection, onTabChange]);

  useEffect(() => {
    if (!isCompactSheet) return;
    const urlHasTab = new URLSearchParams(window.location.search).has('tab');
    if (!urlHasTab && activeSection === DEFAULT_DESKTOP_SECTION) {
      onTabChange(DEFAULT_MOBILE_SECTION);
    }
  }, [isCompactSheet, activeSection, onTabChange]);

  const handleSectionChange = useCallback(
    (section: CharacterSectionId, zone?: string) => {
      if (!isCompactSheet && section === 'quick') {
        onTabChange(DEFAULT_DESKTOP_SECTION, zone);
        return;
      }
      onTabChange(section, zone);
    },
    [isCompactSheet, onTabChange]
  );

  const handleEditAllNavigate = useCallback(
    (section: CharacterSectionId, zone: string) => {
      handleSectionChange(section, zone);
    },
    [handleSectionChange]
  );

  return { handleSectionChange, handleEditAllNavigate };
}

export function useSheetLayoutHandlers(
  activeSection: CharacterSectionId,
  handlers: CharacterSheetHandlers,
  state: CharacterSheetState
) {
  const handleRestoreGridPanel = (panelId: string) => {
    if (activeSection === 'combat') {
      handlers.setQuickView(prev => {
        const nextShelved = restoreCombatPanel(
          prev.combatGridShelved,
          panelId as CombatPanelId
        );
        const visible = COMBAT_PANEL_IDS.filter(
          id => !(nextShelved as readonly string[]).includes(id)
        );
        const nextLayout = normalizeCombatGridLayout(
          autoLayoutCombatGridLayout(
            prev.combatGridLayout ?? DEFAULT_COMBAT_GRID_LAYOUT,
            { shelved: nextShelved as CombatPanelId[], visible }
          ),
          'ultra'
        );

        return {
          ...prev,
          combatGridShelved: nextShelved,
          combatGridLayout: nextLayout,
        };
      });
      return;
    }

    handlers.setQuickView(prev =>
      restoreSectionGridPanel(prev, activeSection as GridSectionId, panelId)
    );
  };

  const handleQuickViewChange = useCallback(
    (next: QuickViewPreferences) => {
      const prefs = normalizeQuickViewPreferences(next);
      handlers.setQuickView(next);
      if (
        prefs.sheetSections.criticalThreshold !==
        state.thresholds.enableCritical
      ) {
        handlers.setThresholds({
          ...state.thresholds,
          enableCritical: prefs.sheetSections.criticalThreshold,
        });
      }
      if (prefs.sheetSections.weightTracking !== state.inventory.trackWeight) {
        handlers.setInventory({
          ...state.inventory,
          trackWeight: prefs.sheetSections.weightTracking,
        });
      }
    },
    [handlers, state.inventory, state.thresholds]
  );

  return { handleRestoreGridPanel, handleQuickViewChange };
}
