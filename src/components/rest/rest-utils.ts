/**
 * Utility functions for the rest system.
 * Per SRD: Short rest recovery is 1d4+Tier.
 * Per Chapter 3: GM gains Fear when party rests.
 */
import type {
  FearGainResult,
  RestMove,
  RestMoveResult,
  RestResult,
  RestType,
} from './types';

function rollD4(): number {
  return Math.floor(Math.random() * 4) + 1;
}

/**
 * Per Daggerheart Chapter 3:
 * - Short Rest: GM gains 1d4 Fear
 * - Long Rest: GM gains (number of PCs + 1d4) Fear
 */
export function calculateFearGain(
  restType: RestType,
  partySize: number = 0
): FearGainResult {
  const diceRoll = rollD4();

  if (restType === 'short') {
    return {
      diceRoll,
      partyBonus: 0,
      total: diceRoll,
      restType,
    };
  }

  return {
    diceRoll,
    partyBonus: partySize,
    total: partySize + diceRoll,
    restType,
  };
}

export function getFearGainSummary(fearGain: FearGainResult): string {
  if (fearGain.restType === 'short') {
    return `GM gains ${fearGain.total} Fear (1d4: ${fearGain.diceRoll})`;
  }
  return `GM gains ${fearGain.total} Fear (${fearGain.partyBonus} PCs + 1d4: ${fearGain.diceRoll})`;
}

export function rollRestRecovery(tier: number): {
  diceRoll: number;
  tierBonus: number;
  total: number;
} {
  const diceRoll = rollD4();
  return {
    diceRoll,
    tierBonus: tier,
    total: diceRoll + tier,
  };
}

export function executeRestMove(
  move: RestMove,
  tier: number,
  currentValue: number,
  target: string = 'Self',
  preparingWithParty: boolean = false,
  manualRecovery?: {
    diceRoll: number;
    tierBonus: number;
    total: number;
  }
): RestMoveResult {
  if (move.id === 'prepare') {
    const hopeGained = preparingWithParty ? 2 : 1;
    return {
      moveId: move.id,
      moveName: move.name,
      amount: hopeGained,
      isFullClear: false,
      target,
    };
  }

  if (move.id === 'work-on-project') {
    return {
      moveId: move.id,
      moveName: move.name,
      amount: 1, // Represents advancing the countdown
      isFullClear: false,
      target,
    };
  }

  if (move.isFullClear) {
    return {
      moveId: move.id,
      moveName: move.name,
      amount: currentValue, // Clear all marked (equals current marked amount)
      isFullClear: true,
      target,
    };
  }

  // 1d4+Tier recovery (short rest) — use tray roll when provided
  const { diceRoll, tierBonus, total } =
    manualRecovery ?? rollRestRecovery(tier);
  const actualRecovery = Math.min(total, currentValue);

  return {
    moveId: move.id,
    moveName: move.name,
    diceRoll,
    tierBonus,
    amount: actualRecovery,
    isFullClear: false,
    target,
  };
}

export function createRestResult(
  restType: RestType,
  moveResults: RestMoveResult[],
  fearGain?: FearGainResult
): RestResult {
  return {
    restType,
    moveResults,
    timestamp: new Date().toISOString(),
    fearGain,
  };
}

export function getRestMoveResultSummary(result: RestMoveResult): string {
  if (result.moveId === 'prepare') {
    return `Gained ${result.amount} Hope`;
  }

  if (result.moveId === 'work-on-project') {
    return 'Advanced project countdown';
  }

  if (result.isFullClear) {
    return `Cleared all (${result.amount})`;
  }

  const rollPart =
    result.diceRoll !== undefined && result.tierBonus !== undefined
      ? ` (${result.diceRoll} + ${result.tierBonus})`
      : '';

  return `Cleared ${result.amount}${rollPart}`;
}

export function formatRestResult(result: RestResult): string {
  const restTypeLabel =
    result.restType === 'short' ? 'Short Rest' : 'Long Rest';
  const moveSummaries = result.moveResults
    .map(r => `  - ${r.moveName}: ${getRestMoveResultSummary(r)}`)
    .join('\n');

  let output = `${restTypeLabel}\n${moveSummaries}`;

  if (result.fearGain) {
    output += `\n  - ${getFearGainSummary(result.fearGain)}`;
  }

  return output;
}
