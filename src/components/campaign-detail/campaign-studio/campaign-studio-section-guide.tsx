import { Compass, RotateCcw, X } from 'lucide-react';
import { useCallback, useState } from 'react';

import { Button } from '@/components/ui/button';
import type { CampaignSectionGuide } from '@/lib/campaign-studio/section-guides';
import { cn } from '@/lib/utils';
import type { TabValue } from '@/routes/gm/campaigns/-campaign-detail/tab-config';

function guideStorageKey(campaignId: string, tab: TabValue): string {
  return `campaign-studio-guide:${campaignId}:${tab}`;
}

export function CampaignStudioSectionGuide({
  campaignId,
  tab,
  guide,
  className,
}: {
  campaignId: string;
  tab: TabValue;
  guide: CampaignSectionGuide;
  className?: string;
}) {
  const [dismissed, setDismissed] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      return localStorage.getItem(guideStorageKey(campaignId, tab)) === '1';
    } catch {
      return false;
    }
  });

  const dismiss = useCallback(() => {
    setDismissed(true);
    try {
      localStorage.setItem(guideStorageKey(campaignId, tab), '1');
    } catch {
      /* private browsing */
    }
  }, [campaignId, tab]);

  const restore = useCallback(() => {
    setDismissed(false);
    try {
      localStorage.removeItem(guideStorageKey(campaignId, tab));
    } catch {
      /* private browsing */
    }
  }, [campaignId, tab]);

  if (dismissed) {
    return (
      <div className={cn('mb-5 flex justify-end', className)}>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-muted-foreground h-8 gap-1.5 text-xs"
          onClick={restore}
        >
          <RotateCcw className="size-3.5" aria-hidden />
          Show section guide
        </Button>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'campaign-studio-guide relative overflow-hidden rounded-xl border shadow-sm',
        className
      )}
    >
      <div className="campaign-studio-guide__glow pointer-events-none absolute inset-0" />
      <div className="relative flex gap-3 p-4 sm:p-5">
        <div className="bg-primary/10 text-primary ring-primary/20 flex size-10 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset">
          <Compass className="size-5" aria-hidden />
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-semibold tracking-tight">
              {guide.headline}
            </p>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-7 shrink-0"
              onClick={dismiss}
              aria-label="Dismiss guide"
            >
              <X className="size-3.5" />
            </Button>
          </div>
          <p className="text-muted-foreground text-sm leading-relaxed">
            {guide.body}
          </p>
          {guide.steps && guide.steps.length > 0 ? (
            <ol className="text-muted-foreground space-y-1 text-xs sm:text-sm">
              {guide.steps.map((step, index) => (
                <li key={step} className="flex gap-2">
                  <span className="text-primary/80 font-medium tabular-nums">
                    {index + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          ) : null}
        </div>
      </div>
    </div>
  );
}
