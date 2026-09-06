import { HelpCircle, Palette, Shuffle } from 'lucide-react';
import { useEffect, useEffectEvent } from 'react';
import type { ClassFormData } from '@/components/homebrew';
import { HomebrewContentBrowser } from '@/components/shared/homebrew-content-browser/homebrew-content-browser';
import {
  CustomIcon,
  HomebrewIcon,
  StandardIcon,
} from '@/components/shared/icons/emoji-icons';
import {
  type ModeOption,
  ModeTabs,
} from '@/components/shared/mode-tabs/mode-tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import type { GameClass, GameSubclass } from '@/lib/data/classes/types';
import { ClassIcons, ICON_SIZE_MD, ICON_SIZE_SM } from '@/lib/icons';
import type {
  ClassDraft,
  ClassMode,
  ClassSelection,
  HomebrewClass,
} from '@/lib/schemas/class-selection';

import { ClassList } from './class-list';
import { ClassPickSplit } from './class-pick-split';
import { HomebrewClassCard } from './homebrew-class-card';
import { HomebrewClassForm } from './homebrew-class-form';
import { SubclassModal } from './subclass-modal';
import { SubclassPickerGrid } from './subclass-picker-grid';
import { useClassSelectorState } from './use-class-selector-state';
import type { ClassSelectorPickPhase } from './use-class-selector-state';

const CLASS_MODES: ModeOption<ClassMode>[] = [
  { value: 'standard', label: 'Standard Classes', icon: <StandardIcon /> },
  { value: 'homebrew', label: 'Homebrew', icon: <HomebrewIcon /> },
  { value: 'custom', label: 'Custom', icon: <CustomIcon /> },
];

interface StandardModeContentProps {
  isMulticlass: boolean;
  selectedClasses: GameClass[];
  selectedSubclasses: Map<string, GameSubclass>;
  onMulticlassToggle: (checked: boolean) => void;
  onOpenModal: (gameClass: GameClass) => void;
  onClassSelect: (gameClass: GameClass) => void;
  onSubclassSelect: (className: string, subclass: GameSubclass) => void;
  modalClass: GameClass | null;
  isModalOpen: boolean;
  onCloseModal: () => void;
  pickPhase?: ClassSelectorPickPhase;
  /** Render subclass options inline under the class grid (creation page). */
  inlineSubclassPicker?: boolean;
  /** Hide the Multiclass switch (starter creation = SRD level 1). */
  hideMulticlass?: boolean;
}

function MulticlassControl({
  isMulticlass,
  selectedClasses,
  onMulticlassToggle,
  hideMulticlass,
}: {
  isMulticlass: boolean;
  selectedClasses: GameClass[];
  onMulticlassToggle: (checked: boolean) => void;
  hideMulticlass: boolean;
}) {
  if (hideMulticlass && selectedClasses.length === 0) return null;
  return (
    <div className="bg-muted/30 flex flex-col gap-3 rounded-lg border p-3">
      {!hideMulticlass && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Switch
              id="multiclass-toggle"
              checked={isMulticlass}
              onCheckedChange={onMulticlassToggle}
            />
            <Label
              htmlFor="multiclass-toggle"
              className="flex cursor-pointer items-center gap-2"
            >
              <span className="flex items-center gap-1">
                <Shuffle size={ICON_SIZE_MD} /> Multiclass
              </span>
              {isMulticlass && (
                <Badge variant="secondary" className="text-xs">
                  Select multiple
                </Badge>
              )}
            </Label>
          </div>
        </div>
      )}
      {selectedClasses.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-t pt-2">
          <span className="text-muted-foreground shrink-0 text-sm">
            Selected:
          </span>
          {selectedClasses.map(c => {
            const ClassIcon = ClassIcons[c.name] ?? HelpCircle;
            return (
              <Badge key={c.name} variant="outline" className="text-xs">
                <ClassIcon size={ICON_SIZE_SM} className="mr-1" /> {c.name}
              </Badge>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ModalSubclassPick({
  selectedClasses,
  selectedSubclasses,
  onOpenModal,
  onSubclassSelect,
  modalClass,
  isModalOpen,
  onCloseModal,
}: {
  selectedClasses: GameClass[];
  selectedSubclasses: Map<string, GameSubclass>;
  onOpenModal: (gameClass: GameClass) => void;
  onSubclassSelect: (className: string, subclass: GameSubclass) => void;
  modalClass: GameClass | null;
  isModalOpen: boolean;
  onCloseModal: () => void;
}) {
  return (
    <>
      <div className="bg-muted/30 rounded-lg border p-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-muted-foreground shrink-0 text-sm font-medium">
            Subclasses:
          </span>
          {selectedClasses.map(c => {
            const subclass = selectedSubclasses.get(c.name);
            const ClassIcon = ClassIcons[c.name] ?? HelpCircle;
            return (
              <Badge
                key={c.name}
                variant={subclass ? 'default' : 'outline'}
                className="cursor-pointer text-xs"
                onClick={() => onOpenModal(c)}
              >
                <ClassIcon size={ICON_SIZE_SM} className="mr-1" />
                {subclass?.name ?? `Choose ${c.name} subclass`}
              </Badge>
            );
          })}
        </div>
      </div>

      <SubclassModal
        open={isModalOpen}
        onOpenChange={open => !open && onCloseModal()}
        gameClass={modalClass}
        selectedSubclass={
          modalClass ? selectedSubclasses.get(modalClass.name) : undefined
        }
        onConfirm={onSubclassSelect}
      />
    </>
  );
}

function StandardModeContent({
  isMulticlass,
  selectedClasses,
  selectedSubclasses,
  onMulticlassToggle,
  onOpenModal,
  onClassSelect,
  onSubclassSelect,
  modalClass,
  isModalOpen,
  onCloseModal,
  pickPhase = 'both',
  inlineSubclassPicker = false,
  hideMulticlass = false,
}: StandardModeContentProps) {
  const showClassPick = pickPhase === 'both' || pickPhase === 'class';
  const showSubclassPick = pickPhase === 'both' || pickPhase === 'subclass';
  // Inline picker only replaces the modal in the combined flow; multiclass
  // (add/remove several classes) still uses the per-class modal.
  const useInlinePicker =
    inlineSubclassPicker && !isMulticlass && pickPhase === 'both';

  // Creation flow: compact rows + contained-scroll detail/subclass panel
  // instead of the card grid with the subclass picker far below it.
  if (useInlinePicker) {
    return (
      <div className="flex min-h-0 flex-1 flex-col gap-4">
        <MulticlassControl
          isMulticlass={isMulticlass}
          selectedClasses={selectedClasses}
          onMulticlassToggle={onMulticlassToggle}
          hideMulticlass={hideMulticlass}
        />
        <ClassPickSplit
          selectedClasses={selectedClasses}
          selectedSubclasses={selectedSubclasses}
          onClassSelect={onClassSelect}
          onSubclassSelect={onSubclassSelect}
        />
      </div>
    );
  }

  const renderSubclassPick = () => {
    if (selectedClasses.length === 0) {
      return (
        <p className="text-muted-foreground text-sm">
          Choose a class first, then pick a subclass here.
        </p>
      );
    }
    if (pickPhase === 'subclass') {
      return (
        <div className="space-y-6">
          {selectedClasses.map(gameClass => (
            <SubclassPickerGrid
              key={gameClass.name}
              gameClass={gameClass}
              selectedSubclass={selectedSubclasses.get(gameClass.name)}
              onSelect={onSubclassSelect}
              immediate
            />
          ))}
        </div>
      );
    }
    return (
      <ModalSubclassPick
        selectedClasses={selectedClasses}
        selectedSubclasses={selectedSubclasses}
        onOpenModal={onOpenModal}
        onSubclassSelect={onSubclassSelect}
        modalClass={modalClass}
        isModalOpen={isModalOpen}
        onCloseModal={onCloseModal}
      />
    );
  };

  return (
    <div className="space-y-6">
      {showClassPick ? (
        <>
          <MulticlassControl
            isMulticlass={isMulticlass}
            selectedClasses={selectedClasses}
            onMulticlassToggle={onMulticlassToggle}
            hideMulticlass={hideMulticlass}
          />
          <ClassList
            selectedClasses={selectedClasses}
            onSelect={pickPhase === 'class' ? onClassSelect : onOpenModal}
            isMulticlass={isMulticlass}
          />
        </>
      ) : null}

      {showSubclassPick ? renderSubclassPick() : null}
    </div>
  );
}

interface ClassSelectorProps {
  value?: ClassDraft;
  onChange?: (draft: ClassDraft) => void;
  onComplete?: (selection: ClassSelection) => void;
  hideCompleteButton?: boolean;
  completeRef?: React.MutableRefObject<{
    complete: () => ClassSelection | null;
  } | null>;
  onValidityChange?: (canComplete: boolean) => void;
  campaignId?: string;
  pickPhase?: ClassSelectorPickPhase;
  seedFromSelection?: ClassSelection | null;
  /** Restrict visible mode tabs (e.g. starter creation = standard only). */
  allowedModes?: readonly ClassMode[];
  /** Render subclass options inline under the class grid (creation page). */
  inlineSubclassPicker?: boolean;
  /** Hide the Multiclass switch (starter creation = SRD level 1). */
  hideMulticlass?: boolean;
  /** Advanced creation only: save the custom class draft to the library. */
  onSaveCustomToLibrary?: (content: ClassFormData) => void;
  saveCustomToLibraryPending?: boolean;
}

export function ClassSelector({
  value,
  onChange,
  onComplete,
  hideCompleteButton = false,
  completeRef,
  onValidityChange,
  campaignId,
  pickPhase = 'both',
  seedFromSelection,
  allowedModes,
  inlineSubclassPicker = false,
  hideMulticlass = false,
  onSaveCustomToLibrary,
  saveCustomToLibraryPending = false,
}: ClassSelectorProps) {
  const notifyValidity = useEffectEvent((valid: boolean) => {
    onValidityChange?.(valid);
  });

  const {
    mode,
    isMulticlass,
    selectedClasses,
    selectedSubclasses,
    homebrewClass,
    customClass,
    canComplete,
    modalClass,
    isModalOpen,
    handleModeChange,
    handleMulticlassToggle,
    handleClassSelect,
    handleSubclassSelect,
    handleHomebrewChange,
    handleCustomChange,
    handleComplete,
    handleOpenModal,
    handleCloseModal,
  } = useClassSelectorState({
    value,
    onChange,
    onComplete,
    completeRef,
    pickPhase,
    seedFromSelection,
    allowedModes,
  });

  const visibleModes = allowedModes
    ? CLASS_MODES.filter(option => allowedModes.includes(option.value))
    : CLASS_MODES;

  useEffect(() => {
    notifyValidity(canComplete);
  }, [canComplete]);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="shrink-0">
        <ModeTabs
          modes={visibleModes}
          activeMode={mode}
          onModeChange={handleModeChange}
        />
      </div>

      {mode === 'standard' && (
        <StandardModeContent
          isMulticlass={isMulticlass}
          selectedClasses={selectedClasses}
          selectedSubclasses={selectedSubclasses}
          onMulticlassToggle={handleMulticlassToggle}
          onOpenModal={handleOpenModal}
          onClassSelect={handleClassSelect}
          onSubclassSelect={handleSubclassSelect}
          modalClass={modalClass}
          isModalOpen={isModalOpen}
          onCloseModal={handleCloseModal}
          pickPhase={pickPhase}
          inlineSubclassPicker={inlineSubclassPicker}
          hideMulticlass={hideMulticlass}
        />
      )}

      {mode === 'homebrew' && (
        <HomebrewContentBrowser<HomebrewClass>
          contentType="class"
          campaignId={campaignId}
          selectedItem={homebrewClass}
          onSelect={(cls, contentId) => handleHomebrewChange(cls, contentId)}
          renderItem={(content, isSelected, onClick) => (
            <HomebrewClassCard
              key={content.id}
              content={content}
              isSelected={isSelected}
              onClick={onClick}
            />
          )}
          extractContent={c => c.content as unknown as HomebrewClass}
          emptyMessage="No homebrew classes found."
        />
      )}

      {mode === 'custom' && (
        <HomebrewClassForm
          homebrewClass={customClass}
          onChange={handleCustomChange}
          onSaveToLibrary={onSaveCustomToLibrary}
          saveToLibraryPending={saveCustomToLibraryPending}
        />
      )}

      {canComplete && !hideCompleteButton && (
        <div className="flex justify-end border-t pt-4">
          <Button onClick={handleComplete} size="lg" className="max-w-full">
            {mode === 'standard' && selectedClasses.length > 0 && (
              <span className="flex min-w-0 items-center gap-1">
                <span className="flex shrink-0 items-center gap-0.5">
                  {selectedClasses.map(c => {
                    const Icon = ClassIcons[c.name] ?? HelpCircle;
                    return <Icon key={c.name} className="size-4" />;
                  })}
                </span>
                <span className="truncate">
                  Continue with{' '}
                  {selectedClasses.length > 2
                    ? `${selectedClasses.length} Classes`
                    : selectedClasses.map(c => c.name).join(' / ')}
                </span>
              </span>
            )}
            {mode === 'homebrew' && homebrewClass && (
              <span className="flex min-w-0 items-center gap-1">
                <Palette className="size-4 shrink-0" />
                <span className="truncate">
                  Continue with {homebrewClass.name || 'Homebrew Class'}
                </span>
              </span>
            )}
            {mode === 'custom' && customClass && (
              <span className="flex min-w-0 items-center gap-1">
                <Palette className="size-4 shrink-0" />
                <span className="truncate">
                  Continue with {customClass.name || 'Custom Class'}
                </span>
              </span>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
