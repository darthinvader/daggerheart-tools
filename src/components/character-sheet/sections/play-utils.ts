import { useMemo } from 'react';

import type { TabProps } from '@/components/demo/demo-types';
import type { EquipmentState } from '@/components/equipment';
import { buildBeastformModifiers } from '@/lib/character-stats-engine/adapters';
import { getClassByName } from '@/lib/data/classes/lookup';
import { getEquipmentFeatureModifiers } from '@/lib/equipment-feature-parser';
import {
  aggregateBonusModifiers,
  combineModifiers,
} from '@/lib/utils/feature-modifiers';

export function getClassStats(
  classSelection: TabProps['state']['classSelection']
) {
  if (!classSelection) return { hp: 6, evasion: 10 };

  if (classSelection.isHomebrew && classSelection.homebrewClass) {
    return {
      hp: classSelection.homebrewClass.startingHitPoints,
      evasion: classSelection.homebrewClass.startingEvasion,
    };
  }

  const gameClass = getClassByName(classSelection.className);
  return {
    hp: gameClass?.startingHitPoints ?? 6,
    evasion: gameClass?.startingEvasion ?? 10,
  };
}

export function getArmorStats(equipment: TabProps['state']['equipment']) {
  const armor =
    equipment.armorMode === 'homebrew'
      ? equipment.homebrewArmor
      : equipment.armor;

  if (!armor) return { score: 0, evasionMod: 0, major: 5, severe: 11 };

  return {
    score: armor.baseScore ?? 0,
    evasionMod: armor.evasionModifier ?? 0,
    major: armor.baseThresholds?.major ?? 5,
    severe: armor.baseThresholds?.severe ?? 11,
  };
}

export function getTraitScores(traits: TabProps['state']['traits']) {
  return {
    Agility: traits.Agility.value + traits.Agility.bonus,
    Strength: traits.Strength.value + traits.Strength.bonus,
    Finesse: traits.Finesse.value + traits.Finesse.bonus,
    Instinct: traits.Instinct.value + traits.Instinct.bonus,
    Presence: traits.Presence.value + traits.Presence.bonus,
    Knowledge: traits.Knowledge.value + traits.Knowledge.bonus,
  };
}

export function hasEquippedArmor(equipment: EquipmentState) {
  if (equipment.armor) return true;
  if (equipment.armorMode === 'homebrew') {
    return !!equipment.homebrewArmor?.name;
  }
  return false;
}

export function usePlayModifiers(state: TabProps['state']) {
  const equipmentFeatureModifiers = useMemo(
    () => getEquipmentFeatureModifiers(state.equipment),
    [state.equipment]
  );

  const bonusFeatureModifiers = useMemo(
    () =>
      aggregateBonusModifiers({
        classSelection: state.classSelection,
        ancestry: state.ancestry,
        community: state.community,
        loadout: state.loadout,
        inventory: state.inventory,
        isWearingArmor: hasEquippedArmor(state.equipment),
        proficiency: state.coreScores.proficiency,
        level: state.progression.currentLevel,
        traitScores: getTraitScores(state.traits),
      }),
    [
      state.classSelection,
      state.ancestry,
      state.community,
      state.loadout,
      state.inventory,
      state.equipment,
      state.coreScores.proficiency,
      state.progression.currentLevel,
      state.traits,
    ]
  );

  const combinedFeatureModifiers = useMemo(
    () =>
      combineModifiers(
        {
          evasion: equipmentFeatureModifiers.evasion,
          proficiency: equipmentFeatureModifiers.proficiency,
          armorScore: equipmentFeatureModifiers.armorScore,
          majorThreshold: equipmentFeatureModifiers.majorThreshold,
          severeThreshold: equipmentFeatureModifiers.severeThreshold,
          attackRolls: equipmentFeatureModifiers.attackRolls,
          spellcastRolls: equipmentFeatureModifiers.spellcastRolls,
          traits: equipmentFeatureModifiers.traits,
        },
        bonusFeatureModifiers
      ),
    [equipmentFeatureModifiers, bonusFeatureModifiers]
  );

  const beastformModifiers = useMemo(
    () => buildBeastformModifiers(state.beastform),
    [state.beastform]
  );

  const traitModifiersWithBeastform = useMemo(() => {
    const base = combinedFeatureModifiers.traits;
    const bf = beastformModifiers.traits;
    return {
      Agility: base.Agility + bf.Agility,
      Strength: base.Strength + bf.Strength,
      Finesse: base.Finesse + bf.Finesse,
      Instinct: base.Instinct + bf.Instinct,
      Presence: base.Presence + bf.Presence,
      Knowledge: base.Knowledge + bf.Knowledge,
    };
  }, [combinedFeatureModifiers.traits, beastformModifiers.traits]);

  return {
    equipmentFeatureModifiers,
    bonusFeatureModifiers,
    combinedFeatureModifiers,
    beastformModifiers,
    traitModifiersWithBeastform,
  };
}

/** Auto-calculation inputs for core scores and thresholds in play edit dialogs. */
export function usePlayScoreContexts(state: TabProps['state']) {
  const classStats = useMemo(
    () => getClassStats(state.classSelection),
    [state.classSelection]
  );
  const armorStats = useMemo(
    () => getArmorStats(state.equipment),
    [state.equipment]
  );
  const {
    equipmentFeatureModifiers,
    bonusFeatureModifiers,
    combinedFeatureModifiers,
    beastformModifiers,
  } = usePlayModifiers(state);

  const coreScoresAutoContext = useMemo(
    () => ({
      classEvasion: classStats.evasion,
      armorEvasionModifier: armorStats.evasionMod,
      equipmentEvasionModifier: equipmentFeatureModifiers.evasion,
      bonusEvasionModifier: bonusFeatureModifiers.evasion,
      beastformEvasionModifier: beastformModifiers.evasion,
      level: state.progression.currentLevel,
      equipmentProficiencyModifier: combinedFeatureModifiers.proficiency,
    }),
    [
      classStats.evasion,
      armorStats.evasionMod,
      equipmentFeatureModifiers.evasion,
      bonusFeatureModifiers.evasion,
      beastformModifiers.evasion,
      state.progression.currentLevel,
      combinedFeatureModifiers.proficiency,
    ]
  );

  const thresholdsAutoContext = useMemo(
    () => ({
      armorThresholdsMajor: armorStats.major,
      armorThresholdsSevere: armorStats.severe,
      level: state.progression.currentLevel,
      equipmentMajorModifier: equipmentFeatureModifiers.majorThreshold,
      equipmentSevereModifier: equipmentFeatureModifiers.severeThreshold,
      bonusMajorModifier: bonusFeatureModifiers.majorThreshold,
      bonusSevereModifier: bonusFeatureModifiers.severeThreshold,
    }),
    [
      armorStats.major,
      armorStats.severe,
      state.progression.currentLevel,
      equipmentFeatureModifiers.majorThreshold,
      equipmentFeatureModifiers.severeThreshold,
      bonusFeatureModifiers.majorThreshold,
      bonusFeatureModifiers.severeThreshold,
    ]
  );

  return {
    classStats,
    armorStats,
    coreScoresAutoContext,
    thresholdsAutoContext,
    combinedFeatureModifiers,
  };
}
