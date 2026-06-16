import type { ResourcesState } from '@/components/resources';

import type { DeathMoveState } from './types';

/** Show inline death move UI while HP is 0 and a death move is pending. */
export function shouldShowDeathSubsection(
  hpCurrent: number,
  deathState: DeathMoveState
): boolean {
  if (hpCurrent > 0) return false;
  if (deathState.isDead || deathState.isUnconscious) return false;
  return deathState.deathMovePending;
}

export function applyDeathMoveClearing(
  resources: ResourcesState,
  hpAmount: number,
  stressAmount: number
): ResourcesState {
  return {
    ...resources,
    hp: {
      ...resources.hp,
      current: Math.min(resources.hp.max, hpAmount),
    },
    stress: {
      ...resources.stress,
      current: Math.max(0, resources.stress.current - stressAmount),
    },
  };
}

/** HP hit 0 — start a fresh death-move incident (allows re-trigger after healing). */
export function markDeathMovePending(
  deathState: DeathMoveState
): DeathMoveState {
  return {
    ...deathState,
    deathMovePending: true,
    isUnconscious: false,
    isDead: false,
    lastDeathMoveResult: undefined,
    deathMoveGeneration: (deathState.deathMoveGeneration ?? 0) + 1,
  };
}

/** HP recovered above 0 — clear prior death-move incident so the next 0 HP can trigger again. */
export function syncDeathStateOnHpRecover(
  deathState: DeathMoveState
): DeathMoveState {
  return {
    ...deathState,
    deathMovePending: false,
    isUnconscious: false,
    isDead: false,
    lastDeathMoveResult: undefined,
  };
}

/** Returns updated death state when HP crosses 0, otherwise null. */
export function syncDeathStateForHpChange(
  prevHp: number,
  nextHp: number,
  deathState: DeathMoveState
): DeathMoveState | null {
  if (nextHp <= 0 && prevHp > 0) {
    return markDeathMovePending(deathState);
  }
  if (prevHp <= 0 && nextHp > 0) {
    return syncDeathStateOnHpRecover(deathState);
  }
  return null;
}

/** Back out of death move UI without resolving (vitals stay at 0 HP). */
export function dismissDeathMoveSubsection(
  deathState: DeathMoveState
): DeathMoveState {
  return {
    ...deathState,
    deathMovePending: false,
  };
}
