import { useCallback, useState } from 'react';

import type { DeathMoveFlowPhase } from './death-move-flow-parts';
import type { DeathMoveResult, DeathMoveType } from './types';

interface UseDeathMoveFlowOptions {
  onExecuteMove: (moveType: DeathMoveType) => DeathMoveResult;
  onAllocateClearing?: (hpAmount: number, stressAmount: number) => void;
  onComplete?: () => void;
}

export function useDeathMoveFlow({
  onExecuteMove,
  onAllocateClearing,
  onComplete,
}: UseDeathMoveFlowOptions) {
  const [selectedMove, setSelectedMove] = useState<DeathMoveType | null>(null);
  const [pickDetailId, setPickDetailId] = useState<DeathMoveType | null>(null);
  const [result, setResult] = useState<DeathMoveResult | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [hpAllocation, setHpAllocation] = useState(0);
  const [allocationConfirmed, setAllocationConfirmed] = useState(false);

  const resetFlow = useCallback(() => {
    setSelectedMove(null);
    setPickDetailId(null);
    setResult(null);
    setIsConfirming(false);
    setHpAllocation(0);
    setAllocationConfirmed(false);
  }, []);

  const handleExecute = useCallback(
    (moveType: DeathMoveType) => {
      const moveResult = onExecuteMove(moveType);
      setResult(moveResult);
      if (moveResult.needsAllocation && moveResult.clearingValue) {
        setHpAllocation(moveResult.clearingValue);
      }
    },
    [onExecuteMove]
  );

  const openPickDetail = useCallback((moveType: DeathMoveType) => {
    setPickDetailId(moveType);
  }, []);

  const closePickDetail = useCallback(() => {
    setPickDetailId(null);
  }, []);

  const handleConfirmAllocation = useCallback(() => {
    if (!result?.clearingValue) return;
    const stressAmount = result.clearingValue - hpAllocation;
    onAllocateClearing?.(hpAllocation, stressAmount);
    setResult({
      ...result,
      hpCleared: hpAllocation,
      stressCleared: stressAmount,
      needsAllocation: false,
    });
    setAllocationConfirmed(true);
  }, [hpAllocation, onAllocateClearing, result]);

  const handleClose = useCallback(() => {
    resetFlow();
    onComplete?.();
  }, [onComplete, resetFlow]);

  const handleConfirmSelection = useCallback(
    (moveType?: DeathMoveType) => {
      const move = moveType ?? selectedMove;
      if (!move) return;
      setSelectedMove(move);
      setPickDetailId(null);
      if (move === 'blaze_of_glory') {
        setIsConfirming(true);
        return;
      }
      handleExecute(move);
    },
    [handleExecute, selectedMove]
  );

  const handleChooseFromDetail = useCallback(
    (moveType: DeathMoveType) => {
      handleConfirmSelection(moveType);
    },
    [handleConfirmSelection]
  );

  const handleGoBack = useCallback(() => {
    if (isConfirming) {
      setIsConfirming(false);
      return;
    }
    if (pickDetailId) {
      setPickDetailId(null);
      return;
    }
    if (result?.needsAllocation && !allocationConfirmed) {
      setResult(null);
      setSelectedMove(null);
      setHpAllocation(0);
    }
  }, [
    allocationConfirmed,
    isConfirming,
    pickDetailId,
    result?.needsAllocation,
  ]);

  const handleConfirmBlaze = useCallback(() => {
    setIsConfirming(false);
    if (selectedMove) handleExecute(selectedMove);
  }, [handleExecute, selectedMove]);

  const needsAllocation =
    Boolean(result?.needsAllocation && result.clearingValue) &&
    !allocationConfirmed;

  const phase: DeathMoveFlowPhase = result
    ? needsAllocation
      ? 'allocating'
      : 'result'
    : isConfirming
      ? 'confirming'
      : 'selecting';

  return {
    selectedMove,
    setSelectedMove,
    pickDetailId,
    openPickDetail,
    closePickDetail,
    result,
    hpAllocation,
    setHpAllocation,
    phase,
    needsAllocation,
    handleChooseFromDetail,
    handleConfirmAllocation,
    handleClose,
    handleConfirmSelection,
    handleGoBack,
    handleConfirmBlaze,
    resetFlow,
  };
}
