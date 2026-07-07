import { FolderOpen } from 'lucide-react';

import { GmWorkspacePage } from '@/components/gm/gm-workspace-page';
import { Skeleton } from '@/components/ui/skeleton';

export function CampaignsLoadingSkeleton() {
  return (
    <GmWorkspacePage
      icon={FolderOpen}
      tone="blue"
      title="My campaigns"
      description="Loading campaigns…"
    >
      <div className="gm-tools-panel__filter mb-6 space-y-3 p-3">
        <Skeleton className="h-10 w-full rounded-lg" />
        <div className="flex gap-2">
          <Skeleton className="h-7 w-16 rounded-full" />
          <Skeleton className="h-7 w-20 rounded-full" />
          <Skeleton className="h-7 w-20 rounded-full" />
          <Skeleton className="h-7 w-16 rounded-full" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="overflow-hidden rounded-xl border">
            <Skeleton className="h-1 w-full" />
            <div className="p-4">
              <div className="flex items-start gap-3">
                <Skeleton className="size-10 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-3/4" />
                  <div className="flex gap-2">
                    <Skeleton className="h-4 w-14 rounded-full" />
                    <Skeleton className="h-4 w-14 rounded-full" />
                  </div>
                </div>
              </div>
              <Skeleton className="mt-4 h-4 w-full" />
              <Skeleton className="mt-2 h-4 w-5/6" />
            </div>
          </div>
        ))}
      </div>
    </GmWorkspacePage>
  );
}
