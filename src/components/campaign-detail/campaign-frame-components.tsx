import { FileText, Sparkles } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import type { CampaignFrame } from '@/lib/schemas/campaign';
import { cn } from '@/lib/utils';

import { getComplexityInfo } from './campaign-utils';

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
