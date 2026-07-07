import { Check, FileText, Map, Sparkles } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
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
    <Card
      className={cn(
        'cursor-pointer transition-all duration-200',
        isSelected
          ? 'ring-primary shadow-md ring-2 ring-offset-2'
          : 'hover:border-primary/40 hover:shadow-md'
      )}
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                'flex size-10 items-center justify-center rounded-lg',
                isBlank ? 'bg-muted' : 'bg-violet-500/10'
              )}
            >
              {isBlank ? (
                <FileText className="text-muted-foreground size-5" />
              ) : (
                <Map className="size-5 text-violet-600" />
              )}
            </div>
            <div>
              <CardTitle className="text-base">{frame.name}</CardTitle>
              {!isBlank && (
                <Badge
                  variant="outline"
                  className={`mt-1 w-fit text-[10px] ${complexity.color}`}
                >
                  {complexity.label} Complexity
                </Badge>
              )}
            </div>
          </div>
          {isSelected && (
            <div className="bg-primary flex size-6 items-center justify-center rounded-full">
              <Check className="text-primary-foreground size-3.5" />
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {isBlank ? (
          <CardDescription className="text-sm leading-relaxed">
            Start with a blank slate and build your campaign frame from scratch.
            Perfect for experienced GMs who want full creative control.
          </CardDescription>
        ) : (
          <>
            <CardDescription className="mb-3 line-clamp-3 text-sm leading-relaxed">
              {frame.pitch}
            </CardDescription>
            {frame.toneAndFeel.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {frame.toneAndFeel.slice(0, 4).map(tone => (
                  <Badge
                    key={tone}
                    variant="secondary"
                    className="rounded-full text-[10px]"
                  >
                    {tone}
                  </Badge>
                ))}
                {frame.toneAndFeel.length > 4 && (
                  <Badge
                    variant="secondary"
                    className="rounded-full text-[10px]"
                  >
                    +{frame.toneAndFeel.length - 4}
                  </Badge>
                )}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

export function FramePreview({ frame }: { frame: CampaignFrame }) {
  const complexity = getComplexityInfo(frame.complexity);
  const isBlank = frame.id === 'blank';

  if (isBlank) {
    return (
      <div className="bg-muted/50 flex h-full flex-col items-center justify-center rounded-lg p-8 text-center">
        <div className="bg-muted mb-4 flex size-16 items-center justify-center rounded-2xl">
          <FileText className="text-muted-foreground size-8" />
        </div>
        <h3 className="mb-2 text-lg font-semibold">Blank Campaign</h3>
        <p className="text-muted-foreground max-w-sm text-sm leading-relaxed">
          You'll be able to add all the details—pitch, themes, distinctions,
          mechanics, and more—after creating the campaign.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-lg font-semibold">{frame.name}</h3>
        <Badge variant="outline" className={`mt-1 ${complexity.color}`}>
          {complexity.label} Complexity — {complexity.description}
        </Badge>
      </div>

      {frame.pitch && (
        <div>
          <h4 className="text-muted-foreground mb-1.5 text-xs font-semibold tracking-wide uppercase">
            Pitch
          </h4>
          <p className="text-sm leading-relaxed">{frame.pitch}</p>
        </div>
      )}

      {frame.toneAndFeel.length > 0 && (
        <div>
          <h4 className="text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase">
            Tone & Feel
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {frame.toneAndFeel.map(tone => (
              <Badge key={tone} variant="secondary" className="rounded-full">
                {tone}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {frame.themes.length > 0 && (
        <div>
          <h4 className="text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase">
            Themes
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {frame.themes.map(theme => (
              <Badge key={theme} variant="outline" className="rounded-full">
                {theme}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {frame.touchstones.length > 0 && (
        <div>
          <h4 className="text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase">
            Touchstones
          </h4>
          <ul className="text-muted-foreground list-inside list-disc space-y-1 text-sm">
            {frame.touchstones.map(touchstone => (
              <li key={touchstone}>{touchstone}</li>
            ))}
          </ul>
        </div>
      )}

      {frame.distinctions.length > 0 && (
        <div>
          <h4 className="text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase">
            Setting Distinctions
          </h4>
          <ul className="space-y-2">
            {frame.distinctions.slice(0, 3).map(distinction => (
              <li key={distinction.id}>
                <span className="font-medium">{distinction.title}:</span>{' '}
                <span className="text-muted-foreground text-sm">
                  {distinction.description.slice(0, 100)}
                  {distinction.description.length > 100 && '...'}
                </span>
              </li>
            ))}
            {frame.distinctions.length > 3 && (
              <li className="text-muted-foreground text-sm">
                +{frame.distinctions.length - 3} more distinctions
              </li>
            )}
          </ul>
        </div>
      )}

      {frame.mechanics.length > 0 && (
        <div>
          <h4 className="text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase">
            Custom Mechanics
          </h4>
          <ul className="space-y-1.5">
            {frame.mechanics.map(mechanic => (
              <li key={mechanic.id} className="flex items-center gap-2">
                <Sparkles className="size-4 shrink-0 text-violet-500" />
                <span className="text-sm">
                  {mechanic.name}
                  {mechanic.rules.length > 0 ? (
                    <span className="text-muted-foreground">
                      {' '}
                      · {mechanic.rules.length} rule
                      {mechanic.rules.length === 1 ? '' : 's'}
                    </span>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
