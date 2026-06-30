import { useMemo } from 'react';

import type { TabProps } from '@/components/character-sheet/types';
import {
  shouldShowDeathSubsection,
  syncDeathStateForHpChange,
} from '@/components/death-move';
import { GameActions } from '@/components/game-actions/game-actions';
import { usePlayLoadoutHandlers } from '@/components/loadout-selector/use-play-loadout-handlers';
import { QuickVitalsInfo } from '@/components/quick-view/quick-vitals-info';
import { SheetSectionGuard } from '@/components/shared/sheet-section-guard';
import { useBeastformState } from '@/hooks/use-beastform';
import type { CombatPanelId } from '@/lib/character-sheet/combat-grid-layout';
import { isSheetSectionEnabled } from '@/lib/schemas/quick-view';

import {
  SheetFlowRail,
  SheetFlowSurface,
  SheetFlowZone,
  SheetFlowZones,
} from '../sheet-flow-layout';
import { CombatGearBlock } from './combat-gear-panels';
import { buildCombatGridPanels } from './combat-grid-panels';
import { CombatPanelScope } from './combat-item-collapse-context';
import { CombatTableActions } from './combat-table-actions';
import { PlayDamageShortcut } from './play-damage-shortcut';
import { PlayFightStats } from './play-fight-stats';
import { PlayHeritageFeaturesPanel } from './play-heritage-features-panel';
import { PlayHopeScarsPanel } from './play-hope-scars-panel';
import { PlayStatusPanel } from './play-status-panel';
import { PlayTraitsPanel } from './play-traits-panel';
import { CharacterDeathMoveSubsection, useHasCompanionFeature } from './shared';
import { SheetSectionGridShell } from './sheet-section-grid-shell';

const COMBAT_GROUPS = [
  { id: 'combat-vitals', label: 'Vitals' },
  { id: 'combat-gear', label: 'Gear' },
  { id: 'combat-actions', label: 'Actions' },
] as const;

function CombatVitalsColumn({
  state,
  handlers,
  bonusHopeSlots,
  onResourcesChange,
}: {
  state: TabProps['state'];
  handlers: TabProps['handlers'];
  bonusHopeSlots: number;
  onResourcesChange: TabProps['handlers']['setResources'];
}) {
  const showDeathSubsection = shouldShowDeathSubsection(
    state.resources.hp.current,
    state.deathState
  );

  if (showDeathSubsection) {
    return (
      <div className="play-combat-stack">
        <CharacterDeathMoveSubsection state={state} handlers={handlers} />
      </div>
    );
  }

  return (
    <div className="play-combat-stack space-y-2">
      <QuickVitalsInfo
        resources={state.resources}
        hopeState={state.hopeWithScars}
        onResourcesChange={onResourcesChange}
        onHopeChange={handlers.setHopeWithScars}
        bonusHopeSlots={bonusHopeSlots}
        conditions={state.conditions}
        onConditionsChange={handlers.setConditions}
        currentOnly
      />
      <PlayHopeScarsPanel state={state} handlers={handlers} />
      <PlayDamageShortcut state={state} handlers={handlers} />
    </div>
  );
}

function CombatStatsColumn({
  state,
  handlers,
}: {
  state: TabProps['state'];
  handlers: TabProps['handlers'];
}) {
  return (
    <div className="play-combat-stack space-y-2">
      <PlayFightStats state={state} />
      <PlayTraitsPanel state={state} handlers={handlers} compact />
    </div>
  );
}

function CombatActionsBlock({
  state,
  handlers,
  gameActionsCallbacks,
}: {
  state: TabProps['state'];
  handlers: TabProps['handlers'];
  gameActionsCallbacks: {
    onStressChange: (newStress: number) => void;
    onHopeChange: (newHope: number) => void;
    onTagTeamUsed: () => void;
  };
}) {
  return (
    <>
      <SheetSectionGuard section="gameActions" preferences={state.quickView}>
        <GameActions
          state={{
            currentStress: state.resources.stress.current,
            maxStress: state.resources.stress.max,
            currentHope: state.hopeWithScars.current,
            tagTeamUsedThisSession:
              state.restState?.tagTeamUsedThisSession ?? false,
          }}
          callbacks={gameActionsCallbacks}
        />
      </SheetSectionGuard>
      {isSheetSectionEnabled(state.quickView, 'tableActions') ? (
        <CombatTableActions
          actions={state.tableActions}
          state={state}
          handlers={handlers}
        />
      ) : null}
    </>
  );
}

/** Fight-ready mini-app — direct controls only, no edit links or rest shortcuts. */
export function CombatSection({ state, handlers }: TabProps) {
  const bonusHopeSlots = state.companion?.training.lightInTheDark ? 1 : 0;
  const playLoadout = usePlayLoadoutHandlers(state, handlers);
  const tier = state.progression.currentTier as '1' | '2-4' | '5-7' | '8-10';
  const classDomains = state.classSelection?.domains ?? ['Arcana', 'Codex'];
  const hasCompanionFeature = useHasCompanionFeature(state.classSelection);
  const beastformState = useBeastformState(
    state.classSelection?.className ?? null,
    state.progression.currentLevel,
    state.beastform,
    state.beastformEnabled
  );

  const showCompanion =
    hasCompanionFeature || state.companionEnabled || Boolean(state.companion);
  const showBeastform = beastformState.isDruid;

  const gameActionsCallbacks = useMemo(
    () => ({
      onStressChange: (newStress: number) => {
        handlers.setResources({
          ...state.resources,
          stress: { ...state.resources.stress, current: newStress },
        });
      },
      onHopeChange: (newHope: number) => {
        handlers.setHopeWithScars({
          ...state.hopeWithScars,
          current: newHope,
        });
      },
      onTagTeamUsed: () => {
        handlers.setRestState({
          ...state.restState,
          tagTeamUsedThisSession: true,
        });
      },
    }),
    [state, handlers]
  );

  const handleResourcesChange: typeof handlers.setResources = value => {
    const resources =
      typeof value === 'function' ? value(state.resources) : value;
    const prevHp = state.resources.hp.current;
    handlers.setResources(value);
    const nextDeathState = syncDeathStateForHpChange(
      prevHp,
      resources.hp.current,
      state.deathState
    );
    if (nextDeathState) {
      handlers.setDeathState(nextDeathState);
    }
  };

  const shelvedSet = useMemo(
    () => new Set(state.quickView.combatGridShelved ?? []),
    [state.quickView.combatGridShelved]
  );

  const visiblePanelIds = useMemo(() => {
    const ids: CombatPanelId[] = [
      'vitals',
      'scores',
      'experiences',
      'battle-scores',
      'status',
      'class-features',
      'ancestry-features',
      'community-features',
      'loadout',
      'equipment',
      'items',
      'actions',
    ];
    if (showCompanion) ids.push('companion');
    if (showBeastform) ids.push('beastform');
    return ids.filter(id => !shelvedSet.has(id));
  }, [showBeastform, showCompanion, shelvedSet]);

  const panels = useMemo(
    () =>
      buildCombatGridPanels({
        state,
        handlers,
        bonusHopeSlots,
        onResourcesChange: handleResourcesChange,
        gameActionsCallbacks,
        playLoadout,
        tier,
        classDomains,
        showCompanion,
        showBeastform,
      }),
    [
      state,
      handlers,
      bonusHopeSlots,
      handleResourcesChange,
      gameActionsCallbacks,
      playLoadout,
      tier,
      classDomains,
      showCompanion,
      showBeastform,
    ]
  );

  const mobile = (
    <SheetFlowSurface className="sheet-flow-surface-combat sheet-flow-surface-play sheet-section-combat-mobile-zones">
      <SheetFlowRail items={[...COMBAT_GROUPS]} />
      <SheetFlowZones>
        <SheetFlowZone
          id="combat-vitals"
          title="Fight vitals"
          hint="HP, stress, hope, armor, stats, and trait rolls"
          variant="lite"
          defaultOpen
        >
          <div className="play-combat-top grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-start">
            <CombatVitalsColumn
              state={state}
              handlers={handlers}
              bonusHopeSlots={bonusHopeSlots}
              onResourcesChange={handleResourcesChange}
            />
            <CombatStatsColumn state={state} handlers={handlers} />
          </div>
          <div className="play-combat-stack mt-4">
            <PlayStatusPanel state={state} handlers={handlers} />
          </div>
        </SheetFlowZone>

        <SheetFlowZone
          id="combat-gear"
          title="Fight gear"
          hint="Active loadout and worn equipment"
          variant="lite"
          defaultOpen
        >
          <div className="play-combat-gear space-y-4">
            <CombatGearBlock
              state={state}
              handlers={handlers}
              playLoadout={playLoadout}
              tier={tier}
              classDomains={classDomains}
            />
          </div>
        </SheetFlowZone>

        <SheetFlowZone
          id="combat-heritage"
          title="Heritage features"
          hint="Toggle activated features"
          variant="lite"
        >
          <CombatPanelScope panelId="class-features">
            <PlayHeritageFeaturesPanel state={state} handlers={handlers} />
          </CombatPanelScope>
        </SheetFlowZone>

        <SheetFlowZone
          id="combat-actions"
          title="Table actions"
          hint="SRD and custom shortcuts"
          variant="lite"
        >
          <div className="play-combat-actions space-y-4">
            <CombatPanelScope panelId="actions">
              <CombatActionsBlock
                state={state}
                handlers={handlers}
                gameActionsCallbacks={gameActionsCallbacks}
              />
            </CombatPanelScope>
          </div>
        </SheetFlowZone>
      </SheetFlowZones>
    </SheetFlowSurface>
  );

  return (
    <SheetSectionGridShell
      sectionId="combat"
      state={state}
      handlers={handlers}
      panels={panels}
      visiblePanelIds={visiblePanelIds}
      mobile={mobile}
      className="sheet-section-combat-grid"
    />
  );
}
