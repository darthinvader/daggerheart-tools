import type { CharacterRecord } from '@/lib/api/characters';

import type { CharacterSyncMetadata } from './types';

export interface CharacterDiffSection {
  id: string;
  label: string;
  localSummary: string;
  cloudSummary: string;
}

type SectionPicker = (record: CharacterRecord) => unknown;

const DIFF_SECTIONS: { id: string; label: string; pick: SectionPicker }[] = [
  {
    id: 'identity',
    label: 'Identity',
    pick: r => ({
      name: r.identity.name,
      ancestry: r.identity.ancestry,
      community: r.identity.community,
      calling: r.identity.calling,
    }),
  },
  {
    id: 'progression',
    label: 'Level & progression',
    pick: r => r.progression,
  },
  {
    id: 'resources',
    label: 'Vitals & resources',
    pick: r => ({
      hp: r.resources.hp,
      stress: r.resources.stress,
      hope: r.resources.hope,
      evasion: r.resources.evasion,
      armorScore: r.resources.armorScore,
    }),
  },
  {
    id: 'traits',
    label: 'Traits',
    pick: r => r.traits,
  },
  {
    id: 'equipment',
    label: 'Equipment',
    pick: r => r.equipment,
  },
  {
    id: 'inventory',
    label: 'Inventory',
    pick: r => ({
      slots: r.inventory.slots?.length ?? 0,
      gold: r.resources.gold,
    }),
  },
  {
    id: 'notes',
    label: 'Notes',
    pick: r => ({
      journal: r.notes?.length ?? 0,
      campaignNotes: (r.campaignNotes ?? '').slice(0, 120),
    }),
  },
  {
    id: 'sessions',
    label: 'Sessions',
    pick: r => r.sessions?.length ?? 0,
  },
  {
    id: 'companion',
    label: 'Companion',
    pick: r => r.companion,
  },
  {
    id: 'tableActions',
    label: 'Table shortcuts',
    pick: r => r.tableActions,
  },
  {
    id: 'quickView',
    label: 'Layout & display',
    pick: r => r.quickView,
  },
];

function summarizeValue(value: unknown): string {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'string') {
    return value.length > 80 ? `${value.slice(0, 77)}…` : value;
  }
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  try {
    const json = JSON.stringify(value);
    return json.length > 100 ? `${json.slice(0, 97)}…` : json;
  } catch {
    return '[complex]';
  }
}

function stableStringify(value: unknown): string {
  return JSON.stringify(value);
}

/** Section-level diff for conflict review UI (Phase C). */
export function diffCharacterRecords(
  local: CharacterRecord,
  cloud: CharacterRecord
): CharacterDiffSection[] {
  return DIFF_SECTIONS.flatMap(section => {
    const localValue = section.pick(local);
    const cloudValue = section.pick(cloud);
    if (stableStringify(localValue) === stableStringify(cloudValue)) {
      return [];
    }
    return [
      {
        id: section.id,
        label: section.label,
        localSummary: summarizeValue(localValue),
        cloudSummary: summarizeValue(cloudValue),
      },
    ];
  });
}

export function formatSyncMetadataLabel(
  metadata: CharacterSyncMetadata | null | undefined
): string | null {
  if (!metadata) return null;
  if (metadata.deviceLabel) return metadata.deviceLabel;
  if (metadata.hlc?.deviceId) {
    return `Device ${metadata.hlc.deviceId.slice(0, 8)}`;
  }
  return null;
}

/** Merge per-section picks into one record (local vs cloud). */
export function mergeCharacterWithSectionPicks(
  local: CharacterRecord,
  cloud: CharacterRecord,
  picks: Record<string, 'local' | 'cloud'>
): CharacterRecord {
  const preferLocal = (sectionId: string) => picks[sectionId] !== 'cloud';

  return {
    ...cloud,
    identity: preferLocal('identity') ? local.identity : cloud.identity,
    classDraft: preferLocal('classDraft') ? local.classDraft : cloud.classDraft,
    domains: preferLocal('domains') ? local.domains : cloud.domains,
    progression: preferLocal('progression')
      ? local.progression
      : cloud.progression,
    resources: preferLocal('resources') ? local.resources : cloud.resources,
    traits: preferLocal('traits') ? local.traits : cloud.traits,
    conditions: preferLocal('conditions') ? local.conditions : cloud.conditions,
    equipment: preferLocal('equipment') ? local.equipment : cloud.equipment,
    inventory: preferLocal('inventory') ? local.inventory : cloud.inventory,
    notes: preferLocal('notes') ? local.notes : cloud.notes,
    campaignNotes: preferLocal('notes')
      ? local.campaignNotes
      : cloud.campaignNotes,
    sessions: preferLocal('sessions') ? local.sessions : cloud.sessions,
    companion: preferLocal('companion') ? local.companion : cloud.companion,
    tableActions: preferLocal('tableActions')
      ? local.tableActions
      : cloud.tableActions,
    leveling: preferLocal('leveling') ? local.leveling : cloud.leveling,
    experiences: preferLocal('experiences')
      ? local.experiences
      : cloud.experiences,
    beastform: preferLocal('beastform') ? local.beastform : cloud.beastform,
    downtimeActivities: preferLocal('downtimeActivities')
      ? local.downtimeActivities
      : cloud.downtimeActivities,
    quickView: preferLocal('quickView') ? local.quickView : cloud.quickView,
  };
}
