import { getCampaignFrameCompletion } from '@/lib/campaign-frame-completion';
import type { Campaign, CampaignFrame } from '@/lib/schemas/campaign';
import { cn } from '@/lib/utils';

export function CampaignFrameReadiness({
  frame,
  campaign,
  className,
}: {
  frame: CampaignFrame;
  campaign?: Campaign;
  className?: string;
}) {
  const { items, filled, total, percent } = getCampaignFrameCompletion(
    frame,
    campaign
  );

  return (
    <div
      className={cn(
        'border-border/60 bg-muted/20 rounded-lg border px-3 py-3',
        className
      )}
    >
      <div className="mb-2 flex items-center justify-between gap-2 text-xs">
        <span className="text-muted-foreground font-medium">
          Campaign readiness
        </span>
        <span className="text-foreground font-semibold tabular-nums">
          {filled}/{total} · {percent}%
        </span>
      </div>
      <div className="bg-muted mb-3 h-1.5 overflow-hidden rounded-full">
        <div
          className="bg-primary h-full rounded-full transition-[width]"
          style={{ width: `${percent}%` }}
        />
      </div>
      <ul className="grid gap-1 sm:grid-cols-2">
        {items.map(item => (
          <li
            key={item.id}
            className={cn(
              'flex items-center justify-between gap-2 rounded-md px-2 py-1 text-[11px]',
              item.done ? 'text-foreground' : 'text-muted-foreground'
            )}
          >
            <span className="flex min-w-0 items-center gap-1.5">
              <span
                className={cn(
                  'size-1.5 shrink-0 rounded-full',
                  item.done ? 'bg-emerald-500' : 'bg-muted-foreground/40'
                )}
                aria-hidden
              />
              <span className="truncate">{item.label}</span>
            </span>
            {item.count !== undefined && item.count > 0 ? (
              <span className="shrink-0 tabular-nums">{item.count}</span>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
