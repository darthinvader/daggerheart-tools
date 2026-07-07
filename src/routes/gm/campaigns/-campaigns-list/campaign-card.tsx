import { Link } from '@tanstack/react-router';
import { Clock, SlidersHorizontal, Trash2, User } from 'lucide-react';

import { getCampaignEntityCounts } from '@/components/campaign-detail/campaign-utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
  'bg-blue-500/10 text-blue-600',
  'bg-emerald-500/10 text-emerald-600',
  'bg-violet-500/10 text-violet-600',
  'bg-rose-500/10 text-rose-600',
  'bg-amber-500/10 text-amber-600',
];

function CampaignContentBar({ campaign }: { campaign: Campaign }) {
  const counts = getCampaignEntityCounts(campaign);
  const total = counts.chronicleTotal;
  if (total === 0) return null;

  const segments = [
    { count: counts.sessions, color: 'bg-blue-400' },
    { count: counts.npcs, color: 'bg-indigo-400' },
    { count: counts.locations, color: 'bg-rose-400' },
    { count: counts.quests, color: 'bg-amber-400' },
  ];

  return (
    <div className="space-y-1">
      <div className="bg-muted flex h-1.5 overflow-hidden rounded-full">
        {segments.map(
          (seg, i) =>
            seg.count > 0 && (
              <div
                key={i}
                className={seg.color}
                style={{ width: `${(seg.count / total) * 100}%` }}
              />
            )
        )}
      </div>
    </div>
  );
}

interface CampaignCardProps {
  campaign: Campaign;
  onDelete: (campaign: Campaign) => void;
}

export function CampaignCard({ campaign, onDelete }: CampaignCardProps) {
  const complexity = getComplexityLabel(campaign.frame.complexity);
  const statusCfg = STATUS_CONFIG[campaign.status] ?? STATUS_CONFIG.draft;
  const colorIndex = campaign.name.charCodeAt(0) % AVATAR_COLORS.length;
  const counts = getCampaignEntityCounts(campaign);

  return (
    <Card className="group border-border/60 relative cursor-pointer overflow-hidden shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      {/* Top accent bar */}
      <div className={`h-1 w-full ${complexity.bar}`} />

      <Link
        to="/gm/campaigns/$id"
        params={{ id: campaign.id }}
        search={{ tab: 'overview' }}
        className="absolute inset-0 z-0"
        aria-label={`Open ${campaign.name}`}
      />
      <CardHeader className="pt-4 pb-2">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className={`flex size-10 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${AVATAR_COLORS[colorIndex]}`}
            >
              {getInitials(campaign.name)}
            </div>
            <div className="min-w-0">
              <CardTitle className="truncate text-base">
                {campaign.name}
              </CardTitle>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${complexity.color}`}
                >
                  {complexity.label}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${statusCfg.color}`}
                >
                  {statusCfg.icon}
                  {statusCfg.label}
                </span>
              </div>
            </div>
          </div>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="text-destructive hover:bg-destructive/10 relative z-10 size-8"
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
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-muted-foreground line-clamp-2 text-sm leading-relaxed">
          {campaign.frame.pitch || 'No pitch defined'}
        </p>

        <CampaignContentBar campaign={campaign} />

        <div className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          <span className="inline-flex items-center gap-1">
            <User className="size-3" />
            {campaign.players?.length ?? 0}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3" />
            {counts.sessions} sessions
          </span>
          <span className="ml-auto inline-flex items-center gap-1">
            <SlidersHorizontal className="size-3" />
            {formatRelativeTime(campaign.updatedAt)}
          </span>
        </div>

        {(campaign.frame.themes ?? []).length > 0 && (
          <div className="flex flex-wrap gap-1">
            {(campaign.frame.themes ?? []).slice(0, 3).map(theme => (
              <span
                key={theme}
                className="bg-secondary rounded-full px-2 py-0.5 text-[10px] font-medium"
              >
                {theme}
              </span>
            ))}
            {(campaign.frame.themes ?? []).length > 3 && (
              <span className="text-muted-foreground text-[10px]">
                +{(campaign.frame.themes ?? []).length - 3}
              </span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
