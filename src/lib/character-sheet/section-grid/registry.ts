import {
  COMBAT_PANEL_HINTS,
  COMBAT_PANEL_IDS,
  COMBAT_PANEL_LABELS,
  DEFAULT_COMBAT_GRID_LAYOUT,
} from '../combat-grid-layout';
import { CHARACTER_SECTIONS, type CharacterSectionId } from '../sections';
import { createDefaultSectionLayout, type SheetGridLayout } from './layout';

/** Sections that use the desktop drag/resize grid (all except mobile-only quick). */
export type GridSectionId = Exclude<CharacterSectionId, 'quick'>;

export const GRID_SECTION_IDS = [
  'combat',
  'rest',
  'equipment',
  'build-stats',
  'features',
  'domain',
  'level',
  'companion',
  'beastform',
  'actions',
  'notes',
] as const satisfies readonly GridSectionId[];

export function isGridSectionId(id: string): id is GridSectionId {
  return (GRID_SECTION_IDS as readonly string[]).includes(id);
}

export interface SectionGridConfig {
  panelIds: readonly string[];
  labels: Record<string, string>;
  hints: Record<string, string>;
  defaultLayout: SheetGridLayout;
  panelsWithItemContainers?: readonly string[];
}

function config(
  panelIds: readonly string[],
  labels: Record<string, string>,
  hints: Record<string, string>,
  defaultLayout?: SheetGridLayout,
  panelsWithItemContainers?: readonly string[]
): SectionGridConfig {
  return {
    panelIds,
    labels,
    hints,
    defaultLayout: defaultLayout ?? createDefaultSectionLayout(panelIds),
    panelsWithItemContainers,
  };
}

const BUILD_STATS_PANELS = [
  'heritage',
  'vitals',
  'traits',
  'thresholds',
  'core',
  'experiences',
  'identity',
] as const;

/** ~combat-grid compact tile width on the 100-col storage grid */
const GRID_TILE_W = 18;

const BUILD_STATS_LAYOUT: SheetGridLayout = [
  { i: 'heritage', x: 0, y: 0, w: GRID_TILE_W * 2, h: 18, minW: 1, minH: 1 },
  {
    i: 'vitals',
    x: GRID_TILE_W * 2,
    y: 0,
    w: GRID_TILE_W * 2,
    h: 24,
    minW: 1,
    minH: 1,
  },
  { i: 'core', x: GRID_TILE_W * 4, y: 0, w: 28, h: 16, minW: 1, minH: 1 },
  { i: 'traits', x: 0, y: 24, w: 33, h: 20, minW: 1, minH: 1 },
  { i: 'thresholds', x: 33, y: 24, w: 34, h: 20, minW: 1, minH: 1 },
  { i: 'experiences', x: 67, y: 24, w: 33, h: 22, minW: 1, minH: 1 },
  { i: 'identity', x: 0, y: 46, w: 100, h: 22, minW: 1, minH: 1 },
];

const EQUIPMENT_PANELS = ['gold', 'shop', 'kit', 'inventory'] as const;

const EQUIPMENT_LAYOUT: SheetGridLayout = [
  { i: 'gold', x: 0, y: 0, w: 20, h: 26, minW: 1, minH: 1 },
  { i: 'shop', x: 20, y: 0, w: 38, h: 30, minW: 1, minH: 1 },
  {
    i: 'kit',
    x: 58,
    y: 0,
    w: 42,
    h: 30,
    minW: 1,
    minH: 1,
  },
  {
    i: 'inventory',
    x: 0,
    y: 30,
    w: 100,
    h: 26,
    minW: 1,
    minH: 1,
  },
];

const FEATURES_PANELS = [
  'class',
  'ancestry',
  'community',
  'sheet-toggles',
  'custom',
] as const;

const FEATURES_LAYOUT: SheetGridLayout = [
  { i: 'class', x: 0, y: 0, w: 50, h: 24, minW: 1, minH: 1 },
  { i: 'ancestry', x: 50, y: 0, w: 50, h: 24, minW: 1, minH: 1 },
  { i: 'community', x: 0, y: 24, w: 33, h: 22, minW: 1, minH: 1 },
  { i: 'sheet-toggles', x: 33, y: 24, w: 34, h: 22, minW: 1, minH: 1 },
  { i: 'custom', x: 67, y: 24, w: 33, h: 22, minW: 1, minH: 1 },
];

const LEVEL_LAYOUT: SheetGridLayout = [
  { i: 'overview', x: 0, y: 0, w: 50, h: 35, minW: 1, minH: 1 },
  { i: 'points', x: 50, y: 0, w: 50, h: 35, minW: 1, minH: 1 },
  { i: 'history', x: 0, y: 35, w: 100, h: 35, minW: 1, minH: 1 },
];

const NOTES_LAYOUT: SheetGridLayout = [
  { i: 'sessions', x: 0, y: 0, w: 33, h: 45, minW: 1, minH: 1 },
  { i: 'journal', x: 33, y: 0, w: 34, h: 45, minW: 1, minH: 1 },
  { i: 'campaign', x: 67, y: 0, w: 33, h: 45, minW: 1, minH: 1 },
];

const REST_LAYOUT: SheetGridLayout = [
  { i: 'short-rest', x: 0, y: 0, w: 50, h: 32, minW: 1, minH: 1 },
  { i: 'long-rest', x: 50, y: 0, w: 50, h: 32, minW: 1, minH: 1 },
  { i: 'downtime', x: 0, y: 32, w: 100, h: 24, minW: 1, minH: 1 },
];

const DOMAIN_LAYOUT: SheetGridLayout = [
  { i: 'active', x: 0, y: 0, w: 50, h: 40, minW: 1, minH: 1 },
  { i: 'vault', x: 50, y: 0, w: 50, h: 40, minW: 1, minH: 1 },
];

const COMPANION_LAYOUT: SheetGridLayout = [
  { i: 'profile', x: 0, y: 0, w: 50, h: 30, minW: 1, minH: 1 },
  { i: 'stress', x: 50, y: 0, w: 50, h: 22, minW: 1, minH: 1 },
  { i: 'training', x: 0, y: 30, w: 100, h: 28, minW: 1, minH: 1 },
];

const BEASTFORM_LAYOUT: SheetGridLayout = [
  { i: 'controls', x: 0, y: 0, w: 40, h: 18, minW: 1, minH: 1 },
  { i: 'active-form', x: 0, y: 18, w: 100, h: 35, minW: 1, minH: 1 },
];

export const SECTION_GRID_CONFIGS: Record<GridSectionId, SectionGridConfig> = {
  combat: config(
    COMBAT_PANEL_IDS,
    COMBAT_PANEL_LABELS,
    COMBAT_PANEL_HINTS,
    DEFAULT_COMBAT_GRID_LAYOUT,
    [
      'class-features',
      'ancestry-features',
      'community-features',
      'loadout',
      'equipment',
      'items',
      'actions',
      'experiences',
    ]
  ),
  rest: config(
    ['short-rest', 'long-rest', 'downtime'],
    {
      'short-rest': 'Short rest',
      'long-rest': 'Long rest',
      downtime: 'Long-term projects',
    },
    {
      'short-rest': 'Scene break — 2 moves, 1d4+Tier recovery',
      'long-rest': 'Sleep — full clears and reset short rests',
      downtime: 'Work on a Project — long-rest progress clocks',
    },
    REST_LAYOUT
  ),
  equipment: config(
    EQUIPMENT_PANELS,
    {
      gold: 'Gold',
      shop: 'Shop',
      kit: 'Worn equipment',
      inventory: 'Inventory',
    },
    {
      gold: 'Wealth denominations, coin tracking, and totals',
      shop: 'Campaign-priced gear — buy or cart checkout',
      kit: 'Weapons, armor, and slots',
      inventory: 'Carried gear — browse, add, and manage stacks',
    },
    EQUIPMENT_LAYOUT,
    ['kit', 'inventory']
  ),
  'build-stats': config(
    BUILD_STATS_PANELS,
    {
      heritage: 'Heritage & class',
      vitals: 'Vitals',
      traits: 'Traits',
      thresholds: 'Thresholds',
      core: 'Core scores',
      experiences: 'Experiences',
      identity: 'Identity & story',
    },
    {
      heritage: 'Ancestry, community, class, and subclass',
      vitals: 'Maximum HP, stress, hope, and armor',
      traits: 'Trait scores and marked state',
      thresholds: 'Major, severe, and optional critical damage',
      core: 'Evasion and proficiency',
      experiences: 'Named bonuses for rolls',
      identity: 'Name, portrait, background, and connections',
    },
    BUILD_STATS_LAYOUT,
    ['experiences']
  ),
  features: config(
    FEATURES_PANELS,
    {
      class: 'Class abilities',
      ancestry: 'Ancestry features',
      community: 'Community feature',
      'sheet-toggles': 'Sheet sections',
      custom: 'Custom features',
    },
    {
      class: 'Toggle and review class and subclass features',
      ancestry: 'Primary and secondary ancestry abilities',
      community: 'Community ability toggle and text',
      'sheet-toggles': 'Companion and beastform combat panels',
      custom: 'Homebrew abilities and unlocks',
    },
    FEATURES_LAYOUT,
    ['class', 'ancestry', 'community', 'custom']
  ),
  domain: config(
    ['active', 'vault'],
    {
      active: 'Active loadout',
      vault: 'Vault',
    },
    {
      active: 'Domain cards in your active hand',
      vault: 'Stored cards for later',
    },
    DOMAIN_LAYOUT,
    ['active', 'vault']
  ),
  level: config(
    ['overview', 'points', 'history'],
    {
      overview: 'Level & progression',
      points: 'Experiences',
      history: 'Level history',
    },
    {
      overview: 'Level, tier, and level-up',
      points: 'Experience bonuses from advancement',
      history: 'Past level-up selections',
    },
    LEVEL_LAYOUT
  ),
  companion: config(
    ['profile', 'stress', 'training'],
    {
      profile: 'Companion profile',
      stress: 'Stress tracker',
      training: 'Training & experiences',
    },
    {
      profile: 'Name, type, evasion, and attack',
      stress: 'Mark stress — companion flees when full',
      training: 'Experiences and Beastbound training picks',
    },
    COMPANION_LAYOUT
  ),
  beastform: config(
    ['controls', 'active-form'],
    {
      controls: 'Shapeshift controls',
      'active-form': 'Active form',
    },
    {
      controls: 'Activate or deactivate beastform',
      'active-form': 'Bonuses and features while transformed',
    },
    BEASTFORM_LAYOUT
  ),
  actions: config(
    ['table-actions'],
    { 'table-actions': 'Table actions' },
    { 'table-actions': 'Custom shortcuts — SRD actions stay in Combat' }
  ),
  notes: config(
    ['sessions', 'journal', 'campaign'],
    {
      sessions: 'Session log',
      journal: 'Journal',
      campaign: 'Campaign notes',
    },
    {
      sessions: 'Track sessions played with this character',
      journal: 'Personal journal entries',
      campaign: 'Shared campaign context',
    },
    NOTES_LAYOUT
  ),
};

export function getSectionGridConfig(
  sectionId: GridSectionId
): SectionGridConfig {
  return SECTION_GRID_CONFIGS[sectionId];
}

export function getGridSectionLabel(sectionId: GridSectionId): string {
  return (
    CHARACTER_SECTIONS.find(section => section.id === sectionId)?.label ??
    sectionId
  );
}

export function defaultSectionGridLayout(
  sectionId: GridSectionId
): SheetGridLayout {
  return structuredClone(SECTION_GRID_CONFIGS[sectionId].defaultLayout);
}

export function sectionPanelSupportsItemColors(
  sectionId: GridSectionId,
  panelId: string
): boolean {
  const containers = SECTION_GRID_CONFIGS[sectionId].panelsWithItemContainers;
  return containers
    ? (containers as readonly string[]).includes(panelId)
    : false;
}
