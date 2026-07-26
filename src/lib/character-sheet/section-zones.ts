/** Flow-zone ids inside Build Stats */
export const BUILD_STATS_ZONES = {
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
  ancestry: 'features-ancestry',
  community: 'features-community',
  class: 'features-class',
  subclass: 'features-subclass',
  sheet: 'features-sheet',
  custom: 'features-custom',
} as const;

/** Flow-zone ids inside Level */
export const LEVEL_ZONES = {
  overview: 'level-overview',
  history: 'level-history',
} as const;

/** Flow-zone ids inside Beastform */
export const BEASTFORM_ZONES = {
  controls: 'beastform-controls',
  activeForm: 'beastform-active-form',
} as const;

/** Flow-zone ids inside Companion */
export const COMPANION_ZONES = {
  profile: 'companion-profile',
  stress: 'companion-stress',
  training: 'companion-training',
} as const;

/** Flow-zone ids inside Actions */
export const ACTIONS_ZONES = {
  tableActions: 'actions-table-actions',
} as const;

/** Flow-zone ids inside Rest */
export const REST_ZONES = {
  shortRest: 'rest-short-rest',
  longRest: 'rest-long-rest',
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
