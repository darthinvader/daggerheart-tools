import type { CharacterSectionId } from './sections';

/** Flow-zone ids inside the Character build section */
export const CHARACTER_BUILD_ZONES = {
  heritage: 'char-heritage',
  identity: 'char-identity',
  progression: 'char-progression',
  companion: 'char-companion',
} as const;

/** Flow-zone ids inside Stats (downtime + countdowns live here per sections.ts) */
export const STATS_ZONES = {
  core: 'stats-core',
  status: 'stats-status',
  rest: 'stats-rest',
  downtime: 'stats-downtime',
  actions: 'stats-actions',
} as const;

/** Flow-zone ids inside Gear */
export const GEAR_ZONES = {
  kit: 'gear-kit',
  loadoutActive: 'loadout-active',
  loadoutVault: 'loadout-vault',
  abilities: 'gear-abilities',
} as const;

/** Flow-zone ids inside Session */
export const SESSION_ZONES = {
  log: 'session-log',
  notes: 'session-notes',
} as const;

/** Legacy ?tab= values that imply a zone scroll after section normalization */
export const LEGACY_TAB_ZONE_HINTS: Record<string, string> = {
  'heritage-class': CHARACTER_BUILD_ZONES.heritage,
  identity: CHARACTER_BUILD_ZONES.identity,
  'identity-story': CHARACTER_BUILD_ZONES.identity,
  progression: CHARACTER_BUILD_ZONES.progression,
  companion: CHARACTER_BUILD_ZONES.companion,
  'companion-forms': CHARACTER_BUILD_ZONES.companion,
  'session-log': SESSION_ZONES.log,
  'notes-journal': SESSION_ZONES.notes,
  notes: SESSION_ZONES.notes,
  downtime: STATS_ZONES.downtime,
  countdowns: STATS_ZONES.actions,
  rest: STATS_ZONES.rest,
  loadout: GEAR_ZONES.loadoutActive,
  inventory: GEAR_ZONES.kit,
  equipment: GEAR_ZONES.kit,
};

export type SectionNavTarget = {
  section: CharacterSectionId;
  zoneId?: string;
};
