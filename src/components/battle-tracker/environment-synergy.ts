/**
 * Environment synergy helpers — SRD Chapter 4 interactions between the
 * active environment, the Fear pool, and the adversaries on the field.
 */
import type { Environment } from '@/lib/schemas/environments';

/** SRD (Ch. 3): the GM can hold up to 12 Fear. */
export const BASE_MAX_FEAR = 12;

const FEAR_CAP_PATTERN = /hold up to (\d+) fear/i;

/**
 * Some environments raise the Fear cap while in play (SRD: Divine
 * Usurpation's "Final Preparations" lets the GM hold up to 15 Fear).
 * Returns the highest such override, or null when the base cap applies.
 */
export function getEnvironmentMaxFearOverride(
  environment: Environment | null | undefined
): number | null {
  if (!environment) return null;
  let override: number | null = null;
  for (const feature of environment.features) {
    const text = typeof feature === 'string' ? feature : feature.description;
    const match = FEAR_CAP_PATTERN.exec(text);
    if (match) {
      const cap = Number(match[1]);
      if (!Number.isNaN(cap)) override = Math.max(override ?? 0, cap);
    }
  }
  return override;
}

/**
 * Ambushed-style "Special" Difficulty (SRD: Relative Strength — the
 * environment's Difficulty equals the highest Difficulty adversary in play).
 * Returns the computed value, or null when the rule doesn't apply.
 */
export function getRelativeStrengthDifficulty(
  environment: Environment,
  adversaryDifficulties: number[]
): number | null {
  if (typeof environment.difficulty === 'number') return null;
  if (!/relative strength/i.test(environment.difficulty)) return null;
  if (adversaryDifficulties.length === 0) return null;
  return Math.max(...adversaryDifficulties);
}

function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Does one potentialAdversaries entry refer to a real adversary name?
 * Handles group entries in both SRD styles:
 * - "Jagged Knife Bandits (Hexer, Kneebreaker)" — dataset names those
 *   "Jagged Knife Hexer" etc., so match on the leading two words.
 * - "Beasts (Bear, Glass Snake)" — inner names are real adversary names,
 *   so also match any inner name exactly.
 */
export function potentialEntryMatches(
  entry: string,
  adversaryNames: string[]
): boolean {
  const groupMatch = /\(([^)]*)\)/.exec(entry);
  const isGroup = groupMatch !== null;
  const base = normalizeName(entry.replace(/\(.*\)/, ''));
  const words = base.split(' ');
  const prefix =
    isGroup && words.length > 2 ? words.slice(0, 2).join(' ') : base;
  const innerNames = isGroup ? groupMatch[1].split(',').map(normalizeName) : [];
  return adversaryNames.some(name => {
    const normalized = normalizeName(name);
    if (!isGroup) return normalized === base;
    return normalized.startsWith(prefix) || innerNames.includes(normalized);
  });
}

export interface PotentialAdversaryMatch {
  entry: string;
  inBattle: boolean;
}

/** Per-entry match list for display (which suggested foes are already out). */
export function matchPotentialAdversaries(
  environment: Environment,
  adversaryNames: string[]
): PotentialAdversaryMatch[] {
  return environment.potentialAdversaries.map(entry => ({
    entry,
    inBattle: potentialEntryMatches(entry, adversaryNames),
  }));
}
