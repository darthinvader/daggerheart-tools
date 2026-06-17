/**
 * Mapper functions for converting local state to CharacterRecord API format
 */
import type { AncestrySelection } from '@/components/ancestry-selector';
import type { CharacterNote } from '@/components/character-notes/types';
import type { CompanionState } from '@/components/companion';
import type { ConditionsState } from '@/components/conditions/conditions-display';
import type { CoreScoresState } from '@/components/core-scores';
import type { Countdown } from '@/components/countdown-tracker/types';
import type { DowntimeActivity } from '@/components/downtime-moves';
import type { EquipmentState } from '@/components/equipment';
import type { ExperiencesState } from '@/components/experiences';
import type { InventoryState } from '@/components/inventory';
import type { ResourcesState } from '@/components/resources';
import type { SessionEntry } from '@/components/session-tracker/types';
import type { ProgressionState } from '@/components/shared/progression-display';
import type { TraitsState } from '@/components/traits';
import type { CharacterRecord } from '@/lib/api/characters';
import type { BeastformState } from '@/lib/schemas/beastform';
import type {
  Gold,
  IdentityFormValues,
  ThresholdsSettings,
} from '@/lib/schemas/character-state';
import type { ClassSelection } from '@/lib/schemas/class-selection';
import type { CommunitySelection } from '@/lib/schemas/identity';
import type { LoadoutSelection } from '@/lib/schemas/loadout';
import type { QuickViewPreferences } from '@/lib/schemas/quick-view';
import type { Scar } from '@/lib/schemas/session-state';
import { normalizeIdentityFormValues } from '@/lib/utils/identity-background';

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
      ? {
          mode: v.mode || 'standard',
          className: v.className,
          subclassName: v.subclassName || '',
          homebrewClass: v.homebrewClass,
        }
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
 * Maps thresholds to API format
 */
export function mapThresholdsToApi(
  v: ThresholdsSettings
): Partial<CharacterRecord> {
  return { thresholds: v };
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

/**
 * Maps companion to API format
 */
export function mapCompanionToApi(
  v: CompanionState | null | undefined
): Partial<CharacterRecord> {
  return { companion: v ?? null };
}

/**
 * Maps companion enabled to API format
 */
export function mapCompanionEnabledToApi(v: boolean): Partial<CharacterRecord> {
  return { companionEnabled: v };
}

/**
 * Maps beastform enabled to API format
 */
export function mapBeastformEnabledToApi(v: boolean): Partial<CharacterRecord> {
  return { beastformEnabled: v };
}

/**
 * Maps countdowns to API format
 */
export function mapCountdownsToApi(v: Countdown[]): Partial<CharacterRecord> {
  return { countdowns: v };
}

/**
 * Maps notes to API format
 */
export function mapNotesToApi(v: CharacterNote[]): Partial<CharacterRecord> {
  return { notes: v };
}

export function mapCampaignNotesToApi(v: string): Partial<CharacterRecord> {
  return { campaignNotes: v };
}

export function mapTableActionsToApi(
  v: import('@/lib/schemas/character-state').TableAction[]
): Partial<CharacterRecord> {
  return { tableActions: v };
}

/**
 * Maps downtime activities to API format
 */
export function mapDowntimeActivitiesToApi(
  v: DowntimeActivity[]
): Partial<CharacterRecord> {
  return { downtimeActivities: v };
}

/**
 * Maps quick view preferences to API format
 */
export function mapQuickViewToApi(
  v: QuickViewPreferences
): Partial<CharacterRecord> {
  return { quickView: v };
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

/**
 * Maps beastform state to API format
 */
export function mapBeastformToApi(v: BeastformState): Partial<CharacterRecord> {
  return { beastform: v };
}

export function mapCustomFeaturesToApi(
  v: import('@/lib/schemas/character-state').CustomFeature[]
): Partial<CharacterRecord> {
  return { customFeatures: v };
}

export function mapLevelingToApi(
  v: import('@/lib/schemas/character-state').LevelUpEntry[]
): Partial<CharacterRecord> {
  return { leveling: v };
}
