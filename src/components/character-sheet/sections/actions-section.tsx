import { useMemo } from 'react';

import type { TabProps } from '@/components/demo/demo-types';
import { SheetSectionGuard } from '@/components/shared/sheet-section-guard';
import { TableActionsDisplay } from '@/components/table-actions/table-actions-display';

import { CharacterSectionPane } from '../section-layout';
import { CombatPanel } from './combat-panel-ui';
import { SheetSectionGridShell } from './sheet-section-grid-shell';

/** Build: custom table action shortcuts (SRD actions stay in Combat). */
export function ActionsSection({ state, handlers }: TabProps) {
  const editor = (
    <SheetSectionGuard section="tableActions" preferences={state.quickView}>
      <TableActionsDisplay
        actions={state.tableActions}
        onChange={handlers.setTableActions}
      />
    </SheetSectionGuard>
  );

  const panels = useMemo(
    () => ({
      'table-actions': (
        <CombatPanel>
          {editor}
          <p className="sheet-section-actions-ref mt-3">
            Built-in SRD actions (Critical Success, Tag Team, etc.) appear in
            Combat and are not editable here.
          </p>
        </CombatPanel>
      ),
    }),
    [editor]
  );

  const mobile = <CharacterSectionPane>{editor}</CharacterSectionPane>;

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
