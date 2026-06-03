import { Heart, Shield, User, Zap } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import { DEFAULT_CHARACTER_DRAFT } from './utils';

type AddCharacterDialogProps = {
  isOpen: boolean;
  characterDraft: typeof DEFAULT_CHARACTER_DRAFT;
  onOpenChange: (open: boolean) => void;
  onDraftChange: (draft: typeof DEFAULT_CHARACTER_DRAFT) => void;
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
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="size-5 text-blue-500" />
            Add Character
          </DialogTitle>
          <DialogDescription>
            Add a player character to the battle roster
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="char-name" className="text-sm font-medium">
              Character Name
            </Label>
            <Input
              id="char-name"
              value={characterDraft.name}
              onChange={event =>
                onDraftChange({
                  ...characterDraft,
                  name: event.target.value,
                })
              }
              placeholder="Enter character name"
              className="h-10"
            />
          </div>

          {/* Stats Grid */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-2">
              <Label
                htmlFor="char-evasion"
                className="flex items-center gap-1.5 text-sm font-medium"
              >
                <Shield className="size-3.5 text-blue-500" />
                Evasion
              </Label>
              <Input
                id="char-evasion"
                type="number"
                value={characterDraft.evasion}
                onChange={event =>
                  onDraftChange({
                    ...characterDraft,
                    evasion: event.target.value,
                  })
                }
                className="h-10"
                placeholder="10"
              />
              <p className="text-muted-foreground text-[10px]">
                Difficulty to hit
              </p>
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="char-hp"
                className="flex items-center gap-1.5 text-sm font-medium"
              >
                <Heart className="size-3.5 text-red-500" />
                HP Max
              </Label>
              <Input
                id="char-hp"
                type="number"
                value={characterDraft.hpMax}
                onChange={event =>
                  onDraftChange({
                    ...characterDraft,
                    hpMax: event.target.value,
                  })
                }
                className="h-10"
                placeholder="20"
              />
              <p className="text-muted-foreground text-[10px]">
                Maximum hit points
              </p>
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="char-stress"
                className="flex items-center gap-1.5 text-sm font-medium"
              >
                <Zap className="size-3.5 text-purple-500" />
                Stress Max
              </Label>
              <Input
                id="char-stress"
                type="number"
                value={characterDraft.stressMax}
                onChange={event =>
                  onDraftChange({
                    ...characterDraft,
                    stressMax: event.target.value,
                  })
                }
                className="h-10"
                placeholder="10"
              />
              <p className="text-muted-foreground text-[10px]">
                Maximum stress
              </p>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button onClick={onAdd} className="gap-1.5">
            <User className="size-4" />
            Add Character
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
