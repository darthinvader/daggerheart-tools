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
  CAMPAIGN_PHASE_CONFIG,
  CAMPAIGN_PHASE_ORDER,
} from '@/lib/campaign-phase-config';
import type { CampaignPhase } from '@/lib/schemas/campaign';
import { cn } from '@/lib/utils';

export function CampaignPhasePicker({
  phase,
  onPhaseChange,
  compact = false,
}: {
  phase: CampaignPhase;
  onPhaseChange: (phase: CampaignPhase) => void;
  compact?: boolean;
}) {
  const current = CAMPAIGN_PHASE_CONFIG[phase];
  const Icon = current.icon;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn(
            'h-7 gap-1.5 rounded-full border px-2.5 text-[11px] font-medium',
            current.color,
            compact && 'h-6 px-2 text-[10px]'
          )}
        >
          <Icon className="size-3 shrink-0" aria-hidden />
          <span>{current.shortLabel}</span>
          <ChevronDown className="size-3 opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-72">
        <DropdownMenuLabel>Story arc phase</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {CAMPAIGN_PHASE_ORDER.map(step => {
          const cfg = CAMPAIGN_PHASE_CONFIG[step];
          const StepIcon = cfg.icon;
          const isCurrent = step === phase;
          return (
            <DropdownMenuItem
              key={step}
              onClick={() => onPhaseChange(step)}
              className={cn(
                'flex flex-col items-start gap-0.5 py-2',
                isCurrent && 'bg-muted/50'
              )}
            >
              <span className="flex items-center gap-2 font-medium">
                <StepIcon className="size-3.5" />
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
