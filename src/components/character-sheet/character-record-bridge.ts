/** Bidirectional CharacterRecord ↔ local sheet state mapping. */

import type { AncestrySelection } from '@/components/ancestry-selector';
import type { ConditionsState } from '@/components/conditions/conditions-display';
import type { CoreScoresState } from '@/components/core-scores';
import type { EquipmentState } from '@/components/equipment';
import type { ExperiencesState } from '@/components/experiences';
import type { InventoryState } from '@/components/inventory';
import type { ResourcesState } from '@/components/resources';
import type { SessionEntry } from '@/components/session-tracker/types';
import type { ProgressionState } from '@/components/shared/progression-display.parts';
import type { TraitsState } from '@/components/traits';
import type { CharacterRecord } from '@/lib/api/characters';
import type { Gold, IdentityFormValues } from '@/lib/schemas/character-state';
import { persistableTableActions } from '@/lib/schemas/character-state';
import {
  type ClassSelection,
  classSelectionToClassDraft,
} from '@/lib/schemas/class-selection';
import type { Countdown } from '@/lib/schemas/countdown';
import type { CommunitySelection } from '@/lib/schemas/identity';
import type { LoadoutSelection } from '@/lib/schemas/loadout';
import {
  type NormalizedQuickViewPreferences,
  normalizeQuickViewPreferences,
  type QuickViewPreferences,
} from '@/lib/schemas/quick-view';
import type { Scar } from '@/lib/schemas/session-state';
import { normalizeIdentityFormValues } from '@/lib/utils/identity-background';

function mapRecordField<K extends keyof CharacterRecord>(
  key: K,
  value: CharacterRecord[K]
): Partial<CharacterRecord> {
  return { [key]: value } as Partial<CharacterRecord>;
}

function createRecordFieldMapper<K extends keyof CharacterRecord>(key: K) {
  return (value: CharacterRecord[K]): Partial<CharacterRecord> =>
    mapRecordField(key, value);
}

export function mapQuickViewToApi(
  v: QuickViewPreferences | NormalizedQuickViewPreferences
): Partial<CharacterRecord> {
  return mapRecordField('quickView', normalizeQuickViewPreferences(v));
}

/** Trivial field → API mappers (identity passthrough). */
export const RECORD_FIELD_MAPPERS = {
  companion: createRecordFieldMapper('companion'),
  companionEnabled: createRecordFieldMapper('companionEnabled'),
  beastformEnabled: createRecordFieldMapper('beastformEnabled'),
  countdowns: (v: Countdown[]) =>
    mapRecordField('countdowns', v as CharacterRecord['countdowns']),
  notes: createRecordFieldMapper('notes'),
  campaignNotes: createRecordFieldMapper('campaignNotes'),
  downtimeActivities: createRecordFieldMapper('downtimeActivities'),
  quickView: mapQuickViewToApi,
  beastform: createRecordFieldMapper('beastform'),
  customFeatures: createRecordFieldMapper('customFeatures'),
  leveling: createRecordFieldMapper('leveling'),
  thresholds: createRecordFieldMapper('thresholds'),
} as const;

/**
 * Maps identity state to API format
 */
export function mapIdentityToApi(
  v: IdentityFormValues,
  serverIdentity?: CharacterRecord['identity']
): Partial<CharacterRecord> {
  if (!v || typeof v !== 'object') {
    return {};
  }
  const normalized = normalizeIdentityFormValues(v);
  const baseIdentity = (
    serverIdentity && typeof serverIdentity === 'object' ? serverIdentity : {}
  ) as CharacterRecord['identity'];
  return {
    identity: {
      ...baseIdentity,
      name: normalized.name,
      pronouns: normalized.pronouns,
      calling: normalized.calling,
      description: normalized.description,
      background: normalized.background || '',
      backgroundAnswers: normalized.backgroundAnswers?.length
        ? normalized.backgroundAnswers
        : undefined,
      classStartingItem: normalized.classStartingItem,
      descriptionDetails: normalized.descriptionDetails,
      connections: normalized.connections,
    } as unknown as CharacterRecord['identity'],
  };
}

/**
 * Gets the ancestry name from the selection
 */
function getAncestryName(v: AncestrySelection): string {
  if (!v) return '';
  if (v.mode === 'standard') return v.ancestry?.name || '';
  if (v.mode === 'mixed') return v.mixedAncestry?.name || '';
  if (v.mode === 'homebrew') return v.homebrew?.name || '';
  if (v.mode === 'custom') return v.custom?.name || '';
  return '';
}

/**
 * Builds the mixed ancestry details for API format
 */
function buildMixedDetails(v: AncestrySelection) {
  if (!v || v.mode !== 'mixed' || !v.mixedAncestry) return undefined;
  return {
    name: v.mixedAncestry.name,
    primaryFrom: v.mixedAncestry.parentAncestries?.[0] || '',
    secondaryFrom: v.mixedAncestry.parentAncestries?.[1] || '',
  };
}

/**
 * Builds the homebrew ancestry details for API format
 */
function buildHomebrewDetails(v: AncestrySelection) {
  if (!v || v.mode !== 'homebrew' || !v.homebrew) return undefined;
  return {
    name: v.homebrew.name,
    description: v.homebrew.description || '',
    heightRange: v.homebrew.heightRange,
    lifespan: v.homebrew.lifespan,
    physicalCharacteristics: v.homebrew.physicalCharacteristics,
    primaryFeature: v.homebrew.primaryFeature,
    secondaryFeature: v.homebrew.secondaryFeature,
  };
}

/**
 * Maps ancestry state to API format
 */
export function mapAncestryToApi(
  v: AncestrySelection | null,
  serverIdentity?: CharacterRecord['identity']
): Partial<CharacterRecord> {
  const baseIdentity =
    serverIdentity && typeof serverIdentity === 'object' ? serverIdentity : {};
  if (!v) {
    return {
      identity: {
        ...baseIdentity,
        ancestry: '',
        ancestryDetails: { type: 'standard' as const },
      } as CharacterRecord['identity'],
    };
  }
  return {
    identity: {
      ...baseIdentity,
      ancestry: getAncestryName(v),
      ancestryDetails: {
        type: v.mode,
        mixed: buildMixedDetails(v),
        homebrew: buildHomebrewDetails(v),
      },
    } as CharacterRecord['identity'],
  };
}

/**
 * Maps community state to API format
 */
export function mapCommunityToApi(
  v: CommunitySelection | null,
  serverIdentity?: CharacterRecord['identity']
): Partial<CharacterRecord> {
  const baseIdentity = serverIdentity ?? ({} as CharacterRecord['identity']);
  if (!v) {
    return {
      identity: {
        ...baseIdentity,
        community: '',
        communityDetails: { type: 'standard' as const },
      } as unknown as CharacterRecord['identity'],
    };
  }
  const communityName = (() => {
    if (v.mode === 'standard') return v.community?.name || '';
    if (v.mode === 'homebrew') return v.homebrew?.name || '';
    if (v.mode === 'custom') return v.custom?.name || '';
    return '';
  })();
  return {
    identity: {
      ...baseIdentity,
      community: communityName,
      communityDetails: {
        type: v.mode,
        homebrew:
          v.mode === 'homebrew' && v.homebrew
            ? {
                name: v.homebrew.name,
                description: v.homebrew.description || '',
                commonTraits: v.homebrew.commonTraits || [],
                feature: v.homebrew.feature,
              }
            : undefined,
        custom:
          v.mode === 'custom' && v.custom
            ? {
                name: v.custom.name,
                description: v.custom.description || '',
                commonTraits: v.custom.commonTraits || [],
                feature: v.custom.feature,
              }
            : undefined,
      },
    } as CharacterRecord['identity'],
  };
}

/**
 * Maps class selection to API format
 */
export function mapClassSelectionToApi(
  v: ClassSelection | null
): Partial<CharacterRecord> {
  return {
    classDraft: v
      ? classSelectionToClassDraft(v)
      : { mode: 'standard' as const },
  };
}

/**
 * Maps traits to API format
 */
export function mapTraitsToApi(v: TraitsState): Partial<CharacterRecord> {
  if (!v || typeof v !== 'object') {
    return { traits: {} };
  }
  return {
    traits: v as unknown as Record<
      string,
      { value: number; bonus: number; marked: boolean }
    >,
  };
}

/**
 * Maps equipment to API format
 */
export function mapEquipmentToApi(
  v: EquipmentState,
  serverEquipment?: CharacterRecord['equipment']
): Partial<CharacterRecord> {
  const baseEquipment = (
    serverEquipment && typeof serverEquipment === 'object'
      ? serverEquipment
      : {}
  ) as CharacterRecord['equipment'];
  return {
    equipment: {
      ...baseEquipment,
      primaryWeapon: v.primaryWeapon,
      primaryWeaponMode: v.primaryWeaponMode,
      homebrewPrimaryWeapon: v.homebrewPrimaryWeapon,
      secondaryWeapon: v.secondaryWeapon,
      secondaryWeaponMode: v.secondaryWeaponMode,
      homebrewSecondaryWeapon: v.homebrewSecondaryWeapon,
      armor: v.armor,
      armorMode: v.armorMode,
      homebrewArmor: v.homebrewArmor,
      useCombatWheelchair: v.useCombatWheelchair,
      combatWheelchair: v.combatWheelchair,
      wheelchairMode: v.wheelchairMode,
      homebrewWheelchair: v.homebrewWheelchair,
      customSlots: v.customSlots,
      items: baseEquipment?.items ?? [],
      consumables: baseEquipment?.consumables ?? {},
    },
  };
}

/**
 * Maps inventory to API format
 */
export function mapInventoryToApi(
  v: InventoryState,
  serverInventory?: CharacterRecord['inventory']
): Partial<CharacterRecord> {
  const baseInventory = (
    serverInventory && typeof serverInventory === 'object'
      ? serverInventory
      : {}
  ) as CharacterRecord['inventory'];
  return {
    inventory: {
      ...baseInventory,
      slots: (v.items || []).map(entry => ({
        id: entry.id,
        name: entry.item?.name || '',
        description: entry.item?.description || '',
        quantity: entry.quantity ?? 1,
        location: entry.location || 'backpack',
        isEquipped: entry.isEquipped ?? false,
        item: entry.item,
      })),
      maxItems: v.maxSlots ?? 50,
      currentWeight: baseInventory?.currentWeight ?? 0,
      unlimitedSlots: v.unlimitedSlots ?? true,
      unlimitedQuantity: v.unlimitedQuantity ?? true,
      metadata: baseInventory?.metadata ?? {},
    },
  };
}

/**
 * Maps loadout to API format
 */
export function mapLoadoutToApi(
  v: LoadoutSelection,
  serverDomains?: CharacterRecord['domains']
): Partial<CharacterRecord> {
  return {
    domains: {
      ...serverDomains,
      loadout: v.activeCards || [],
      vault: v.vaultCards || [],
      creationComplete: true,
    },
  };
}

/**
 * Maps progression to API format
 */
export function mapProgressionToApi(
  v: ProgressionState,
  unlockedSubclassFeatures?: Record<string, string[]>
): Partial<CharacterRecord> {
  return {
    progression: {
      currentLevel: v.currentLevel,
      currentTier: v.currentTier,
      availablePoints: 0,
      spentOptions: {},
      tierHistory: v.tierHistory,
      unlockedSubclassFeatures,
    },
  };
}

/**
 * Maps gold to API format
 */
export function mapGoldToApi(
  v: Gold,
  serverResources?: CharacterRecord['resources']
): Partial<CharacterRecord> {
  return {
    resources: {
      ...serverResources,
      gold: v,
    } as CharacterRecord['resources'],
  };
}

/**
 * Maps conditions to API format
 */
export function mapConditionsToApi(
  v: ConditionsState
): Partial<CharacterRecord> {
  return { conditions: v.items.map(name => ({ name })) };
}

/**
 * Maps experiences to API format
 * Preserves the { items: [...] } structure with id, name, value
 */
export function mapExperiencesToApi(
  v: ExperiencesState
): Partial<CharacterRecord> {
  return {
    experiences: {
      items: v.items.map(e => ({ id: e.id, name: e.name, value: e.value })),
    },
  };
}

/**
 * Maps resources to API format
 */
export function mapResourcesToApi(
  v: ResourcesState,
  currentGold: Gold,
  serverResources?: CharacterRecord['resources']
): Partial<CharacterRecord> {
  const baseResources =
    serverResources && typeof serverResources === 'object'
      ? serverResources
      : {};
  return {
    resources: {
      ...baseResources,
      hp: v.hp,
      stress: v.stress,
      hope: v.hope,
      armorScore: v.armorScore,
      gold: currentGold,
      autoCalculateHp: v.autoCalculateHp,
      autoCalculateEvasion: v.autoCalculateEvasion,
      autoCalculateArmorScore: v.autoCalculateArmorScore,
      autoCalculateThresholds: v.autoCalculateThresholds,
    } as CharacterRecord['resources'],
  };
}

/**
 * Maps core scores to API format
 */
export function mapCoreScoresToApi(
  v: CoreScoresState
): Partial<CharacterRecord> {
  return {
    coreScores: {
      evasion: v.evasion,
      proficiency: v.proficiency,
      autoCalculateEvasion: v.autoCalculateEvasion,
    },
  };
}

export function mapTableActionsToApi(
  v: import('@/lib/schemas/character-state').TableAction[]
): Partial<CharacterRecord> {
  return mapRecordField('tableActions', persistableTableActions(v));
}

/**
 * Maps hope with scars to API format
 */
export function mapHopeWithScarsToApi(
  hope: { current: number; max: number },
  scars: Scar[],
  extraSlots: number,
  companionHopeFilled: boolean,
  serverResources?: CharacterRecord['resources'],
  autoCalculateHopeMax = true
): Partial<CharacterRecord> {
  return {
    resources: {
      ...serverResources,
      hope: { current: hope.current, max: hope.max },
      autoCalculateHopeMax,
    } as CharacterRecord['resources'],
    scars,
    extraHopeSlots: extraSlots,
    companionHopeFilled,
  };
}

/**
 * Maps sessions to API format
 */
export function mapSessionsToApi(
  sessions: SessionEntry[],
  currentSessionId: string | null
): Partial<CharacterRecord> {
  return { sessions, currentSessionId };
}

export {
  getHasCompanionFeatureFromClassDraft,
  hydrateCharacterState,
} from './character-record-hydrate';
