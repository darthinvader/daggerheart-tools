import { ChevronDown } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  CAMPAIGN_STATUS_COLORS,
  CAMPAIGN_STATUS_CONFIG,
  CAMPAIGN_STATUS_ICONS,
  CAMPAIGN_STATUS_OPTIONS,
} from '@/lib/campaign-status-config';
import type { Campaign } from '@/lib/schemas/campaign';
import { cn } from '@/lib/utils';

export function CampaignStatusPicker({
  status,
  onStatusChange,
}: {
  status: Campaign['status'];
  onStatusChange: (status: Campaign['status']) => void;
}) {
  const color = CAMPAIGN_STATUS_COLORS[status] ?? CAMPAIGN_STATUS_COLORS.draft;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn(
            'h-7 gap-1 rounded-full border px-2 text-[10px] font-medium capitalize',
            color
          )}
        >
          {CAMPAIGN_STATUS_ICONS[status]}
          {status}
          <ChevronDown className="size-3 opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        <DropdownMenuLabel>Campaign status</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {CAMPAIGN_STATUS_OPTIONS.map(option => {
          const cfg = CAMPAIGN_STATUS_CONFIG[option];
          const isCurrent = option === status;
          return (
            <DropdownMenuItem
              key={option}
              onClick={() => onStatusChange(option)}
              className={cn(
                'flex flex-col items-start gap-0.5 py-2 capitalize',
                isCurrent && 'bg-muted/50'
              )}
            >
              <span className="flex items-center gap-2 font-medium">
                {CAMPAIGN_STATUS_ICONS[option]}
                {cfg.label}
                {isCurrent ? (
                  <span className="text-primary text-[10px]">Current</span>
                ) : null}
              </span>
              <span className="text-muted-foreground pl-5 text-xs leading-snug">
                {cfg.description}
              </span>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
