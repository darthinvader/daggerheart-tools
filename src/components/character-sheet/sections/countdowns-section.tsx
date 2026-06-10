import { CountdownTracker } from '@/components/countdown-tracker';
import type { TabProps } from '@/components/demo/demo-types';
import { SheetSectionGuard } from '@/components/shared/sheet-section-guard';
import { useCompactSheet } from '@/hooks/use-compact-sheet';
import { COUNTDOWNS_ZONES } from '@/lib/character-sheet/section-zones';

import {
  SheetFlowSurface,
  SheetFlowZone,
  SheetFlowZones,
} from '../section-layout';

/** Session: countdown trackers for scene and session clocks. */
export function CountdownsSection({ state, handlers }: TabProps) {
  const isCompact = useCompactSheet();
  const tracker = (
    <SheetSectionGuard section="countdowns" preferences={state.quickView}>
      <CountdownTracker
        countdowns={state.countdowns}
        onChange={handlers.setCountdowns}
      />
    </SheetSectionGuard>
  );

  if (isCompact) {
    return (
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
  }

  return (
    <div className="sheet-section sheet-section-countdowns">{tracker}</div>
  );
}
