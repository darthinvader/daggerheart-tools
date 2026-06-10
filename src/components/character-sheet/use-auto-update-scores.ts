import { useEffect } from 'react';

import type { TabProps } from '@/components/demo/demo-types';
import { useLatestRef } from '@/hooks/use-latest-ref';

export interface AutoUpdateScoresConfig {
  isHydrated?: boolean;
  autoEvasion: number;
  autoThresholdsMajor: number;
  autoThresholdsSevere: number;
  autoMaxHp?: number;
  autoArmorScore?: number;
  state: TabProps['state'];
  handlers: TabProps['handlers'];
}

/** Sync derived scores into character state when auto-calculate is enabled. */
export function useAutoUpdateScores({
  isHydrated = true,
  autoEvasion,
  autoThresholdsMajor,
  autoThresholdsSevere,
  autoMaxHp,
  autoArmorScore,
  state,
  handlers,
}: AutoUpdateScoresConfig) {
  const stateRef = useLatestRef(state);
  const handlersRef = useLatestRef(handlers);

  const evasion = state.coreScores.evasion;
  const thresholdMajor = state.thresholds.values.major;
  const thresholdSevere = state.thresholds.values.severe;
  const hpMax = state.resources.hp.max;
  const armorMax = state.resources.armorScore.max;

  useEffect(() => {
    if (!isHydrated) return;
    const { coreScores } = stateRef.current;
    if (
      coreScores.autoCalculateEvasion === true &&
      coreScores.evasion !== autoEvasion
    ) {
      handlersRef.current.setCoreScores({
        ...coreScores,
        evasion: autoEvasion,
      });
    }
  }, [isHydrated, autoEvasion, evasion]);

  useEffect(() => {
    if (!isHydrated) return;
    const { thresholds } = stateRef.current;
    const needsUpdate =
      thresholds.values.major !== autoThresholdsMajor ||
      thresholds.values.severe !== autoThresholdsSevere;
    if (thresholds.auto === true && needsUpdate) {
      handlersRef.current.setThresholds({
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
    if (!isHydrated || typeof autoMaxHp !== 'number') return;
    const { resources } = stateRef.current;
    if (resources.autoCalculateHp === true && resources.hp.max !== autoMaxHp) {
      handlersRef.current.setResources({
        ...resources,
        hp: {
          current: Math.min(resources.hp.current, autoMaxHp),
          max: autoMaxHp,
        },
      });
    }
  }, [isHydrated, autoMaxHp, hpMax]);

  useEffect(() => {
    if (!isHydrated || typeof autoArmorScore !== 'number') return;
    const { resources } = stateRef.current;
    const isAutoArmor =
      resources.autoCalculateArmorScore === true ||
      resources.autoCalculateArmor === true;
    if (!isAutoArmor) return;
    if (resources.armorScore.max !== autoArmorScore) {
      const prevMax = resources.armorScore.max;
      const newMax = autoArmorScore;
      let newCurrent = Math.min(resources.armorScore.current, newMax);
      if (newMax > 0 && prevMax === 0) {
        newCurrent = newMax;
      }
      handlersRef.current.setResources({
        ...resources,
        armorScore: { current: newCurrent, max: newMax },
      });
    }
  }, [isHydrated, autoArmorScore, armorMax]);
}
