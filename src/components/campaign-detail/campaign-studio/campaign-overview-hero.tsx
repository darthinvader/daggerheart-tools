import { Sparkles } from 'lucide-react';

import { getOverviewFrameCompletion } from '@/lib/campaign-frame-completion';
import type { Campaign, CampaignFrame } from '@/lib/schemas/campaign';
import { cn } from '@/lib/utils';

export function CampaignOverviewHero({
  campaign,
  frame,
  className,
}: {
  campaign: Campaign;
  frame: CampaignFrame;
  className?: string;
}) {
  const { filled, total, percent } = getOverviewFrameCompletion(frame);
  const pitchPreview = frame.pitch.trim() || 'Your campaign pitch lives here…';

  return (
    <div
      className={cn(
        'campaign-overview-hero relative overflow-hidden rounded-2xl border shadow-sm',
        className
      )}
    >
      <div className="campaign-overview-hero__aurora pointer-events-none absolute inset-0" />
      <div className="relative flex flex-col gap-4 p-5 sm:p-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 space-y-2">
          <div className="text-primary/90 flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] uppercase">
            <Sparkles className="size-3.5" aria-hidden />
            Campaign frame
          </div>
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {campaign.name}
          </h2>
          <p className="text-muted-foreground max-w-2xl text-sm leading-relaxed italic">
            &ldquo;{pitchPreview}&rdquo;
          </p>
        </div>
        <div className="bg-background/60 shrink-0 rounded-xl border px-4 py-3 backdrop-blur-sm">
          <p className="text-muted-foreground text-[10px] font-semibold tracking-wide uppercase">
            Frame setup
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{percent}%</p>
          <p className="text-muted-foreground text-xs">
            {filled} of {total} essentials
          </p>
        </div>
      </div>
    </div>
  );
}
