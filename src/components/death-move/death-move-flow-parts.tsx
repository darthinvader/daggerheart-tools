import { Check } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Flame } from '@/lib/icons';

import { DEATH_MOVE_OPTIONS } from './constants';
import {
  DeathMoveOptionCard,
  DeathMoveOptionDetailView,
  DeathMoveOptionListTile,
} from './death-move-option-card';
import { DeathMoveResultDisplay } from './death-move-result-display';
import type { DeathMoveResult, DeathMoveType } from './types';

export type DeathMoveFlowPhase =
  | 'selecting'
  | 'confirming'
  | 'allocating'
  | 'result';

export function DeathMoveSelectionContent({
  characterLevel,
  selectedMove,
  pickDetailId,
  onSelect,
  onOpenPickDetail,
  variant = 'subsection',
}: {
  characterLevel: number;
  selectedMove: DeathMoveType | null;
  pickDetailId?: DeathMoveType | null;
  onSelect: (type: DeathMoveType) => void;
  onOpenPickDetail?: (type: DeathMoveType) => void;
  variant?: 'modal' | 'subsection';
}) {
  if (variant === 'subsection' && pickDetailId) {
    return <DeathMoveOptionDetailView type={pickDetailId} />;
  }

  if (variant === 'subsection') {
    return (
      <>
        <p className="death-move-subsection-lead">
          Level <strong>{characterLevel}</strong> — tap a move to read it, then
          choose.
        </p>
        <div
          className="death-move-pick-list"
          role="group"
          aria-label="Death moves"
        >
          {DEATH_MOVE_OPTIONS.map(option => (
            <DeathMoveOptionListTile
              key={option.type}
              type={option.type}
              onOpen={() => onOpenPickDetail?.(option.type)}
            />
          ))}
        </div>
      </>
    );
  }

  return (
    <>
      <p className="death-move-subsection-lead">
        Choose how to face death. Your current level is{' '}
        <span className="font-bold">{characterLevel}</span>.
      </p>
      <div
        className="death-move-option-list"
        role="group"
        aria-label="Death moves"
      >
        {DEATH_MOVE_OPTIONS.map(option => (
          <DeathMoveOptionCard
            key={option.type}
            type={option.type}
            isSelected={selectedMove === option.type}
            onSelect={onSelect}
            variant="modal"
          />
        ))}
      </div>
    </>
  );
}

export function DeathMoveBlazeConfirmContent({
  characterName,
}: {
  characterName: string;
}) {
  return (
    <div className="death-move-blaze-confirm">
      <div className="death-move-blaze-warning">
        <h4 className="death-move-blaze-warning-title">Blaze of Glory</h4>
        <p className="death-move-blaze-warning-copy">
          <strong>{characterName}</strong> will die after one critically
          successful action. This cannot be undone.
        </p>
      </div>
      <p className="death-move-subsection-lead">
        Are you sure you want to proceed?
      </p>
    </div>
  );
}

export function DeathMoveClearingAllocationContent({
  clearingValue,
  hpAllocation,
  onHpAllocationChange,
}: {
  clearingValue: number;
  hpAllocation: number;
  onHpAllocationChange: (hp: number) => void;
}) {
  const stressAllocation = clearingValue - hpAllocation;

  return (
    <div className="death-move-allocation">
      <div className="death-move-allocation-banner">
        <h4 className="death-move-allocation-title">Clear points</h4>
        <p className="death-move-allocation-copy">
          Split <strong>{clearingValue}</strong> between HP and Stress.
        </p>
      </div>

      <div className="death-move-allocation-controls">
        <Label>
          HP to clear: <strong>{hpAllocation}</strong> | Stress to clear:{' '}
          <strong>{stressAllocation}</strong>
        </Label>
        <Slider
          value={[hpAllocation]}
          onValueChange={(values: number[]) => onHpAllocationChange(values[0])}
          min={0}
          max={clearingValue}
          step={1}
        />
        <div className="death-move-allocation-hints">
          <span>All to Stress</span>
          <span>All to HP</span>
        </div>
      </div>
    </div>
  );
}

interface DeathMoveFlowBodyProps {
  characterLevel: number;
  characterName: string;
  phase: DeathMoveFlowPhase;
  selectedMove: DeathMoveType | null;
  pickDetailId?: DeathMoveType | null;
  result: DeathMoveResult | null;
  hpAllocation: number;
  onSelectMove: (type: DeathMoveType) => void;
  onOpenPickDetail?: (type: DeathMoveType) => void;
  onHpAllocationChange: (hp: number) => void;
  variant?: 'modal' | 'subsection';
}

export function DeathMoveFlowBody({
  characterLevel,
  characterName,
  phase,
  selectedMove,
  pickDetailId,
  result,
  hpAllocation,
  onSelectMove,
  onOpenPickDetail,
  onHpAllocationChange,
  variant = 'subsection',
}: DeathMoveFlowBodyProps) {
  if (phase === 'confirming') {
    return <DeathMoveBlazeConfirmContent characterName={characterName} />;
  }

  if (phase === 'allocating' && result?.clearingValue) {
    return (
      <DeathMoveClearingAllocationContent
        clearingValue={result.clearingValue}
        hpAllocation={hpAllocation}
        onHpAllocationChange={onHpAllocationChange}
      />
    );
  }

  if (phase === 'result' && result) {
    return <DeathMoveResultDisplay result={result} />;
  }

  return (
    <DeathMoveSelectionContent
      characterLevel={characterLevel}
      selectedMove={selectedMove}
      pickDetailId={pickDetailId}
      onSelect={onSelectMove}
      onOpenPickDetail={onOpenPickDetail}
      variant={variant}
    />
  );
}

interface DeathMoveFlowActionsProps {
  phase: DeathMoveFlowPhase;
  selectedMove: DeathMoveType | null;
  pickDetailId?: DeathMoveType | null;
  survived?: boolean;
  layout?: 'modal' | 'subsection';
  onClose: () => void;
  onDismiss?: () => void;
  onConfirmSelection: (moveType?: DeathMoveType) => void;
  onChooseFromDetail?: (moveType: DeathMoveType) => void;
  onConfirmAllocation: () => void;
  onGoBack: () => void;
  onConfirmBlaze: () => void;
}

function DeathMoveChooseBar({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button type="button" className="death-move-choose-bar" onClick={onClick}>
      <Check className="size-3.5" aria-hidden />
      {label}
    </button>
  );
}

export function DeathMoveFlowActions({
  phase,
  selectedMove,
  pickDetailId,
  survived,
  layout = 'subsection',
  onClose,
  onDismiss,
  onConfirmSelection,
  onChooseFromDetail,
  onConfirmAllocation,
  onGoBack,
  onConfirmBlaze,
}: DeathMoveFlowActionsProps) {
  const actionClass =
    layout === 'subsection' ? 'death-move-subsection-actions' : undefined;
  const handleBack = onDismiss ?? onClose;

  switch (phase) {
    case 'selecting':
      if (layout === 'subsection' && pickDetailId) {
        return (
          <div
            className={cnActions(
              actionClass,
              'death-move-subsection-actions-detail'
            )}
          >
            <DeathMoveChooseBar
              label="Choose move"
              onClick={() => onChooseFromDetail?.(pickDetailId)}
            />
          </div>
        );
      }
      if (layout === 'subsection') {
        return null;
      }
      return (
        <div className={actionClass}>
          <Button variant="outline" size="sm" onClick={handleBack}>
            Back
          </Button>
          <Button
            onClick={() => onConfirmSelection()}
            disabled={!selectedMove}
            variant="destructive"
            size="sm"
            className="death-move-subsection-primary"
          >
            Make Death Move
          </Button>
        </div>
      );
    case 'confirming':
      return (
        <div className={actionClass}>
          <Button variant="outline" size="sm" onClick={onGoBack}>
            Back
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={onConfirmBlaze}
            className="death-move-subsection-primary gap-1.5"
          >
            <Flame className="size-4" /> Embrace Death
          </Button>
        </div>
      );
    case 'allocating':
      return (
        <div className={actionClass}>
          <Button variant="outline" size="sm" onClick={onGoBack}>
            Back
          </Button>
          <Button
            onClick={onConfirmAllocation}
            size="sm"
            className="death-move-subsection-primary"
          >
            Confirm Allocation
          </Button>
        </div>
      );
    case 'result':
      return (
        <div className={actionClass}>
          <Button onClick={onClose} className="death-move-subsection-primary">
            {survived ? 'Continue' : 'Acknowledge'}
          </Button>
        </div>
      );
  }
}

function cnActions(
  base: string | undefined,
  extra?: string
): string | undefined {
  if (!base && !extra) return undefined;
  return [base, extra].filter(Boolean).join(' ');
}
