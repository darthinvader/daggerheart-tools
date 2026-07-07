import {
  CAMPAIGN_PHASE_CONFIG,
  CAMPAIGN_PHASE_ORDER,
  getPhaseIndex,
} from '@/lib/campaign-phase-config';
import type { CampaignPhase } from '@/lib/schemas/campaign';
import { cn } from '@/lib/utils';

export function CampaignPhaseTimeline({
  phase,
  onPhaseChange,
  className,
}: {
  phase: CampaignPhase;
  onPhaseChange: (phase: CampaignPhase) => void;
  className?: string;
}) {
  const current = CAMPAIGN_PHASE_CONFIG[phase];
  const currentIndex = getPhaseIndex(phase);

  return (
    <div
      className={cn(
        'border-border/60 bg-card w-full overflow-hidden rounded-xl border shadow-sm',
        className
      )}
    >
      <div className="border-border/40 bg-muted/15 border-b px-4 py-3 lg:px-6">
        <p className="text-sm font-semibold">Story arc phase</p>
        <p className="text-muted-foreground mt-0.5 text-xs">
          Track where you are in the campaign narrative — visible across the
          studio and saved with your campaign.
        </p>
      </div>

      <div className="px-3 py-4 lg:px-5">
        <div className="mb-4 flex gap-1">
          {CAMPAIGN_PHASE_ORDER.map((step, index) => {
            const cfg = CAMPAIGN_PHASE_CONFIG[step];
            const isPast = index < currentIndex;
            const isCurrent = step === phase;
            return (
              <button
                key={step}
                type="button"
                onClick={() => onPhaseChange(step)}
                className={cn(
                  'group relative h-2 min-w-0 flex-1 overflow-hidden rounded-full transition-all',
                  isCurrent
                    ? cfg.dotColor
                    : isPast
                      ? `${cfg.dotColor} opacity-60`
                      : 'bg-muted'
                )}
                aria-label={`Set phase to ${cfg.label}`}
                aria-current={isCurrent ? 'step' : undefined}
              >
                <span className="sr-only">{cfg.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-start gap-3">
          <div
            className={cn(
              'flex size-10 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset',
              current.color
            )}
          >
            <current.icon className="size-4" aria-hidden />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">{current.label}</p>
            <p className="text-muted-foreground mt-0.5 text-sm leading-relaxed">
              {current.description}
            </p>
            <p className="text-muted-foreground mt-2 text-xs">
              <span className="text-foreground/80 font-medium">GM tip:</span>{' '}
              {current.gmTip}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {CAMPAIGN_PHASE_ORDER.map(step => {
            const cfg = CAMPAIGN_PHASE_CONFIG[step];
            const isCurrent = step === phase;
            return (
              <button
                key={step}
                type="button"
                onClick={() => onPhaseChange(step)}
                className={cn(
                  'rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors',
                  isCurrent
                    ? cn(cfg.color, 'ring-primary/20 ring-1')
                    : 'border-border/60 text-muted-foreground hover:bg-muted/60'
                )}
              >
                {cfg.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
