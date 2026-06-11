import { useMemo } from 'react';

import { CountdownTracker } from '@/components/countdown-tracker';
import type { TabProps } from '@/components/demo/demo-types';
import { SheetSectionGuard } from '@/components/shared/sheet-section-guard';
import { COUNTDOWNS_ZONES } from '@/lib/character-sheet/section-zones';

import {
  SheetFlowSurface,
  SheetFlowZone,
  SheetFlowZones,
} from '../section-layout';
import { CombatPanel } from './combat-panel-ui';
import { SheetSectionGridShell } from './sheet-section-grid-shell';

/** Session: countdown trackers for scene and session clocks. */
export function CountdownsSection({ state, handlers }: TabProps) {
  const tracker = (
    <SheetSectionGuard section="countdowns" preferences={state.quickView}>
      <CountdownTracker
        countdowns={state.countdowns}
        onChange={handlers.setCountdowns}
        embedded
      />
    </SheetSectionGuard>
  );

  const panels = useMemo(
    () => ({
      tracker: <CombatPanel>{tracker}</CombatPanel>,
    }),
    [tracker]
  );

  const mobile = (
    <SheetFlowSurface>
      <SheetFlowZones>
        <SheetFlowZone
          id={COUNTDOWNS_ZONES.tracker}
          title="Countdowns"
          hint="Scene and session clocks"
          variant="lite"
          defaultOpen
        >
          {tracker}
        </SheetFlowZone>
      </SheetFlowZones>
    </SheetFlowSurface>
  );

  return (
    <SheetSectionGridShell
      sectionId="countdowns"
      state={state}
      handlers={handlers}
      panels={panels}
      mobile={mobile}
    />
  );
}
