import { useCallback, useState } from 'react';

import type { TabProps } from '@/components/character-sheet/types';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
  applyStressWithOverflow,
  shouldAddVulnerableFromStress,
} from '@/lib/mechanics/stress-hp-utils';
import type { TableAction } from '@/lib/schemas/character-state';
import { cn } from '@/lib/utils';

import { useCombatPanelSortedItems } from './combat-item-order-context';
import { CombatFlowList, CombatFlowRow } from './combat-panel-ui';

interface CombatTableActionsProps {
  actions: TableAction[];
  state: TabProps['state'];
  handlers: TabProps['handlers'];
  variant?: 'default' | 'combat';
}

function formatDelta(value: number, resource: 'Hope' | 'Stress'): string {
  if (value === 0) return `no ${resource} change`;
  const verb = value > 0 ? 'gain' : 'spend';
  return `${verb} ${Math.abs(value)} ${resource}`;
}

/** One-tap custom shortcuts — applies hope/stress deltas; confirms when both are set. */
export function CombatTableActions({
  actions,
  state,
  handlers,
  variant = 'default',
}: CombatTableActionsProps) {
  const [pendingAction, setPendingAction] = useState<TableAction | null>(null);
  const bonusHopeSlots = state.companion?.training.lightInTheDark ? 1 : 0;
  const maxHope =
    state.hopeWithScars.max +
    (state.hopeWithScars.extraSlots ?? 0) +
    bonusHopeSlots;

  const applyAction = useCallback(
    (action: TableAction) => {
      if (action.stressDelta != null && action.stressDelta !== 0) {
        const targetStress =
          state.resources.stress.current + action.stressDelta;
        const result = applyStressWithOverflow(
          state.resources.stress.current,
          state.resources.stress.max,
          state.resources.hp.current,
          targetStress
        );

        handlers.setResources({
          ...state.resources,
          stress: { ...state.resources.stress, current: result.newStress },
          hp: { ...state.resources.hp, current: result.newHp },
        });

        if (
          result.shouldBecomeVulnerable &&
          shouldAddVulnerableFromStress(
            result.newStress,
            state.resources.stress.max,
            state.conditions.items
          )
        ) {
          handlers.setConditions({
            ...state.conditions,
            items: [...state.conditions.items, 'Vulnerable'],
          });
        }
      }

      if (action.hopeDelta != null && action.hopeDelta !== 0) {
        const nextHope = Math.max(
          0,
          Math.min(maxHope, state.hopeWithScars.current + action.hopeDelta)
        );
        handlers.setHopeWithScars({
          ...state.hopeWithScars,
          current: nextHope,
        });
      }
    },
    [handlers, maxHope, state]
  );

  const handleTap = useCallback(
    (action: TableAction) => {
      const hopeSet = action.hopeDelta != null;
      const stressSet = action.stressDelta != null;
      if (!hopeSet && !stressSet) return;

      if (hopeSet && stressSet) {
        setPendingAction(action);
        return;
      }

      applyAction(action);
    },
    [applyAction]
  );

  const { sortedItems, getReorderProps } = useCombatPanelSortedItems(
    actions,
    action => action.id
  );

  if (sortedItems.length === 0) return null;

  const actionList =
    variant === 'combat' ? (
      <CombatFlowList variant="grid" itemCount={sortedItems.length}>
        {sortedItems.map((action, index) => (
          <CombatFlowRow
            key={action.id}
            itemKey={action.id}
            name={action.label}
            meta={action.costHint}
            description={action.description}
            tone="action"
            active
            onClick={() => handleTap(action)}
            {...getReorderProps(action.id, index)}
          />
        ))}
      </CombatFlowList>
    ) : (
      <div className="flex flex-wrap gap-2">
        {actions.map(action => (
          <Button
            key={action.id}
            type="button"
            variant="outline"
            size="sm"
            title={action.description}
            onClick={() => handleTap(action)}
          >
            {action.label}
            {action.costHint ? (
              <span className="text-muted-foreground ml-1 text-xs">
                {action.costHint}
              </span>
            ) : null}
          </Button>
        ))}
      </div>
    );

  return (
    <>
      <div className={cn(variant === 'combat' && 'combat-table-actions-track')}>
        {actionList}
      </div>

      <AlertDialog
        open={pendingAction != null}
        onOpenChange={open => {
          if (!open) setPendingAction(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Apply {pendingAction?.label ?? 'shortcut'}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {pendingAction ? (
                <>
                  This shortcut changes both Hope and Stress:{' '}
                  {formatDelta(pendingAction.hopeDelta ?? 0, 'Hope')} and{' '}
                  {formatDelta(pendingAction.stressDelta ?? 0, 'Stress')}.
                </>
              ) : null}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pendingAction) applyAction(pendingAction);
                setPendingAction(null);
              }}
            >
              Apply
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
