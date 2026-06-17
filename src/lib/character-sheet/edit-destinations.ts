import type {
  IdentityFieldPreferences,
  QuickViewPreferences,
  SheetSectionPreferences,
} from '@/lib/schemas/quick-view';
import { normalizeQuickViewPreferences } from '@/lib/schemas/quick-view';
import {
  BUILD_STATS_ZONES,
  COUNTDOWNS_ZONES,
  DOMAIN_ZONES,
  EQUIPMENT_ZONES,
  FEATURES_ZONES,
  IDENTITY_ZONES,
  LEVEL_ZONES,
  NOTES_ZONES,
  REST_ZONES,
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
  { id: 'play', label: 'At the table' },
  { id: 'build', label: 'Build' },
  { id: 'session', label: 'Session' },
];

/** Every editable area — sidebar is primary navigation; hub uses these for deep links. */
export const EDIT_DESTINATIONS: EditDestination[] = [
  {
    id: FEATURES_ZONES.ancestry,
    section: 'features',
    label: 'Ancestry',
    hint: 'Primary, secondary, or mixed heritage picks',
    group: 'build',
  },
  {
    id: FEATURES_ZONES.community,
    section: 'features',
    label: 'Community',
    hint: 'Community feature source',
    group: 'build',
  },
  {
    id: FEATURES_ZONES.class,
    section: 'features',
    label: 'Class',
    hint: 'Class, domains, features, and Hope ability',
    group: 'build',
  },
  {
    id: FEATURES_ZONES.subclass,
    section: 'features',
    label: 'Subclass',
    hint: 'Specialization and subclass features',
    group: 'build',
  },
  {
    id: FEATURES_ZONES.sheet,
    section: 'features',
    label: 'Sheet sections',
    hint: 'Companion and beastform combat panels',
    group: 'build',
  },
  {
    id: FEATURES_ZONES.custom,
    section: 'features',
    label: 'Custom features',
    hint: 'Homebrew abilities and unlocks',
    group: 'build',
  },
  {
    id: IDENTITY_ZONES.profile,
    section: 'identity',
    label: 'Identity profile',
    hint: 'Name, portrait, pronouns, and calling',
    group: 'build',
  },
  {
    id: IDENTITY_ZONES.background,
    section: 'identity',
    label: 'Background & story',
    hint: 'Background answers and class starting item',
    group: 'build',
  },
  {
    id: IDENTITY_ZONES.connections,
    section: 'identity',
    label: 'Connections',
    hint: 'Party bonds and relationships',
    group: 'build',
  },
  {
    id: BUILD_STATS_ZONES.vitals,
    section: 'build-stats',
    label: 'Vitals & traits',
    hint: 'Max HP, stress slots, hope, armor slots, and six trait scores',
    group: 'build',
  },
  {
    id: LEVEL_ZONES.overview,
    section: 'level',
    label: 'Level & progression',
    hint: 'Level history, tier choices, and advancement',
    group: 'build',
    ensureSheetSection: 'levelHistory',
  },
  {
    id: 'char-companion',
    section: 'companion',
    label: 'Companion',
    hint: 'Companion sheet and training',
    group: 'build',
  },
  {
    id: 'char-beastform',
    section: 'beastform',
    label: 'Beastform',
    hint: 'Shapeshift forms and stats',
    group: 'build',
  },
  {
    id: EQUIPMENT_ZONES.kit,
    section: 'equipment',
    label: 'Gold, shop & inventory',
    hint: 'Coin settings, equipped gear, inventory bags, and campaign shop',
    group: 'build',
  },
  {
    id: DOMAIN_ZONES.active,
    section: 'domain',
    label: 'Active loadout',
    hint: 'Domain cards in your hand',
    group: 'build',
  },
  {
    id: DOMAIN_ZONES.vault,
    section: 'domain',
    label: 'Loadout vault',
    hint: 'Stored domain cards off the active row',
    group: 'build',
  },
  {
    id: REST_ZONES.shortRest,
    section: 'rest',
    label: 'Short rest',
    hint: 'Scene break recovery',
    group: 'play',
    ensureSheetSection: 'rest',
  },
  {
    id: REST_ZONES.longRest,
    section: 'rest',
    label: 'Long rest',
    hint: 'Full recovery between sessions',
    group: 'play',
    ensureSheetSection: 'rest',
  },
  {
    id: REST_ZONES.downtime,
    section: 'rest',
    label: 'Downtime moves',
    hint: 'Between-session projects',
    group: 'play',
    ensureSheetSection: 'downtime',
  },
  {
    id: 'actions-custom',
    section: 'actions',
    label: 'Custom table actions',
    hint: 'User-defined one-tap shortcuts',
    group: 'build',
  },
  {
    id: COUNTDOWNS_ZONES.tracker,
    section: 'rest',
    label: 'Project countdowns',
    hint: 'Downtime project clocks',
    group: 'play',
    ensureSheetSection: 'downtime',
  },
  {
    id: NOTES_ZONES.log,
    section: 'notes',
    label: 'Session log',
    hint: 'Sessions played with this character',
    group: 'session',
    ensureSheetSection: 'sessions',
  },
  {
    id: NOTES_ZONES.journal,
    section: 'notes',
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
