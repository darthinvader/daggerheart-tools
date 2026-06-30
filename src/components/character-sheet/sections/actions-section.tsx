import { useMemo } from 'react';

import type { TabProps } from '@/components/character-sheet/types';
import { TableActionsPanel } from '@/components/table-actions/actions-studio';
import { getSectionGridConfig } from '@/lib/character-sheet/section-grid';
import { ACTIONS_ZONES } from '@/lib/character-sheet/section-zones';

import {
  SheetFlowRail,
  SheetFlowSurface,
  SheetFlowZone,
  SheetFlowZones,
} from '../sheet-flow-layout';
import { CombatPanel } from './combat-panel-ui';
import { SheetSectionGridShell } from './sheet-section-grid-shell';

const ACTIONS_GRID = getSectionGridConfig('actions');

const ACTIONS_RAIL = [
  {
    id: ACTIONS_ZONES.tableActions,
    label: ACTIONS_GRID.labels['table-actions'],
  },
] as const;

/** Build: custom table action shortcuts (SRD actions stay in Combat). */
export function ActionsSection(props: TabProps) {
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
      'table-actions': (
        <CombatPanel className="actions-table-panel">
          <TableActionsPanel {...panelProps} />
        </CombatPanel>
      ),
    }),
    [panelProps]
  );

  const mobile = (
    <SheetFlowSurface className="sheet-flow-surface-build">
      <SheetFlowRail items={[...ACTIONS_RAIL]} />
      <SheetFlowZones>
        <SheetFlowZone
          id={ACTIONS_ZONES.tableActions}
          title={ACTIONS_GRID.labels['table-actions']}
          hint={ACTIONS_GRID.hints['table-actions']}
          variant="lite"
          defaultOpen
        >
          <TableActionsPanel {...props} surface="flow" />
        </SheetFlowZone>
      </SheetFlowZones>
    </SheetFlowSurface>
  );

  return (
    <SheetSectionGridShell
      sectionId="actions"
      state={state}
      handlers={handlers}
      panels={panels}
      mobile={mobile}
    />
  );
}
