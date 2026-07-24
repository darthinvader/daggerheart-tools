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

/** Campaign integration for the battle tracker: serialize, load, auto-save. */
export function useCampaignBattle(
  rosterState: {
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
  },
  rosterActions: {
    setSpotlight: (selection: TrackerSelection | null) => void;
    setCharacters: React.Dispatch<React.SetStateAction<CharacterTracker[]>>;
    setAdversaries: React.Dispatch<React.SetStateAction<AdversaryTracker[]>>;
    setEnvironments: React.Dispatch<React.SetStateAction<EnvironmentTracker[]>>;
    setSpotlightHistory: React.Dispatch<
      React.SetStateAction<TrackerSelection[]>
    >;
    setSpotlightHistoryTimeline: React.Dispatch<
      React.SetStateAction<SpotlightHistoryEntry[]>
    >;
    setRollHistory: React.Dispatch<React.SetStateAction<RollHistoryEntry[]>>;
    setCurrentRound: (value: number) => void;
    setFearPool: (value: number) => void;
    setUseMassiveThreshold: (value: boolean) => void;
  },
  options: UseCampaignBattleOptions = {}
): CampaignBattleActions {
  const {
    campaignId,
    sessionId,
    onStateChange,
    autoSaveDebounceMs = 2000,
  } = options;

  const [battleId, setBattleId] = useState(
    () => options.battleId ?? `battle-${generateId()}`
  );
  const [name, setName] = useState('New Battle');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<BattleStatus>('planning');
  const [isDirty, setIsDirty] = useState(false);

  const createdAtRef = useRef(new Date().toISOString());

  const conditionsToRecord = (
    conditions: { items: string[] } | undefined
  ): Record<string, boolean> => {
    if (!conditions?.items) return {};
    return Object.fromEntries(conditions.items.map(item => [item, true]));
  };

  const toBattleState = useCallback((): BattleState => {
    return {
      id: battleId,
      name,
      campaignId,
      sessionId,
      characters: rosterState.characters.map(c => ({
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
      adversaries: rosterState.adversaries.map(a => ({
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
      environments: rosterState.environments.map(e => ({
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
      spotlight: rosterState.spotlight,
      spotlightHistory: rosterState.spotlightHistory,
      spotlightHistoryTimeline: rosterState.spotlightHistoryTimeline,
      rollHistory: rosterState.rollHistory,
      currentRound: rosterState.currentRound,
      fearPool: rosterState.fearPool,
      useMassiveThreshold: rosterState.useMassiveThreshold,
      notes,
      status,
      createdAt: createdAtRef.current,
      updatedAt: new Date().toISOString(),
    };
  }, [
    battleId,
    name,
    campaignId,
    sessionId,
    rosterState.characters,
    rosterState.adversaries,
    rosterState.environments,
    rosterState.spotlight,
    rosterState.spotlightHistory,
    rosterState.spotlightHistoryTimeline,
    rosterState.rollHistory,
    rosterState.currentRound,
    rosterState.fearPool,
    rosterState.useMassiveThreshold,
    notes,
    status,
  ]);

  // Skips the next dirty check (set after markClean or loadBattleState).
  const skipNextDirtyCheckRef = useRef(false);

  const loadBattleState = useCallback(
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
    [rosterActions]
  );

  const startBattle = useCallback(() => {
    setStatus('active');
    setIsDirty(true);
  }, []);

  const pauseBattle = useCallback(() => {
    setStatus('paused');
    setIsDirty(true);
  }, []);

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
  }, [onStateChange, toBattleState]);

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

  // Roster version captured when last marked clean.
  const cleanRosterVersionRef = useRef<number>(0);
  const prevRosterVersionRef = useRef<number>(rosterState.rosterVersion);

  const markClean = useCallback(() => {
    setIsDirty(false);
    // Update the clean baseline on next effect run instead of marking dirty.
    skipNextDirtyCheckRef.current = true;
  }, []);

  const currentVersion = rosterState.rosterVersion;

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
  }, [currentVersion]);

  // Debounced auto-save — only when battle is active or paused.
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

  return useMemo(
    () => ({
      toBattleState,
      loadBattleState,
      startBattle,
      pauseBattle,
      endBattle,
      setBattleName,
      setBattleNotes,
      setBattleId,
      markClean,
      resetBattle,
      status,
      name,
      notes,
      battleId,
      isDirty,
    }),
    [
      toBattleState,
      loadBattleState,
      startBattle,
      pauseBattle,
      endBattle,
      setBattleName,
      setBattleNotes,
      setBattleId,
      markClean,
      resetBattle,
      status,
      name,
      notes,
      battleId,
      isDirty,
    ]
  );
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
