import type { CharacterSectionId } from './sections';

/** Flow-zone ids inside Build Stats */
export const BUILD_STATS_ZONES = {
  ancestry: 'build-ancestry',
  community: 'build-community',
  class: 'build-class',
  subclass: 'build-subclass',
  vitals: 'build-vitals',
  traits: 'build-traits',
  thresholds: 'build-thresholds',
  experiences: 'build-experiences',
  core: 'build-core',
} as const;

/** Flow-zone ids inside Identity (build) */
export const IDENTITY_ZONES = {
  profile: 'identity-profile',
  background: 'identity-background',
  connections: 'identity-connections',
} as const;

/** Flow-zone ids inside Equipment */
export const EQUIPMENT_ZONES = {
  kit: 'equipment-kit',
  inventory: 'equipment-inventory',
  gold: 'equipment-gold',
  shop: 'equipment-shop',
} as const;

/** Flow-zone ids inside Domain Cards */
export const DOMAIN_ZONES = {
  active: 'domain-active',
  vault: 'domain-vault',
} as const;

/** Flow-zone ids inside Features */
export const FEATURES_ZONES = {
  class: 'features-class',
  ancestry: 'features-ancestry',
  community: 'features-community',
  custom: 'features-custom',
} as const;

/** Flow-zone ids inside Level */
export const LEVEL_ZONES = {
  overview: 'level-overview',
  points: 'level-points',
  history: 'level-history',
} as const;

/** Flow-zone ids inside Rest */
export const REST_ZONES = {
  shortRest: 'rest-short-rest',
  longRest: 'rest-long-rest',
  /** @deprecated — use shortRest / longRest */
  recovery: 'rest-recovery',
  downtime: 'rest-downtime',
} as const;

/** Flow-zone ids inside Notes */
export const NOTES_ZONES = {
  log: 'notes-log',
  journal: 'notes-journal',
  campaign: 'notes-campaign',
} as const;

/** Flow-zone ids inside Countdowns */
export const COUNTDOWNS_ZONES = {
  tracker: 'countdowns-tracker',
} as const;

/** @deprecated use BUILD_STATS_ZONES / IDENTITY_ZONES */
export const CHARACTER_BUILD_ZONES = {
  heritage: BUILD_STATS_ZONES.ancestry,
  identity: IDENTITY_ZONES.profile,
  progression: LEVEL_ZONES.overview,
  companion: 'char-companion',
} as const;

/** @deprecated use BUILD_STATS_ZONES / REST_ZONES */
export const STATS_ZONES = {
  core: BUILD_STATS_ZONES.vitals,
  status: 'combat-status',
  rest: REST_ZONES.shortRest,
  downtime: REST_ZONES.downtime,
  actions: 'actions-custom',
} as const;

/** @deprecated use EQUIPMENT_ZONES / DOMAIN_ZONES */
export const GEAR_ZONES = {
  kit: EQUIPMENT_ZONES.kit,
  loadoutActive: DOMAIN_ZONES.active,
  loadoutVault: DOMAIN_ZONES.vault,
  abilities: FEATURES_ZONES.class,
} as const;

/** @deprecated use NOTES_ZONES */
export const SESSION_ZONES = {
  log: NOTES_ZONES.log,
  notes: NOTES_ZONES.journal,
} as const;

/** Legacy ?tab= values that imply a zone scroll after section normalization */
export const LEGACY_TAB_ZONE_HINTS: Record<string, string> = {
  'heritage-class': BUILD_STATS_ZONES.ancestry,
  ancestry: BUILD_STATS_ZONES.ancestry,
  community: BUILD_STATS_ZONES.community,
  class: BUILD_STATS_ZONES.class,
  subclass: BUILD_STATS_ZONES.subclass,
  identity: IDENTITY_ZONES.profile,
  'identity-story': IDENTITY_ZONES.profile,
  progression: LEVEL_ZONES.overview,
  companion: CHARACTER_BUILD_ZONES.companion,
  'companion-forms': CHARACTER_BUILD_ZONES.companion,
  'session-log': NOTES_ZONES.log,
  'notes-journal': NOTES_ZONES.journal,
  notes: NOTES_ZONES.journal,
  downtime: REST_ZONES.downtime,
  countdowns: REST_ZONES.downtime,
  rest: REST_ZONES.shortRest,
  loadout: DOMAIN_ZONES.active,
  inventory: EQUIPMENT_ZONES.kit,
  equipment: EQUIPMENT_ZONES.kit,
  'equipment-items': EQUIPMENT_ZONES.kit,
  'core-stats': BUILD_STATS_ZONES.vitals,
  'stats-loadout': DOMAIN_ZONES.active,
};

export type SectionNavTarget = {
  section: CharacterSectionId;
  zoneId?: string;
};
