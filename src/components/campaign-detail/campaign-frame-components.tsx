import { Check, FileText, Map, Sparkles } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import type { CampaignFrame } from '@/lib/schemas/campaign';
import { cn } from '@/lib/utils';

import { getComplexityInfo } from './campaign-utils';

export function FrameCard({
  frame,
  isSelected,
  onSelect,
}: {
  frame: CampaignFrame;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const complexity = getComplexityInfo(frame.complexity);
  const isBlank = frame.id === 'blank';

  return (
    <button
      type="button"
      className={cn(
        'gm-list-row w-full text-left transition-colors',
        isSelected && 'bg-primary/5 ring-primary/40 ring-1'
      )}
      onClick={onSelect}
    >
      <div
        className={cn(
          'w-1 shrink-0 self-stretch rounded-full',
          isBlank ? 'bg-muted-foreground/40' : 'bg-violet-500'
        )}
        aria-hidden
      />
      <div
        className={cn(
          'flex size-9 shrink-0 items-center justify-center rounded-md',
          isBlank ? 'bg-muted' : 'bg-violet-500/10'
        )}
      >
        {isBlank ? (
          <FileText className="text-muted-foreground size-4" />
        ) : (
          <Map className="size-4 text-violet-600 dark:text-violet-400" />
        )}
      </div>
      <div className="min-w-0 flex-1 py-2.5 pr-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{frame.name}</p>
            {!isBlank ? (
              <Badge
                variant="secondary"
                className={cn('mt-1 text-[10px]', complexity.color)}
              >
                {complexity.label}
              </Badge>
            ) : (
              <p className="text-muted-foreground mt-0.5 text-xs">
                Build your frame from scratch
              </p>
            )}
          </div>
          {isSelected ? (
            <div className="bg-primary flex size-5 shrink-0 items-center justify-center rounded-full">
              <Check className="text-primary-foreground size-3" />
            </div>
          ) : null}
        </div>
        {!isBlank && frame.pitch ? (
          <p className="text-muted-foreground mt-1.5 line-clamp-2 text-xs leading-relaxed">
            {frame.pitch}
          </p>
        ) : null}
        {!isBlank && frame.toneAndFeel.length > 0 ? (
          <div className="mt-2 flex flex-wrap gap-1">
            {frame.toneAndFeel.slice(0, 3).map(tone => (
              <Badge
                key={tone}
                variant="outline"
                className="rounded-full text-[10px]"
              >
                {tone}
              </Badge>
            ))}
          </div>
        ) : null}
      </div>
    </button>
  );
}

export function FramePreview({ frame }: { frame: CampaignFrame }) {
  const complexity = getComplexityInfo(frame.complexity);
  const isBlank = frame.id === 'blank';

  if (isBlank) {
    return (
      <div className="bg-muted/30 flex flex-col items-center justify-center rounded-lg px-6 py-10 text-center">
        <div className="bg-muted mb-3 flex size-14 items-center justify-center rounded-xl">
          <FileText className="text-muted-foreground size-7" />
        </div>
        <h3 className="mb-1 text-base font-semibold">Blank campaign</h3>
        <p className="text-muted-foreground max-w-sm text-sm leading-relaxed">
          Add pitch, themes, distinctions, and mechanics in the studio after
          creation.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-semibold">{frame.name}</h3>
        <Badge variant="secondary" className={cn('mt-1', complexity.color)}>
          {complexity.label} — {complexity.description}
        </Badge>
      </div>

      {frame.pitch ? (
        <div>
          <p className="text-muted-foreground mb-1 text-[10px] font-semibold tracking-wide uppercase">
            Pitch
          </p>
          <p className="text-sm leading-relaxed">{frame.pitch}</p>
        </div>
      ) : null}

      {frame.toneAndFeel.length > 0 ? (
        <div>
          <p className="text-muted-foreground mb-1.5 text-[10px] font-semibold tracking-wide uppercase">
            Tone & feel
          </p>
          <div className="flex flex-wrap gap-1">
            {frame.toneAndFeel.map(tone => (
              <Badge key={tone} variant="secondary" className="text-xs">
                {tone}
              </Badge>
            ))}
          </div>
        </div>
      ) : null}

      {frame.themes.length > 0 ? (
        <div>
          <p className="text-muted-foreground mb-1.5 text-[10px] font-semibold tracking-wide uppercase">
            Themes
          </p>
          <div className="flex flex-wrap gap-1">
            {frame.themes.map(theme => (
              <Badge key={theme} variant="outline" className="text-xs">
                {theme}
              </Badge>
            ))}
          </div>
        </div>
      ) : null}

      {frame.mechanics.length > 0 ? (
        <div>
          <p className="text-muted-foreground mb-1.5 text-[10px] font-semibold tracking-wide uppercase">
            Custom mechanics
          </p>
          <ul className="space-y-1">
            {frame.mechanics.map(mechanic => (
              <li key={mechanic.id} className="flex items-center gap-2 text-sm">
                <Sparkles className="size-3.5 shrink-0 text-violet-500" />
                {mechanic.name}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
