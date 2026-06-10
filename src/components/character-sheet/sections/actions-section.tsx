import type { TabProps } from '@/components/demo/demo-types';
import { SheetSectionGuard } from '@/components/shared/sheet-section-guard';
import { TableActionsDisplay } from '@/components/table-actions/table-actions-display';
import { useCompactSheet } from '@/hooks/use-compact-sheet';

import { CharacterSectionPane } from '../section-layout';

/** Build: custom table action shortcuts (SRD actions stay in Combat). */
export function ActionsSection({ state, handlers }: TabProps) {
  const isCompact = useCompactSheet();

  const editor = (
    <SheetSectionGuard section="tableActions" preferences={state.quickView}>
      <TableActionsDisplay
        actions={state.tableActions}
        onChange={handlers.setTableActions}
      />
    </SheetSectionGuard>
  );

  if (isCompact) {
    return <CharacterSectionPane>{editor}</CharacterSectionPane>;
  }

  return (
    <div className="sheet-section sheet-section-actions">
      <div className="sheet-section-actions-list">{editor}</div>
      <p className="sheet-section-actions-ref">
        Built-in SRD actions (Critical Success, Tag Team, etc.) appear in Combat
        and are not editable here.
      </p>
    </div>
  );
}
