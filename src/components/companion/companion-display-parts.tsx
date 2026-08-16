import { AlertTriangle, PawPrint, Trash2 } from 'lucide-react';
import { useSheetShellClasses } from '@/components/character-sheet/character-sheet-content-context';
import { SectionInlineEditFrame } from '@/components/shared/section-inline-edit-frame';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

import { CompanionEditor } from './companion-editor';
import {
  CompanionExperiencesBadges,
  CompanionHeader,
  CompanionStatsGrid,
  CompanionStressTracker,
  CompanionTrainingBadges,
} from './companion-ui-parts';
import type { CompanionDisplayVariant, CompanionState } from './types';

export interface CompanionEditState {
  isEditing: boolean;
  draft: CompanionState;
  onDraftChange: (state: CompanionState) => void;
  onEdit: () => void;
  onClose: () => void;
  onSave: () => void;
  onRemove: () => void;
}

interface CompanionEditDialogProps {
  isOpen: boolean;
  onClose: () => void;
  draft: CompanionState;
  onDraftChange: (state: CompanionState) => void;
  onSave: () => void;
  onRemove?: () => void;
  title: string;
}

function CompanionEditDialog({
  isOpen,
  onClose,
  draft,
  onDraftChange,
  onSave,
  onRemove,
  title,
}: CompanionEditDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        aria-describedby={undefined}
        className="h-full w-full overflow-y-auto sm:h-auto sm:max-h-[90vh] sm:w-[98vw] sm:max-w-2xl"
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <CompanionEditor state={draft} onChange={onDraftChange} />
        <DialogFooter className="gap-2">
          {onRemove && (
            <Button variant="destructive" onClick={onRemove}>
              Remove
            </Button>
          )}
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={onSave}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CompanionInlineEdit({
  draft,
  onDraftChange,
  onClose,
  onSave,
  onRemove,
  title,
}: {
  draft: CompanionState;
  onDraftChange: (state: CompanionState) => void;
  onClose: () => void;
  onSave: () => void;
  onRemove?: () => void;
  title: string;
}) {
  return (
    <SectionInlineEditFrame
      title={title}
      ariaLabel={title}
      onClose={onClose}
      onSave={onSave}
      footer={
        onRemove ? (
          <div className="section-inline-edit-footer flex flex-wrap justify-between gap-2">
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={onRemove}
            >
              Remove
            </Button>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onClose}
              >
                Cancel
              </Button>
              <Button type="button" size="sm" onClick={onSave}>
                Save
              </Button>
            </div>
          </div>
        ) : undefined
      }
    >
      <CompanionEditor state={draft} onChange={onDraftChange} />
    </SectionInlineEditFrame>
  );
}

function EmptyCompanionState({
  isHomebrew,
  onAdd,
  onDisable,
  hideShell = false,
}: {
  isHomebrew?: boolean;
  onAdd: () => void;
  onDisable?: () => void;
  hideShell?: boolean;
}) {
  const shell = useSheetShellClasses();

  if (hideShell) {
    return (
      <div className="notes-studio-empty flex flex-col items-center gap-2 text-center">
        <p className="text-muted-foreground text-xs">
          No companion configured
          {isHomebrew ? ' (homebrew)' : ''}.
        </p>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            className="h-7 text-xs"
            onClick={onAdd}
          >
            Add companion
          </Button>
          {onDisable ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-muted-foreground h-7 px-2"
              onClick={onDisable}
              aria-label="Disable companion section"
            >
              <Trash2 className="size-3.5" />
            </Button>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <section className={shell.shell}>
      <div className={shell.header}>
        <div className="flex items-center gap-2">
          <PawPrint className="size-5" />
          <h3 className={shell.title}>Companion</h3>
          {isHomebrew && (
            <span className="text-muted-foreground text-xs">(Homebrew)</span>
          )}
        </div>
      </div>
      <div className={cn(shell.bodyPadded, 'text-center')}>
        <PawPrint className="text-muted-foreground mx-auto mb-2 h-8 w-8" />
        <p className="text-muted-foreground mb-4 text-sm">
          No companion configured
        </p>
        <div className="flex items-center justify-center gap-2">
          <Button variant="outline" size="sm" onClick={onAdd}>
            Add Companion
          </Button>
          {onDisable && (
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground"
              onClick={onDisable}
            >
              <Trash2 className="size-4" />
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}

export function AbsentCompanion({
  isHomebrew,
  onDisable,
  hideShell,
  edit,
}: {
  isHomebrew?: boolean;
  onDisable?: () => void;
  hideShell: boolean;
  edit: CompanionEditState;
}) {
  if (hideShell && edit.isEditing) {
    return (
      <CompanionInlineEdit
        title="Add Companion"
        draft={edit.draft}
        onDraftChange={edit.onDraftChange}
        onClose={edit.onClose}
        onSave={edit.onSave}
      />
    );
  }

  return (
    <>
      <EmptyCompanionState
        isHomebrew={isHomebrew}
        onAdd={edit.onEdit}
        onDisable={onDisable}
        hideShell={hideShell}
      />
      <CompanionEditDialog
        isOpen={edit.isEditing}
        onClose={edit.onClose}
        draft={edit.draft}
        onDraftChange={edit.onDraftChange}
        onSave={edit.onSave}
        title="Add Companion"
      />
    </>
  );
}

function CompanionBody({
  companion,
  variant,
  hideShell,
  totalStressSlots,
  effectiveEvasion,
  isOutOfScene,
  onEdit,
  onDisable,
  onChange,
}: {
  companion: CompanionState;
  variant: CompanionDisplayVariant;
  hideShell: boolean;
  totalStressSlots: number;
  effectiveEvasion: number;
  isOutOfScene: boolean;
  onEdit: () => void;
  onDisable?: () => void;
  onChange: (companion: CompanionState) => void;
}) {
  const shell = useSheetShellClasses();
  const showProfile = variant === 'full' || variant === 'profile';
  const showStress = variant === 'full' || variant === 'stress';
  const showTraining = variant === 'full' || variant === 'training';

  const handleStressChange = (delta: number) => {
    const newStress = Math.max(
      0,
      Math.min(totalStressSlots, companion.markedStress + delta)
    );
    onChange({ ...companion, markedStress: newStress });
  };

  const handleSlotClick = (index: number) => {
    onChange({
      ...companion,
      markedStress: index < companion.markedStress ? index : index + 1,
    });
  };

  return (
    <div className={cn(!hideShell && shell.bodyPadded, 'space-y-4')}>
      {showProfile ? (
        <>
          <CompanionHeader
            name={companion.name}
            type={companion.type}
            isHomebrew={false}
            onEdit={onEdit}
            onDisable={onDisable}
          />

          {isOutOfScene && (
            <div className="bg-destructive/10 text-destructive flex items-center gap-2 rounded-md p-3 text-sm">
              <AlertTriangle className="size-4" /> Companion has fled the scene!
              Returns after long rest with 1 Stress cleared.
            </div>
          )}

          <CompanionStatsGrid
            evasion={effectiveEvasion}
            damageDie={companion.damageDie}
            damageType={companion.damageType ?? 'physical'}
            range={companion.range}
            standardAttack={companion.standardAttack}
          />
        </>
      ) : null}

      {showStress ? (
        <CompanionStressTracker
          markedStress={companion.markedStress}
          totalSlots={totalStressSlots}
          onStressChange={handleStressChange}
          onSlotClick={handleSlotClick}
        />
      ) : null}

      {showTraining ? (
        <>
          <CompanionExperiencesBadges experiences={companion.experiences} />
          <CompanionTrainingBadges training={companion.training} />
        </>
      ) : null}
    </div>
  );
}

export function PresentCompanion({
  companion,
  onChange,
  isHomebrew,
  onDisable,
  variant,
  hideShell,
  edit,
}: {
  companion: CompanionState;
  onChange: (companion: CompanionState | undefined) => void;
  isHomebrew?: boolean;
  onDisable?: () => void;
  variant: CompanionDisplayVariant;
  hideShell: boolean;
  edit: CompanionEditState;
}) {
  const shell = useSheetShellClasses();

  const totalStressSlots = companion.stressSlots + companion.training.resilient;
  const effectiveEvasion =
    companion.evasion + (companion.training.aware ?? 0) * 2;
  const isOutOfScene = companion.markedStress >= totalStressSlots;

  if (hideShell && edit.isEditing) {
    return (
      <CompanionInlineEdit
        title="Edit Companion"
        draft={edit.draft}
        onDraftChange={edit.onDraftChange}
        onClose={edit.onClose}
        onSave={edit.onSave}
        onRemove={edit.onRemove}
      />
    );
  }

  const body = (
    <CompanionBody
      companion={companion}
      variant={variant}
      hideShell={hideShell}
      totalStressSlots={totalStressSlots}
      effectiveEvasion={effectiveEvasion}
      isOutOfScene={isOutOfScene}
      onEdit={edit.onEdit}
      onDisable={onDisable}
      onChange={onChange}
    />
  );

  return (
    <>
      {hideShell ? (
        body
      ) : (
        <section className={shell.shell}>
          <div className={shell.header}>
            <div className="flex items-center gap-2">
              <PawPrint className="size-5" />
              <h3 className={shell.title}>Companion</h3>
              {isHomebrew && (
                <span className="text-muted-foreground text-xs">
                  (Homebrew)
                </span>
              )}
            </div>
          </div>
          {body}
        </section>
      )}

      <CompanionEditDialog
        isOpen={edit.isEditing}
        onClose={edit.onClose}
        draft={edit.draft}
        onDraftChange={edit.onDraftChange}
        onSave={edit.onSave}
        onRemove={edit.onRemove}
        title="Edit Companion"
      />
    </>
  );
}
