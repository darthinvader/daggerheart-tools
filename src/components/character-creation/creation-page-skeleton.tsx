const sidebarRows = [1, 2, 3, 4, 5, 6, 7, 8];

/**
 * Loading state for character creation — mirrors the real layout (header,
 * progress sidebar, content, footer) so chunk-load and data-load phases look
 * identical instead of flashing the character-sheet skeleton first.
 */
export function CreationPageSkeleton() {
  return (
    <div className="flex h-full min-h-0 w-full flex-1 flex-col overflow-hidden">
      <div className="border-border/60 shrink-0 border-b px-3 py-1.5 sm:px-4">
        <div className="flex h-10 items-center gap-2">
          <div className="skeleton-wave h-8 w-28 rounded-md" />
          <div className="skeleton-wave size-8 shrink-0 rounded-lg" />
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="skeleton-wave h-3 w-44 max-w-full rounded" />
            <div className="skeleton-wave h-4 w-56 max-w-full rounded" />
          </div>
          <div className="skeleton-wave h-7 w-40 shrink-0 rounded-lg" />
        </div>
      </div>
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <div className="border-border/60 hidden w-[280px] shrink-0 flex-col gap-3 overflow-hidden border-r p-4 lg:flex">
          <div className="skeleton-wave h-3 w-20 rounded" />
          <div className="skeleton-wave h-1.5 w-full rounded-full" />
          {sidebarRows.map(i => (
            <div key={i} className="flex items-center gap-2.5 px-1 py-1.5">
              <div className="skeleton-wave size-5 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="skeleton-wave h-3.5 w-2/3 rounded" />
                <div className="skeleton-wave h-2.5 w-1/2 rounded" />
              </div>
            </div>
          ))}
        </div>
        <div className="min-h-0 min-w-0 flex-1 space-y-4 overflow-y-auto px-3 py-3 sm:px-4">
          <div className="skeleton-wave h-10 w-full rounded-lg" />
          <div className="flex gap-4">
            <div className="hidden w-72 shrink-0 space-y-3 sm:block">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="skeleton-wave h-16 w-full rounded-lg" />
              ))}
            </div>
            <div className="skeleton-wave h-72 min-w-0 flex-1 rounded-xl" />
          </div>
        </div>
      </div>
      <div className="border-border/60 shrink-0 border-t px-3 py-2 sm:px-4">
        <div className="flex items-center justify-between">
          <div className="skeleton-wave h-8 w-20 rounded-md" />
          <div className="flex gap-2">
            <div className="skeleton-wave h-8 w-16 rounded-md" />
            <div className="skeleton-wave h-8 w-24 rounded-md" />
          </div>
        </div>
      </div>
    </div>
  );
}
