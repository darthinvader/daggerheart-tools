import { useEffect, useEffectEvent, useMemo } from 'react';

import type { TabProps } from '@/components/character-sheet/types';
import { computeAutoResources } from '@/components/resources/resources-utils';

import { usePlayModifiers, usePlayScoreContexts } from './sections/play-utils';

/** Keep HP, armor score, evasion, and thresholds in sync with equipment + class. */
export function useCharacterSheetAutoSync({
  isHydrated = true,
  state,
  handlers,
}: TabProps & { isHydrated?: boolean }) {
  const {
    classStats,
    armorStats,
    thresholdsAutoContext,
    combinedFeatureModifiers,
  } = usePlayScoreContexts(state);
  const { beastformModifiers } = usePlayModifiers(state);

  const resourcesAutoContext = useMemo(
    () => ({
      classHp: classStats.hp,
      classEvasion: classStats.evasion,
      classTier: state.progression.currentLevel,
      armorScore: armorStats.score,
      armorEvasionModifier: armorStats.evasionMod,
      armorThresholdsMajor: armorStats.major,
      armorThresholdsSevere: armorStats.severe,
      level: state.progression.currentLevel,
      equipmentFeatureModifiers: {
        evasion: combinedFeatureModifiers.evasion,
        proficiency: combinedFeatureModifiers.proficiency,
        armorScore: combinedFeatureModifiers.armorScore,
        majorThreshold: combinedFeatureModifiers.majorThreshold,
        severeThreshold: combinedFeatureModifiers.severeThreshold,
      },
    }),
    [
      classStats,
      armorStats,
      state.progression.currentLevel,
      combinedFeatureModifiers,
    ]
  );

  const autoValues = useMemo(
    () => computeAutoResources(resourcesAutoContext),
    [resourcesAutoContext]
  );

  const autoEvasion = useMemo(
    () =>
      classStats.evasion +
      armorStats.evasionMod +
      combinedFeatureModifiers.evasion +
      beastformModifiers.evasion,
    [
      classStats.evasion,
      armorStats.evasionMod,
      combinedFeatureModifiers.evasion,
      beastformModifiers.evasion,
    ]
  );

  const autoThresholdsMajor = useMemo(
    () =>
      thresholdsAutoContext.armorThresholdsMajor +
      Math.max(0, thresholdsAutoContext.level) +
      thresholdsAutoContext.equipmentMajorModifier +
      thresholdsAutoContext.bonusMajorModifier,
    [thresholdsAutoContext]
  );

  const autoThresholdsSevere = useMemo(
    () =>
      thresholdsAutoContext.armorThresholdsSevere +
      Math.max(0, thresholdsAutoContext.level) +
      thresholdsAutoContext.equipmentSevereModifier +
      thresholdsAutoContext.bonusSevereModifier,
    [thresholdsAutoContext]
  );

  const getState = useEffectEvent(() => state);
  const getHandlers = useEffectEvent(() => handlers);

  const evasion = state.coreScores.evasion;
  const thresholdMajor = state.thresholds.values.major;
  const thresholdSevere = state.thresholds.values.severe;
  const hpMax = state.resources.hp.max;
  const armorMax = state.resources.armorScore.max;

  useEffect(() => {
    if (!isHydrated) return;
    const { coreScores } = getState();
    if (
      coreScores.autoCalculateEvasion === true &&
      coreScores.evasion !== autoEvasion
    ) {
      getHandlers().setCoreScores({
        ...coreScores,
        evasion: autoEvasion,
      });
    }
  }, [isHydrated, autoEvasion, evasion]);

  useEffect(() => {
    if (!isHydrated) return;
    const { thresholds } = getState();
    const needsUpdate =
      thresholds.values.major !== autoThresholdsMajor ||
      thresholds.values.severe !== autoThresholdsSevere;
    if (thresholds.auto === true && needsUpdate) {
      getHandlers().setThresholds({
        ...thresholds,
        values: {
          ...thresholds.values,
          major: autoThresholdsMajor,
          severe: autoThresholdsSevere,
        },
      });
    }
  }, [
    isHydrated,
    autoThresholdsMajor,
    autoThresholdsSevere,
    thresholdMajor,
    thresholdSevere,
  ]);

  useEffect(() => {
    if (!isHydrated || typeof autoValues.maxHp !== 'number') return;
    const { resources } = getState();
    if (
      resources.autoCalculateHp === true &&
      resources.hp.max !== autoValues.maxHp
    ) {
      getHandlers().setResources({
        ...resources,
        hp: {
          current: Math.min(resources.hp.current, autoValues.maxHp),
          max: autoValues.maxHp,
        },
      });
    }
  }, [isHydrated, autoValues.maxHp, hpMax]);

  useEffect(() => {
    if (!isHydrated || typeof autoValues.armorScore !== 'number') return;
    const { resources } = getState();
    const isAutoArmor =
      resources.autoCalculateArmorScore === true ||
      resources.autoCalculateArmor === true;
    if (!isAutoArmor) return;
    if (resources.armorScore.max !== autoValues.armorScore) {
      const prevMax = resources.armorScore.max;
      const newMax = autoValues.armorScore;
      let newCurrent = Math.min(resources.armorScore.current, newMax);
      if (newMax > 0 && prevMax === 0) {
        newCurrent = newMax;
      }
      getHandlers().setResources({
        ...resources,
        armorScore: { current: newCurrent, max: newMax },
      });
    }
  }, [isHydrated, autoValues.armorScore, armorMax]);
}
