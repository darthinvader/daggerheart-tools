import { useMemo } from 'react';

import type { TabProps } from '@/components/demo/demo-types';
import { EquipmentDisplay } from '@/components/equipment';
import { GameActions } from '@/components/game-actions';
import { LoadoutDisplay } from '@/components/loadout-selector';
import { usePlayLoadoutHandlers } from '@/components/loadout-selector/use-play-loadout-handlers';
import { QuickVitalsInfo } from '@/components/quick-view/quick-vitals-info';
import { SheetSectionGuard } from '@/components/shared/sheet-section-guard';

import {
  SheetFlowRail,
  SheetFlowSurface,
  SheetFlowZone,
  SheetFlowZones,
} from '../section-layout';
import { PlayDamageShortcut } from './play-damage-shortcut';
import { PlayFightStats } from './play-fight-stats';
import { PlayHopeScarsPanel } from './play-hope-scars-panel';
import { PlayRestShortcut } from './play-rest-shortcut';
import { PlayStatusPanel } from './play-status-panel';
import { PlayTraitsPanel } from './play-traits-panel';
import { CharacterDeathMoveModal, useRestHandler } from './shared';

const COMBAT_GROUPS = [
  { id: 'combat-vitals', label: 'Vitals' },
  { id: 'combat-stats', label: 'Stats' },
  { id: 'combat-status', label: 'Status' },
  { id: 'combat-gear', label: 'Gear' },
  { id: 'combat-actions', label: 'Actions' },
] as const;

/** Fight-ready mini-app — vitals, fight stats, status, and worn gear. */
export function CombatSection({ state, handlers }: TabProps) {
  const bonusHopeSlots = state.companion?.training.lightInTheDark ? 1 : 0;
  const handleRest = useRestHandler(state, handlers);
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

  return (
    <>
      <CharacterDeathMoveModal state={state} handlers={handlers} />
      <SheetFlowSurface className="sheet-flow-surface-combat sheet-flow-surface-play">
        <SheetFlowRail items={[...COMBAT_GROUPS]} />
        <SheetFlowZones>
          <SheetFlowZone
            id="combat-vitals"
            title="Fight vitals"
            hint="HP, stress, hope, armor, and scars"
            variant="lite"
            defaultOpen
          >
            <div className="play-combat-stack">
              <QuickVitalsInfo
                resources={state.resources}
                hopeState={state.hopeWithScars}
                onResourcesChange={handleResourcesChange}
                onHopeChange={handlers.setHopeWithScars}
                bonusHopeSlots={bonusHopeSlots}
                conditions={state.conditions}
                onConditionsChange={handlers.setConditions}
              />
              <PlayHopeScarsPanel state={state} handlers={handlers} />
              <PlayDamageShortcut state={state} handlers={handlers} />
              <SheetSectionGuard section="rest" preferences={state.quickView}>
                <PlayRestShortcut
                  state={state}
                  handlers={handlers}
                  onRest={handleRest}
                />
              </SheetSectionGuard>
            </div>
          </SheetFlowZone>

          <SheetFlowZone
            id="combat-stats"
            title="Fight stats"
            hint="Evasion, proficiency, thresholds, and trait rolls"
            variant="lite"
            defaultOpen
          >
            <div className="play-combat-stack">
              <PlayFightStats state={state} handlers={handlers} />
              <PlayTraitsPanel state={state} handlers={handlers} compact />
            </div>
          </SheetFlowZone>

          <SheetFlowZone
            id="combat-status"
            title="Status & bonuses"
            hint="Conditions, active effects, and bonus toggles"
            variant="lite"
            defaultOpen
          >
            <PlayStatusPanel state={state} handlers={handlers} />
          </SheetFlowZone>

          <SheetFlowZone
            id="combat-gear"
            title="Fight gear"
            hint="Active loadout — tap to exhaust, swap vault cards in one action"
            variant="lite"
            defaultOpen
          >
            <div className="play-combat-gear space-y-4">
              <LoadoutDisplay
                selection={state.loadout}
                onChange={handlers.setLoadout}
                classDomains={classDomains}
                tier={tier}
                mode="play"
                activeOnly
                hideHeader
                cardUsage={state.cardUsage}
                onCardUsageChange={playLoadout.handleCardUsageChange}
                className="sheet-loadout-block"
              />
              <EquipmentDisplay
                equipment={state.equipment}
                onChange={handlers.setEquipment}
                mode="play"
                hideHeader
              />
            </div>
          </SheetFlowZone>

          <SheetFlowZone
            id="combat-actions"
            title="Table actions"
            hint="Critical success, tag team hope spend"
            variant="lite"
          >
            <div className="play-combat-actions">
              <SheetSectionGuard
                section="gameActions"
                preferences={state.quickView}
              >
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
            </div>
          </SheetFlowZone>
        </SheetFlowZones>
      </SheetFlowSurface>
    </>
  );
}
