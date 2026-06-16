import { describe, expect, it } from 'vitest';

import {
  markDeathMovePending,
  shouldShowDeathSubsection,
  syncDeathStateForHpChange,
  syncDeathStateOnHpRecover,
} from '@/components/death-move/death-move-utils';
import type { DeathMoveState } from '@/components/death-move/types';

const baseDeathState: DeathMoveState = {
  deathMovePending: false,
  isDead: false,
  isUnconscious: false,
};

describe('syncDeathStateForHpChange', () => {
  it('starts a fresh death move when HP crosses to 0', () => {
    const next = syncDeathStateForHpChange(3, 0, baseDeathState);
    expect(next).toEqual({
      ...baseDeathState,
      deathMovePending: true,
      deathMoveGeneration: 1,
    });
  });

  it('clears prior death incident when HP recovers above 0', () => {
    const resolved: DeathMoveState = {
      ...baseDeathState,
      isUnconscious: true,
      deathMovePending: false,
      deathMoveGeneration: 2,
    };
    const next = syncDeathStateForHpChange(0, 2, resolved);
    expect(next).toEqual({
      ...baseDeathState,
      deathMovePending: false,
      deathMoveGeneration: 2,
    });
  });

  it('re-triggers after heal and second drop to 0', () => {
    const afterDismiss = syncDeathStateOnHpRecover(
      markDeathMovePending(baseDeathState)
    );
    const revived = syncDeathStateForHpChange(0, 4, afterDismiss);
    expect(revived?.deathMovePending).toBe(false);

    const secondIncident = syncDeathStateForHpChange(4, 0, revived!);
    expect(secondIncident?.deathMovePending).toBe(true);
    expect(secondIncident?.deathMoveGeneration).toBe(2);
  });

  it('ignores HP changes that stay on the same side of 0', () => {
    expect(syncDeathStateForHpChange(0, 0, baseDeathState)).toBeNull();
    expect(syncDeathStateForHpChange(2, 1, baseDeathState)).toBeNull();
  });
});

describe('shouldShowDeathSubsection', () => {
  it('shows while pending at 0 HP', () => {
    expect(
      shouldShowDeathSubsection(0, markDeathMovePending(baseDeathState))
    ).toBe(true);
  });

  it('hides after unconscious or dead resolution', () => {
    expect(
      shouldShowDeathSubsection(0, {
        ...baseDeathState,
        deathMovePending: false,
        isUnconscious: true,
      })
    ).toBe(false);
  });
});
