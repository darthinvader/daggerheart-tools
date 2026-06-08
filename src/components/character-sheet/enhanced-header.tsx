import { Link } from '@tanstack/react-router';
import { ArrowLeft, Cloud, CloudOff, Loader2 } from 'lucide-react';
import type { ReactNode } from 'react';

import { hubPadding } from '@/components/shared/hub-page-layout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import { cn } from '@/lib/utils';

interface EnhancedHeaderProps {
  characterName: string;
  characterTitle?: string;
  heritageLine?: string;
  className?: string;
  level: number;
  tier: number;
  readOnly: boolean;
  isSaving: boolean;
  lastSaved: Date | null;
  campaignSection?: ReactNode;
  editSection?: ReactNode;
  settingsSection?: ReactNode;
  undoControls?: ReactNode;
  onLevelUp?: () => void;
}

const tierLabels: Record<number, string> = {
  1: 'Adventurer',
  2: 'Veteran',
  3: 'Hero',
  4: 'Legend',
};

function SaveIndicator({
  isSaving,
  lastSaved,
}: {
  isSaving: boolean;
  lastSaved: Date | null;
}) {
  if (isSaving) {
    return (
      <SmartTooltip content="Saving changes">
        <span className="text-muted-foreground inline-flex size-7 items-center justify-center">
          <Loader2 className="size-3.5 animate-spin" />
        </span>
      </SmartTooltip>
    );
  }

  if (lastSaved) {
    return (
      <SmartTooltip content={`Saved ${lastSaved.toLocaleTimeString()}`}>
        <span className="inline-flex size-7 items-center justify-center text-green-600 dark:text-green-400">
          <Cloud className="size-3.5" />
        </span>
      </SmartTooltip>
    );
  }

  return (
    <SmartTooltip content="Not saved to cloud">
      <span className="text-muted-foreground inline-flex size-7 items-center justify-center">
        <CloudOff className="size-3.5" />
      </span>
    </SmartTooltip>
  );
}

export function EnhancedCharacterHeader({
  characterName,
  characterTitle,
  heritageLine,
  className: cssClassName,
  level,
  tier,
  readOnly,
  isSaving,
  lastSaved,
  campaignSection,
  editSection,
  settingsSection,
  undoControls,
  onLevelUp,
}: EnhancedHeaderProps) {
  const metaParts = [
    `Lv ${level}`,
    `T${tier}`,
    tierLabels[tier],
    heritageLine,
  ].filter(Boolean);

  return (
    <header
      className={cn(
        'border-border/60 bg-muted/20 shrink-0 border-b',
        hubPadding,
        'py-2',
        cssClassName
      )}
    >
      <div className="flex min-h-10 items-center gap-2 sm:gap-3">
        <Button
          variant="ghost"
          size="icon"
          asChild
          className="size-9 shrink-0 touch-manipulation lg:size-8"
        >
          <Link to="/character" aria-label="Back to characters">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>

        {onLevelUp && !readOnly ? (
          <SmartTooltip content="Level up">
            <button
              type="button"
              onClick={onLevelUp}
              className="ring-border/50 hover:ring-primary/40 focus-visible:ring-ring mt-0.5 flex size-9 shrink-0 touch-manipulation items-center justify-center rounded-lg ring-1 transition-colors ring-inset focus-visible:ring-2 focus-visible:outline-none lg:size-8"
              style={{
                background: `color-mix(in oklab, var(--tier-${tier}), transparent 88%)`,
                color: `var(--tier-${tier})`,
              }}
              aria-label={`Level ${level}, open level up`}
            >
              <span className="text-xs font-bold tabular-nums">{level}</span>
            </button>
          </SmartTooltip>
        ) : (
          <div
            className="ring-border/50 mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset"
            style={{
              background: `color-mix(in oklab, var(--tier-${tier}), transparent 88%)`,
              color: `var(--tier-${tier})`,
            }}
            aria-hidden
          >
            <span className="text-xs font-bold tabular-nums">{level}</span>
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-2">
            <h1 className="truncate text-sm leading-tight font-semibold sm:text-base">
              {characterName || 'Untitled Character'}
            </h1>
            {characterTitle ? (
              <Badge
                variant="outline"
                className="hidden shrink-0 text-[10px] sm:inline-flex"
              >
                {characterTitle}
              </Badge>
            ) : null}
          </div>
          <p className="text-muted-foreground truncate text-[11px] leading-snug sm:text-xs">
            {metaParts.join(' · ')}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
          {campaignSection}
          {editSection}
          {settingsSection}
          {!readOnly && undoControls}
          {readOnly ? (
            <Badge
              variant="outline"
              className="text-muted-foreground h-7 text-[10px]"
            >
              Read-only
            </Badge>
          ) : (
            <SaveIndicator isSaving={isSaving} lastSaved={lastSaved} />
          )}
        </div>
      </div>
    </header>
  );
}
