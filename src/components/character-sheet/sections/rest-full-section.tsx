import { useMemo } from 'react';

import type { TabProps } from '@/components/demo/demo-types';
import { DowntimeMoves } from '@/components/downtime-moves';
import {
  RestLongRestPanel,
  RestShortRestPanel,
} from '@/components/rest/rest-studio';
import { SheetSectionGuard } from '@/components/shared/sheet-section-guard';
import { REST_ZONES } from '@/lib/character-sheet/section-zones';

import {
  SheetFlowSurface,
  SheetFlowZone,
  SheetFlowZones,
} from '../section-layout';
import { CombatPanel } from './combat-panel-ui';
import { useRestHandler } from './shared';
import { SheetSectionGridShell } from './sheet-section-grid-shell';

/** At-table rest — inline short/long recovery + downtime journal. */
export function RestFullSection({ state, handlers }: TabProps) {
  const handleRest = useRestHandler(state, handlers);

  const panels = useMemo(
    () => ({
      'short-rest': (
        <CombatPanel className="rest-short-panel">
          <SheetSectionGuard section="rest" preferences={state.quickView}>
            <RestShortRestPanel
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
            <RestLongRestPanel
              state={state}
              handlers={handlers}
              onRest={handleRest}
            />
          </SheetSectionGuard>
        </CombatPanel>
      ),
      downtime: (
        <CombatPanel>
          <SheetSectionGuard section="downtime" preferences={state.quickView}>
            <DowntimeMoves
              activities={state.downtimeActivities}
              onChange={handlers.setDowntimeActivities}
              embedded
            />
          </SheetSectionGuard>
        </CombatPanel>
      ),
    }),
    [state, handlers, handleRest]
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
            <RestShortRestPanel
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
            <RestLongRestPanel
              state={state}
              handlers={handlers}
              onRest={handleRest}
              surface="flow"
            />
          </SheetSectionGuard>
        </SheetFlowZone>
        <SheetFlowZone
          id={REST_ZONES.downtime}
          title="Downtime moves"
          hint="Between-session projects and recovery"
          variant="lite"
        >
          <SheetSectionGuard section="downtime" preferences={state.quickView}>
            <DowntimeMoves
              activities={state.downtimeActivities}
              onChange={handlers.setDowntimeActivities}
            />
          </SheetSectionGuard>
        </SheetFlowZone>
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
