import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { ExternalLink, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { NewCampaignWizard } from '@/components/gm/campaigns/new-campaign-wizard';
import { GmWorkspacePage } from '@/components/gm/gm-workspace-page';
import { useAuth } from '@/components/providers';
import { Button } from '@/components/ui/button';
import { createCampaign } from '@/features/campaigns/campaign-storage';

export const Route = createFileRoute('/gm/campaigns/new')({
  component: NewCampaignPage,
});

function NewCampaignPage() {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const navigate = useNavigate();
  const [selectedFrameId, setSelectedFrameId] = useState<string | null>(null);
  const [campaignName, setCampaignName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const handleCreate = async () => {
    if (!selectedFrameId || !isAuthenticated) return;
    setIsCreating(true);
    try {
      const campaign = await createCampaign(
        selectedFrameId,
        campaignName.trim() || undefined
      );
      navigate({
        to: '/gm/campaigns/$id',
        params: { id: campaign.id },
        search: { tab: 'overview' },
      });
    } catch {
      toast.error('Failed to create campaign — please try again');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <GmWorkspacePage
      icon={Sparkles}
      tone="emerald"
      title="New campaign"
      description="Pick an SRD campaign frame, name it, and open the studio — pitch, themes, and mechanics are ready to run."
      contentWidth="full"
      actions={
        <Button asChild variant="outline" size="sm">
          <Link to="/references/campaign-frames">
            <ExternalLink className="mr-2 size-4" />
            SRD frames
          </Link>
        </Button>
      }
    >
      <NewCampaignWizard
        isAuthenticated={isAuthenticated}
        isAuthLoading={isAuthLoading}
        campaignName={campaignName}
        onCampaignNameChange={setCampaignName}
        selectedFrameId={selectedFrameId}
        onSelectFrame={setSelectedFrameId}
        isCreating={isCreating}
        onCreate={handleCreate}
      />
    </GmWorkspacePage>
  );
}
