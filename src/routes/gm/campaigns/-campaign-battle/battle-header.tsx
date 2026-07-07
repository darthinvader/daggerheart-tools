/**
 * Campaign battle route — header re-export.
 * @deprecated Import BattleWorkspaceHeader from @/components/battle-tracker/battle-workspace-header
 */
import { BattleWorkspaceHeader } from '@/components/battle-tracker/battle-workspace-header';
import type { Campaign } from '@/lib/schemas/campaign';

export interface CampaignBattleHeaderProps {
  campaign: Campaign;
  battleName: string;
  status: 'planning' | 'active' | 'paused' | 'completed';
  isDirty: boolean;
  isSaving: boolean;
  onNameChange: (name: string) => void;
  onStart: () => void;
  onPause: () => void;
  onEnd: () => void;
  onSave: () => void;
  onAddCharacter: () => void;
  onAddAdversary: () => void;
  onOpenFightBuilder: () => void;
  stats?: {
    round: number;
    pcCount: number;
    adversaryCount: number;
    environmentCount: number;
  };
}

export function CampaignBattleHeader({
  campaign,
  battleName,
  status,
  isDirty,
  isSaving,
  onNameChange,
  onStart,
  onPause,
  onEnd,
  onSave,
  onAddCharacter,
  onAddAdversary,
  onOpenFightBuilder,
  stats,
}: CampaignBattleHeaderProps) {
  return (
    <BattleWorkspaceHeader
      mode="campaign"
      campaign={campaign}
      battleName={battleName}
      status={status}
      isDirty={isDirty}
      isSaving={isSaving}
      onNameChange={onNameChange}
      onStart={onStart}
      onPause={onPause}
      onEnd={onEnd}
      onSave={onSave}
      onAddCharacter={onAddCharacter}
      onAddAdversary={onAddAdversary}
      onOpenFightBuilder={onOpenFightBuilder}
      stats={stats}
    />
  );
}
