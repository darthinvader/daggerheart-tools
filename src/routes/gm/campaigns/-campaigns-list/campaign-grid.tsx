import { FolderOpen, Search } from 'lucide-react';

import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import type { Campaign } from '@/lib/schemas/campaign';

import { CampaignCard } from './campaign-card';

interface CampaignGridProps {
  campaigns: Campaign[];
  onDelete: (campaign: Campaign) => void;
  isFiltered?: boolean;
  onClearFilters?: () => void;
}

export function CampaignGrid({
  campaigns,
  onDelete,
  isFiltered,
  onClearFilters,
}: CampaignGridProps) {
  if (campaigns.length === 0) {
    if (isFiltered) {
      return (
        <Card className="border-dashed">
          <CardContent className="py-16">
            <EmptyState
              icon={Search}
              title="No matching campaigns"
              description="Try adjusting your search terms or clearing the filters to see more results."
              action={
                onClearFilters
                  ? {
                      label: 'Clear Filters',
                      onClick: onClearFilters,
                      variant: 'outline',
                    }
                  : undefined
              }
            />
          </CardContent>
        </Card>
      );
    }
    return (
      <Card className="border-dashed">
        <CardContent className="py-16">
          <EmptyState
            icon={FolderOpen}
            title="No campaigns yet"
            description="Your adventure begins with a single campaign. Create one now and start building your world."
            action={{
              label: 'Create Campaign',
              to: '/gm/campaigns/new',
              variant: 'default',
            }}
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {campaigns.map(campaign => (
        <CampaignCard
          key={campaign.id}
          campaign={campaign}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
