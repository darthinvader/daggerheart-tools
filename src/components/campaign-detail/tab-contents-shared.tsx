/**
 * Shared bits for campaign detail tab contents.
 *
 * CampaignPanelSkeleton (Suspense fallback) + the shared FrameTabProps shape
 * used by the overview/world/mechanics tabs.
 */
import { Skeleton } from '@/components/ui/skeleton';
import type { Campaign, CampaignFrame } from '@/lib/schemas/campaign';
import type { TabValue } from '@/routes/gm/campaigns/-campaign-detail/tab-config';

export function CampaignPanelSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-full max-w-md rounded-lg" />
      <Skeleton className="h-48 w-full rounded-lg" />
    </div>
  );
}

interface CampaignStudioMetaProps {
  phase: Campaign['phase'];
  status: Campaign['status'];
  notes: string;
  onPhaseChange: (phase: Campaign['phase']) => void;
  onStatusChange: (status: Campaign['status']) => void;
  onNotesChange: (notes: string) => void;
}

export interface FrameTabProps {
  frame: CampaignFrame;
  updateFrame: (updates: Partial<CampaignFrame>) => void;
  onBlur: () => void;
  campaign?: Campaign;
  onNavigateTab?: (tab: TabValue) => void;
  meta?: CampaignStudioMetaProps;
}
