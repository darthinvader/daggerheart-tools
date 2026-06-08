import type {
  IdentityFieldPreferences,
  QuickViewPreferences,
  SheetSectionPreferences,
} from '@/lib/schemas/quick-view';
import { normalizeQuickViewPreferences } from '@/lib/schemas/quick-view';
import {
  CHARACTER_BUILD_ZONES,
  GEAR_ZONES,
  SESSION_ZONES,
  STATS_ZONES,
} from './section-zones';
import type { CharacterSectionGroup, CharacterSectionId } from './sections';

/** Deep-link target for full character editing — section tab + scroll zone. */
export interface EditDestination {
  id: string;
  section: CharacterSectionId;
  label: string;
  hint: string;
  group: CharacterSectionGroup;
  ensureSheetSection?: keyof SheetSectionPreferences;
  ensureIdentityField?: keyof IdentityFieldPreferences;
}

export const EDIT_DESTINATION_GROUPS: {
  id: CharacterSectionGroup;
  label: string;
}[] = [
  { id: 'build', label: 'Build & kit' },
  { id: 'play', label: 'Stats & play' },
  { id: 'session', label: 'Session & journal' },
];

/** Every editable area — play sections stay focused; hub jumps to full editors. */
export const EDIT_DESTINATIONS: EditDestination[] = [
  {
    id: CHARACTER_BUILD_ZONES.heritage,
    section: 'character',
    label: 'Class & heritage',
    hint: 'Ancestry, community, class, and subclass',
    group: 'build',
  },
  {
    id: CHARACTER_BUILD_ZONES.identity,
    section: 'character',
    label: 'Identity & story',
    hint: 'Name, portrait, background, and connections',
    group: 'build',
  },
  {
    id: CHARACTER_BUILD_ZONES.progression,
    section: 'character',
    label: 'Level & progression',
    hint: 'Level history, tier choices, and advancement',
    group: 'build',
    ensureSheetSection: 'levelHistory',
  },
  {
    id: CHARACTER_BUILD_ZONES.companion,
    section: 'character',
    label: 'Companion & beastform',
    hint: 'Companion sheet and shapeshift forms',
    group: 'build',
  },
  {
    id: GEAR_ZONES.kit,
    section: 'gear',
    label: 'Gold, shop & inventory',
    hint: 'Coin settings, equipment, inventory, and campaign shop',
    group: 'build',
  },
  {
    id: GEAR_ZONES.loadoutActive,
    section: 'gear',
    label: 'Active loadout',
    hint: 'Domain cards in your hand',
    group: 'build',
  },
  {
    id: GEAR_ZONES.loadoutVault,
    section: 'gear',
    label: 'Loadout vault',
    hint: 'Stored domain cards off the active row',
    group: 'build',
  },
  {
    id: GEAR_ZONES.abilities,
    section: 'gear',
    label: 'Class abilities',
    hint: 'Toggle and review class features',
    group: 'build',
  },
  {
    id: STATS_ZONES.core,
    section: 'stats',
    label: 'Vitals & traits',
    hint: 'Max HP, stress, hope, armor, and trait scores',
    group: 'play',
  },
  {
    id: STATS_ZONES.status,
    section: 'stats',
    label: 'Conditions & bonuses',
    hint: 'Conditions, experiences, and bonus summary',
    group: 'play',
  },
  {
    id: STATS_ZONES.rest,
    section: 'stats',
    label: 'Rest recovery',
    hint: 'Short and long rest',
    group: 'play',
    ensureSheetSection: 'rest',
  },
  {
    id: STATS_ZONES.downtime,
    section: 'stats',
    label: 'Downtime moves',
    hint: 'Between-session projects',
    group: 'play',
    ensureSheetSection: 'downtime',
  },
  {
    id: STATS_ZONES.actions,
    section: 'stats',
    label: 'Table actions & countdowns',
    hint: 'Hope actions, tag team, and trackers',
    group: 'play',
    ensureSheetSection: 'gameActions',
  },
  {
    id: SESSION_ZONES.log,
    section: 'session',
    label: 'Session log',
    hint: 'Sessions played with this character',
    group: 'session',
    ensureSheetSection: 'sessions',
  },
  {
    id: SESSION_ZONES.notes,
    section: 'session',
    label: 'Notes & journal',
    hint: 'Campaign notes and personal journal',
    group: 'session',
    ensureSheetSection: 'notes',
  },
];

export function getEditDestinationsByGroup(
  group: CharacterSectionGroup
): EditDestination[] {
  return EDIT_DESTINATIONS.filter(dest => dest.group === group);
}

/** Turn on hidden prefs so the destination editor is always reachable. */
export function ensureEditDestinationVisible(
  prefs: QuickViewPreferences,
  destination: EditDestination
): QuickViewPreferences {
  const next = normalizeQuickViewPreferences(prefs);

  if (destination.ensureSheetSection) {
    next.sheetSections = {
      ...next.sheetSections,
      [destination.ensureSheetSection]: true,
    };
  }

  if (destination.ensureIdentityField) {
    next.identityFields = {
      ...next.identityFields,
      [destination.ensureIdentityField]: true,
    };
  }

  return next;
}
