// =============================================================================
// Singleton Lookups — extracted from duplicated patterns across 4+ components
// Eliminates per-component recreation of the same lookup maps
// =============================================================================

/** Difficulty table — canonical difficulty threshold map */
export const DIFFICULTY_MAP: Record<number, string> = {
  5: 'Trivial',
  8: 'Easy',
  10: 'Standard',
  12: 'Challenging',
  15: 'Difficult',
  18: 'Hard',
  20: 'Very Hard',
  25: 'Extreme',
  30: 'Nearly Impossible',
};

export function getDifficultyLabel(difficulty: number): string {
  return DIFFICULTY_MAP[difficulty] ?? `Custom (${difficulty})`;
}

/** Default segment count by countdown type */
export const COUNTDOWN_DEFAULT_SEGMENTS: Record<string, number> = {
  threat: 6,
  opportunity: 4,
  neutral: 6,
};

/** Outcome color mapping (shared by dice roller + countdown tracker) */
export const OUTCOME_COLORS: Record<string, string> = {
  critical_success: 'text-amber-500',
  success_with_hope: 'text-sky-500',
  success_with_fear: 'text-purple-500',
  failure_with_hope: 'text-amber-500',
  failure_with_fear: 'text-red-500',
};

/** Outcome label mapping */
export const OUTCOME_LABELS: Record<string, string> = {
  critical_success: 'Critical Success',
  success_with_hope: 'Success with Hope',
  success_with_fear: 'Success with Fear',
  failure_with_hope: 'Failure with Hope',
  failure_with_fear: 'Failure with Fear',
};

/** Default HP per class tier */
export const DEFAULT_HP_BY_TIER: Record<string, number> = {
  '1': 6,
  '2': 7,
  '3': 8,
  '4': 9,
};

/** Default evasion per class */
export const DEFAULT_EVASION: Record<string, number> = {
  Bard: 10,
  Druid: 10,
  Guardian: 9,
  Ranger: 11,
  Rogue: 12,
  Seraph: 10,
  Sorcerer: 9,
  Warrior: 10,
  Wizard: 8,
};
