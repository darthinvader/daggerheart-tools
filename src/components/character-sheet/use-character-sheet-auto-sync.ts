import { useMemo } from 'react';

import type { TabProps } from '@/components/demo/demo-types';
import { computeAutoResources } from '@/components/resources/resources-utils';

import { usePlayModifiers, usePlayScoreContexts } from './sections/play-utils';
import { useAutoUpdateScores } from './use-auto-update-scores';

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

  useAutoUpdateScores({
    isHydrated,
    autoEvasion,
    autoThresholdsMajor,
    autoThresholdsSevere,
    autoMaxHp: autoValues.maxHp,
    autoArmorScore: autoValues.armorScore,
    state,
    handlers,
  });
}
