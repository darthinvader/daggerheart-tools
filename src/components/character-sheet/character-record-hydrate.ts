/** Server CharacterRecord → local sheet state hydration. */

import { DEFAULT_EQUIPMENT_STATE } from '@/components/equipment/constants';
import type { CharacterRecord } from '@/lib/api/characters';
import {
  getDomainsForClass,
  getSubclassByName,
} from '@/lib/data/classes/lookup';
import { DEFAULT_BEASTFORM_STATE } from '@/lib/schemas/beastform';
import {
  normalizeClassSelectionForDraft,
  parseClassDraftPairs,
} from '@/lib/schemas/class-selection';
import type { CountdownBehavior, VarianceMode } from '@/lib/schemas/countdown';
import type { InventoryItemEntry } from '@/lib/schemas/equipment';
import { getAncestryByName, getCommunityByName } from '@/lib/schemas/identity';
import { normalizeQuickViewPreferences } from '@/lib/schemas/quick-view';
import { normalizeIdentityBackground } from '@/lib/utils/identity-background';

/** Whether the class draft includes a companion subclass feature.
 */
export function getHasCompanionFeatureFromClassDraft(
  classDraft: CharacterRecord['classDraft']
): boolean {
  const hasCompanionFlag = (value: unknown): value is { companion?: boolean } =>
    Boolean(value && typeof value === 'object' && 'companion' in value);

  if (!classDraft?.className || !classDraft.subclassName) return false;

  if (classDraft.mode === 'homebrew' && classDraft.homebrewClass) {
    const homebrewSubclass = classDraft.homebrewClass.subclasses.find(
      s => s.name === classDraft.subclassName
    );
    return Boolean(homebrewSubclass?.companion);
  }

  const subclass = getSubclassByName(
    classDraft.className,
    classDraft.subclassName
  );
  return hasCompanionFlag(subclass) && Boolean(subclass.companion);
}

/**
 * Type for the return value of useCharacterState hook
 */
type CharacterStateHook = ReturnType<
  typeof import('@/components/character-sheet/character-state-hooks').useCharacterState
>;

/**
 * Type for the return value of useSessionState hook
 */
type SessionStateHook = ReturnType<
  typeof import('@/components/character-sheet/character-state-hooks').useSessionState
>;

/**
 * Hydrates identity state from server data
 */
export function hydrateIdentity(
  serverData: CharacterRecord,
  setIdentity: CharacterStateHook['setIdentity']
): void {
  const { background, backgroundAnswers } = normalizeIdentityBackground(
    serverData.identity.background,
    serverData.identity.backgroundAnswers
  );

  setIdentity({
    name: serverData.identity.name || '',
    pronouns: serverData.identity.pronouns || '',
    calling: serverData.identity.calling || '',
    description: serverData.identity.description || '',
    background,
    backgroundAnswers,
    classStartingItem: serverData.identity.classStartingItem || '',
    descriptionDetails: serverData.identity.descriptionDetails || {},
    connections: serverData.identity.connections || [],
  });
}

/**
 * Hydrates ancestry state from server data
 */

function hydrateAncestry(
  serverData: CharacterRecord,
  setAncestry: CharacterStateHook['setAncestry']
): void {
  const ancestryName = serverData.identity.ancestry;
  const ancestryDetails = serverData.identity.ancestryDetails;

  if (
    ancestryName &&
    ancestryDetails?.type === 'mixed' &&
    ancestryDetails.mixed
  ) {
    const primaryFrom = ancestryDetails.mixed.primaryFrom || '';
    const secondaryFrom = ancestryDetails.mixed.secondaryFrom || '';
    const primaryAncestry = primaryFrom
      ? getAncestryByName(primaryFrom)
      : undefined;
    const secondaryAncestry = secondaryFrom
      ? getAncestryByName(secondaryFrom)
      : undefined;

    const mixedPayload = {
      mode: 'mixed' as const,
      mixedAncestry: {
        name: ancestryDetails.mixed?.name || ancestryName,
        parentAncestries: [primaryFrom, secondaryFrom].filter(Boolean),
        primaryFeature: primaryAncestry?.primaryFeature ?? {
          name: '',
          description: '',
          type: 'primary' as const,
        },
        secondaryFeature: secondaryAncestry?.secondaryFeature ?? {
          name: '',
          description: '',
          type: 'secondary' as const,
        },
      },
    };
    if (mixedPayload.mode !== 'mixed') {
      throw new Error('Invalid ancestry payload mode');
    }
    setAncestry(mixedPayload as never);
  } else if (
    ancestryName &&
    ancestryDetails?.type === 'homebrew' &&
    ancestryDetails.homebrew
  ) {
    const homebrewAncestryPayload = {
      mode: 'homebrew' as const,
      homebrew: ancestryDetails.homebrew,
    };
    if (homebrewAncestryPayload.mode !== 'homebrew') {
      throw new Error('Invalid ancestry payload mode');
    }
    setAncestry(homebrewAncestryPayload as never);
  } else if (ancestryName) {
    const fullAncestry = getAncestryByName(ancestryName);
    if (fullAncestry) {
      setAncestry({ mode: 'standard', ancestry: fullAncestry });
    } else {
      setAncestry(null);
    }
  } else {
    setAncestry(null);
  }
}

/**
 * Hydrates community state from server data
 */
function hydrateCommunity(
  serverData: CharacterRecord,
  setCommunity: CharacterStateHook['setCommunity']
): void {
  const communityName = serverData.identity.community;
  const communityDetails = serverData.identity.communityDetails;

  if (
    communityName &&
    communityDetails?.type === 'homebrew' &&
    communityDetails.homebrew
  ) {
    const homebrewCommunityPayload = {
      mode: 'homebrew' as const,
      homebrew: communityDetails.homebrew,
    };
    if (homebrewCommunityPayload.mode !== 'homebrew') {
      throw new Error('Invalid community payload mode');
    }
    setCommunity(homebrewCommunityPayload as never);
  } else if (communityName) {
    const fullCommunity = getCommunityByName(communityName);
    if (fullCommunity) {
      setCommunity({ mode: 'standard', community: fullCommunity });
    } else {
      setCommunity(null);
    }
  } else {
    setCommunity(null);
  }
}

/**
 * Hydrates class selection from server data
 */
function deriveClassSelectionDomains(
  pairs: ReturnType<typeof parseClassDraftPairs>,
  isHomebrew: boolean,
  homebrewClass: CharacterRecord['classDraft']['homebrewClass']
): string[] {
  if (isHomebrew && homebrewClass?.domains) {
    return homebrewClass.domains;
  }
  if (isHomebrew) return [];
  return [
    ...new Set(pairs.flatMap(pair => getDomainsForClass(pair.className))),
  ];
}

function hydrateClassSelection(
  serverData: CharacterRecord,
  setClassSelection: CharacterStateHook['setClassSelection']
): void {
  const className = serverData.classDraft.className;
  if (!className) {
    setClassSelection(null);
    return;
  }

  const draft = serverData.classDraft;
  const pairs = parseClassDraftPairs(className, draft.subclassName || '');
  const isHomebrew = draft.mode === 'homebrew';

  setClassSelection(
    normalizeClassSelectionForDraft({
      mode: draft.mode || 'standard',
      className,
      subclassName: draft.subclassName || '',
      domains: deriveClassSelectionDomains(
        pairs,
        isHomebrew,
        draft.homebrewClass
      ),
      isHomebrew,
      isCustom: draft.mode === 'custom',
      classes: pairs.length > 1 ? pairs : undefined,
      homebrewClass: draft.homebrewClass,
      customClass: draft.customClass,
      homebrewContentId: draft.homebrewContentId,
    }) as never
  );
}

/**
 * Hydrates thresholds from server data
 */
function hydrateThresholds(
  serverData: CharacterRecord,
  setThresholds: CharacterStateHook['setThresholds']
): void {
  if (serverData.thresholds) {
    setThresholds(serverData.thresholds);
  } else {
    setThresholds({
      auto: true,
      autoMajor: true,
      values: {
        major: 0,
        severe: 0,
        critical: 0,
        dsOverride: false,
        ds: 0,
      },
      enableCritical: false,
    });
  }
}

/**
 * Hydrates inventory from server data
 */
function hydrateInventory(
  serverData: CharacterRecord,
  setInventory: CharacterStateHook['setInventory']
): void {
  const inventoryItems = (serverData.inventory?.slots || []).map(
    (slot, idx) => ({
      id: `slot-${idx}`,
      item: slot.item || {
        name: slot.name || 'Unknown Item',
        tier: '1',
        description: slot.description || '',
        category: 'Utility',
        features: [],
        tags: [],
        metadata: {},
        rarity: 'Common',
        isConsumable: false,
        maxQuantity: 1,
      },
      quantity: slot.quantity ?? 1,
      isEquipped: slot.isEquipped ?? false,
      location:
        (slot.location as 'backpack' | 'belt' | 'equipped' | 'stored') ||
        'backpack',
    })
  );

  if (!Array.isArray(inventoryItems)) {
    throw new Error('Invalid inventory data: expected array');
  }
  setInventory({
    items: inventoryItems as unknown as InventoryItemEntry[],
    maxSlots: serverData.inventory?.maxItems ?? 50,
    unlimitedSlots: serverData.inventory?.unlimitedSlots ?? true,
    unlimitedQuantity: serverData.inventory?.unlimitedQuantity ?? true,
  });
}

// Default values for equipment hydration
const DEFAULT_HOMEBREW_PRIMARY = { type: 'Primary' as const, features: [] };
const DEFAULT_HOMEBREW_SECONDARY = { type: 'Secondary' as const, features: [] };
const DEFAULT_HOMEBREW_ARMOR = { features: [] };
const DEFAULT_HOMEBREW_WHEELCHAIR = {
  type: 'Primary' as const,
  features: [],
  wheelchairFeatures: [],
  frameType: 'Light' as const,
};

/**
 * Hydrates equipment from server data.
 * Uses helper to build equipment object with defaults.
 *
 * Complexity note: This function has high cyclomatic complexity due to
 * many fallback expressions (||, ??), but each line is a simple independent
 * property assignment with no branching logic.
 */

function hydrateEquipment(
  serverData: CharacterRecord,
  setEquipment: CharacterStateHook['setEquipment']
): void {
  const eq = serverData.equipment as Record<string, unknown> | undefined;
  const equipment = {
    primaryWeapon: eq?.primaryWeapon || null,
    primaryWeaponMode: eq?.primaryWeaponMode || 'standard',
    homebrewPrimaryWeapon:
      eq?.homebrewPrimaryWeapon || DEFAULT_HOMEBREW_PRIMARY,
    primaryWeaponActivated:
      (eq?.primaryWeaponActivated as boolean | undefined) ??
      DEFAULT_EQUIPMENT_STATE.primaryWeaponActivated,
    secondaryWeapon: eq?.secondaryWeapon || null,
    secondaryWeaponMode: eq?.secondaryWeaponMode || 'standard',
    homebrewSecondaryWeapon:
      eq?.homebrewSecondaryWeapon || DEFAULT_HOMEBREW_SECONDARY,
    secondaryWeaponActivated:
      (eq?.secondaryWeaponActivated as boolean | undefined) ??
      DEFAULT_EQUIPMENT_STATE.secondaryWeaponActivated,
    armor: eq?.armor || null,
    armorMode: eq?.armorMode || 'standard',
    homebrewArmor: eq?.homebrewArmor || DEFAULT_HOMEBREW_ARMOR,
    armorActivated:
      (eq?.armorActivated as boolean | undefined) ??
      DEFAULT_EQUIPMENT_STATE.armorActivated,
    useCombatWheelchair: eq?.useCombatWheelchair ?? false,
    combatWheelchair: eq?.combatWheelchair || null,
    wheelchairMode: eq?.wheelchairMode || 'standard',
    homebrewWheelchair: eq?.homebrewWheelchair || DEFAULT_HOMEBREW_WHEELCHAIR,
    wheelchairActivated:
      (eq?.wheelchairActivated as boolean | undefined) ??
      DEFAULT_EQUIPMENT_STATE.wheelchairActivated,
    customSlots: eq?.customSlots || [],
  };
  if (typeof equipment !== 'object' || !equipment) {
    throw new Error('Invalid equipment data');
  }
  setEquipment(equipment as never);
}

// Default values for resources hydration
const DEFAULT_HP = { current: 6, max: 6 };
const DEFAULT_STRESS = { current: 0, max: 6 };
const DEFAULT_HOPE = { current: 2, max: 6 };
const DEFAULT_ARMOR_SCORE = { current: 0, max: 0 };
const DEFAULT_GOLD = {
  handfuls: 0,
  bags: 0,
  chests: 0,
  coins: 0,
  showCoins: false,
  displayDenomination: 'handfuls' as const,
};

/**
 * Hydrates resources from server data.
 * Uses simple property access with defaults for each field.
 *
 * Complexity note: This function has high cyclomatic complexity due to
 * many fallback expressions (||, ??), but each line is a simple independent
 * property assignment with no branching logic.
 */

function hydrateResources(
  serverData: CharacterRecord,
  setResources: CharacterStateHook['setResources'],
  setGold: CharacterStateHook['setGold'],
  setCoreScores: CharacterStateHook['setCoreScores']
): void {
  const res = serverData.resources;
  setResources({
    hp: res?.hp || DEFAULT_HP,
    stress: res?.stress || DEFAULT_STRESS,
    hope: res?.hope || DEFAULT_HOPE,
    armorScore: res?.armorScore || DEFAULT_ARMOR_SCORE,
    autoCalculateHp: res?.autoCalculateHp ?? true,
    autoCalculateEvasion: res?.autoCalculateEvasion ?? true,
    autoCalculateArmorScore: res?.autoCalculateArmorScore ?? true,
    autoCalculateThresholds: res?.autoCalculateThresholds ?? true,
  });

  setGold(res?.gold || DEFAULT_GOLD);

  const scores = serverData.coreScores;
  setCoreScores({
    evasion: scores?.evasion ?? res?.evasion ?? 10,
    proficiency: scores?.proficiency ?? res?.proficiency ?? 1,
    autoCalculateEvasion: scores?.autoCalculateEvasion ?? true,
  });
}

/**
 * Hydrates traits from server data
 */
function hydrateTraits(
  serverData: CharacterRecord,
  setTraits: CharacterStateHook['setTraits']
): void {
  if (serverData.traits && Object.keys(serverData.traits).length > 0) {
    if (
      !serverData.traits ||
      typeof serverData.traits !== 'object' ||
      Array.isArray(serverData.traits)
    ) {
      throw new Error('Invalid traits data');
    }
    setTraits(
      serverData.traits as unknown as import('@/components/traits').TraitsState
    );
  } else {
    setTraits({
      Agility: { value: 0, bonus: 0, marked: false },
      Strength: { value: 0, bonus: 0, marked: false },
      Finesse: { value: 0, bonus: 0, marked: false },
      Instinct: { value: 0, bonus: 0, marked: false },
      Presence: { value: 0, bonus: 0, marked: false },
      Knowledge: { value: 0, bonus: 0, marked: false },
    });
  }
}

/**
 * Hydrates session state (companion, scars, countdowns, etc.)
 */
function hydrateSessionStateHook(
  serverData: CharacterRecord,
  SessionStateHook: SessionStateHook
): void {
  if (serverData.companion) {
    const companionRange = serverData.companion.range;
    const validRange =
      companionRange === 'Very Close' || companionRange === 'Very Far'
        ? ('Close' as const)
        : (companionRange as 'Melee' | 'Close' | 'Far');
    SessionStateHook.setCompanion({
      ...serverData.companion,
      range: validRange,
    });
  }
  SessionStateHook.setCompanionEnabled(
    serverData.companionEnabled ??
      (getHasCompanionFeatureFromClassDraft(serverData.classDraft) ||
        Boolean(serverData.companion))
  );
  const isNativeDruid =
    (serverData.classDraft?.className ?? '').toLowerCase() === 'druid';
  SessionStateHook.setBeastformEnabled(
    serverData.beastformEnabled ?? isNativeDruid
  );
  SessionStateHook.setScars(serverData.scars || []);
  SessionStateHook.setCountdowns(
    (serverData.countdowns || []).map(countdown => ({
      ...countdown,
      dynamicAdvancement:
        ((countdown as Record<string, unknown>)
          .dynamicAdvancement as boolean) ?? false,
      behavior:
        ((countdown as Record<string, unknown>)
          .behavior as CountdownBehavior) ?? 'once',
      loopCount:
        ((countdown as Record<string, unknown>).loopCount as number) ?? 0,
      variance:
        ((countdown as Record<string, unknown>).variance as VarianceMode) ??
        'none',
    }))
  );
  for (const [setter, field, fallback] of [
    ['setExtraHopeSlots', 'extraHopeSlots', 0],
    ['setCompanionHopeFilled', 'companionHopeFilled', false],
    ['setSessions', 'sessions', []],
    ['setCurrentSessionId', 'currentSessionId', null],
    ['setNotes', 'notes', []],
    ['setCampaignNotes', 'campaignNotes', ''],
    ['setTableActions', 'tableActions', []],
    ['setDowntimeActivities', 'downtimeActivities', []],
  ] as const) {
    SessionStateHook[setter]((serverData[field] ?? fallback) as never);
  }
  SessionStateHook.setQuickView(
    normalizeQuickViewPreferences(serverData.quickView)
  );
  SessionStateHook.setBeastform(
    serverData.beastform ?? DEFAULT_BEASTFORM_STATE
  );
}

/**
 * Main hydration function - orchestrates all hydration
 */
export function hydrateCharacterState(
  serverData: CharacterRecord,
  charState: CharacterStateHook,
  sessionState: SessionStateHook
): void {
  hydrateIdentity(serverData, charState.setIdentity);
  hydrateAncestry(serverData, charState.setAncestry);
  hydrateCommunity(serverData, charState.setCommunity);
  hydrateClassSelection(serverData, charState.setClassSelection);

  charState.setProgression({
    currentLevel: serverData.progression.currentLevel,
    currentTier: serverData.progression.currentTier,
    tierHistory: serverData.progression.tierHistory ?? {},
  });

  for (const [setter, select] of [
    [
      'setUnlockedSubclassFeatures',
      (data: CharacterRecord) =>
        data.progression.unlockedSubclassFeatures ?? {},
    ],
    ['setCustomFeatures', (data: CharacterRecord) => data.customFeatures ?? []],
    ['setLeveling', (data: CharacterRecord) => data.leveling ?? []],
  ] as const) {
    charState[setter](select(serverData) as never);
  }

  hydrateThresholds(serverData, charState.setThresholds);

  const loadoutPayload = {
    activeCards: serverData.domains?.loadout || [],
    vaultCards: serverData.domains?.vault || [],
  };
  if (!Array.isArray(loadoutPayload.activeCards)) {
    throw new Error('Invalid loadout data');
  }
  charState.setLoadout(loadoutPayload as never);

  hydrateInventory(serverData, charState.setInventory);
  hydrateEquipment(serverData, charState.setEquipment);

  charState.setConditions({
    items: (serverData.conditions || []).map(c =>
      typeof c === 'string' ? c : c.name
    ),
  });

  // experiences is stored as { items: [...] } with { id, name, value }
  const experienceItems = serverData.experiences?.items ?? [];
  charState.setExperiences({
    items: experienceItems.map((e, i) => ({
      id: e.id ?? String(i),
      name: e.name,
      value: e.value,
    })),
  });

  hydrateResources(
    serverData,
    charState.setResources,
    charState.setGold,
    charState.setCoreScores
  );
  hydrateTraits(serverData, charState.setTraits);
  hydrateSessionStateHook(serverData, sessionState);
}
