import { Link } from '@tanstack/react-router';
import { FolderOpen, Search } from 'lucide-react';

import { GmEmptyState, GmListStack } from '@/components/gm/gm-surface';
import { Button } from '@/components/ui/button';
import type { Campaign } from '@/lib/schemas/campaign';

import { CampaignListRow } from './campaign-list-row';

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
        <GmEmptyState
          icon={Search}
          title="No matching campaigns"
          description="Try adjusting your search terms or clearing the filters."
          action={
            onClearFilters ? (
              <Button variant="outline" onClick={onClearFilters}>
                Clear filters
              </Button>
            ) : undefined
          }
        />
      );
    }
    return (
      <GmEmptyState
        icon={FolderOpen}
        title="No campaigns yet"
        description="Start with an official campaign frame from the SRD — customize pitch, themes, and mechanics in the studio."
        action={
          <Button asChild>
            <Link to="/gm/campaigns/new">Create campaign</Link>
          </Button>
        }
      />
    );
  }

  return (
    <GmListStack>
      {campaigns.map(campaign => (
        <CampaignListRow
          key={campaign.id}
          campaign={campaign}
          onDelete={onDelete}
        />
      ))}
    </GmListStack>
  );
}
