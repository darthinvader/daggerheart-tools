import { FolderOpen, Trash2 } from 'lucide-react';

import { getCampaignEntityCounts } from '@/components/campaign-detail/campaign-utils';
import { GmListRow } from '@/components/gm/gm-surface';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { Campaign } from '@/lib/schemas/campaign';
import { formatRelativeTime } from '@/lib/utils/date';
import { getInitials } from '@/lib/utils/string';

import { getComplexityLabel, STATUS_CONFIG } from './campaign-labels';

const AVATAR_COLORS = [
  'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  'bg-violet-500/10 text-violet-600 dark:text-violet-400',
  'bg-rose-500/10 text-rose-600 dark:text-rose-400',
  'bg-amber-500/10 text-amber-600 dark:text-amber-400',
];

interface CampaignListRowProps {
  campaign: Campaign;
  onDelete: (campaign: Campaign) => void;
}

export function CampaignListRow({ campaign, onDelete }: CampaignListRowProps) {
  const complexity = getComplexityLabel(campaign.frame.complexity);
  const statusCfg = STATUS_CONFIG[campaign.status] ?? STATUS_CONFIG.draft;
  const colorIndex = campaign.name.charCodeAt(0) % AVATAR_COLORS.length;
  const counts = getCampaignEntityCounts(campaign);

  return (
    <GmListRow
      to="/gm/campaigns/$id"
      params={{ id: campaign.id }}
      search={{ tab: 'overview' }}
      stripeTone="blue"
      icon={FolderOpen}
      iconAlign="center"
      iconClassName={AVATAR_COLORS[colorIndex]}
      title={campaign.name}
      subtitle={
        <>
          <span
            className={`mr-1.5 inline-flex rounded-full px-1.5 py-0 text-[10px] font-medium uppercase ${complexity.color}`}
          >
            {complexity.label}
          </span>
          {counts.sessions} sessions · {counts.npcs} NPCs ·{' '}
          {formatRelativeTime(campaign.updatedAt)}
        </>
      }
      meta={
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${statusCfg.color}`}
        >
          {statusCfg.icon}
          <span className="capitalize">{statusCfg.label}</span>
        </span>
      }
      trailing={
        <>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="text-destructive relative z-10 size-8"
                onClick={event => {
                  event.preventDefault();
                  event.stopPropagation();
                  onDelete(campaign);
                }}
              >
                <Trash2 className="size-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Move to trash</TooltipContent>
          </Tooltip>
          <span
            className={`hidden items-center justify-center rounded-md px-1.5 py-0.5 text-[10px] font-bold sm:flex ${AVATAR_COLORS[colorIndex]}`}
          >
            {getInitials(campaign.name)}
          </span>
        </>
      }
    />
  );
}
