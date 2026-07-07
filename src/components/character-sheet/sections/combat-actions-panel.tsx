import { useCallback, useMemo, useState } from 'react';

import type { TabProps } from '@/components/character-sheet/types';
import { SheetSectionGuard } from '@/components/shared/sheet-section-guard';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  clearStressOnCriticalSuccess,
  TAG_TEAM_HOPE_COST,
  tryTagTeam,
} from '@/lib/mechanics/stress-hp-utils';
import { isSheetSectionEnabled } from '@/lib/schemas/quick-view';
import { cn } from '@/lib/utils';

import { useCombatPanelSortedItems } from './combat-item-order-context';
import {
  CombatAxis,
  CombatFlowList,
  CombatFlowRow,
  CombatPanel,
} from './combat-panel-ui';
import { CombatTableActions } from './combat-table-actions';

interface CombatActionsPanelProps extends TabProps {
  className?: string;
  gameActionsCallbacks: {
    onStressChange: (newStress: number) => void;
    onHopeChange: (newHope: number) => void;
    onTagTeamUsed: () => void;
  };
}

function CombatGameActions({
  state,
  callbacks,
}: {
  state: {
    currentStress: number;
    maxStress: number;
    currentHope: number;
    tagTeamUsedThisSession: boolean;
  };
  callbacks: CombatActionsPanelProps['gameActionsCallbacks'];
}) {
  const [showTagTeamDialog, setShowTagTeamDialog] = useState(false);
  const [tagTeamError, setTagTeamError] = useState<string | null>(null);

  const handleCriticalSuccess = useCallback(() => {
    callbacks.onStressChange(clearStressOnCriticalSuccess(state.currentStress));
  }, [state.currentStress, callbacks]);

  const actionChips = useMemo(
    () => [
      {
        key: 'critical-success',
        label: 'Critical success',
        detail: 'clear 1 stress',
        description: 'After a critical success, clear 1 Stress.',
        active: state.currentStress > 0,
        onClick: state.currentStress > 0 ? handleCriticalSuccess : undefined,
      },
      {
        key: 'tag-team',
        label: 'Tag team',
        detail: state.tagTeamUsedThisSession
          ? 'used this session'
          : `${TAG_TEAM_HOPE_COST} Hope`,
        description: 'Spend Hope to help an ally attack. Once per session.',
        active: !state.tagTeamUsedThisSession,
        onClick: state.tagTeamUsedThisSession
          ? undefined
          : () => setShowTagTeamDialog(true),
      },
    ],
    [handleCriticalSuccess, state.currentStress, state.tagTeamUsedThisSession]
  );

  const { sortedItems: sortedChips, getReorderProps } =
    useCombatPanelSortedItems(actionChips, chip => chip.key);

  const handleTagTeamAttempt = useCallback(() => {
    const result = tryTagTeam(state.currentHope, state.tagTeamUsedThisSession);
    if (result.success) {
      callbacks.onHopeChange(result.newHope);
      callbacks.onTagTeamUsed();
      setShowTagTeamDialog(false);
      setTagTeamError(null);
    } else {
      setTagTeamError(result.errorMessage ?? 'Cannot use Tag Team');
    }
  }, [state.currentHope, state.tagTeamUsedThisSession, callbacks]);

  return (
    <>
      <CombatFlowList variant="grid" itemCount={sortedChips.length}>
        {sortedChips.map((chip, index) => (
          <CombatFlowRow
            key={chip.key}
            itemKey={chip.key}
            name={chip.label}
            meta={chip.detail}
            description={chip.description}
            tone="action"
            active={chip.active}
            onClick={chip.onClick}
            {...getReorderProps(chip.key, index)}
          />
        ))}
      </CombatFlowList>

      <Dialog open={showTagTeamDialog} onOpenChange={setShowTagTeamDialog}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Tag Team</DialogTitle>
            <DialogDescription>
              Spend {TAG_TEAM_HOPE_COST} Hope to help an ally. Once per session.
            </DialogDescription>
          </DialogHeader>
          {tagTeamError ? (
            <p className="text-destructive text-sm">{tagTeamError}</p>
          ) : null}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowTagTeamDialog(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleTagTeamAttempt}>Use Tag Team</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

/** SRD + custom shortcuts in combat chip layout. */
export function CombatActionsPanel({
  state,
  handlers,
  gameActionsCallbacks,
  className,
}: CombatActionsPanelProps) {
  const showTableActions = isSheetSectionEnabled(
    state.quickView,
    'tableActions'
  );
  const tableActions = state.tableActions ?? [];

  return (
    <CombatPanel className={cn('combat-actions-panel', className)}>
      <SheetSectionGuard section="gameActions" preferences={state.quickView}>
        <CombatAxis from="SRD actions" />
        <CombatGameActions
          state={{
            currentStress: state.resources.stress.current,
            maxStress: state.resources.stress.max,
            currentHope: state.hopeWithScars.current,
            tagTeamUsedThisSession:
              state.restState?.tagTeamUsedThisSession ?? false,
          }}
          callbacks={gameActionsCallbacks}
        />
      </SheetSectionGuard>

      {showTableActions && tableActions.length > 0 ? (
        <>
          <CombatAxis from="Your shortcuts" />
          <CombatTableActions
            actions={tableActions}
            state={state}
            handlers={handlers}
            variant="combat"
          />
        </>
      ) : null}
    </CombatPanel>
  );
}
