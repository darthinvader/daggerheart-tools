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

  const [isRolling, setIsRolling] = useState(false);
  const [attackRoll, setAttackRoll] = useState<AttackRollResult | null>(
    initAttackRoll(adversary, sourceAttackModifier)
  );

  const [isDamageRolling, setIsDamageRolling] = useState(false);
  const [damageRoll, setDamageRoll] = useState<DamageRollResult | null>(
    initDamageRoll(adversary)
  );

  // Refs to store interval IDs for cleanup
  const attackIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const damageIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isMountedRef = useRef(true);

  // Refs for roll parameters to prevent stale closures in setInterval
  const diceCountRef = useRef(diceCount);
  const diceSidesRef = useRef(diceSides);
  const damageBonusRef = useRef(damageBonus);
  const diceFormulaRef = useRef(diceFormula);
  const attackModDiceRef = useRef(attackModDice);
  const attackModRef = useRef(attackMod);
  const attackModStrRef = useRef(attackModStr);

  // Keep refs in sync on every render (intentional, no deps needed)
  useEffect(() => {
    diceCountRef.current = diceCount;
    diceSidesRef.current = diceSides;
    damageBonusRef.current = damageBonus;
    diceFormulaRef.current = diceFormula;
    attackModDiceRef.current = attackModDice;
    attackModRef.current = attackMod;
    attackModStrRef.current = attackModStr;
  });

  // Cleanup intervals on unmount
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (attackIntervalRef.current) clearInterval(attackIntervalRef.current);
      if (damageIntervalRef.current) clearInterval(damageIntervalRef.current);
    };
  }, []);

  const rollDamageAction = useCallback(() => {
    if (damageIntervalRef.current) clearInterval(damageIntervalRef.current);

    setIsDamageRolling(true);
    setDamageRoll(null);

    let count = 0;
    damageIntervalRef.current = setInterval(() => {
      if (!isMountedRef.current) {
        clearInterval(damageIntervalRef.current!);
        damageIntervalRef.current = null;
        return;
      }
      setDamageRoll(
        buildDamageRollResult(
          diceCountRef.current,
          diceSidesRef.current,
          damageBonusRef.current,
          diceFormulaRef.current
        )
      );
      count++;
      if (count >= 6) {
        clearInterval(damageIntervalRef.current!);
        damageIntervalRef.current = null;
        const finalResult = buildDamageRollResult(
          diceCountRef.current,
          diceSidesRef.current,
          damageBonusRef.current,
          diceFormulaRef.current
        );
        setDamageRoll(finalResult);
        setIsDamageRolling(false);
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
      }
    }, 60);
  }, [
    adversary.id,
    adversary.source.name,
    currentRound,
    entityName,
    onChange,
    onRecordRoll,
  ]);

  const rollAttackAction = useCallback(() => {
    if (attackIntervalRef.current) clearInterval(attackIntervalRef.current);

    setIsRolling(true);
    setAttackRoll(null);

    let count = 0;
    attackIntervalRef.current = setInterval(() => {
      if (!isMountedRef.current) {
        clearInterval(attackIntervalRef.current!);
        attackIntervalRef.current = null;
        return;
      }
      setAttackRoll(
        buildAttackRollResult(
          attackModDiceRef.current,
          attackModRef.current,
          attackModStrRef.current
        )
      );
      count++;
      if (count >= 6) {
        clearInterval(attackIntervalRef.current!);
        attackIntervalRef.current = null;
        const result = buildAttackRollResult(
          attackModDiceRef.current,
          attackModRef.current,
          attackModStrRef.current
        );
        setAttackRoll(result);
        setIsRolling(false);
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
      }
    }, 60);
  }, [
    adversary.id,
    adversary.source.name,
    currentRound,
    entityName,
    onChange,
    onRecordRoll,
  ]);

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
