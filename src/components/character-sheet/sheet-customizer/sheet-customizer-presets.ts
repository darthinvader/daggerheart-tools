import {
  DEFAULT_IDENTITY_FIELD_PREFERENCES,
  DEFAULT_QUICK_VIEW_PREFERENCES,
  DEFAULT_QUICK_VIEW_SECTIONS,
  DEFAULT_SHEET_SECTION_PREFERENCES,
  type QuickViewPreferences,
} from '@/lib/schemas/quick-view';

export interface SheetPreset {
  id: string;
  name: string;
  tagline: string;
  emoji: string;
  preferences: QuickViewPreferences;
}

const allOn = DEFAULT_QUICK_VIEW_PREFERENCES;

const narrativeFocus: QuickViewPreferences = {
  ...DEFAULT_QUICK_VIEW_PREFERENCES,
  sections: { ...DEFAULT_QUICK_VIEW_SECTIONS },
  identityFields: { ...DEFAULT_IDENTITY_FIELD_PREFERENCES },
  sheetSections: {
    ...DEFAULT_SHEET_SECTION_PREFERENCES,
    gameActions: false,
    countdowns: false,
    downtime: false,
    activeEffects: false,
    levelHistory: false,
    criticalThreshold: false,
    weightTracking: false,
  },
};

const atTheTable: QuickViewPreferences = {
  ...DEFAULT_QUICK_VIEW_PREFERENCES,
  sections: {
    ...DEFAULT_QUICK_VIEW_SECTIONS,
    inventory: false,
    loadout: true,
    equipment: true,
    ancestry: false,
    community: false,
  },
  identityFields: {
    pronouns: false,
    calling: false,
    description: false,
    appearance: false,
    background: false,
    backgroundQuestions: false,
    connections: false,
    classStartingItem: false,
  },
  sheetSections: {
    notes: false,
    campaignNotes: false,
    tableActions: true,
    sessions: false,
    countdowns: false,
    downtime: false,
    rest: true,
    gameActions: true,
    activeEffects: true,
    levelHistory: false,
    customFeatures: false,
    scars: true,
    criticalThreshold: false,
    weightTracking: false,
    multiclass: false,
  },
};

const minimal: QuickViewPreferences = {
  ...DEFAULT_QUICK_VIEW_PREFERENCES,
  sections: {
    traits: true,
    vitals: true,
    coreScores: true,
    thresholds: true,
    ancestry: false,
    community: false,
    class: true,
    gold: false,
    conditions: true,
    companion: false,
    experiences: false,
    equipment: true,
    loadout: false,
    inventory: false,
    beastform: false,
  },
  identityFields: {
    pronouns: true,
    calling: false,
    description: false,
    appearance: false,
    background: false,
    backgroundQuestions: false,
    connections: false,
    classStartingItem: false,
  },
  sheetSections: {
    notes: false,
    campaignNotes: false,
    tableActions: false,
    sessions: false,
    countdowns: false,
    downtime: false,
    rest: false,
    gameActions: false,
    activeEffects: false,
    levelHistory: false,
    customFeatures: false,
    scars: false,
    criticalThreshold: false,
    weightTracking: false,
    multiclass: false,
  },
};

export const SHEET_PRESETS: SheetPreset[] = [
  {
    id: 'full',
    name: 'Full Sheet',
    tagline: 'Everything visible — best for building & review',
    emoji: '📜',
    preferences: allOn,
  },
  {
    id: 'table',
    name: 'At the Table',
    tagline: 'Combat essentials — trim the fluff during play',
    emoji: '⚔️',
    preferences: atTheTable,
  },
  {
    id: 'narrative',
    name: 'Narrative Focus',
    tagline: 'Story, bonds, and journal — lighter mechanics',
    emoji: '✨',
    preferences: narrativeFocus,
  },
  {
    id: 'minimal',
    name: 'Minimal',
    tagline: 'Bare bones — traits, vitals, and gear only',
    emoji: '🎯',
    preferences: minimal,
  },
];

export function getPresetById(id: string): SheetPreset | undefined {
  return SHEET_PRESETS.find(p => p.id === id);
}
