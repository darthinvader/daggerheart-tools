import { User } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

import { CharacterDraftForm } from './character-draft-form';
import type { NewCharacterDraft } from './types';

type AddCharacterDialogProps = {
  isOpen: boolean;
  characterDraft: NewCharacterDraft;
  onOpenChange: (open: boolean) => void;
  onDraftChange: (draft: NewCharacterDraft) => void;
  onAdd: () => void;
  onCancel: () => void;
};

export function AddCharacterDialog({
  isOpen,
  characterDraft,
  onOpenChange,
  onDraftChange,
  onAdd,
  onCancel,
}: AddCharacterDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="size-5 text-blue-500" />
            Add Character
          </DialogTitle>
          <DialogDescription>
            Add a player character to the battle roster
          </DialogDescription>
        </DialogHeader>

        <CharacterDraftForm
          draft={characterDraft}
          onDraftChange={onDraftChange}
        />

        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            onClick={onAdd}
            disabled={!characterDraft.name.trim()}
            className="gap-1.5"
          >
            <User className="size-4" />
            Add Character
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
