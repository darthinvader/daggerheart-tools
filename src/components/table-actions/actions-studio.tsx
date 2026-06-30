import { useCallback, useRef } from 'react';

import type { TabProps } from '@/components/character-sheet/types';
import type { RestStudioSurface } from '@/components/rest/rest-studio-context';
import { SheetSectionGuard } from '@/components/shared/sheet-section-guard';
import {
  StudioPanelRoot,
  StudioPanelShell,
  useStudioDensity,
  useStudioPanelLayout,
} from '@/components/shared/studio-panel-shell';
import { TableActionsDisplay } from '@/components/table-actions/table-actions-display';
import { createTableActionDraft } from '@/lib/schemas/character-state';

import {
  ActionsHeaderTrailing,
  ActionsStudioBody,
} from './actions-studio-parts';

type ActionsPanelProps = Pick<TabProps, 'state' | 'handlers'> & {
  surface?: RestStudioSurface;
};

function ActionsStudioPanel({ state, handlers, surface }: ActionsPanelProps) {
  const layoutTier = useStudioPanelLayout(surface);
  const { compact, sliver } = useStudioDensity(layoutTier);
  const isCompact = compact || sliver;
  const addRef = useRef<(() => void) | null>(null);

  const handleAddReady = useCallback((add: () => void) => {
    addRef.current = add;
  }, []);

  const handleHeaderAdd = useCallback(() => {
    addRef.current?.();
  }, []);

  const handleAddShortcut = useCallback(() => {
    handlers.setTableActions([...state.tableActions, createTableActionDraft()]);
  }, [handlers, state.tableActions]);

  return (
    <StudioPanelShell
      namespace="actions"
      subsection="table-actions"
      surface={surface}
      scrollClassName="actions-studio-scroll"
      dataTierAttr="data-actions-tier"
    >
      <ActionsStudioBody
        surface={surface}
        trailing={
          <ActionsHeaderTrailing
            count={state.tableActions.length}
            onAdd={handleHeaderAdd}
          />
        }
      >
        <SheetSectionGuard section="tableActions" preferences={state.quickView}>
          <TableActionsDisplay
            actions={state.tableActions}
            onChange={handlers.setTableActions}
            compact={isCompact}
            onAddReady={handleAddReady}
            onAdd={handleAddShortcut}
          />
        </SheetSectionGuard>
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
