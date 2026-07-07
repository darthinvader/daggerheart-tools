/**
 * Shared bits for campaign detail tab contents.
 *
 * CampaignPanelSkeleton (Suspense fallback) + the shared FrameTabProps shape
 * used by the overview/world/mechanics tabs.
 */
import { Skeleton } from '@/components/ui/skeleton';
import type { CampaignFrame } from '@/lib/schemas/campaign';

export function CampaignPanelSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-full max-w-md rounded-lg" />
      <Skeleton className="h-48 w-full rounded-lg" />
    </div>
  );
}

export interface FrameTabProps {
  frame: CampaignFrame;
  updateFrame: (updates: Partial<CampaignFrame>) => void;
  onBlur: () => void;
}
