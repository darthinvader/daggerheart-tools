import { useMemo } from 'react';

import {
  BeastformActiveStudioPanel,
  BeastformControlsStudioPanel,
} from '@/components/beastform/beastform-studio';
import type { TabProps } from '@/components/character-sheet/types';
import { getSectionGridConfig } from '@/lib/character-sheet/section-grid';
import { BEASTFORM_ZONES } from '@/lib/character-sheet/section-zones';

import {
  SheetFlowRail,
  SheetFlowSurface,
  SheetFlowZone,
  SheetFlowZones,
} from '../sheet-flow-layout';
import { CombatPanel } from './combat-panel-ui';
import { SheetSectionGridShell } from './sheet-section-grid-shell';

const BEASTFORM_GRID = getSectionGridConfig('beastform');

const BEASTFORM_RAIL = [
  { id: BEASTFORM_ZONES.controls, label: BEASTFORM_GRID.labels.controls },
  {
    id: BEASTFORM_ZONES.activeForm,
    label: BEASTFORM_GRID.labels['active-form'],
  },
] as const;

/** Build: beastform setup — nav hidden unless enabled. */
export function BeastformSheetSection(props: TabProps) {
  const { state, handlers } = props;

  const panelProps = useMemo(
    () => ({
      state,
      handlers,
      surface: 'grid' as const,
    }),
    [state, handlers]
  );

  const panels = useMemo(
    () => ({
      controls: (
        <CombatPanel className="beastform-controls-panel">
          <BeastformControlsStudioPanel {...panelProps} />
        </CombatPanel>
      ),
      'active-form': (
        <CombatPanel className="beastform-active-panel">
          <BeastformActiveStudioPanel {...panelProps} />
        </CombatPanel>
      ),
    }),
    [panelProps]
  );

  const mobile = (
    <SheetFlowSurface className="sheet-flow-surface-build">
      <SheetFlowRail items={[...BEASTFORM_RAIL]} />
      <SheetFlowZones>
        <SheetFlowZone
          id={BEASTFORM_ZONES.controls}
          title={BEASTFORM_GRID.labels.controls}
          hint={BEASTFORM_GRID.hints.controls}
          variant="lite"
          defaultOpen
        >
          <BeastformControlsStudioPanel {...props} surface="flow" />
        </SheetFlowZone>
        <SheetFlowZone
          id={BEASTFORM_ZONES.activeForm}
          title={BEASTFORM_GRID.labels['active-form']}
          hint={BEASTFORM_GRID.hints['active-form']}
          variant="lite"
        >
          <BeastformActiveStudioPanel {...props} surface="flow" />
        </SheetFlowZone>
      </SheetFlowZones>
    </SheetFlowSurface>
  );

  return (
    <SheetSectionGridShell
      sectionId="beastform"
      state={state}
      handlers={handlers}
      panels={panels}
      mobile={mobile}
    />
  );
}
