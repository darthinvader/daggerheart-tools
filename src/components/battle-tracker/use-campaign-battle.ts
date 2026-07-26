import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { BattleState } from '@/lib/schemas/battle';
import { generateId } from '@/lib/utils';

import type {
  AdversaryTracker,
  CharacterTracker,
  EnvironmentTracker,
  RollHistoryEntry,
  SpotlightHistoryEntry,
  TrackerSelection,
} from './types';
import { normalizeEnvironmentFeature } from './utils';

type BattleStatus = 'planning' | 'active' | 'paused' | 'completed';

interface UseCampaignBattleOptions {
  campaignId?: string;
  battleId?: string;
  sessionId?: string;
  /** Save callback (manual implementations). Call markClean() on success. */
  onStateChange?: (state: BattleState) => void | Promise<void>;
  /** Auto-save debounce (default: 2000ms) */
  autoSaveDebounceMs?: number;
}

interface CampaignBattleActions {
  toBattleState: () => BattleState;
  loadBattleState: (state: BattleState) => void;
  startBattle: () => void;
  pauseBattle: () => void;
  endBattle: () => void;
  setBattleName: (name: string) => void;
  setBattleNotes: (notes: string) => void;
  setBattleId: (id: string) => void;
  status: BattleStatus;
  name: string;
  notes: string;
  battleId: string;
  isDirty: boolean;
  markClean: () => void;
  resetBattle: () => void;
}

interface CampaignBattleRosterState {
  characters: CharacterTracker[];
  adversaries: AdversaryTracker[];
  environments: EnvironmentTracker[];
  spotlight: TrackerSelection | null;
  spotlightHistory: TrackerSelection[];
  spotlightHistoryTimeline: SpotlightHistoryEntry[];
  rollHistory: RollHistoryEntry[];
  currentRound: number;
  fearPool: number;
  useMassiveThreshold: boolean;
  rosterVersion: number;
}

interface CampaignBattleRosterActions {
  setSpotlight: (selection: TrackerSelection | null) => void;
  setCharacters: React.Dispatch<React.SetStateAction<CharacterTracker[]>>;
  setAdversaries: React.Dispatch<React.SetStateAction<AdversaryTracker[]>>;
  setEnvironments: React.Dispatch<React.SetStateAction<EnvironmentTracker[]>>;
  setSpotlightHistory: React.Dispatch<React.SetStateAction<TrackerSelection[]>>;
  setSpotlightHistoryTimeline: React.Dispatch<
    React.SetStateAction<SpotlightHistoryEntry[]>
  >;
  setRollHistory: React.Dispatch<React.SetStateAction<RollHistoryEntry[]>>;
  setCurrentRound: (value: number) => void;
  setFearPool: (value: number) => void;
  setUseMassiveThreshold: (value: boolean) => void;
}

/** Campaign integration for the battle tracker: serialize, load, auto-save. */
export function useCampaignBattle(
  rosterState: CampaignBattleRosterState,
  rosterActions: CampaignBattleRosterActions,
  options: UseCampaignBattleOptions = {}
): CampaignBattleActions {
  const {
    campaignId,
    sessionId,
    onStateChange,
    autoSaveDebounceMs = 2000,
  } = options;

  const meta = useBattleMeta(options.battleId);
  const {
    battleId,
    name,
    notes,
    status,
    isDirty,
    createdAtRef,
    setStatus,
    setIsDirty,
  } = meta;

  // Destructured so the toBattleState deps stay per-field (memo stability).
  const {
    characters,
    adversaries,
    environments,
    spotlight,
    spotlightHistory,
    spotlightHistoryTimeline,
    rollHistory,
    currentRound,
    fearPool,
    useMassiveThreshold,
    rosterVersion,
  } = rosterState;

  const toBattleState = useCallback(
    (): BattleState =>
      buildBattleState({
        battleId,
        name,
        notes,
        status,
        campaignId,
        sessionId,
        createdAt: createdAtRef.current,
        characters,
        adversaries,
        environments,
        spotlight,
        spotlightHistory,
        spotlightHistoryTimeline,
        rollHistory,
        currentRound,
        fearPool,
        useMassiveThreshold,
      }),
    [
      battleId,
      name,
      campaignId,
      sessionId,
      characters,
      adversaries,
      environments,
      spotlight,
      spotlightHistory,
      spotlightHistoryTimeline,
      rollHistory,
      currentRound,
      fearPool,
      useMassiveThreshold,
      notes,
      status,
      createdAtRef,
    ]
  );

  const loadBattleState = useLoadBattleState(rosterActions, meta);

  const endBattle = useCallback(() => {
    setStatus('completed');
    setIsDirty(true);
    if (onStateChange) {
      const state = toBattleState();
      Promise.resolve(
        onStateChange({
          ...state,
          status: 'completed',
          updatedAt: new Date().toISOString(),
        })
      ).catch(error => {
        console.error(
          'Failed to save completed battle:',
          error instanceof Error ? error.message : error
        );
      });
    }
  }, [onStateChange, toBattleState, setStatus, setIsDirty]);

  useRosterDirtyTracking(rosterVersion, setIsDirty, meta.skipNextDirtyCheckRef);

  useBattleAutoSave({
    status,
    isDirty,
    onStateChange,
    toBattleState,
    autoSaveDebounceMs,
  });

  return useMemo(
    () => ({
      toBattleState,
      loadBattleState,
      startBattle: meta.startBattle,
      pauseBattle: meta.pauseBattle,
      endBattle,
      setBattleName: meta.setBattleName,
      setBattleNotes: meta.setBattleNotes,
      setBattleId: meta.setBattleId,
      markClean: meta.markClean,
      resetBattle: meta.resetBattle,
      status,
      name,
      notes,
      battleId,
      isDirty,
    }),
    [
      toBattleState,
      loadBattleState,
      meta,
      endBattle,
      status,
      name,
      notes,
      battleId,
      isDirty,
    ]
  );
}

/** Battle metadata (id/name/notes/status/dirty) + lifecycle callbacks. */
function useBattleMeta(initialBattleId: string | undefined) {
  const [battleId, setBattleId] = useState(
    () => initialBattleId ?? `battle-${generateId()}`
  );
  const [name, setName] = useState('New Battle');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<BattleStatus>('planning');
  const [isDirty, setIsDirty] = useState(false);

  const createdAtRef = useRef(new Date().toISOString());
  // Skips the next dirty check (set after markClean or loadBattleState).
  const skipNextDirtyCheckRef = useRef(false);

  const startBattle = useCallback(() => {
    setStatus('active');
    setIsDirty(true);
  }, []);

  const pauseBattle = useCallback(() => {
    setStatus('paused');
    setIsDirty(true);
  }, []);

  const setBattleName = useCallback((newName: string) => {
    setName(newName);
    setIsDirty(true);
  }, []);

  const setBattleNotes = useCallback((newNotes: string) => {
    setNotes(newNotes);
    setIsDirty(true);
  }, []);

  const resetBattle = useCallback(() => {
    setBattleId(`battle-${generateId()}`);
    setName('New Battle');
    setNotes('');
    setStatus('planning');
    createdAtRef.current = new Date().toISOString();
    skipNextDirtyCheckRef.current = true;
    setIsDirty(false);
  }, []);

  const markClean = useCallback(() => {
    setIsDirty(false);
    // Update the clean baseline on next effect run instead of marking dirty.
    skipNextDirtyCheckRef.current = true;
  }, []);

  return useMemo(
    () => ({
      battleId,
      name,
      notes,
      status,
      isDirty,
      createdAtRef,
      skipNextDirtyCheckRef,
      setBattleId,
      setName,
      setNotes,
      setStatus,
      setIsDirty,
      startBattle,
      pauseBattle,
      setBattleName,
      setBattleNotes,
      resetBattle,
      markClean,
    }),
    [battleId, name, notes, status, isDirty]
  );
}

type BattleMeta = ReturnType<typeof useBattleMeta>;

function useLoadBattleState(
  rosterActions: CampaignBattleRosterActions,
  meta: BattleMeta
) {
  const {
    setBattleId,
    setName,
    setNotes,
    setStatus,
    setIsDirty,
    createdAtRef,
    skipNextDirtyCheckRef,
  } = meta;

  return useCallback(
    (state: BattleState) => {
      setBattleId(state.id);
      setName(state.name);
      setNotes(state.notes);
      setStatus(state.status);
      createdAtRef.current = state.createdAt;

      rosterActions.setCharacters(battleCharactersToTrackers(state));
      rosterActions.setAdversaries(battleAdversariesToTrackers(state));
      rosterActions.setEnvironments(battleEnvironmentsToTrackers(state));

      rosterActions.setFearPool(state.fearPool);
      rosterActions.setUseMassiveThreshold(state.useMassiveThreshold ?? false);

      // Always set spotlight + history, even if null/empty.
      rosterActions.setSpotlight(state.spotlight);
      rosterActions.setSpotlightHistory(state.spotlightHistory ?? []);
      rosterActions.setSpotlightHistoryTimeline(
        state.spotlightHistoryTimeline ?? []
      );
      rosterActions.setRollHistory(state.rollHistory ?? []);

      rosterActions.setCurrentRound(state.currentRound ?? 1);

      skipNextDirtyCheckRef.current = true;
      setIsDirty(false);
    },
    [
      rosterActions,
      setBattleId,
      setName,
      setNotes,
      setStatus,
      setIsDirty,
      createdAtRef,
      skipNextDirtyCheckRef,
    ]
  );
}

/** Marks the battle dirty when the roster version moves off the clean baseline. */
function useRosterDirtyTracking(
  currentVersion: number,
  setIsDirty: (value: boolean) => void,
  skipNextDirtyCheckRef: React.RefObject<boolean>
) {
  // Roster version captured when last marked clean.
  const cleanRosterVersionRef = useRef<number>(0);
  const prevRosterVersionRef = useRef<number>(currentVersion);

  useEffect(() => {
    if (skipNextDirtyCheckRef.current) {
      skipNextDirtyCheckRef.current = false;
      cleanRosterVersionRef.current = currentVersion;
      prevRosterVersionRef.current = currentVersion;
      return;
    }

    if (prevRosterVersionRef.current === currentVersion) {
      return;
    }
    prevRosterVersionRef.current = currentVersion;

    if (cleanRosterVersionRef.current !== currentVersion) {
      setIsDirty(true);
    }
  }, [currentVersion, setIsDirty, skipNextDirtyCheckRef]);
}

/** Debounced auto-save — only when battle is active or paused. */
function useBattleAutoSave({
  status,
  isDirty,
  onStateChange,
  toBattleState,
  autoSaveDebounceMs,
}: {
  status: BattleStatus;
  isDirty: boolean;
  onStateChange?: (state: BattleState) => void | Promise<void>;
  toBattleState: () => BattleState;
  autoSaveDebounceMs: number;
}) {
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    const shouldAutoSave = status === 'active' || status === 'paused';
    if (!isDirty || !onStateChange || !shouldAutoSave) return;

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(() => {
      // Fire and forget — caller calls markClean() on success.
      Promise.resolve(onStateChange(toBattleState())).catch(error => {
        console.error(
          'Auto-save failed:',
          error instanceof Error ? error.message : error
        );
      });
    }, autoSaveDebounceMs);

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [isDirty, onStateChange, toBattleState, autoSaveDebounceMs, status]);
}

function conditionsToRecord(
  conditions: { items: string[] } | undefined
): Record<string, boolean> {
  if (!conditions?.items) return {};
  return Object.fromEntries(conditions.items.map(item => [item, true]));
}

function buildBattleState({
  battleId,
  name,
  notes,
  status,
  campaignId,
  sessionId,
  createdAt,
  characters,
  adversaries,
  environments,
  spotlight,
  spotlightHistory,
  spotlightHistoryTimeline,
  rollHistory,
  currentRound,
  fearPool,
  useMassiveThreshold,
}: {
  battleId: string;
  name: string;
  notes: string;
  status: BattleStatus;
  campaignId?: string;
  sessionId?: string;
  createdAt: string;
  characters: CharacterTracker[];
  adversaries: AdversaryTracker[];
  environments: EnvironmentTracker[];
  spotlight: TrackerSelection | null;
  spotlightHistory: TrackerSelection[];
  spotlightHistoryTimeline: SpotlightHistoryEntry[];
  rollHistory: RollHistoryEntry[];
  currentRound: number;
  fearPool: number;
  useMassiveThreshold: boolean;
}): BattleState {
  return {
    id: battleId,
    name,
    campaignId,
    sessionId,
    characters: characters.map(c => ({
      id: c.id,
      name: c.name,
      evasion: c.evasion ?? 10,
      hp: c.hp,
      stress: c.stress,
      conditions: conditionsToRecord(c.conditions),
      notes: c.notes,
      sourceCharacterId: c.sourceCharacterId,
      className: c.className,
      subclassName: c.subclassName,
      loadout: c.loadout,
      armorScore: c.armorScore,
      thresholds: c.thresholds,
      isLinkedCharacter: c.isLinkedCharacter,
      ancestry: c.ancestry,
      community: c.community,
      pronouns: c.pronouns,
      level: c.level,
      tier: c.tier,
      proficiency: c.proficiency,
      hope: c.hope,
      armorSlots: c.armorSlots,
      gold: c.gold,
      experiences: c.experiences,
      primaryWeapon: c.primaryWeapon,
      secondaryWeapon: c.secondaryWeapon,
      armor: c.armor,
      equipment: c.equipment,
      coreScores: c.coreScores,
      traits: c.traits,
      inventory: c.inventory,
      vaultCards: c.vaultCards,
      isDefeated: c.isDefeated,
    })),
    adversaries: adversaries.map(a => ({
      id: a.id,
      source: a.source,
      hp: a.hp,
      stress: a.stress,
      conditions: conditionsToRecord(a.conditions),
      notes: a.notes,
      difficultyOverride: a.difficultyOverride,
      attackOverride: a.attackOverride,
      thresholdsOverride: a.thresholdsOverride,
      featuresOverride: a.featuresOverride,
      lastAttackRoll: a.lastAttackRoll,
      lastDamageRoll: a.lastDamageRoll,
      countdown: a.countdown,
      countdownEnabled: a.countdownEnabled,
      countdownStart: a.countdownStart,
      countdownLoop: a.countdownLoop,
      countdownLabel: a.countdownLabel,
      countdownAdvancement: a.countdownAdvancement,
      isDefeated: a.isDefeated,
    })),
    environments: environments.map(e => ({
      id: e.id,
      source: e.source,
      notes: e.notes,
      features: e.features,
      countdown: e.countdown,
      countdownEnabled: e.countdownEnabled,
      countdownStart: e.countdownStart,
      countdownLoop: e.countdownLoop,
      countdownLabel: e.countdownLabel,
      countdownAdvancement: e.countdownAdvancement,
    })),
    spotlight,
    spotlightHistory,
    spotlightHistoryTimeline,
    rollHistory,
    currentRound,
    fearPool,
    useMassiveThreshold,
    notes,
    status,
    createdAt,
    updatedAt: new Date().toISOString(),
  };
}

function recordToConditions(record: Record<string, boolean> | undefined): {
  items: string[];
} {
  if (!record) return { items: [] };
  return {
    items: Object.entries(record)
      .filter(([, v]) => v)
      .map(([k]) => k),
  };
}

export function battleCharactersToTrackers(
  battle: BattleState
): CharacterTracker[] {
  return battle.characters.map(c => ({
    id: c.id,
    kind: 'character' as const,
    name: c.name,
    evasion: c.evasion ?? 10,
    hp: c.hp,
    stress: c.stress,
    conditions: recordToConditions(c.conditions),
    notes: c.notes,
    sourceCharacterId: c.sourceCharacterId,
    className: c.className,
    subclassName: c.subclassName,
    loadout: c.loadout,
    armorScore: c.armorScore,
    thresholds: c.thresholds,
    isLinkedCharacter: c.isLinkedCharacter,
    ancestry: c.ancestry,
    community: c.community,
    pronouns: c.pronouns,
    level: c.level,
    tier: c.tier,
    proficiency: c.proficiency,
    hope: c.hope,
    armorSlots: c.armorSlots,
    gold: c.gold,
    experiences: c.experiences,
    primaryWeapon: c.primaryWeapon,
    secondaryWeapon: c.secondaryWeapon,
    armor: c.armor,
    equipment: c.equipment,
    coreScores: c.coreScores,
    traits: c.traits,
    inventory: c.inventory,
    vaultCards: c.vaultCards,
    isDefeated: c.isDefeated,
  }));
}

export function battleAdversariesToTrackers(
  battle: BattleState
): AdversaryTracker[] {
  return battle.adversaries.map(a => ({
    id: a.id,
    kind: 'adversary' as const,
    source: a.source,
    hp: a.hp,
    stress: a.stress,
    conditions: recordToConditions(a.conditions),
    notes: a.notes,
    difficultyOverride: a.difficultyOverride,
    attackOverride: a.attackOverride,
    thresholdsOverride: a.thresholdsOverride,
    featuresOverride: a.featuresOverride,
    lastAttackRoll: a.lastAttackRoll,
    lastDamageRoll: a.lastDamageRoll,
    countdown: a.countdown,
    countdownEnabled: a.countdownEnabled,
    countdownStart: a.countdownStart,
    countdownLoop: a.countdownLoop,
    countdownLabel: a.countdownLabel,
    countdownAdvancement: a.countdownAdvancement,
    isDefeated: a.isDefeated,
  }));
}

export function battleEnvironmentsToTrackers(
  battle: BattleState
): EnvironmentTracker[] {
  return battle.environments.map(e => ({
    id: e.id,
    kind: 'environment' as const,
    source: e.source,
    notes: e.notes,
    features:
      e.features ??
      e.source.features.map((f, i) => normalizeEnvironmentFeature(f, i)),
    countdown: e.countdown,
    countdownEnabled: e.countdownEnabled,
    countdownStart: e.countdownStart,
    countdownLoop: e.countdownLoop,
    countdownLabel: e.countdownLabel,
    countdownAdvancement: e.countdownAdvancement,
  }));
}
