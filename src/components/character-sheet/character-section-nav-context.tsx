import { createContext, type ReactNode, useCallback, useContext } from 'react';

import { LEGACY_TAB_ZONE_HINTS } from '@/lib/character-sheet/section-zones';
import type { CharacterSectionId } from '@/lib/character-sheet/sections';

import { scrollToFlowZone } from './sheet-flow-layout';

interface CharacterSectionNavContextValue {
  goToSection: (section: CharacterSectionId, zoneId?: string) => void;
  /** Resolve a legacy tab hint (e.g. `identity`) into section + zone */
  goToLegacyTab: (legacyTab: string) => void;
}

const CharacterSectionNavContext =
  createContext<CharacterSectionNavContextValue | null>(null);

export function CharacterSectionNavProvider({
  activeSection,
  onTabChange,
  children,
}: {
  activeSection: CharacterSectionId;
  onTabChange: (tab: string, zone?: string) => void;
  children: ReactNode;
}) {
  const goToSection = useCallback(
    (section: CharacterSectionId, zoneId?: string) => {
      if (section === activeSection && zoneId) {
        requestAnimationFrame(() => scrollToFlowZone(zoneId));
        return;
      }
      onTabChange(section, zoneId);
    },
    [activeSection, onTabChange]
  );

  const goToLegacyTab = useCallback(
    (legacyTab: string) => {
      const zoneId = LEGACY_TAB_ZONE_HINTS[legacyTab];
      const section =
        legacyTab.includes('session') ||
        legacyTab === 'notes' ||
        legacyTab === 'journal'
          ? 'session'
          : legacyTab === 'downtime' ||
              legacyTab === 'countdowns' ||
              legacyTab === 'rest' ||
              legacyTab.includes('stats') ||
              legacyTab === 'overview'
            ? 'stats'
            : legacyTab === 'loadout' ||
                legacyTab === 'inventory' ||
                legacyTab === 'equipment' ||
                legacyTab === 'abilities'
              ? 'gear'
              : 'character';
      goToSection(section, zoneId);
    },
    [goToSection]
  );

  return (
    <CharacterSectionNavContext.Provider value={{ goToSection, goToLegacyTab }}>
      {children}
    </CharacterSectionNavContext.Provider>
  );
}

export function useCharacterSectionNav(): CharacterSectionNavContextValue {
  const ctx = useContext(CharacterSectionNavContext);
  if (!ctx) {
    return {
      goToSection: () => {},
      goToLegacyTab: () => {},
    };
  }
  return ctx;
}
