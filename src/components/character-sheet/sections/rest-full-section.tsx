import { useCallback, useMemo } from 'react';

import type { TabProps } from '@/components/character-sheet/types';
import { DowntimePanel } from '@/components/downtime-moves';
import { RestTypeInlinePanel } from '@/components/rest/rest-studio';
import { SheetSectionGuard } from '@/components/shared/sheet-section-guard';
import { REST_ZONES } from '@/lib/character-sheet/section-zones';
import { isSheetSectionEnabled } from '@/lib/schemas/quick-view';

import {
  SheetFlowSurface,
  SheetFlowZone,
  SheetFlowZones,
} from '../sheet-flow-layout';
import { CombatPanel } from './combat-panel-ui';
import { useRestHandler } from './shared';
import { SheetSectionGridShell } from './sheet-section-grid-shell';

/** At-table rest — inline short/long recovery + project countdowns. */
export function RestFullSection({ state, handlers }: TabProps) {
  const handleRest = useRestHandler(state, handlers);
  const showDowntime =
    isSheetSectionEnabled(state.quickView, 'downtime') ||
    isSheetSectionEnabled(state.quickView, 'countdowns');

  const onDowntimeHopeChange = useCallback(
    (delta: number) => {
      handlers.setHopeWithScars({
        ...state.hopeWithScars,
        current: Math.min(
          state.hopeWithScars.max,
          state.hopeWithScars.current + delta
        ),
      });
    },
    [handlers, state.hopeWithScars]
  );

  const onDowntimeStressClear = useCallback(() => {
    if (state.resources.stress.current <= 0) return;
    handlers.setResources({
      ...state.resources,
      stress: {
        ...state.resources.stress,
        current: Math.max(0, state.resources.stress.current - 1),
      },
    });
  }, [handlers, state.resources]);

  const downtimeSharedProps = useMemo(
    () => ({
      activities: state.downtimeActivities,
      onChange: handlers.setDowntimeActivities,
      countdowns: state.countdowns,
      onCountdownsChange: handlers.setCountdowns,
      dicePrefs: state.quickView.restDice,
      onHopeChange: onDowntimeHopeChange,
      onStressClear: onDowntimeStressClear,
    }),
    [
      state.downtimeActivities,
      state.countdowns,
      state.quickView.restDice,
      handlers,
      onDowntimeHopeChange,
      onDowntimeStressClear,
    ]
  );

  const downtimePanel = showDowntime ? (
    <CombatPanel className="rest-downtime-panel">
      <DowntimePanel {...downtimeSharedProps} />
    </CombatPanel>
  ) : null;

  const panels = useMemo(
    () => ({
      'short-rest': (
        <CombatPanel className="rest-short-panel">
          <SheetSectionGuard section="rest" preferences={state.quickView}>
            <RestTypeInlinePanel
              restType="short"
              state={state}
              handlers={handlers}
              onRest={handleRest}
            />
          </SheetSectionGuard>
        </CombatPanel>
      ),
      'long-rest': (
        <CombatPanel className="rest-long-panel">
          <SheetSectionGuard section="rest" preferences={state.quickView}>
            <RestTypeInlinePanel
              restType="long"
              state={state}
              handlers={handlers}
              onRest={handleRest}
            />
          </SheetSectionGuard>
        </CombatPanel>
      ),
      downtime: downtimePanel,
    }),
    [state.quickView, handlers, handleRest, downtimePanel, downtimeSharedProps]
  );

  const mobile = (
    <SheetFlowSurface className="sheet-flow-surface-play">
      <SheetFlowZones>
        <SheetFlowZone
          id={REST_ZONES.shortRest}
          title="Short rest"
          hint="Scene break — 2 moves, 1d4+Tier recovery"
          variant="lite"
          defaultOpen
        >
          <SheetSectionGuard section="rest" preferences={state.quickView}>
            <RestTypeInlinePanel
              restType="short"
              state={state}
              handlers={handlers}
              onRest={handleRest}
              surface="flow"
            />
          </SheetSectionGuard>
        </SheetFlowZone>
        <SheetFlowZone
          id={REST_ZONES.longRest}
          title="Long rest"
          hint="Full clear moves + reset short rests"
          variant="lite"
        >
          <SheetSectionGuard section="rest" preferences={state.quickView}>
            <RestTypeInlinePanel
              restType="long"
              state={state}
              handlers={handlers}
              onRest={handleRest}
            />
          </SheetSectionGuard>
        </SheetFlowZone>
        {showDowntime ? (
          <SheetFlowZone
            id={REST_ZONES.downtime}
            title="Long-term projects"
            hint="Work on a Project during long rest — one pick advances a progress clock"
            variant="lite"
          >
            <DowntimePanel {...downtimeSharedProps} surface="flow" />
          </SheetFlowZone>
        ) : null}
      </SheetFlowZones>
    </SheetFlowSurface>
  );

  return (
    <SheetSectionGridShell
      sectionId="rest"
      state={state}
      handlers={handlers}
      panels={panels}
      mobile={mobile}
    />
  );
}
