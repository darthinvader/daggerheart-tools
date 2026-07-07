/**
 * Pure dice parsing & rolling helpers for roster cards.
 *
 * Extracted from roster-cards.tsx so the orchestration shell stays small
 * and these stateless helpers are independently testable / searchable.
 */
import { normalizeMinusSigns } from '@/lib/utils';

import type { AdversaryTracker } from './types';

export interface DiceExpression {
  count: number;
  sides: number;
  bonus: number;
}

export interface AttackRollResult {
  roll: number;
  total: number;
  modStr: string;
}

export interface DamageRollResult {
  dice: string;
  rolls: number[];
  bonus: number;
  total: number;
}

/** Parse dice expression (e.g., "2d6+3" or "1d8" or "+2d4") */
export function parseDiceExpression(
  expr: string | number
): DiceExpression | null {
  if (typeof expr === 'number') return null;
  const match = String(expr).match(/([+-]?)(\d+)d(\d+)([+-]\d+)?/i);
  if (!match) return null;
  const sign = match[1] === '-' ? -1 : 1;
  return {
    count: sign * (parseInt(match[2]) || 1),
    sides: parseInt(match[3]) || 6,
    bonus: parseInt(match[4]) || 0,
  };
}

/** Parse damage dice (e.g., "2d6+3" or "1d8" or "3d6-1") */
export function parseDamage(damageStr: string): DiceExpression {
  const match = damageStr.match(/(\d+)d(\d+)([+-]\d+)?/i);
  if (!match) return { count: 1, sides: 6, bonus: 0 };
  return {
    count: parseInt(match[1]) || 1,
    sides: parseInt(match[2]) || 6,
    bonus: parseInt(match[3]) || 0,
  };
}

/** Roll multiple dice of given sides */
function rollDice(count: number, sides: number): number[] {
  return Array.from(
    { length: count },
    () => Math.floor(Math.random() * sides) + 1
  );
}

/** Resolve a flat numeric attack modifier from a potentially complex expression */
export function resolveAttackMod(
  modifier: string | number,
  modDice: DiceExpression | null
): number {
  if (modDice) return 0;
  if (typeof modifier === 'number') return modifier;
  return (
    parseInt(
      normalizeMinusSigns(String(modifier).replace(/[^\u2212\-\d]/g, ''))
    ) || 0
  );
}

/** Roll modifier dice (or format flat modifier) and return value + display string */
function computeModDiceRoll(
  modDice: DiceExpression | null,
  attackMod: number,
  attackModStr: string
): { value: number; str: string } {
  if (!modDice) {
    return {
      value: attackMod,
      str: `${attackMod >= 0 ? '+' : ''}${attackMod}`,
    };
  }
  const absCount = Math.abs(modDice.count);
  const sign = modDice.count < 0 ? -1 : 1;
  const rolls = rollDice(absCount, modDice.sides);
  const rollTotal = sign * rolls.reduce((a, b) => a + b, 0) + modDice.bonus;
  return {
    value: rollTotal,
    str: `${attackModStr} → ${rollTotal >= 0 ? '+' : ''}${rollTotal}`,
  };
}

/** Build a single damage roll result */
export function buildDamageRollResult(
  diceCount: number,
  diceSides: number,
  damageBonus: number,
  diceFormula: string
): DamageRollResult {
  const rolls = rollDice(diceCount, diceSides);
  const total = rolls.reduce((a, b) => a + b, 0) + damageBonus;
  return { dice: diceFormula, rolls, bonus: damageBonus, total };
}

/** Build a single attack roll result (d20 + modifier) */
export function buildAttackRollResult(
  modDice: DiceExpression | null,
  attackMod: number,
  attackModStr: string
): AttackRollResult {
  const roll = Math.floor(Math.random() * 20) + 1;
  const mod = computeModDiceRoll(modDice, attackMod, attackModStr);
  return { roll, total: roll + mod.value, modStr: mod.str };
}

/** Restore a persisted attack roll as initial state */
export function initAttackRoll(
  adversary: AdversaryTracker,
  sourceAttackModifier: AdversaryTracker['source']['attack']['modifier']
): AttackRollResult | null {
  if (!adversary.lastAttackRoll) return null;
  return {
    roll: adversary.lastAttackRoll.roll,
    total: adversary.lastAttackRoll.total,
    modStr: String(adversary.attackOverride?.modifier ?? sourceAttackModifier),
  };
}

/** Restore a persisted damage roll as initial state */
export function initDamageRoll(
  adversary: AdversaryTracker
): DamageRollResult | null {
  if (!adversary.lastDamageRoll) return null;
  return {
    dice: adversary.lastDamageRoll.dice,
    rolls: adversary.lastDamageRoll.rolls,
    bonus: 0,
    total: adversary.lastDamageRoll.total,
  };
}
