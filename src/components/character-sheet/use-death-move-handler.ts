import { useCallback } from 'react';

import type { DeathMoveState } from '@/components/death-move';
import type { ResourcesState } from '@/components/resources';

interface DeathMoveHandlerParams {
  deathState: DeathMoveState;
  resources: ResourcesState;
  progressionLevel: number;
  setDeathState: (state: DeathMoveState) => void;
  setResources: (updater: (prev: ResourcesState) => ResourcesState) => void;
}

type DeathMoveType = 'blaze_of_glory' | 'avoid_death' | 'risk_it_all';
type DeathMoveResult = NonNullable<DeathMoveState['lastDeathMoveResult']>;

interface RollContext {
  hopeDie: number;
  fearDie: number;
  level: number;
  resources: ResourcesState;
}

const rollD12 = () => Math.floor(Math.random() * 12) + 1;

function buildAvoidDeathResult({
  hopeDie,
  level,
}: RollContext): DeathMoveResult {
  const gainedScar = hopeDie <= level;
  return {
    moveType: 'avoid_death',
    survived: true,
    gainedScar,
    hopeDieRoll: hopeDie,
    description: gainedScar
      ? `You avoid death but gain a scar (rolled ${hopeDie}, level ${level}).`
      : `You avoid death without a scar (rolled ${hopeDie}, level ${level}).`,
  };
}

function buildRiskItAllResult({
  hopeDie,
  fearDie,
  resources,
}: RollContext): DeathMoveResult {
  // Per SRD: Critical success occurs when both duality dice show matching results
  const isCritical = hopeDie === fearDie;
  const survived = isCritical || hopeDie > fearDie;
  return {
    moveType: 'risk_it_all',
    survived,
    gainedScar: false,
    hopeDieRoll: hopeDie,
    fearDieRoll: fearDie,
    // For critical success, clear all; for non-critical, allocation handled by UI
    hpCleared: isCritical ? resources.hp.max : undefined,
    stressCleared: isCritical ? resources.stress.max : undefined,
    clearingValue: survived && !isCritical ? hopeDie : undefined,
    needsAllocation: survived && !isCritical,
    description: isCritical
      ? `Critical Success! (${hopeDie}/${fearDie}) You clear all HP and Stress!`
      : survived
        ? `Hope wins! (${hopeDie}/${fearDie}) Divide ${hopeDie} between HP and Stress.`
        : `Fear wins... (${hopeDie}/${fearDie}) You cross through the veil of death.`,
  };
}

const RESULT_BUILDERS: Record<
  DeathMoveType,
  (ctx: RollContext) => DeathMoveResult
> = {
  blaze_of_glory: () => ({
    moveType: 'blaze_of_glory',
    survived: false,
    gainedScar: false,
    description:
      'You embrace death in a blaze of glory. Your final action critically succeeds.',
  }),
  avoid_death: buildAvoidDeathResult,
  risk_it_all: buildRiskItAllResult,
};

export function useDeathMoveHandler({
  deathState,
  resources,
  progressionLevel,
  setDeathState,
  setResources,
}: DeathMoveHandlerParams) {
  return useCallback(
    (moveType: DeathMoveType) => {
      const hopeDie = rollD12();
      const fearDie = rollD12();
      const result = RESULT_BUILDERS[moveType]({
        hopeDie,
        fearDie,
        level: progressionLevel,
        resources,
      });

      // Only auto-apply for critical success; non-critical needs allocation
      if (moveType === 'risk_it_all' && hopeDie === fearDie) {
        setResources(prev => ({
          ...prev,
          hp: { ...prev.hp, current: prev.hp.max },
          stress: { ...prev.stress, current: 0 },
        }));
      }

      setDeathState({
        ...deathState,
        isUnconscious: moveType === 'avoid_death',
        isDead: !result.survived,
        deathMovePending: false,
        lastDeathMoveResult: result,
      });
      return result;
    },
    [deathState, resources, progressionLevel, setDeathState, setResources]
  );
}
