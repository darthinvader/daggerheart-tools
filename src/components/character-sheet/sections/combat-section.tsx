import { useCallback, useMemo } from 'react';

import type { TabProps } from '@/components/demo/demo-types';
import { GameActions } from '@/components/game-actions';
import { usePlayLoadoutHandlers } from '@/components/loadout-selector/use-play-loadout-handlers';
import { QuickVitalsInfo } from '@/components/quick-view/quick-vitals-info';
import { SheetSectionGuard } from '@/components/shared/sheet-section-guard';
import { useBeastformState } from '@/hooks/use-beastform';
import { useCompactSheet } from '@/hooks/use-compact-sheet';
import {
  COMBAT_PANEL_IDS,
  type CombatPanelId,
} from '@/lib/character-sheet/combat-grid-layout';
import {
  type CombatGridPanelChromeEntry,
  shelfCombatPanel,
} from '@/lib/character-sheet/combat-grid-prefs';
import {
  applyCombatPanelChromePatches,
  type CombatGridLayout,
  isSheetSectionEnabled,
  normalizeCombatGridLayout,
  normalizeQuickViewPreferences,
} from '@/lib/schemas/quick-view';

import {
  SheetFlowRail,
  SheetFlowSurface,
  SheetFlowZone,
  SheetFlowZones,
} from '../section-layout';
import { CombatGearBlock } from './combat-gear-panels';
import { CombatGrid } from './combat-grid';
import { buildCombatGridPanels } from './combat-grid-panels';
import {
  type CombatItemShelvedMap,
  CombatItemShelveProvider,
  CombatPanelScope,
} from './combat-item-collapse-context';
import {
  type CombatItemOrderMap,
  CombatItemOrderProvider,
} from './combat-item-order-context';
import { CombatItemDragProvider } from './combat-item-reorder-chrome';
import { CombatTableActions } from './combat-table-actions';
import { PlayDamageShortcut } from './play-damage-shortcut';
import { PlayFightStats } from './play-fight-stats';
import { PlayHeritageFeaturesPanel } from './play-heritage-features-panel';
import { PlayHopeScarsPanel } from './play-hope-scars-panel';
import { PlayStatusPanel } from './play-status-panel';
import { PlayTraitsPanel } from './play-traits-panel';
import { useHasCompanionFeature } from './shared';
import { CharacterDeathMoveModal } from './shared';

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

function DesktopCombatGrid({ state, handlers }: TabProps) {
  const playLoadout = usePlayLoadoutHandlers(state, handlers);
  const tier = state.progression.currentTier as '1' | '2-4' | '5-7' | '8-10';
  const classDomains = state.classSelection?.domains ?? ['Arcana', 'Codex'];
  const bonusHopeSlots = state.companion?.training.lightInTheDark ? 1 : 0;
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

  const quickView = useMemo(
    () => normalizeQuickViewPreferences(state.quickView),
    [state.quickView]
  );

  const shelvedSet = useMemo(
    () =>
      new Set(
        (state.quickView.combatGridShelved ?? []).filter(
          (id): id is CombatPanelId =>
            (COMBAT_PANEL_IDS as readonly string[]).includes(id)
        )
      ),
    [state.quickView.combatGridShelved]
  );

  const layout = useMemo(
    () => normalizeCombatGridLayout(state.quickView.combatGridLayout, 'ultra'),
    [state.quickView.combatGridLayout]
  );

  const visiblePanels = useMemo(() => {
    const ids = new Set<CombatPanelId>([
      'vitals',
      'scores',
      'experiences',
      'battle-scores',
      'class-features',
      'ancestry-features',
      'community-features',
      'loadout',
      'equipment',
      'items',
      'actions',
    ]);
    if (showCompanion) ids.add('companion');
    if (showBeastform) ids.add('beastform');
    for (const shelved of shelvedSet) {
      ids.delete(shelved as CombatPanelId);
    }
    return ids;
  }, [showBeastform, showCompanion, shelvedSet]);

  const handleShelfPanel = useCallback(
    (panelId: CombatPanelId) => {
      handlers.setQuickView({
        ...state.quickView,
        combatGridShelved: shelfCombatPanel(
          state.quickView.combatGridShelved,
          panelId
        ),
      });
    },
    [handlers, state.quickView]
  );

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

  const handleResourcesChange: typeof handlers.setResources = resources => {
    handlers.setResources(resources);
    if (resources.hp.current <= 0) {
      handlers.setDeathState({
        ...state.deathState,
        deathMovePending: true,
      });
    }
  };

  const handleLayoutChange = useCallback(
    (next: CombatGridLayout) => {
      handlers.setQuickView({
        ...state.quickView,
        combatGridLayout: next,
      });
    },
    [handlers, state.quickView]
  );

  const applyPanelChromePatches = useCallback(
    (
      updates: Partial<
        Record<CombatPanelId, Partial<CombatGridPanelChromeEntry>>
      >
    ) => {
      handlers.setQuickView(
        applyCombatPanelChromePatches(state.quickView, updates)
      );
    },
    [handlers, state.quickView]
  );

  const handlePanelChromeChange = useCallback(
    (panelId: CombatPanelId, patch: Partial<CombatGridPanelChromeEntry>) => {
      applyPanelChromePatches({ [panelId]: patch });
    },
    [applyPanelChromePatches]
  );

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

  return (
    <div className="sheet-section sheet-section-combat-grid">
      <CombatGrid
        layout={layout}
        gapXPx={quickView.combatGridGapXPx}
        gapYPx={quickView.combatGridGapYPx}
        insetTopPx={quickView.combatGridInsetTopPx}
        insetLeftPx={quickView.combatGridInsetLeftPx}
        insetRightPx={quickView.combatGridInsetRightPx}
        chromeDefaults={quickView.combatGridChromeDefaults}
        locked={quickView.combatGridLocked}
        showLabels={quickView.combatGridShowLabels}
        panelRadius={quickView.combatGridPanelRadius}
        panelScroll={quickView.combatGridPanelScroll}
        fontSizePx={quickView.combatGridFontSizePx}
        headerFontSizePx={quickView.combatGridHeaderFontSizePx}
        panelAccents={quickView.combatGridPanelAccents}
        panelChrome={quickView.combatGridPanelChrome}
        onLayoutChange={handleLayoutChange}
        onPanelChromeChange={handlePanelChromeChange}
        onPanelChromeBatchChange={applyPanelChromePatches}
        onShelfPanel={handleShelfPanel}
        visiblePanels={visiblePanels}
        panels={panels}
      />
    </div>
  );
}

/** Fight-ready mini-app — direct controls only, no edit links or rest shortcuts. */
export function CombatSection({ state, handlers }: TabProps) {
  const isCompact = useCompactSheet();
  const bonusHopeSlots = state.companion?.training.lightInTheDark ? 1 : 0;
  const playLoadout = usePlayLoadoutHandlers(state, handlers);
  const tier = state.progression.currentTier as '1' | '2-4' | '5-7' | '8-10';
  const classDomains = state.classSelection?.domains ?? ['Arcana', 'Codex'];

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

  const handleResourcesChange: typeof handlers.setResources = resources => {
    handlers.setResources(resources);
    if (resources.hp.current <= 0) {
      handlers.setDeathState({
        ...state.deathState,
        deathMovePending: true,
      });
    }
  };

  const handleItemShelvedChange = useCallback(
    (next: CombatItemShelvedMap) => {
      handlers.setQuickView({
        ...state.quickView,
        combatGridItemShelved: next,
      });
    },
    [handlers, state.quickView]
  );

  const handleItemOrderChange = useCallback(
    (next: CombatItemOrderMap) => {
      handlers.setQuickView({
        ...state.quickView,
        combatGridItemOrder: next,
      });
    },
    [handlers, state.quickView]
  );

  const normalizedQuickView = useMemo(
    () => normalizeQuickViewPreferences(state.quickView),
    [state.quickView]
  );

  const itemShelved = normalizedQuickView.combatGridItemShelved;
  const itemOrder = normalizedQuickView.combatGridItemOrder;

  return (
    <>
      <CharacterDeathMoveModal state={state} handlers={handlers} />
      <CombatItemOrderProvider
        order={itemOrder}
        onOrderChange={handleItemOrderChange}
      >
        <CombatItemDragProvider>
          <CombatItemShelveProvider
            shelved={itemShelved}
            onShelvedChange={handleItemShelvedChange}
          >
            {isCompact ? (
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
                      <PlayHeritageFeaturesPanel
                        state={state}
                        handlers={handlers}
                      />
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
            ) : (
              <DesktopCombatGrid state={state} handlers={handlers} />
            )}
          </CombatItemShelveProvider>
        </CombatItemDragProvider>
      </CombatItemOrderProvider>
    </>
  );
}
