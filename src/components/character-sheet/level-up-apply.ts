import type { CompanionState } from '@/components/companion/types';
import type { CoreScoresState } from '@/components/core-scores';
import type { ExperiencesState } from '@/components/experiences';
import type { LevelUpResult } from '@/components/level-up';
import type { ResourcesState } from '@/components/resources';
import type { TraitsState } from '@/components/traits';
import type { CharacterRecord } from '@/lib/api/characters';
import { getCardByName } from '@/lib/data/domains/lookup';
import type {
  LevelUpEntry,
  ThresholdsSettings,
} from '@/lib/schemas/character-state';
import type { ClassSelection } from '@/lib/schemas/class-selection';
import {
  normalizeClassSelectionForDraft,
  parseClassDraftPairs,
} from '@/lib/schemas/class-selection';
import type {
  CompanionDamageDie,
  CompanionRange,
  CompanionTraining,
} from '@/lib/schemas/core';
import type { LoadoutSelection } from '@/lib/schemas/loadout';
import { generateId } from '@/lib/utils';

import {
  mapClassSelectionToApi,
  mapLoadoutToApi,
} from './character-record-bridge';

const MAX_ACTIVE_CARDS = 5;
const DAMAGE_DICE_ORDER: CompanionDamageDie[] = ['d6', 'd8', 'd10', 'd12'];
const RANGE_ORDER: CompanionRange[] = ['Melee', 'Close', 'Far'];

function incrementDamageDie(die: CompanionDamageDie): CompanionDamageDie {
  const index = DAMAGE_DICE_ORDER.indexOf(die);
  if (index < 0) return 'd6';
  return DAMAGE_DICE_ORDER[Math.min(DAMAGE_DICE_ORDER.length - 1, index + 1)];
}

function incrementRange(range: CompanionRange): CompanionRange {
  const index = RANGE_ORDER.indexOf(range);
  if (index < 0) return 'Melee';
  return RANGE_ORDER[Math.min(RANGE_ORDER.length - 1, index + 1)];
}

function applyCompanionTrainingSelection(
  companion: CompanionState,
  trainingKey: keyof CompanionTraining,
  experienceIndex?: number
): CompanionState {
  const training = { ...companion.training };
  const current = training[trainingKey];
  if (typeof current === 'number') {
    (training as Record<string, number | boolean>)[trainingKey] = Math.min(
      current + 1,
      3
    );
  } else if (typeof current === 'boolean') {
    (training as Record<string, number | boolean>)[trainingKey] = true;
  }

  let updated: CompanionState = { ...companion, training };

  if (trainingKey === 'vicious') {
    const nextDie = incrementDamageDie(companion.damageDie);
    if (nextDie !== companion.damageDie) {
      updated = { ...updated, damageDie: nextDie };
    } else {
      const nextRange = incrementRange(companion.range);
      updated = { ...updated, range: nextRange };
    }
  }

  if (trainingKey === 'intelligent' && experienceIndex !== undefined) {
    const experiences = companion.experiences.map((exp, index) =>
      index === experienceIndex ? { ...exp, bonus: exp.bonus + 1 } : exp
    );
    updated = { ...updated, experiences };
  }

  return updated;
}

function createDomainCardLite(cardName: string) {
  const card = getCardByName(cardName);
  if (!card) return null;

  return {
    name: card.name,
    domain: String(card.domain),
    level: card.level,
    type: String(card.type),
    description: card.description,
    hopeCost: card.hopeCost,
    recallCost: card.recallCost,
    stressCost: card.stressCost,
    tags: card.tags,
    modifiers: card.modifiers,
    metadata: card.metadata,
    isActivated: true,
  };
}

function addCardToLoadout(
  prev: LoadoutSelection,
  cardLite: NonNullable<ReturnType<typeof createDomainCardLite>>
): LoadoutSelection {
  if (prev.activeCards.length < MAX_ACTIVE_CARDS) {
    return { ...prev, activeCards: [...prev.activeCards, cardLite] };
  }
  return { ...prev, vaultCards: [...prev.vaultCards, cardLite] };
}

function clearTraitsMarks(prev: TraitsState): TraitsState {
  const cleared = { ...prev };
  for (const key of Object.keys(cleared) as (keyof TraitsState)[]) {
    cleared[key] = { ...cleared[key], marked: false };
  }
  return cleared;
}

function applyTraitSelection(
  prev: TraitsState,
  selectedTraits: string[]
): TraitsState {
  const updated = { ...prev };
  for (const traitName of selectedTraits) {
    const key = traitName as keyof TraitsState;
    if (updated[key]) {
      updated[key] = {
        ...updated[key],
        value: updated[key].value + 1,
        marked: true,
      };
    }
  }
  return updated;
}

function boostExperiences(
  prev: ExperiencesState,
  experienceIds: string[]
): ExperiencesState {
  return {
    items: prev.items.map(exp =>
      experienceIds.includes(exp.id) ? { ...exp, value: exp.value + 1 } : exp
    ),
  };
}

function addNewExperience(
  prev: ExperiencesState,
  name: string,
  isBoosted: boolean
): ExperiencesState {
  return {
    items: [
      ...prev.items,
      { id: generateId(), name, value: isBoosted ? 3 : 2 },
    ],
  };
}

export interface LevelUpStateSnapshot {
  traits: TraitsState;
  experiences: ExperiencesState;
  resources: ResourcesState;
  coreScores: CoreScoresState;
  thresholds: ThresholdsSettings;
  loadout: LoadoutSelection;
  classSelection: ClassSelection | null;
  companion?: CompanionState;
  currentTier: string;
  tierHistory: Record<string, number>;
  unlockedSubclassFeatures: Record<string, string[]>;
  leveling: LevelUpEntry[];
}

function applyDomainCardToLoadout(
  loadout: LoadoutSelection,
  cardName: string
): LoadoutSelection {
  const cardLite = createDomainCardLite(cardName);
  return cardLite ? addCardToLoadout(loadout, cardLite) : loadout;
}

function applyMulticlassSelection(
  loadout: LoadoutSelection,
  classSelection: ClassSelection | null,
  mc: NonNullable<
    import('@/components/level-up').LevelUpSelection['details']
  >['selectedMulticlass']
): { loadout: LoadoutSelection; classSelection: ClassSelection | null } {
  if (!mc || !classSelection) {
    return { loadout, classSelection };
  }

  const existingPairs = classSelection.classes?.length
    ? classSelection.classes
    : parseClassDraftPairs(
        classSelection.className,
        classSelection.subclassName
      );

  return {
    classSelection: normalizeClassSelectionForDraft({
      ...classSelection,
      classes: [
        ...existingPairs,
        { className: mc.className, subclassName: mc.subclassName },
      ],
      domains: [...new Set([...classSelection.domains, ...mc.domains])],
    }),
    loadout: {
      ...loadout,
      classDomains: [...new Set([...loadout.classDomains, ...mc.domains])],
    },
  };
}

export function applySubclassUpgradeUnlock(
  unlocked: Record<string, string[]>,
  upgrade: {
    className: string;
    subclassName: string;
    featureName: string;
  }
): Record<string, string[]> {
  const key = `${upgrade.className}:${upgrade.subclassName}`;
  return {
    ...unlocked,
    [key]: [...(unlocked[key] ?? []), upgrade.featureName],
  };
}

/** Domain cards + multiclass — shared by UI setters and API schedule patch. */
export function applyLevelUpStructuralSelections(
  loadout: LoadoutSelection,
  classSelection: ClassSelection | null,
  result: LevelUpResult
): { loadout: LoadoutSelection; classSelection: ClassSelection | null } {
  let nextLoadout = loadout;
  let nextClassSelection = classSelection;

  if (result.automaticBenefits.freeDomainCard) {
    nextLoadout = applyDomainCardToLoadout(
      nextLoadout,
      result.automaticBenefits.freeDomainCard
    );
  }

  for (const selection of result.selections) {
    if (
      selection.optionId === 'domain-card' &&
      selection.details?.selectedDomainCard
    ) {
      nextLoadout = applyDomainCardToLoadout(
        nextLoadout,
        selection.details.selectedDomainCard
      );
    }

    if (
      selection.optionId === 'multiclass' &&
      selection.details?.selectedMulticlass
    ) {
      const updated = applyMulticlassSelection(
        nextLoadout,
        nextClassSelection,
        selection.details.selectedMulticlass
      );
      nextLoadout = updated.loadout;
      nextClassSelection = updated.classSelection;
    }
  }

  return { loadout: nextLoadout, classSelection: nextClassSelection };
}

export function computeUpdatedTierHistory(
  result: LevelUpResult,
  currentTier: string,
  tierHistory: Record<string, number>
): Record<string, number> {
  const tierChanged = result.newTier !== currentTier;
  const updatedTierHistory = tierChanged ? {} : { ...tierHistory };
  for (const selection of result.selections) {
    updatedTierHistory[selection.optionId] =
      (updatedTierHistory[selection.optionId] ?? 0) + selection.count;
  }
  return updatedTierHistory;
}

export function applyLevelUpTraits(
  currentTraits: TraitsState,
  result: LevelUpResult
): TraitsState {
  let traits = { ...currentTraits };
  if (result.automaticBenefits.traitsCleared) {
    traits = clearTraitsMarks(traits);
  }
  for (const selection of result.selections) {
    if (
      selection.optionId === 'traits' &&
      selection.details?.selectedTraits?.length
    ) {
      traits = applyTraitSelection(traits, selection.details.selectedTraits);
    }
  }
  return traits;
}

export function applyLevelUpExperiences(
  currentExperiences: ExperiencesState,
  result: LevelUpResult
): ExperiencesState {
  let experiences = {
    ...currentExperiences,
    items: [...currentExperiences.items],
  };
  if (
    result.automaticBenefits.experienceGained &&
    result.automaticBenefits.experienceName
  ) {
    const expSelection = result.selections.find(
      s => s.optionId === 'experiences'
    );
    const boostedNewExp = expSelection?.details?.selectedExperiences?.some(
      id => id === `new-exp-${result.newLevel}`
    );
    experiences = addNewExperience(
      experiences,
      result.automaticBenefits.experienceName,
      !!boostedNewExp
    );
  }
  for (const selection of result.selections) {
    if (
      selection.optionId === 'experiences' &&
      selection.details?.selectedExperiences?.length
    ) {
      const idsToBoost = selection.details.selectedExperiences.filter(
        id => !id.startsWith('new-exp-')
      );
      if (idsToBoost.length > 0) {
        experiences = boostExperiences(experiences, idsToBoost);
      }
    }
  }
  return experiences;
}

export function applyLevelUpResources(
  currentResources: ResourcesState,
  result: LevelUpResult
): ResourcesState {
  const resources = { ...currentResources };
  for (const selection of result.selections) {
    if (selection.optionId === 'hp') {
      resources.hp = {
        ...resources.hp,
        max: resources.hp.max + selection.count,
      };
    }
    if (selection.optionId === 'stress') {
      resources.stress = {
        ...resources.stress,
        max: resources.stress.max + selection.count,
      };
    }
  }
  return resources;
}

export function applyLevelUpCoreScores(
  currentCoreScores: CoreScoresState,
  result: LevelUpResult
): CoreScoresState {
  const coreScores = { ...currentCoreScores };
  if (result.automaticBenefits.proficiencyGained) {
    coreScores.proficiency = coreScores.proficiency + 1;
  }
  for (const selection of result.selections) {
    if (selection.optionId === 'evasion') {
      coreScores.evasion = coreScores.evasion + selection.count;
    }
    if (selection.optionId === 'proficiency') {
      coreScores.proficiency = coreScores.proficiency + selection.count;
    }
  }
  return coreScores;
}

export function applyLevelUpThresholds(
  currentThresholds: ThresholdsSettings
): ThresholdsSettings {
  return {
    ...currentThresholds,
    values: {
      ...currentThresholds.values,
      major: currentThresholds.values.major + 1,
      severe: currentThresholds.values.severe + 1,
    },
  };
}

export function shouldUpdateCompanion(result: LevelUpResult): boolean {
  return (
    Boolean(result.companionTrainingSelection) ||
    result.selections.some(sel => sel.optionId === 'companion-training')
  );
}

/** API patch after level-up confirm — mirrors `processLevelUpResult` state updates. */
export function buildLevelUpSchedulePatch(
  result: LevelUpResult,
  snapshot: LevelUpStateSnapshot
): Partial<CharacterRecord> {
  const persistence = buildLevelUpPersistencePatch(
    result,
    snapshot.currentTier,
    snapshot.tierHistory,
    snapshot.unlockedSubclassFeatures,
    snapshot.leveling
  );

  const updatedCompanion = shouldUpdateCompanion(result)
    ? computeUpdatedCompanionFromLevelUpResult(snapshot.companion, result)
    : undefined;

  const structural = applyLevelUpStructuralSelections(
    snapshot.loadout,
    snapshot.classSelection,
    result
  );

  return {
    ...mapLoadoutToApi(structural.loadout),
    ...mapClassSelectionToApi(structural.classSelection),
    progression: {
      currentLevel: result.newLevel,
      currentTier: result.newTier,
      availablePoints: 0,
      spentOptions: {},
      tierHistory: persistence.tierHistory,
      unlockedSubclassFeatures: persistence.unlockedSubclassFeatures,
    },
    leveling: persistence.leveling,
    traits: applyLevelUpTraits(
      snapshot.traits,
      result
    ) as unknown as CharacterRecord['traits'],
    experiences: applyLevelUpExperiences(snapshot.experiences, result),
    resources: applyLevelUpResources(
      snapshot.resources,
      result
    ) as unknown as CharacterRecord['resources'],
    coreScores: applyLevelUpCoreScores(snapshot.coreScores, result),
    thresholds: applyLevelUpThresholds(snapshot.thresholds),
    ...(shouldUpdateCompanion(result)
      ? { companion: updatedCompanion ?? null }
      : {}),
  };
}

export function computeUpdatedCompanionFromLevelUpResult(
  companion: CompanionState | undefined,
  result: LevelUpResult
): CompanionState | undefined {
  if (!companion) return companion;

  let updated = companion;

  for (const selection of result.selections) {
    if (selection.optionId === 'companion-training') {
      const trainingKey = selection.details?.selectedCompanionTraining;
      if (trainingKey) {
        updated = applyCompanionTrainingSelection(
          updated,
          trainingKey as keyof CompanionTraining,
          selection.details?.selectedCompanionExperienceIndex
        );
      }
    }
  }

  if (result.companionTrainingSelection) {
    updated = applyCompanionTrainingSelection(
      updated,
      result.companionTrainingSelection as keyof CompanionTraining,
      result.companionTrainingExperienceIndex
    );
  }

  return updated;
}

function buildLevelUpPersistencePatch(
  result: LevelUpResult,
  currentTier: string,
  tierHistory: Record<string, number>,
  unlockedSubclassFeatures: Record<string, string[]>,
  existingLeveling: LevelUpEntry[]
): {
  tierHistory: Record<string, number>;
  unlockedSubclassFeatures: Record<string, string[]>;
  leveling: LevelUpEntry[];
} {
  const updatedTierHistory = computeUpdatedTierHistory(
    result,
    currentTier,
    tierHistory
  );

  let updatedUnlocked = { ...unlockedSubclassFeatures };
  for (const selection of result.selections) {
    const upgrade = selection.details?.selectedSubclassUpgrade;
    if (selection.optionId === 'subclass' && upgrade) {
      updatedUnlocked = applySubclassUpgradeUnlock(updatedUnlocked, upgrade);
    }
  }

  const levelUpEntry: LevelUpEntry = {
    level: result.newLevel,
    selections: Object.fromEntries(
      result.selections.map(s => [s.optionId, s.count])
    ),
  };

  return {
    tierHistory: updatedTierHistory,
    unlockedSubclassFeatures: updatedUnlocked,
    leveling: [...existingLeveling, levelUpEntry],
  };
}

export type SelectionHandlers = {
  setLoadout: React.Dispatch<React.SetStateAction<LoadoutSelection>>;
  setClassSelection: React.Dispatch<
    React.SetStateAction<ClassSelection | null>
  >;
  setUnlockedSubclassFeatures: React.Dispatch<
    React.SetStateAction<Record<string, string[]>>
  >;
};
