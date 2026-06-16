import { useCallback } from 'react';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { GameClass, GameSubclass } from '@/lib/data/classes/types';

import { SubclassPickerGrid } from './subclass-picker-grid';

interface SubclassModalContentProps {
  gameClass: GameClass;
  selectedSubclass: GameSubclass | undefined;
  onConfirm: (className: string, subclass: GameSubclass) => void;
  onCancel: () => void;
}

function SubclassModalContent({
  gameClass,
  selectedSubclass,
  onConfirm,
  onCancel,
}: SubclassModalContentProps) {
  return (
    <DialogContent className="flex h-full w-full flex-col gap-4 overflow-hidden p-4 sm:h-auto sm:max-h-[85vh] sm:w-[95vw] sm:max-w-4xl sm:p-6 lg:max-w-5xl">
      <DialogHeader className="shrink-0">
        <DialogTitle className="flex items-center gap-2">
          Choose Your {gameClass.name} Subclass
        </DialogTitle>
        <DialogDescription>
          Select a subclass to specialize your {gameClass.name}. Each subclass
          offers unique features and abilities.
        </DialogDescription>
      </DialogHeader>

      <div className="min-h-0 flex-1 overflow-y-auto pr-2">
        <SubclassPickerGrid
          gameClass={gameClass}
          selectedSubclass={selectedSubclass}
          onSelect={onConfirm}
          showHeader={false}
          showActions
          onCancel={onCancel}
        />
      </div>
    </DialogContent>
  );
}

interface SubclassModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  gameClass: GameClass | null;
  selectedSubclass: GameSubclass | undefined;
  onConfirm: (className: string, subclass: GameSubclass) => void;
}

export function SubclassModal({
  open,
  onOpenChange,
  gameClass,
  selectedSubclass,
  onConfirm,
}: SubclassModalProps) {
  const handleCancel = useCallback(() => {
    onOpenChange(false);
  }, [onOpenChange]);

  const handleConfirm = useCallback(
    (className: string, subclass: GameSubclass) => {
      onConfirm(className, subclass);
      onOpenChange(false);
    },
    [onConfirm, onOpenChange]
  );

  if (!gameClass) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* Key ensures state resets when class changes */}
      <SubclassModalContent
        key={gameClass.name}
        gameClass={gameClass}
        selectedSubclass={selectedSubclass}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
      />
    </Dialog>
  );
}
