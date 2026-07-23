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
      <div className="mb-4 space-y-2">
        <Skeleton className="h-9 w-full rounded-md" />
        <div className="flex gap-2">
          <Skeleton className="h-7 w-16 rounded-md" />
          <Skeleton className="h-7 w-20 rounded-md" />
          <Skeleton className="h-7 w-20 rounded-md" />
        </div>
      </div>
      <div className="gm-list-stack">
        {[1, 2, 3, 4].map(i => (
          <div
            key={i}
            className="gm-list-row flex items-center gap-3 px-3 py-3"
          >
            <Skeleton className="h-8 w-1 rounded-full" />
            <Skeleton className="size-9 rounded-md" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    </GmWorkspacePage>
  );
}
