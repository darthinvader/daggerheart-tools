import type { LucideIcon } from 'lucide-react';
import { Backpack, BarChart3, Clock, Swords, User, Zap } from 'lucide-react';
import type { ReactNode } from 'react';
import { createElement } from 'react';

/**
 * Canonical character sheet sections.
 *
 * Each section is a mini-app for one job the player needs now — not a tab
 * stuffed with unrelated editors.
 */
export const CHARACTER_SECTION_IDS = [
  'quick',
  'combat',
  'stats',
  'gear',
  'character',
  'session',
] as const;

export type CharacterSectionId = (typeof CHARACTER_SECTION_IDS)[number];

export type CharacterSectionGroup = 'play' | 'build' | 'session';

export interface CharacterSectionDef {
  id: CharacterSectionId;
  label: string;
  /** Short line for sidebar / drawer nav */
  summary: string;
  /** Fuller job description — shown in section intro header */
  purpose: string;
  icon: LucideIcon;
  group: CharacterSectionGroup;
  /** Sort order within desktop sidebar group (lower first) */
  order: number;
  /** Hidden from desktop sidebar — mobile quick sheet only */
  mobileOnly?: boolean;
  /** Shown in mobile bottom bar (remainder live in More drawer) */
  mobileNav?: 'primary' | 'drawer';
}

const icon = (Icon: LucideIcon) => createElement(Icon, { className: 'size-4' });

export const CHARACTER_SECTIONS: CharacterSectionDef[] = [
  {
    id: 'quick',
    label: 'Quick',
    summary: 'At-table mobile dashboard',
    purpose:
      'Purpose-built phone dashboard — vitals, traits, worn gear, and fight actions in one thumb-friendly flow. Not a shrunk desktop sheet.',
    icon: Zap,
    group: 'play',
    order: 0,
    mobileOnly: true,
    mobileNav: 'primary',
  },
  {
    id: 'combat',
    label: 'Combat',
    summary: 'Fight-ready vitals, gear & cards',
    purpose:
      'Fight-ready only — HP, stress, hope, conditions, worn equipment, and active domain cards. No rest, traits, or kit editing.',
    icon: Swords,
    group: 'play',
    order: 0,
    mobileNav: 'primary',
  },
  {
    id: 'stats',
    label: 'Stats',
    summary: 'Vitals, traits, rest, downtime & actions',
    purpose:
      'Core vitals, traits, conditions, rest recovery, downtime projects, countdowns, and table shortcuts — between-fight play without opening the gear locker.',
    icon: BarChart3,
    group: 'play',
    order: 1,
    mobileNav: 'primary',
  },
  {
    id: 'gear',
    label: 'Gear',
    summary: 'Maintain inventory, loadout & kit',
    purpose:
      'Kit maintenance between fights — edit equipment, inventory, gold, domain loadout (active + vault), and class abilities.',
    icon: Backpack,
    group: 'build',
    order: 0,
    mobileNav: 'drawer',
  },
  {
    id: 'character',
    label: 'Character',
    summary: 'Heritage, identity, progression & companion',
    purpose:
      'Character building between sessions — ancestry, class, identity, level progression, and companion or beastform setup.',
    icon: User,
    group: 'build',
    order: 1,
    mobileNav: 'drawer',
  },
  {
    id: 'session',
    label: 'Session',
    summary: 'Session log & journal notes',
    purpose:
      'Between-session record — session history and personal journal notes.',
    icon: Clock,
    group: 'session',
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

/** Maps legacy `?tab=` values from the old multi-tab sheet to canonical sections. */
const LEGACY_TAB_MAP: Record<string, CharacterSectionId> = {
  // Canonical ids
  quick: 'quick',
  combat: 'combat',
  stats: 'stats',
  gear: 'gear',
  character: 'character',
  session: 'session',

  // Old top-level tabs
  overview: 'stats',

  // Stats section zones
  'core-stats': 'stats',
  'status-bonuses': 'stats',
  rest: 'stats',
  'play-actions': 'stats',
  actions: 'stats',

  // Combat aliases
  fight: 'combat',

  // Character build zones
  'heritage-class': 'character',
  'identity-story': 'character',
  identity: 'character',
  progression: 'character',
  'companion-forms': 'character',
  companion: 'character',
  build: 'character',
  'character-build': 'character',

  // Gear zones
  'equipment-items': 'gear',
  items: 'gear',
  inventory: 'gear',
  equipment: 'gear',
  loadout: 'gear',
  'spells-abilities': 'gear',
  abilities: 'gear',

  // Session zones
  'session-log': 'session',
  'notes-journal': 'session',
  notes: 'session',
  journal: 'session',
  downtime: 'stats',
  countdowns: 'stats',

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

function sortByOrder(sections: CharacterSectionDef[]): CharacterSectionDef[] {
  return [...sections].sort((a, b) => a.order - b.order);
}

export function getDesktopSections(): CharacterSectionDef[] {
  return sortByOrder(CHARACTER_SECTIONS.filter(section => !section.mobileOnly));
}

export function getDesktopSectionsByGroup(
  group: CharacterSectionGroup
): CharacterSectionDef[] {
  return sortByOrder(
    getDesktopSections().filter(section => section.group === group)
  );
}

export function getMobilePrimarySections(): CharacterSectionDef[] {
  return sortByOrder(
    CHARACTER_SECTIONS.filter(section => section.mobileNav === 'primary')
  );
}

export function getMobileDrawerSections(): CharacterSectionDef[] {
  return sortByOrder(
    CHARACTER_SECTIONS.filter(section => section.mobileNav === 'drawer')
  );
}

/** Landing section by viewport — quick on mobile, stats on desktop. */
export function getDefaultSection(isMobile: boolean): CharacterSectionId {
  return isMobile ? DEFAULT_MOBILE_SECTION : DEFAULT_DESKTOP_SECTION;
}

export function sectionIconNode(section: CharacterSectionDef): ReactNode {
  return icon(section.icon);
}

/** Desktop landing section — overview of vitals and traits */
export const DEFAULT_DESKTOP_SECTION: CharacterSectionId = 'stats';

/** Mobile landing section — purpose-built at-table dashboard */
export const DEFAULT_MOBILE_SECTION: CharacterSectionId = 'quick';
