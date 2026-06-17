import type { TabProps } from '@/components/demo/demo-types';
import type { RestStudioSurface } from '@/components/rest/rest-studio-context';
import { SheetSectionGuard } from '@/components/shared/sheet-section-guard';
import {
  StudioPanelRoot,
  StudioPanelShell,
} from '@/components/shared/studio-panel-shell';
import { TableActionsDisplay } from '@/components/table-actions/table-actions-display';

import { ActionsStudioBody } from './actions-studio-parts';

type ActionsPanelProps = Pick<TabProps, 'state' | 'handlers'> & {
  surface?: RestStudioSurface;
};

function ActionsStudioPanel({ state, handlers, surface }: ActionsPanelProps) {
  return (
    <StudioPanelShell
      namespace="actions"
      subsection="table-actions"
      surface={surface}
      scrollClassName="actions-studio-scroll"
      dataTierAttr="data-actions-tier"
    >
      <ActionsStudioBody surface={surface}>
        <SheetSectionGuard section="tableActions" preferences={state.quickView}>
          <TableActionsDisplay
            actions={state.tableActions}
            onChange={handlers.setTableActions}
          />
        </SheetSectionGuard>
        <p className="actions-studio-ref text-muted-foreground mt-2 text-xs leading-snug">
          Built-in SRD actions (Critical Success, Tag Team, etc.) appear in
          Combat and are not editable here.
        </p>
      </ActionsStudioBody>
    </StudioPanelShell>
  );
}

export function TableActionsPanel(props: ActionsPanelProps) {
  return (
    <StudioPanelRoot surface={props.surface}>
      <ActionsStudioPanel {...props} />
    </StudioPanelRoot>
  );
}
