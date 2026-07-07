/**
 * Character Sheet Layout — campaign membership section.
 *
 * Trigger button + modal listing current campaigns and a join-by-invite
 * form. Extracted from `character-sheet-layout.tsx` for size.
 */
import { Check, Loader2, Unlink, Users } from 'lucide-react';
import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import type { Campaign } from '@/lib/schemas/campaign';

export interface CampaignSummary {
  id: string;
  name: string;
  status: Campaign['status'];
  role?: Campaign['players'][number]['role'];
}

function CampaignListItem({
  campaign,
  isActive,
  multipleCampaigns,
  readOnly,
  isUnlinkingCampaign,
  onSelect,
  onUnlink,
}: {
  campaign: CampaignSummary;
  isActive: boolean;
  multipleCampaigns: boolean;
  readOnly: boolean;
  isUnlinkingCampaign: boolean;
  onSelect: () => void;
  onUnlink: (campaignId: string) => void;
}) {
  const handleUnlink = (e: React.MouseEvent) => {
    e.stopPropagation();
    onUnlink(campaign.id);
  };

  return (
    <button
      type="button"
      className={`flex w-full items-center justify-between rounded-lg border p-3 text-left transition-colors ${
        isActive
          ? 'border-primary bg-primary/5 ring-primary/20 ring-1'
          : 'bg-muted/50 hover:bg-muted'
      } ${multipleCampaigns ? 'cursor-pointer' : 'cursor-default'}`}
      onClick={onSelect}
    >
      <div className="flex items-center gap-2">
        {multipleCampaigns && (
          <div
            className={`flex size-4 items-center justify-center rounded-full border ${
              isActive
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-muted-foreground/40'
            }`}
          >
            {isActive && <Check className="size-3" />}
          </div>
        )}
        <span className="font-medium">{campaign.name}</span>
      </div>
      <div className="flex items-center gap-1.5">
        {isActive && multipleCampaigns && (
          <Badge variant="default" className="text-[10px]">
            Active
          </Badge>
        )}
        <Badge variant="outline" className="text-xs capitalize">
          {campaign.status}
        </Badge>
        {campaign.role && (
          <Badge variant="secondary" className="text-xs capitalize">
            {campaign.role}
          </Badge>
        )}
        {!readOnly && (
          <Button
            variant="ghost"
            size="sm"
            className="ml-1 h-7 w-7 p-0 text-red-500 hover:bg-red-100 hover:text-red-700 dark:hover:bg-red-950"
            onClick={handleUnlink}
            disabled={isUnlinkingCampaign}
          >
            {isUnlinkingCampaign ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Unlink className="size-3.5" />
            )}
            <span className="sr-only">Leave {campaign.name}</span>
          </Button>
        )}
      </div>
    </button>
  );
}

function JoinCampaignForm({
  inviteCode,
  onInviteCodeChange,
  onJoinCampaign,
  canJoinCampaign,
  isJoiningCampaign,
  joinCampaignError,
  joinCampaignSuccess,
}: {
  inviteCode: string;
  onInviteCodeChange: (value: string) => void;
  onJoinCampaign: () => void;
  canJoinCampaign: boolean;
  isJoiningCampaign: boolean;
  joinCampaignError: Error | null;
  joinCampaignSuccess: boolean;
}) {
  const handleCodeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onInviteCodeChange(event.target.value);
  };

  return (
    <div className="space-y-2">
      <h4 className="text-sm font-medium">Join a Campaign</h4>
      <div className="flex items-center gap-2">
        <Input
          id="campaign-invite-code"
          value={inviteCode}
          onChange={handleCodeChange}
          placeholder="Enter invite code"
          maxLength={12}
          className="font-mono uppercase"
        />
        <Button
          type="button"
          onClick={onJoinCampaign}
          disabled={!canJoinCampaign}
        >
          {isJoiningCampaign ? 'Joining...' : 'Join'}
        </Button>
      </div>
      {joinCampaignError && (
        <p className="text-destructive text-sm">
          Invalid invite code. Please try again.
        </p>
      )}
      {joinCampaignSuccess && (
        <p className="text-sm text-green-600">
          Successfully joined the campaign!
        </p>
      )}
    </div>
  );
}

export function CharacterCampaignSection({
  campaigns,
  inviteCode,
  onInviteCodeChange,
  onJoinCampaign,
  canJoinCampaign,
  isJoiningCampaign,
  joinCampaignError,
  joinCampaignSuccess,
  readOnly,
  onUnlinkCampaign,
  isUnlinkingCampaign,
  selectedCampaignId,
  onSelectCampaign,
}: {
  campaigns: CampaignSummary[];
  inviteCode: string;
  onInviteCodeChange: (value: string) => void;
  onJoinCampaign: () => void;
  canJoinCampaign: boolean;
  isJoiningCampaign: boolean;
  joinCampaignError: Error | null;
  joinCampaignSuccess: boolean;
  readOnly: boolean;
  onUnlinkCampaign: (campaignId: string) => void;
  isUnlinkingCampaign: boolean;
  selectedCampaignId?: string;
  onSelectCampaign?: (campaignId: string) => void;
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const activeCampaign = selectedCampaignId
    ? campaigns.find(c => c.id === selectedCampaignId)
    : campaigns[0];
  const campaignLabel = activeCampaign?.name ?? 'No campaign';
  const multipleCampaigns = campaigns.length > 1;
  const defaultCampaignId = selectedCampaignId ?? campaigns[0]?.id;

  const handleOpenModal = () => setIsModalOpen(true);

  return (
    <>
      <SmartTooltip content="Manage campaign membership">
        <Button
          variant="outline"
          size="sm"
          className="h-7 gap-1.5 px-2 text-xs"
          onClick={handleOpenModal}
        >
          <Users className="size-3.5" />
          <span className="hidden sm:inline">{campaignLabel}</span>
          {multipleCampaigns && (
            <Badge variant="secondary" className="ml-1 h-4 px-1 text-[10px]">
              +{campaigns.length - 1}
            </Badge>
          )}
        </Button>
      </SmartTooltip>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Campaign Membership</DialogTitle>
            <DialogDescription>
              View your current campaigns or join a new one with an invite code.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Current campaigns */}
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Current Campaigns</h4>
              {campaigns.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  Not part of any campaign yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {campaigns.map(campaign => (
                    <CampaignListItem
                      key={campaign.id}
                      campaign={campaign}
                      isActive={campaign.id === defaultCampaignId}
                      multipleCampaigns={multipleCampaigns}
                      readOnly={readOnly}
                      isUnlinkingCampaign={isUnlinkingCampaign}
                      onSelect={() =>
                        multipleCampaigns && onSelectCampaign?.(campaign.id)
                      }
                      onUnlink={onUnlinkCampaign}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Join campaign */}
            {!readOnly && (
              <JoinCampaignForm
                inviteCode={inviteCode}
                onInviteCodeChange={onInviteCodeChange}
                onJoinCampaign={onJoinCampaign}
                canJoinCampaign={canJoinCampaign}
                isJoiningCampaign={isJoiningCampaign}
                joinCampaignError={joinCampaignError}
                joinCampaignSuccess={joinCampaignSuccess}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
