import { hubPadding } from '@/components/shared/hub-page-layout';
import { cn } from '@/lib/utils';

const sheetContentPadding = 'px-4 py-5 lg:px-5 xl:px-6';

export function CharacterSheetSkeleton() {
  return (
    <div className="flex h-full min-h-0 w-full flex-1 flex-col overflow-hidden">
      <div className="border-border/60 bg-muted/20 shrink-0 border-b py-2">
        <div className={hubPadding}>
          <div className="flex h-10 items-center gap-3">
            <div className="skeleton-wave size-8 shrink-0 rounded-lg" />
            <div className="skeleton-wave size-8 shrink-0 rounded-lg" />
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="skeleton-wave h-4 w-40 max-w-full rounded" />
              <div className="skeleton-wave h-3 w-56 max-w-full rounded" />
            </div>
            <div className="skeleton-wave size-8 shrink-0 rounded-lg" />
          </div>
        </div>
      </div>
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <div className="border-border/60 hidden h-full w-[280px] shrink-0 flex-col overflow-hidden border-r lg:flex">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="border-border/60 border-b px-4 py-4">
              <div className="skeleton-wave h-10 w-full rounded-lg" />
            </div>
          ))}
        </div>
        <div
          className={cn(
            sheetContentPadding,
            'min-h-0 min-w-0 flex-1 space-y-4 overflow-y-auto'
          )}
        >
          <div className="skeleton-wave h-48 w-full rounded-none border-b" />
          <div className="space-y-0">
            <div className="skeleton-wave h-40 w-full rounded-none border-b" />
            <div className="skeleton-wave h-40 w-full rounded-none" />
          </div>
        </div>
      </div>
    </div>
  );
}
