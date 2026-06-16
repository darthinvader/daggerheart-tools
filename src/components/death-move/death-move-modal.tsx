import { Skull } from 'lucide-react';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

import {
  DeathMoveFlowActions,
  DeathMoveFlowBody,
} from './death-move-flow-parts';
import type { DeathMoveResult, DeathMoveType } from './types';
import { useDeathMoveFlow } from './use-death-move-flow';

interface DeathMoveModalProps {
  isOpen: boolean;
  onClose: () => void;
  characterLevel: number;
  characterName?: string;
  onExecuteMove: (moveType: DeathMoveType) => DeathMoveResult;
  /** Callback when player allocates clearing value between HP and Stress */
  onAllocateClearing?: (hpAmount: number, stressAmount: number) => void;
}

export function DeathMoveModal({
  isOpen,
  onClose,
  characterLevel,
  characterName = 'Your character',
  onExecuteMove,
  onAllocateClearing,
}: DeathMoveModalProps) {
  const flow = useDeathMoveFlow({
    onExecuteMove,
    onAllocateClearing,
    onComplete: onClose,
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) flow.handleClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="w-[98vw] max-w-2xl sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-destructive flex items-center gap-2">
            <Skull className="size-5" />
            Death Move Required
          </DialogTitle>
          <DialogDescription>
            {characterName} has marked their last Hit Point and must make a
            death move.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <DeathMoveFlowBody
            characterLevel={characterLevel}
            characterName={characterName}
            phase={flow.phase}
            selectedMove={flow.selectedMove}
            result={flow.result}
            hpAllocation={flow.hpAllocation}
            onSelectMove={flow.setSelectedMove}
            onHpAllocationChange={flow.setHpAllocation}
            variant="modal"
          />
        </div>

        <DialogFooter>
          <DeathMoveFlowActions
            phase={flow.phase}
            selectedMove={flow.selectedMove}
            survived={flow.result?.survived}
            layout="modal"
            onClose={flow.handleClose}
            onConfirmSelection={flow.handleConfirmSelection}
            onConfirmAllocation={flow.handleConfirmAllocation}
            onGoBack={flow.handleGoBack}
            onConfirmBlaze={flow.handleConfirmBlaze}
          />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
