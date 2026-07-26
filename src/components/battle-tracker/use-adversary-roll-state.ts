/**
 * Adversary attack/damage roll state for roster cards.
 *
 * Owns the animated roll intervals, ref-synced roll params (to avoid stale
 * closures inside setInterval), and persisted-roll restoration. Extracted
 * from roster-cards.tsx so the card shell only composes presentation.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  getEffectiveAdversaryAttack,
  getEffectiveAdversaryFeatures,
  getEffectiveAdversaryThresholds,
} from './adversary-effective-values';
import {
  type AttackRollResult,
  buildAttackRollResult,
  buildDamageRollResult,
  type DamageRollResult,
  type DiceExpression,
  initAttackRoll,
  initDamageRoll,
  parseDamage,
  parseDiceExpression,
  resolveAttackMod,
} from './roster-cards-dice';
import type { AdversaryTracker, RollHistoryEntry } from './types';

export interface AdversaryRollState {
  attackMod: number;
  isRolling: boolean;
  isDamageRolling: boolean;
  attackRoll: AttackRollResult | null;
  damageRoll: DamageRollResult | null;
  rollAttackAction: () => void;
  rollDamageAction: () => void;
}

/** Memoized effective attack/thresholds/features + override flags for one adversary. */
export function useEffectiveAdversaryValues(adversary: AdversaryTracker) {
  return useMemo(() => {
    const source = adversary.source;
    const attack = getEffectiveAdversaryAttack(adversary);
    const thresholds = getEffectiveAdversaryThresholds(adversary);
    const features = getEffectiveAdversaryFeatures(adversary);
    return {
      difficulty: adversary.difficultyOverride ?? source.difficulty,
      hasDifficultyOverride: !!adversary.difficultyOverride,
      attack,
      hasAttackOverride: !!adversary.attackOverride,
      thresholds,
      hasThresholdsOverride: !!adversary.thresholdsOverride,
      features,
      hasFeaturesOverride: !!adversary.featuresOverride,
    };
  }, [adversary]);
}

export function useAdversaryRollState({
  adversary,
  effectiveAttack,
  sourceAttackModifier,
  onChange,
  entityName,
  currentRound,
  onRecordRoll,
}: {
  adversary: AdversaryTracker;
  effectiveAttack: AdversaryTracker['source']['attack'];
  sourceAttackModifier: AdversaryTracker['source']['attack']['modifier'];
  onChange: (id: string, fn: (a: AdversaryTracker) => AdversaryTracker) => void;
  entityName?: string;
  currentRound?: number;
  onRecordRoll?: (entry: Omit<RollHistoryEntry, 'id'>) => void;
}): AdversaryRollState {
  const attackModStr = String(effectiveAttack.modifier);
  const attackModDice: DiceExpression | null = parseDiceExpression(
    effectiveAttack.modifier
  );
  const attackMod = resolveAttackMod(effectiveAttack.modifier, attackModDice);

  const {
    count: diceCount,
    sides: diceSides,
    bonus: damageBonus,
  } = parseDamage(effectiveAttack.damage);
  const diceFormula = effectiveAttack.damage;

  const { isRolling, attackRoll, rollAttackAction } = useAttackRollAction({
    adversary,
    sourceAttackModifier,
    attackModDice,
    attackMod,
    attackModStr,
    onChange,
    entityName,
    currentRound,
    onRecordRoll,
  });

  const { isDamageRolling, damageRoll, rollDamageAction } = useDamageRollAction(
    {
      adversary,
      diceCount,
      diceSides,
      damageBonus,
      diceFormula,
      onChange,
      entityName,
      currentRound,
      onRecordRoll,
    }
  );

  return {
    attackMod,
    isRolling,
    isDamageRolling,
    attackRoll,
    damageRoll,
    rollAttackAction,
    rollDamageAction,
  };
}

/** Ref that mirrors a value on every render — avoids stale closures in setInterval. */
function useSyncedRef<T>(value: T) {
  const ref = useRef(value);
  useEffect(() => {
    ref.current = value;
  });
  return ref;
}

interface AnimatedRollOptions<T> {
  intervalRef: { current: ReturnType<typeof setInterval> | null };
  isMountedRef: { current: boolean };
  setIsRolling: (rolling: boolean) => void;
  setRoll: (roll: T | null) => void;
  buildResult: () => T;
  onComplete: (result: T) => void;
}

/** Animates a roll by rebuilding the result 6 times at 60ms, then commits. */
function startAnimatedRoll<T>({
  intervalRef,
  isMountedRef,
  setIsRolling,
  setRoll,
  buildResult,
  onComplete,
}: AnimatedRollOptions<T>): void {
  if (intervalRef.current) clearInterval(intervalRef.current);

  setIsRolling(true);
  setRoll(null);

  let count = 0;
  intervalRef.current = setInterval(() => {
    if (!isMountedRef.current) {
      clearInterval(intervalRef.current!);
      intervalRef.current = null;
      return;
    }
    setRoll(buildResult());
    count++;
    if (count >= 6) {
      clearInterval(intervalRef.current!);
      intervalRef.current = null;
      const result = buildResult();
      setRoll(result);
      setIsRolling(false);
      onComplete(result);
    }
  }, 60);
}

interface RollActionContext {
  adversary: AdversaryTracker;
  onChange: (id: string, fn: (a: AdversaryTracker) => AdversaryTracker) => void;
  entityName?: string;
  currentRound?: number;
  onRecordRoll?: (entry: Omit<RollHistoryEntry, 'id'>) => void;
}

function useAttackRollAction({
  adversary,
  sourceAttackModifier,
  attackModDice,
  attackMod,
  attackModStr,
  onChange,
  entityName,
  currentRound,
  onRecordRoll,
}: RollActionContext & {
  sourceAttackModifier: AdversaryTracker['source']['attack']['modifier'];
  attackModDice: DiceExpression | null;
  attackMod: number;
  attackModStr: string;
}) {
  const [isRolling, setIsRolling] = useState(false);
  const [attackRoll, setAttackRoll] = useState<AttackRollResult | null>(
    initAttackRoll(adversary, sourceAttackModifier)
  );

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isMountedRef = useRef(true);

  // Refs for roll parameters to prevent stale closures in setInterval
  const attackModDiceRef = useSyncedRef(attackModDice);
  const attackModRef = useSyncedRef(attackMod);
  const attackModStrRef = useSyncedRef(attackModStr);

  // Cleanup interval on unmount
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const rollAttackAction = useCallback(() => {
    startAnimatedRoll<AttackRollResult>({
      intervalRef,
      isMountedRef,
      setIsRolling,
      setRoll: setAttackRoll,
      buildResult: () =>
        buildAttackRollResult(
          attackModDiceRef.current,
          attackModRef.current,
          attackModStrRef.current
        ),
      onComplete: result => {
        onChange(adversary.id, a => ({
          ...a,
          lastAttackRoll: { ...result, timestamp: Date.now() },
        }));
        onRecordRoll?.({
          type: 'attack',
          entityId: adversary.id,
          entityName: entityName ?? adversary.source.name,
          entityKind: 'adversary',
          roll: result.roll,
          total: result.total,
          dice: 'd20',
          modifier: attackModStrRef.current,
          isCritical: result.roll === 20,
          isFumble: result.roll === 1,
          timestamp: Date.now(),
          round: currentRound,
        });
      },
    });
  }, [
    adversary.id,
    adversary.source.name,
    currentRound,
    entityName,
    onChange,
    onRecordRoll,
    attackModDiceRef,
    attackModRef,
    attackModStrRef,
  ]);

  return { isRolling, attackRoll, rollAttackAction };
}

function useDamageRollAction({
  adversary,
  diceCount,
  diceSides,
  damageBonus,
  diceFormula,
  onChange,
  entityName,
  currentRound,
  onRecordRoll,
}: RollActionContext & {
  diceCount: number;
  diceSides: number;
  damageBonus: number;
  diceFormula: string;
}) {
  const [isDamageRolling, setIsDamageRolling] = useState(false);
  const [damageRoll, setDamageRoll] = useState<DamageRollResult | null>(
    initDamageRoll(adversary)
  );

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isMountedRef = useRef(true);

  // Refs for roll parameters to prevent stale closures in setInterval
  const diceCountRef = useSyncedRef(diceCount);
  const diceSidesRef = useSyncedRef(diceSides);
  const damageBonusRef = useSyncedRef(damageBonus);
  const diceFormulaRef = useSyncedRef(diceFormula);

  // Cleanup interval on unmount
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const rollDamageAction = useCallback(() => {
    startAnimatedRoll<DamageRollResult>({
      intervalRef,
      isMountedRef,
      setIsRolling: setIsDamageRolling,
      setRoll: setDamageRoll,
      buildResult: () =>
        buildDamageRollResult(
          diceCountRef.current,
          diceSidesRef.current,
          damageBonusRef.current,
          diceFormulaRef.current
        ),
      onComplete: finalResult => {
        onChange(adversary.id, a => ({
          ...a,
          lastDamageRoll: {
            dice: finalResult.dice,
            rolls: finalResult.rolls,
            total: finalResult.total,
            timestamp: Date.now(),
          },
        }));
        onRecordRoll?.({
          type: 'damage',
          entityId: adversary.id,
          entityName: entityName ?? adversary.source.name,
          entityKind: 'adversary',
          roll: finalResult.rolls[0] ?? finalResult.total,
          total: finalResult.total,
          dice: finalResult.dice,
          rolls: finalResult.rolls,
          timestamp: Date.now(),
          round: currentRound,
        });
      },
    });
  }, [
    adversary.id,
    adversary.source.name,
    currentRound,
    entityName,
    onChange,
    onRecordRoll,
    diceCountRef,
    diceSidesRef,
    damageBonusRef,
    diceFormulaRef,
  ]);

  return { isDamageRolling, damageRoll, rollDamageAction };
}
