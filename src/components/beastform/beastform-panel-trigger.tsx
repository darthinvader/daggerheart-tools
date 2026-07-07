import { PawPrint, Pencil, X } from 'lucide-react';

import { Button } from '@/components/ui/button';

export function BeastformTriggerButtons({
  isActive,
  readOnly,
  availableFormsCount,
  onOpen,
  onDeactivate,
}: {
  isActive: boolean;
  readOnly?: boolean;
  availableFormsCount: number;
  onOpen: () => void;
  onDeactivate: () => void;
}) {
  if (isActive) {
    return (
      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="sm"
          onClick={onOpen}
          className="border-emerald-500/50 text-emerald-600 dark:text-emerald-300"
        >
          <Pencil className="mr-1 size-3" />
          Change
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={onDeactivate}
          disabled={readOnly}
          className="border-emerald-500/50 text-emerald-600 dark:text-emerald-300"
        >
          <X className="mr-1 size-3" />
          Drop
        </Button>
      </div>
    );
  }

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={readOnly || availableFormsCount === 0}
      onClick={onOpen}
      className="border-emerald-500/50 text-emerald-600 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950/50"
    >
      <PawPrint className="mr-1 size-4" />
      Activate
    </Button>
  );
}
