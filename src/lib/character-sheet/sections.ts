import {
  Backpack,
  BarChart3,
  BookOpen,
  Clock,
  Layers,
  type LucideIcon,
  PawPrint,
  ScrollText,
  Sparkles,
  Swords,
  UserCircle,
  Wand2,
  Zap,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { createElement } from 'react';

import type { EditSurface } from './section-mode';

/**
 * Canonical character sheet sections (~12 + quick).
 *
 * Each section is a mini-app for one job the player needs now.
 */
export const CHARACTER_SECTION_IDS = [
  'quick',
  'combat',
  'rest',
  'equipment',
  'build-stats',
  'identity',
  'features',
  'domain',
  'level',
  'companion',
  'beastform',
  'actions',
  'notes',
] as const;

export type CharacterSectionId = (typeof CHARACTER_SECTION_IDS)[number];

export type CharacterSectionGroup = 'play' | 'build' | 'session';

export type CharacterSectionConditional = 'companion' | 'beastform';

export interface CharacterSectionDef {
  id: CharacterSectionId;
  label: string;
  /** Short line for sidebar / drawer nav */
  summary: string;
  /** Fuller job description — shown in section intro header (mobile) */
  purpose: string;
  icon: LucideIcon;
  group: CharacterSectionGroup;
  /** Primary edit surface for policy propagation */
  editSurface: EditSurface;
  /** Sort order within desktop sidebar group (lower first) */
  order: number;
  /** Hidden from desktop sidebar — mobile quick sheet only */
  mobileOnly?: boolean;
  /** Shown in mobile bottom bar (remainder live in More drawer) */
  mobileNav?: 'primary' | 'drawer';
  /** Nav hidden unless the matching sheet feature is enabled */
  conditional?: CharacterSectionConditional;
}

const icon = (Icon: LucideIcon) => createElement(Icon, { className: 'size-4' });

export const CHARACTER_SECTIONS: CharacterSectionDef[] = [
  {
    id: 'quick',
    label: 'Quick',
    summary: 'At-table mobile dashboard',
    purpose:
      'Purpose-built phone dashboard — vitals, traits, worn gear, and fight actions in one thumb-friendly flow.',
    icon: Zap,
    group: 'play',
    editSurface: 'combat',
    order: 0,
    mobileOnly: true,
    mobileNav: 'primary',
  },
  {
    id: 'combat',
    label: 'Combat',
    summary: 'Fight-ready vitals, gear & cards',
    purpose:
      'Fight-ready only — HP, stress, hope, conditions, worn equipment, and active domain cards. Direct controls only.',
    icon: Swords,
    group: 'play',
    editSurface: 'combat',
    order: 0,
    mobileNav: 'primary',
  },
  {
    id: 'rest',
    label: 'Rest',
    summary: 'Scene rest & downtime journal',
    purpose:
      'Short and long rest recovery plus project countdowns and downtime moves.',
    icon: Clock,
    group: 'play',
    editSurface: 'rest',
    order: 1,
    mobileNav: 'drawer',
  },
  {
    id: 'equipment',
    label: 'Equipment',
    summary: 'Kit, inventory, gold & shop',
    purpose:
      'Maintain worn gear, carried inventory, gold, and campaign shop between sessions.',
    icon: Backpack,
    group: 'build',
    editSurface: 'build-inline',
    order: 0,
    mobileNav: 'drawer',
  },
  {
    id: 'build-stats',
    label: 'Stats',
    summary: 'Vitals, traits, thresholds & scores',
    purpose:
      'Build combat numbers — max vitals, trait scores, thresholds, experiences, and core scores.',
    icon: BarChart3,
    group: 'build',
    editSurface: 'build-inline',
    order: 1,
    mobileNav: 'drawer',
  },
  {
    id: 'identity',
    label: 'Identity',
    summary: 'Name, portrait, background & bonds',
    purpose:
      'Who your character is — name, appearance, background answers, and party connections.',
    icon: UserCircle,
    group: 'build',
    editSurface: 'build-inline',
    order: 2,
    mobileNav: 'drawer',
  },
  {
    id: 'features',
    label: 'Features',
    summary: 'Heritage picks, sheet sections & custom',
    purpose:
      'Choose ancestry, community, class, and subclass — toggle sheet sections and homebrew abilities.',
    icon: Sparkles,
    group: 'build',
    editSurface: 'build-inline',
    order: 3,
    mobileNav: 'drawer',
  },
  {
    id: 'domain',
    label: 'Domain Cards',
    summary: 'Active loadout & vault roster',
    purpose:
      'Build your domain card loadout — active hand and vault storage between sessions.',
    icon: Layers,
    group: 'build',
    editSurface: 'build-inline',
    order: 4,
    mobileNav: 'drawer',
  },
  {
    id: 'level',
    label: 'Level',
    summary: 'Level, tier & advancement',
    purpose:
      'Track level, tier, level history, and level-up choices. Experiences live under Stats.',
    icon: ScrollText,
    group: 'build',
    editSurface: 'build-inline',
    order: 5,
    mobileNav: 'drawer',
  },
  {
    id: 'companion',
    label: 'Companion',
    summary: 'Companion sheet & training',
    purpose: 'Set up and maintain your companion between sessions.',
    icon: PawPrint,
    group: 'build',
    editSurface: 'build-inline',
    order: 6,
    mobileNav: 'drawer',
    conditional: 'companion',
  },
  {
    id: 'beastform',
    label: 'Beastform',
    summary: 'Shapeshift forms & stats',
    purpose: 'Configure beastform options and forms between sessions.',
    icon: Wand2,
    group: 'build',
    editSurface: 'build-inline',
    order: 7,
    mobileNav: 'drawer',
    conditional: 'beastform',
  },
  {
    id: 'actions',
    label: 'Actions',
    summary: 'Custom table shortcuts',
    purpose:
      'Define custom one-tap table actions. Built-in SRD actions stay fixed in Combat.',
    icon: Zap,
    group: 'build',
    editSurface: 'build-inline',
    order: 8,
    mobileNav: 'drawer',
  },
  {
    id: 'notes',
    label: 'Notes',
    summary: 'Session log & journal',
    purpose:
      'Session history, personal journal, and campaign notes for this character.',
    icon: BookOpen,
    group: 'session',
    editSurface: 'build-inline',
    order: 0,
    mobileNav: 'drawer',
  },
];

export const CHARACTER_SECTION_GROUPS: {
  id: CharacterSectionGroup;
  label: string;
}[] = [
  { id: 'play', label: 'At the table' },
  { id: 'build', label: 'Build' },
  { id: 'session', label: 'Session' },
];

export interface SectionVisibilityOptions {
  companionEnabled?: boolean;
  beastformEnabled?: boolean;
}

function isSectionVisible(
  section: CharacterSectionDef,
  options: SectionVisibilityOptions = {}
): boolean {
  if (section.conditional === 'companion') {
    return Boolean(options.companionEnabled);
  }
  if (section.conditional === 'beastform') {
    return Boolean(options.beastformEnabled);
  }
  return true;
}

/** Maps legacy `?tab=` values from the old multi-tab sheet to canonical sections. */
const LEGACY_TAB_MAP: Record<string, CharacterSectionId> = {
  // Canonical ids
  quick: 'quick',
  combat: 'combat',
  rest: 'rest',
  equipment: 'equipment',
  'build-stats': 'build-stats',
  identity: 'identity',
  features: 'features',
  domain: 'domain',
  level: 'level',
  companion: 'companion',
  beastform: 'beastform',
  actions: 'actions',
  notes: 'notes',
  countdowns: 'rest',

  // Legacy top-level tabs
  stats: 'combat',
  overview: 'build-stats',
  gear: 'equipment',
  character: 'build-stats',
  session: 'notes',

  // Stats section zones (legacy play)
  'core-stats': 'build-stats',
  'status-bonuses': 'combat',
  'play-actions': 'actions',
  downtime: 'rest',

  // Combat aliases
  fight: 'combat',

  // Character build zones
  'heritage-class': 'features',
  'identity-story': 'identity',
  'build-identity': 'identity',
  progression: 'level',
  'companion-forms': 'companion',
  build: 'build-stats',
  'character-build': 'build-stats',

  // Gear zones
  'equipment-items': 'equipment',
  items: 'equipment',
  inventory: 'equipment',
  loadout: 'domain',
  'spells-abilities': 'features',
  abilities: 'features',

  // Session zones
  'session-log': 'notes',
  'notes-journal': 'notes',
  journal: 'notes',

  // Quick aliases
  'quick-view': 'quick',
};

export function normalizeCharacterSection(
  value: string | undefined
): CharacterSectionId {
  if (!value) return DEFAULT_DESKTOP_SECTION;
  if (value in LEGACY_TAB_MAP) return LEGACY_TAB_MAP[value]!;
  if (CHARACTER_SECTION_IDS.includes(value as CharacterSectionId)) {
    return value as CharacterSectionId;
  }
  return DEFAULT_DESKTOP_SECTION;
}

export function getCharacterSection(
  id: CharacterSectionId
): CharacterSectionDef {
  return (
    CHARACTER_SECTIONS.find(section => section.id === id) ??
    CHARACTER_SECTIONS.find(section => section.id === DEFAULT_DESKTOP_SECTION)!
  );
}

export function getSectionEditSurface(id: CharacterSectionId): EditSurface {
  return getCharacterSection(id).editSurface;
}

function sortByOrder(sections: CharacterSectionDef[]): CharacterSectionDef[] {
  return [...sections].sort((a, b) => a.order - b.order);
}

function filterVisible(
  sections: CharacterSectionDef[],
  options?: SectionVisibilityOptions
): CharacterSectionDef[] {
  return sections.filter(section => isSectionVisible(section, options));
}

export function getDesktopSections(
  options?: SectionVisibilityOptions
): CharacterSectionDef[] {
  return sortByOrder(
    filterVisible(
      CHARACTER_SECTIONS.filter(section => !section.mobileOnly),
      options
    )
  );
}

export function getDesktopSectionsByGroup(
  group: CharacterSectionGroup,
  options?: SectionVisibilityOptions
): CharacterSectionDef[] {
  return sortByOrder(
    getDesktopSections(options).filter(section => section.group === group)
  );
}

export function getMobilePrimarySections(
  options?: SectionVisibilityOptions
): CharacterSectionDef[] {
  return sortByOrder(
    filterVisible(
      CHARACTER_SECTIONS.filter(section => section.mobileNav === 'primary'),
      options
    )
  );
}

export function getMobileDrawerSections(
  options?: SectionVisibilityOptions
): CharacterSectionDef[] {
  return sortByOrder(
    filterVisible(
      CHARACTER_SECTIONS.filter(section => section.mobileNav === 'drawer'),
      options
    )
  );
}

/** Landing section by viewport — quick on mobile, combat on desktop. */
export function getDefaultSection(isMobile: boolean): CharacterSectionId {
  return isMobile ? DEFAULT_MOBILE_SECTION : DEFAULT_DESKTOP_SECTION;
}

export function sectionIconNode(section: CharacterSectionDef): ReactNode {
  return icon(section.icon);
}

/** Desktop landing section — combat at the table */
export const DEFAULT_DESKTOP_SECTION: CharacterSectionId = 'combat';

/** Mobile landing section — purpose-built at-table dashboard */
export const DEFAULT_MOBILE_SECTION: CharacterSectionId = 'quick';
