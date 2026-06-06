import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface ReferencePageSkeletonProps {
  /** Number of list row skeletons to show */
  rowCount?: number;
  /** Show detail panel skeleton (desktop only) */
  showDetail?: boolean;
  /** Custom className for container */
  className?: string;
}

/**
 * Skeleton loading state for reference browser pages.
 * Matches the split-pane layout: list on left, detail on right.
 */
export function ReferencePageSkeleton({
  rowCount = 16,
  showDetail = true,
  className,
}: ReferencePageSkeletonProps) {
  return (
    <div className={cn('flex h-full flex-col', className)}>
      {/* Top bar skeleton */}
      <div className="shrink-0 border-b">
        <div className="flex items-center gap-2 px-3 py-2.5">
          <Skeleton className="h-9 flex-1" />
        </div>
        {/* Filter chips skeleton */}
        <div className="flex gap-1.5 px-3 py-2">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-24 rounded-full" />
          <Skeleton className="h-6 w-14 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
        {/* Result count skeleton */}
        <div className="border-t px-3 py-1.5">
          <Skeleton className="h-3 w-24" />
        </div>
      </div>

      {/* Main content */}
      <div className="flex min-h-0 flex-1">
        {/* List panel skeleton */}
        <div className="border-border/60 flex w-[360px] shrink-0 flex-col overflow-hidden border-r xl:w-[400px]">
          {/* Sticky header */}
          <div className="px-3 py-2">
            <Skeleton className="h-3 w-32" />
          </div>
          {/* List rows */}
          <div className="flex flex-1 flex-col gap-0">
            {Array.from({ length: rowCount }).map((_, i) => (
              <ListRowSkeleton key={i} />
            ))}
          </div>
        </div>

        {/* Detail panel skeleton (desktop) */}
        {showDetail && (
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            {/* Detail header */}
            <div className="flex shrink-0 items-start justify-between gap-3 border-b px-4 py-3">
              <div className="min-w-0 flex-1 space-y-1">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-3 w-32" />
              </div>
              <div className="flex gap-1">
                <Skeleton className="size-7" />
                <Skeleton className="size-7" />
              </div>
            </div>
            {/* Detail content */}
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
              {/* Gradient header card */}
              <Skeleton className="h-32 w-full rounded-xl" />
              {/* Content cards */}
              <Skeleton className="h-20 w-full rounded-lg" />
              <Skeleton className="h-24 w-full rounded-lg" />
              <Skeleton className="h-16 w-full rounded-lg" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ListRowSkeleton() {
  return (
    <div className="flex items-center gap-3 px-3 py-3">
      <div className="bg-primary h-5 w-[3px] shrink-0 rounded-full" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-10 rounded-full" />
        </div>
        <Skeleton className="h-3 w-48" />
      </div>
    </div>
  );
}

/**
 * Table row skeleton for list view
 */
export function TableRowSkeleton({ columns = 5 }: { columns?: number }) {
  return (
    <tr className="animate-pulse">
      {Array.from({ length: columns }).map((_, i) => (
        <td key={i} className="p-3">
          <Skeleton className="h-4 w-full" />
        </td>
      ))}
    </tr>
  );
}

/**
 * Compact skeleton for smaller loading states
 */
export function ReferenceGridSkeleton({
  count = 8,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
        className
      )}
    >
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}

function CardSkeleton() {
  return (
    <div className="border-border bg-card animate-pulse rounded-lg border p-4">
      <div className="mb-3 flex items-start justify-between">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-5 w-12 rounded-full" />
      </div>
      <div className="mb-3 flex gap-2">
        <Skeleton className="h-5 w-16 rounded-full" />
        <Skeleton className="h-5 w-20 rounded-full" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-4/6" />
      </div>
    </div>
  );
}
