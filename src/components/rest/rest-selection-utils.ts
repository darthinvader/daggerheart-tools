import type { RestMove, RestMoveSelection } from './types';

/** Clear a single move slot without affecting the other. */
export function clearRestMoveSlot(
  selection: RestMoveSelection,
  slot: 1 | 2
): RestMoveSelection {
  if (slot === 1) {
    return { ...selection, move1: null };
  }
  return { ...selection, move2: null };
}

/** Toggle a move in slot 1 / 2 — same move can be picked twice. */
export function toggleRestMoveSelection(
  move: RestMove,
  selection: RestMoveSelection
): RestMoveSelection {
  const isInSlot1 = selection.move1?.id === move.id;
  const isInSlot2 = selection.move2?.id === move.id;
  const isInBoth = isInSlot1 && isInSlot2;

  if (isInBoth) {
    return { ...selection, move2: null };
  }
  if (isInSlot1 && selection.move2 === null) {
    return { ...selection, move2: move };
  }
  if (isInSlot1) {
    return { ...selection, move1: null };
  }
  if (isInSlot2) {
    return { ...selection, move2: null };
  }
  if (selection.move1 === null) {
    return { ...selection, move1: move };
  }
  if (selection.move2 === null) {
    return { ...selection, move2: move };
  }
  return selection;
}
