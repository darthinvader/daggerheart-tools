/**
 * Difficulty Setting Quick Reference
 * Per Chapter 3 of Daggerheart Rulebook (pages 157-159)
 *
 * Difficulty ranges from 5 (Very Easy) to 30 (Nearly Impossible).
 * Numbers between can be used for finer granularity. Values outside
 * this range are possible to fit exceptional story circumstances.
 *
 * Key guidance from the SRD:
 * - Difficulty doesn't need to be a multiple of 5
 * - You can choose to keep Difficulty secret or tell the player up front
 * - Consider degrees of success/failure based on relative roll results
 * - For adversary action rolls, use their Difficulty from the stat block
 * - Add relevant Experience to adversary's Difficulty for non-attack rolls
 */

// ---------------------------------------------------------------------------
// Difficulty Levels
// ---------------------------------------------------------------------------

export interface DifficultyLevel {
  /** Numeric target value */
  value: number;
  /** Short name for the difficulty tier */
  name: string;
  /** Description of when to use this difficulty */
  description: string;
  /** Example actions at this difficulty level */
  examples: string[];
  /** Color class for UI theming */
  colorClass: string;
}

/**
 * The core difficulty levels from 5 to 30 as defined in the SRD.
 * Use these as quick benchmarks when setting roll Difficulties.
 */
export const DIFFICULTY_LEVELS: DifficultyLevel[] = [
  {
    value: 5,
    name: 'Very Easy',
    description: 'Almost automatic success for any adventurer',
    examples: [
      'Lift a chair (Strength)',
      'Trick a trusting acquaintance (Presence)',
      'Hear a loud noise twenty paces away (Instinct)',
      'Sprint within Close range across an open field with an enemy present (Agility)',
      'Ride a horse through easy terrain (Finesse)',
      'Recall uncommon facts about your community (Knowledge)',
    ],
    colorClass: 'text-emerald-600 dark:text-emerald-400',
  },
  {
    value: 10,
    name: 'Easy',
    description: 'Most characters succeed without much trouble',
    examples: [
      'Lift a table or small chest (Strength)',
      'Win the trust of a friendly stranger (Presence)',
      'Hear a speaking voice fifty paces away (Instinct)',
      'Sprint within Far range across an open field with an enemy present (Agility)',
      'Drive an ox-pulled cart (Finesse)',
      'Recall uncommon facts about a neighboring community (Knowledge)',
    ],
    colorClass: 'text-green-600 dark:text-green-400',
  },
  {
    value: 15,
    name: 'Average',
    description: 'Fair challenge requiring some skill or luck',
    examples: [
      'Break through a wooden door (Strength)',
      "Talk your way into a noble's party (Presence)",
      'Hear someone walking in the woods fifty paces away (Instinct)',
      'Sprint within Close range across rough terrain (Agility)',
      'Disable a standard trap (Finesse)',
      'Break an average cipher in a coded message (Knowledge)',
    ],
    colorClass: 'text-sky-600 dark:text-sky-400',
  },
  {
    value: 20,
    name: 'Hard',
    description: 'Skilled characters or good rolls needed',
    examples: [
      'Break through a stone wall (Strength)',
      "Talk your way into an enemy's party (Presence)",
      'Detect a nearby assassin (Instinct)',
      'Sprint through an active battle of multiple enemies (Agility)',
      'Disable a complicated trap (Finesse)',
      'Identify a weakness in a complicated battle plan (Knowledge)',
    ],
    colorClass: 'text-amber-600 dark:text-amber-400',
  },
  {
    value: 25,
    name: 'Very Hard',
    description: 'Exceptional effort or specialization required',
    examples: [
      'Lift a horse, an ox, or a large monster (Strength)',
      'Turn an enemy against their ruler (Presence)',
      "Identify a spymaster's plot (Instinct)",
      'Sprint through a pitched battle in rough terrain (Agility)',
      'Open a door secured by elaborate locks (Finesse)',
      'Predict the downfall of a nation (Knowledge)',
    ],
    colorClass: 'text-orange-600 dark:text-orange-400',
  },
  {
    value: 30,
    name: 'Nearly Impossible',
    description: 'Heroic feat; only the most capable can attempt',
    examples: [
      "Break a god's grip (Strength)",
      'Trick a god (Presence)',
      "Sense a shred of doubt within a god's pronouncement (Instinct)",
      'Sprint across the heads of your enemies in a pitched battle (Agility)',
      'Disable an incredibly sensitive and deadly trap (Finesse)',
      "Identify the weakness in a divine champion's form (Knowledge)",
    ],
    colorClass: 'text-red-600 dark:text-red-400',
  },
];
