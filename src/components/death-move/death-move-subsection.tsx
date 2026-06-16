import { ArrowLeft, Skull } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import { DEATH_MOVE_OPTIONS } from './constants';
import {
  DeathMoveFlowActions,
  DeathMoveFlowBody,
} from './death-move-flow-parts';
import type { DeathMoveResult, DeathMoveType } from './types';
import { useDeathMoveFlow } from './use-death-move-flow';

interface DeathMoveSubsectionProps {
  characterLevel: number;
  characterName?: string;
  onExecuteMove: (moveType: DeathMoveType) => DeathMoveResult;
  onAllocateClearing?: (hpAmount: number, stressAmount: number) => void;
  onDismiss?: () => void;
  onComplete?: () => void;
  className?: string;
}

/** Inline death move flow — list → detail → choose, like heritage pickers. */
export function DeathMoveSubsection({
  characterLevel,
  characterName = 'Your character',
  onExecuteMove,
  onAllocateClearing,
  onDismiss,
  onComplete,
  className,
}: DeathMoveSubsectionProps) {
  const flow = useDeathMoveFlow({
    onExecuteMove,
    onAllocateClearing,
    onComplete,
  });

  const handleDismiss = () => {
    flow.resetFlow();
    onDismiss?.();
  };

  const detailOption = flow.pickDetailId
    ? DEATH_MOVE_OPTIONS.find(option => option.type === flow.pickDetailId)
    : undefined;
  const showFoot = flow.phase !== 'selecting' || Boolean(flow.pickDetailId);

  return (
    <section
      className={cn(
        'death-move-subsection build-vital-card build-vital-card-death',
        flow.pickDetailId && 'death-move-subsection-detail',
        className
      )}
      aria-label="Death move required"
    >
      <header className="build-vital-card-head death-move-subsection-head">
        <Skull
          className="build-vital-card-icon build-vital-card-icon-critical"
          aria-hidden
        />
        <div className="build-vital-card-title">
          <span className="build-vital-card-label">
            {detailOption ? detailOption.name : 'Death move'}
          </span>
          <span className="death-move-subsection-desc">
            {detailOption
              ? 'Review the move, then choose below.'
              : `${characterName} marked their last HP`}
          </span>
        </div>
        {flow.pickDetailId ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="death-move-subsection-back h-7 shrink-0 px-2 text-xs"
            onClick={flow.closePickDetail}
          >
            <ArrowLeft className="mr-1 size-3.5" aria-hidden />
            Back
          </Button>
        ) : onDismiss ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="death-move-subsection-back h-7 shrink-0 px-2 text-xs"
            onClick={handleDismiss}
          >
            <ArrowLeft className="mr-1 size-3.5" aria-hidden />
            Back
          </Button>
        ) : null}
      </header>

      <div className="death-move-subsection-body">
        <DeathMoveFlowBody
          characterLevel={characterLevel}
          characterName={characterName}
          phase={flow.phase}
          selectedMove={flow.selectedMove}
          pickDetailId={flow.pickDetailId}
          result={flow.result}
          hpAllocation={flow.hpAllocation}
          onSelectMove={flow.setSelectedMove}
          onOpenPickDetail={flow.openPickDetail}
          onHpAllocationChange={flow.setHpAllocation}
        />
      </div>

      {showFoot ? (
        <footer className="death-move-subsection-foot">
          <DeathMoveFlowActions
            phase={flow.phase}
            selectedMove={flow.selectedMove}
            pickDetailId={flow.pickDetailId}
            survived={flow.result?.survived}
            layout="subsection"
            onClose={flow.handleClose}
            onDismiss={handleDismiss}
            onConfirmSelection={flow.handleConfirmSelection}
            onChooseFromDetail={flow.handleChooseFromDetail}
            onConfirmAllocation={flow.handleConfirmAllocation}
            onGoBack={flow.handleGoBack}
            onConfirmBlaze={flow.handleConfirmBlaze}
          />
        </footer>
      ) : null}
    </section>
  );
}
