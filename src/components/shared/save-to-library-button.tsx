import { LibraryBig } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { ICON_SIZE_MD } from '@/lib/icons';

interface SaveToLibraryButtonProps {
  onSave: () => void;
  pending?: boolean;
  disabled?: boolean;
}

/**
 * Secondary action for inline custom-creation forms: persists the current
 * draft as a private entry in the user's homebrew library. Rendered only
 * when the host passes a save handler (advanced creation mode + auth).
 */
export function SaveToLibraryButton({
  onSave,
  pending = false,
  disabled = false,
}: SaveToLibraryButtonProps) {
  return (
    <div className="flex justify-end border-t pt-3">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onSave}
        disabled={disabled || pending}
        isLoading={pending}
        loadingText="Saving..."
      >
        <LibraryBig size={ICON_SIZE_MD} className="mr-1 inline-block" />
        Save to my homebrew library
      </Button>
    </div>
  );
}
