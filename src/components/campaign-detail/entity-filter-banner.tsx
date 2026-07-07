import { FilterX } from 'lucide-react';

import { Button } from '@/components/ui/button';

export function EntityFilterBanner({
  hiddenCount,
  onClear,
}: {
  hiddenCount: number;
  onClear: () => void;
}) {
  if (hiddenCount <= 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/25 bg-amber-500/10 px-3 py-2 text-sm">
      <span className="text-amber-900 dark:text-amber-200">
        {hiddenCount} {hiddenCount === 1 ? 'item is' : 'items are'} hidden by
        search or filters
      </span>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="h-7 gap-1.5"
        onClick={onClear}
      >
        <FilterX className="size-3.5" />
        Clear filters
      </Button>
    </div>
  );
}
