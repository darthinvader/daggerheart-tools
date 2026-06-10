import type { EditSurface } from './section-mode';

export type RuleDeviationSeverity = 'info' | 'warning';

const STARTING_TRAIT_COUNTS = { 2: 1, 1: 2, 0: 2, [-1]: 1 } as const;

function matchesStartingTraitArray(
  traits: Iterable<{ value: number }>
): boolean {
  const values = [...traits].map(trait => trait.value);
  const counts = {
    2: values.filter(v => v === 2).length,
    1: values.filter(v => v === 1).length,
    0: values.filter(v => v === 0).length,
    [-1]: values.filter(v => v === -1).length,
  };
  return (
    counts[2] === STARTING_TRAIT_COUNTS[2] &&
    counts[1] === STARTING_TRAIT_COUNTS[1] &&
    counts[0] === STARTING_TRAIT_COUNTS[0] &&
    counts[-1] === STARTING_TRAIT_COUNTS[-1]
  );
}

/** Level 1 characters whose trait scores don't match the SRD starting array. */
export function detectNonStandardTraitDistribution(
  traits: Iterable<{ value: number }>,
  level: number
): RuleDeviation[] {
  if (level > 1 || matchesStartingTraitArray(traits)) return [];
  return [
    {
      id: 'non-standard-trait-distribution',
      message:
        'SRD starting traits use +2, +1, +1, 0, 0, −1 across the six traits. Your spread differs — allowed for homebrew.',
      severity: 'info',
    },
  ];
}

/** Non-blocking SRD advisory — shown inline until dismissed or violation set changes. */
export interface RuleDeviation {
  id: string;
  message: string;
  severity: RuleDeviationSeverity;
}

export function detectMaxVitalEditInCombat(
  surface: EditSurface,
  editingMax: boolean
): RuleDeviation[] {
  if (!editingMax || surface !== 'combat') return [];
  return [
    {
      id: 'max-vital-in-combat',
      message:
        'Maximum HP, stress, hope, and armor are normally edited in the Stats build section between sessions.',
      severity: 'warning',
    },
  ];
}

export function detectTraitScoreEditInCombat(
  surface: EditSurface
): RuleDeviation[] {
  if (surface !== 'combat') return [];
  return [
    {
      id: 'trait-score-in-combat',
      message:
        'Trait scores are normally edited in the Stats build section. At the table, mark traits and roll duality dice only.',
      severity: 'warning',
    },
  ];
}

export function detectRecallStressNotApplied(
  recallCost: number,
  stressApplied: boolean
): RuleDeviation[] {
  if (recallCost <= 0 || stressApplied) return [];
  return [
    {
      id: 'recall-stress-skipped',
      message: `Recalling this card from the vault normally costs ${recallCost} Stress.`,
      severity: 'warning',
    },
  ];
}

export function detectExtraShortRest(
  shortRestsTaken: number,
  srdLimit = 3
): RuleDeviation[] {
  if (shortRestsTaken <= srdLimit) return [];
  return [
    {
      id: 'extra-short-rest',
      message: `SRD allows ${srdLimit} short rests per rest cycle; you have taken ${shortRestsTaken}.`,
      severity: 'info',
    },
  ];
}

export function detectActiveLoadoutOverCap(
  activeCount: number,
  maxActive: number
): RuleDeviation[] {
  if (activeCount <= maxActive) return [];
  return [
    {
      id: 'loadout-over-cap',
      message: `Active loadout has ${activeCount} cards; SRD tier cap is ${maxActive}.`,
      severity: 'warning',
    },
  ];
}

/** Stable key for dismissal persistence — recomputed when violation ids change. */
export function ruleDeviationSetKey(deviations: RuleDeviation[]): string {
  return deviations
    .map(d => d.id)
    .sort()
    .join('|');
}
