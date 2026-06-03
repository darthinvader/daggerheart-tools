import { Package, Search, Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ReferenceEmptyStateProps {
  /** The type of items being filtered (e.g., "equipment", "adversaries") */
  itemType: string;
  /** Callback when "Clear all filters" button is clicked */
  onClearFilters: () => void;
  /** Optional helpful tip specific to the item type */
  tip?: string;
  /** Optional icon to display (defaults to Package) */
  icon?: 'package' | 'search';
  /** Optional additional class names */
  className?: string;
}

/**
 * Shared empty state component for reference pages.
 * Displays a contextual message when no items match the current filters.
 */
export function ReferenceEmptyState({
  itemType,
  onClearFilters,
  tip,
  icon = 'package',
  className,
}: ReferenceEmptyStateProps) {
  const IconComponent = icon === 'search' ? Search : Package;

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-16 text-center',
        className
      )}
      role="status"
      aria-live="polite"
    >
      <div className="bg-muted/50 mb-6 rounded-2xl border-2 border-dashed p-6">
        <div className="relative">
          <IconComponent className="text-muted-foreground size-10" />
          <Sparkles className="text-primary/40 absolute -top-2 -right-3 size-5 rotate-12" />
        </div>
      </div>
      <h3 className="text-foreground mb-2 text-xl font-semibold">
        No {itemType} found
      </h3>
      <p className="text-muted-foreground mb-1 max-w-sm text-sm leading-relaxed">
        We couldn&apos;t find any {itemType} matching your current filters.
      </p>
      <p className="text-muted-foreground/70 mb-6 max-w-sm text-xs leading-relaxed">
        Try adjusting your search or clearing some filters to see more results.
      </p>
      {tip && (
        <p className="text-muted-foreground/80 mb-6 max-w-sm text-xs italic">
          Tip: {tip}
        </p>
      )}
      <Button
        variant="outline"
        onClick={onClearFilters}
        size="sm"
        className="gap-2"
      >
        <Sparkles className="size-3.5" />
        Clear all filters
      </Button>
    </div>
  );
}
