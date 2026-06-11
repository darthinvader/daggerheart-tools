import type { RestCharacterResources } from './rest-character-resources';
import {
  calculateFearGain,
  createRestResult,
  executeRestMove,
} from './rest-utils';
import type { RestManualRolls } from './types';
import type {
  RestMove,
  RestMoveResult,
  RestMoveSelection,
  RestResult,
  RestType,
} from './types';

function getResourceForMove(
  move: RestMove,
  resources: RestCharacterResources
): { current: number; max: number } {
  switch (move.category) {
    case 'healing':
      return { current: resources.hpMarked, max: resources.hpMax };
    case 'stress':
      return {
        current: resources.stressCurrent,
        max: resources.stressMax,
      };
    case 'armor':
      return {
        current: resources.armorMarked,
        max: resources.armorTotal,
      };
    default:
      return { current: 0, max: 0 };
  }
}

export function buildRestMoveResults(
  selection: RestMoveSelection,
  resources: RestCharacterResources,
  tier: number,
  preparingWithParty: boolean,
  manualRolls?: RestManualRolls
): RestMoveResult[] {
  if (!selection.move1 || !selection.move2) return [];

  const moves = [selection.move1, selection.move2] as const;
  const targets = [selection.target1, selection.target2] as const;
  const rollKeys = ['move1', 'move2'] as const;

  return moves.map((move, index) => {
    const res = getResourceForMove(move, resources);
    const manual = manualRolls?.[rollKeys[index]];
    return executeRestMove(
      move,
      tier,
      move.id === 'prepare' ? 0 : res.current,
      targets[index],
      preparingWithParty,
      manual
    );
  });
}

export function buildRestResultFromSelection(options: {
  restType: RestType;
  selection: RestMoveSelection;
  resources: RestCharacterResources;
  tier: number;
  preparingWithParty: boolean;
  partySize?: number;
  showFearGain?: boolean;
  manualRolls?: RestManualRolls;
}): RestResult | null {
  const {
    restType,
    selection,
    resources,
    tier,
    preparingWithParty,
    partySize = 0,
    showFearGain = false,
    manualRolls,
  } = options;

  if (!selection.move1 || !selection.move2) return null;

  const moveResults = buildRestMoveResults(
    selection,
    resources,
    tier,
    preparingWithParty,
    manualRolls
  );
  const fearGain =
    manualRolls?.fear != null
      ? {
          diceRoll: manualRolls.fear.diceRoll,
          partyBonus: manualRolls.fear.partyBonus,
          total: manualRolls.fear.total,
          restType,
        }
      : showFearGain
        ? calculateFearGain(restType, partySize)
        : undefined;

  return createRestResult(restType, moveResults, fearGain);
}
