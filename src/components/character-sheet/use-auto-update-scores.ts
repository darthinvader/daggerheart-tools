import { useEffect } from 'react';

import type { TabProps } from '@/components/demo/demo-types';
import { useLatestRef } from '@/hooks/use-latest-ref';

export interface AutoUpdateScoresConfig {
  isHydrated?: boolean;
  autoEvasion: number;
  autoThresholdsMajor: number;
  autoThresholdsSevere: number;
  state: TabProps['state'];
  handlers: TabProps['handlers'];
}

/** Sync evasion and thresholds when auto-calculate is enabled and equipment changes. */
export function useAutoUpdateScores({
  isHydrated = true,
  autoEvasion,
  autoThresholdsMajor,
  autoThresholdsSevere,
  state,
  handlers,
}: AutoUpdateScoresConfig) {
  const stateRef = useLatestRef(state);
  const handlersRef = useLatestRef(handlers);

  const evasion = state.coreScores.evasion;
  const thresholdMajor = state.thresholds.values.major;
  const thresholdSevere = state.thresholds.values.severe;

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
}
