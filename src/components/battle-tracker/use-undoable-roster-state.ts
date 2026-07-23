import { useMemo } from 'react';
import { toast } from 'sonner';

import { useUndoStack, wrapUndoAction } from '@/hooks/use-undo-stack';
import type { Adversary } from '@/lib/schemas/adversaries';
import type { Environment } from '@/lib/schemas/environments';
import type { UndoActions } from '@/lib/undo';

import type {
  AdversaryTracker,
  CharacterTracker,
  EnvironmentTracker,
  NewCharacterDraft,
  RollHistoryEntry,
  SpotlightHistoryEntry,
  TrackerItem,
  TrackerSelection,
} from './types';
import { useBattleRosterState } from './use-battle-tracker-state';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** Snapshot of every combat-relevant field that can be undone. */
interface UndoableSnapshot {
  characters: CharacterTracker[];
  adversaries: AdversaryTracker[];
  environments: EnvironmentTracker[];
  selection: TrackerSelection | null;
  spotlight: TrackerSelection | null;
  spotlightHistory: TrackerSelection[];
  spotlightHistoryTimeline: SpotlightHistoryEntry[];
  rollHistory: RollHistoryEntry[];
  currentRound: number;
  fearPool: number;
  maxFear: number | undefined;
  useMassiveThreshold: boolean;
}

type RosterResult = ReturnType<typeof useBattleRosterState>;
type RosterActions = RosterResult['rosterActions'];
type RosterState = RosterResult['rosterState'];

// ---------------------------------------------------------------------------
// Snapshot helpers (pure functions — no hooks)
// ---------------------------------------------------------------------------

function captureSnapshot(state: RosterState): UndoableSnapshot {
  return structuredClone({
    characters: state.characters,
    adversaries: state.adversaries,
    environments: state.environments,
    selection: state.selection,
    spotlight: state.spotlight,
    spotlightHistory: state.spotlightHistory,
    spotlightHistoryTimeline: state.spotlightHistoryTimeline,
    rollHistory: state.rollHistory,
    currentRound: state.currentRound,
    fearPool: state.fearPool,
    maxFear: state.maxFear,
    useMassiveThreshold: state.useMassiveThreshold,
  });
}

function restoreSnapshot(snap: UndoableSnapshot, actions: RosterActions): void {
  actions.setCharacters(snap.characters);
  actions.setAdversaries(snap.adversaries);
  actions.setEnvironments(snap.environments);
  actions.setSelection(snap.selection);
  actions.setSpotlight(snap.spotlight);
  actions.setSpotlightHistory(snap.spotlightHistory);
  actions.setSpotlightHistoryTimeline(snap.spotlightHistoryTimeline);
  actions.setRollHistory(snap.rollHistory);
  actions.setCurrentRound(snap.currentRound);
  actions.setFearPool(snap.fearPool);
  actions.setMaxFear(snap.maxFear);
  actions.setUseMassiveThreshold(snap.useMassiveThreshold);
}

// ---------------------------------------------------------------------------
// Undo stack management hook (extracted to keep main hook short)
// ---------------------------------------------------------------------------

function useUndoStacks(state: RosterState, actions: RosterActions) {
  return useUndoStack({
    capture: () => captureSnapshot(state),
    restore: snap => restoreSnapshot(snap, actions),
    onApplied: (action, label) => {
      toast(`${action === 'undo' ? 'Undone' : 'Redone'}: ${label}`);
    },
  });
}

// ---------------------------------------------------------------------------
// Wrapped action builders (extracted to keep main hook short)
// ---------------------------------------------------------------------------

function buildWrappedActions(
  pushUndo: (label: string) => void,
  popUndo: () => void,
  rosterActions: RosterActions,
  currentRound: number
) {
  const wrapped = {
    setSpotlight: wrapUndoAction(
      pushUndo,
      'Set spotlight',
      rosterActions.setSpotlight
    ),
    setFearPool: wrapUndoAction(
      pushUndo,
      'Set fear pool',
      rosterActions.setFearPool
    ),
    setMaxFear: wrapUndoAction(
      pushUndo,
      'Set max fear',
      rosterActions.setMaxFear
    ),
    updateCharacter: wrapUndoAction(
      pushUndo,
      'Update character',
      rosterActions.updateCharacter
    ),
    updateAdversary: wrapUndoAction(
      pushUndo,
      'Update adversary',
      rosterActions.updateAdversary
    ),
    updateEnvironment: wrapUndoAction(
      pushUndo,
      'Update environment',
      rosterActions.updateEnvironment
    ),
    addRollToHistory: wrapUndoAction(
      pushUndo,
      'Add roll to history',
      rosterActions.addRollToHistory
    ),
    clearRollHistory: wrapUndoAction(
      pushUndo,
      'Clear roll history',
      rosterActions.clearRollHistory
    ),
    setRollHistory: wrapUndoAction(
      pushUndo,
      'Set roll history',
      rosterActions.setRollHistory
    ),
    clearSpotlightHistoryTimeline: wrapUndoAction(
      pushUndo,
      'Clear spotlight history timeline',
      rosterActions.clearSpotlightHistoryTimeline
    ),
    setSpotlightHistoryTimeline: wrapUndoAction(
      pushUndo,
      'Set spotlight history timeline',
      rosterActions.setSpotlightHistoryTimeline
    ),
    setCharacters: wrapUndoAction(
      pushUndo,
      'Set characters',
      rosterActions.setCharacters
    ),
    setAdversaries: wrapUndoAction(
      pushUndo,
      'Set adversaries',
      rosterActions.setAdversaries
    ),
    setEnvironments: wrapUndoAction(
      pushUndo,
      'Set environments',
      rosterActions.setEnvironments
    ),
    setSpotlightHistory: wrapUndoAction(
      pushUndo,
      'Set spotlight history',
      rosterActions.setSpotlightHistory
    ),
  };

  const handleSpotlight = (item: TrackerItem) => {
    pushUndo('Change spotlight');
    rosterActions.handleSpotlight(item);
  };
  const spendFear = (amount: number): boolean => {
    pushUndo(`Spend ${amount} Fear`);
    const result = rosterActions.spendFear(amount);
    if (!result) popUndo();
    return result;
  };

  const setUseMassiveThreshold = (value: boolean) => {
    pushUndo(value ? 'Enable massive threshold' : 'Disable massive threshold');
    rosterActions.setUseMassiveThreshold(value);
  };

  const handleRemove = (item: TrackerItem) => {
    pushUndo(`Remove ${item.kind}`);
    rosterActions.handleRemove(item);
  };

  const handleDefeat = (item: TrackerItem) => {
    pushUndo(`Send ${item.kind} to graveyard`);
    rosterActions.handleDefeat(item);
  };

  const handleRevive = (item: TrackerItem) => {
    pushUndo(`Revive ${item.kind}`);
    rosterActions.handleRevive(item);
  };

  const addCharacter = (draft: NewCharacterDraft) => {
    pushUndo('Add character');
    const result = rosterActions.addCharacter(draft);
    if (result === null) popUndo();
    return result;
  };
  const addAdversary = (adversary: Adversary) => {
    pushUndo(`Add adversary: ${adversary.name}`);
    rosterActions.addAdversary(adversary);
  };
  const addEnvironment = (environment: Environment) => {
    pushUndo(`Add environment: ${environment.name}`);
    rosterActions.addEnvironment(environment);
  };

  const setCurrentRound = (value: number) => {
    pushUndo(`Set round to ${value}`);
    rosterActions.setCurrentRound(value);
  };
  const advanceRound = () => {
    pushUndo(`Advance to round ${currentRound + 1}`);
    rosterActions.advanceRound();
  };

  return {
    ...wrapped,
    handleSpotlight,
    spendFear,
    setUseMassiveThreshold,
    handleRemove,
    handleDefeat,
    handleRevive,
    addCharacter,
    addAdversary,
    addEnvironment,
    setCurrentRound,
    advanceRound,
  };
}

// ---------------------------------------------------------------------------
// Main hook
// ---------------------------------------------------------------------------

export function useUndoableRosterState() {
  const { rosterState, rosterActions } = useBattleRosterState();

  const {
    pushUndo,
    popUndo,
    undo,
    redo,
    clearHistory,
    undoStack,
    redoStack,
    canUndo,
    canRedo,
  } = useUndoStacks(rosterState, rosterActions);

  const wrappedActions = useMemo(
    () =>
      buildWrappedActions(
        pushUndo,
        popUndo,
        rosterActions,
        rosterState.currentRound
      ),
    [pushUndo, popUndo, rosterActions, rosterState.currentRound]
  );

  const undoActions: UndoActions = useMemo(
    () => ({
      undo,
      redo,
      canUndo,
      canRedo,
      undoStack,
      redoStack,
      clearHistory,
    }),
    [undo, redo, canUndo, canRedo, undoStack, redoStack, clearHistory]
  );

  return {
    rosterState,
    rosterActions: {
      // Non-undoable — pass through unchanged
      setActiveRosterTab: rosterActions.setActiveRosterTab,
      setActiveDetailTab: rosterActions.setActiveDetailTab,
      handleSelect: rosterActions.handleSelect,
      setSelection: rosterActions.setSelection,
      // Undoable wrappers
      ...wrappedActions,
    },
    undoActions,
  };
}
