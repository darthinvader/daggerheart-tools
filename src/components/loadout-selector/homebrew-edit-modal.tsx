import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ICON_SIZE_MD, Wrench } from '@/lib/icons';
import type { DomainCardLite, LoadoutSelection } from '@/lib/schemas/loadout';

import { useHomebrewEditForm } from './homebrew-edit-form';

export type HomebrewEditModalProps = {
  card: DomainCardLite | null;
  selection: LoadoutSelection;
  onClose: () => void;
  onSave: (updated: LoadoutSelection) => void;
};

export function HomebrewEditModal({
  card,
  selection,
  onClose,
  onSave,
}: HomebrewEditModalProps) {
  if (!card) return null;

  return (
    <HomebrewEditModalInner
      card={card}
      selection={selection}
      onClose={onClose}
      onSave={onSave}
    />
  );
}

function HomebrewEditModalInner({
  card,
  selection,
  onClose,
  onSave,
}: {
  card: DomainCardLite;
  selection: LoadoutSelection;
  onClose: () => void;
  onSave: (updated: LoadoutSelection) => void;
}) {
  const { fields, canSave, handleSave } = useHomebrewEditForm(
    card,
    selection,
    onSave,
    onClose
  );

  return (
    <Dialog open onOpenChange={open => !open && onClose()}>
      <DialogContent className="w-[95vw] max-w-2xl sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wrench size={ICON_SIZE_MD} />
            <span>Edit as Homebrew</span>
          </DialogTitle>
          <DialogDescription>
            Customize this domain card. Changes will mark it as homebrew.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">{fields}</div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!canSave}>
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function HomebrewEditInline({
  card,
  selection,
  onClose,
  onSave,
}: {
  card: DomainCardLite;
  selection: LoadoutSelection;
  onClose: () => void;
  onSave: (updated: LoadoutSelection) => void;
}) {
  const { fields, canSave, handleSave } = useHomebrewEditForm(
    card,
    selection,
    onSave,
    onClose
  );

  return <div className="space-y-4">{fields}</div>;
}

export { useHomebrewEditForm } from './homebrew-edit-form';
