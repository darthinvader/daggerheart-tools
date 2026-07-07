/**
 * Types for the SRD-compliant rest system.
 * Per SRD: Each PC can make up to 2 downtime moves during a rest.
 * Short rest: 1d4+Tier recovery moves
 * Long rest: Full recovery moves
 */

export type RestType = 'short' | 'long';

type RestMoveCategory = 'healing' | 'stress' | 'armor' | 'hope' | 'project';

export interface RestMove {
  id: string;
  name: string;
  description: string;
  category: RestMoveCategory;
  shortRest: boolean;
  longRest: boolean;
  /** Full clear (long rest) vs dice roll (short rest) */
  isFullClear: boolean;
  canTargetAlly: boolean;
}

/**
 * Fear gain result from rest.
 * Per Daggerheart Chapter 3:
 * - Short Rest: GM gains 1d4 Fear
 * - Long Rest: GM gains (number of PCs + 1d4) Fear
 */
export interface FearGainResult {
  diceRoll: number;
  /** Only applies on long rest */
  partyBonus: number;
  total: number;
  restType: RestType;
}

export interface RestMoveResult {
  moveId: string;
  moveName: string;
  /** Short rest: 1d4 */
  diceRoll?: number;
  tierBonus?: number;
  amount: number;
  isFullClear: boolean;
  target: string;
}

export interface RestMoveSelection {
  move1: RestMove | null;
  move2: RestMove | null;
  /** Only for ally-targetable moves */
  target1: string;
  target2: string;
}

export interface RestResult {
  restType: RestType;
  moveResults: RestMoveResult[];
  timestamp: string;
  /**
   * Fear gained by GM from this rest.
   * Per Chapter 3: Short Rest = 1d4, Long Rest = PCs + 1d4
   */
  fearGain?: FearGainResult;
}

interface RestRecoveryRoll {
  diceRoll: number;
  tierBonus: number;
  total: number;
}

export type RestManualRolls = {
  move1?: RestRecoveryRoll;
  move2?: RestRecoveryRoll;
  fear?: { diceRoll: number; total: number; partyBonus: number };
};

export interface RestState {
  lastShortRest: string | null;
  lastLongRest: string | null;
  /** Resets on long rest */
  shortRestsToday: number;
  /** Resets on new session */
  tagTeamUsedThisSession?: boolean;
}
