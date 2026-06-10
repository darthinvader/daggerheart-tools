import { Link } from '@tanstack/react-router';
import { ArrowLeft, Cloud, CloudOff, Loader2 } from 'lucide-react';
import type { ReactNode } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import type { CharacterIdentitySummary } from '@/lib/character-sheet/character-identity';
import { cn } from '@/lib/utils';

/** Narrower than hubPadding — sheet chrome, not a marketing hero */
const sheetHeaderPadding = 'px-4 lg:px-5 xl:px-6';

interface EnhancedHeaderProps {
  characterName: string;
  characterTitle?: string;
  identity?: CharacterIdentitySummary;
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
  footer?: ReactNode;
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
        <span className="text-muted-foreground inline-flex size-6 items-center justify-center lg:size-5">
          <Loader2 className="size-3 animate-spin" />
        </span>
      </SmartTooltip>
    );
  }

  if (lastSaved) {
    return (
      <SmartTooltip content={`Saved ${lastSaved.toLocaleTimeString()}`}>
        <span className="inline-flex size-6 items-center justify-center text-green-600 lg:size-5 dark:text-green-400">
          <Cloud className="size-3" />
        </span>
      </SmartTooltip>
    );
  }

  return (
    <SmartTooltip content="Not saved to cloud">
      <span className="text-muted-foreground inline-flex size-6 items-center justify-center lg:size-5">
        <CloudOff className="size-3" />
      </span>
    </SmartTooltip>
  );
}

export function EnhancedCharacterHeader({
  characterName,
  characterTitle,
  identity,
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
  footer,
}: EnhancedHeaderProps) {
  return (
    <header
      className={cn(
        'sheet-character-header border-border/60 bg-muted/20 shrink-0 border-b',
        sheetHeaderPadding,
        'py-1 lg:py-0.5',
        cssClassName
      )}
    >
      <div className="flex min-h-7 items-center gap-1.5 sm:gap-2 lg:min-h-6">
        <Button
          variant="ghost"
          size="icon"
          asChild
          className="size-7 shrink-0 touch-manipulation lg:size-5"
        >
          <Link to="/character" aria-label="Back to characters">
            <ArrowLeft className="size-3.5 lg:size-3" />
          </Link>
        </Button>

        {onLevelUp && !readOnly ? (
          <SmartTooltip content="Level up">
            <button
              type="button"
              onClick={onLevelUp}
              className="ring-border/50 hover:ring-primary/40 focus-visible:ring-ring flex size-6 shrink-0 touch-manipulation items-center justify-center rounded-md ring-1 transition-colors ring-inset focus-visible:ring-2 focus-visible:outline-none lg:size-5"
              style={{
                background: `color-mix(in oklab, var(--tier-${tier}), transparent 88%)`,
                color: `var(--tier-${tier})`,
              }}
              aria-label={`Level ${level}, open level up`}
            >
              <span className="text-[9px] font-bold tabular-nums lg:text-[8px]">
                {level}
              </span>
            </button>
          </SmartTooltip>
        ) : (
          <div
            className="ring-border/50 flex size-6 shrink-0 items-center justify-center rounded-md ring-1 ring-inset lg:size-5"
            style={{
              background: `color-mix(in oklab, var(--tier-${tier}), transparent 88%)`,
              color: `var(--tier-${tier})`,
            }}
            aria-hidden
          >
            <span className="text-[9px] font-bold tabular-nums lg:text-[8px]">
              {level}
            </span>
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-1 lg:gap-1.5">
            <p
              className="truncate text-sm leading-tight font-semibold lg:text-xs"
              title={characterName || 'Untitled Character'}
            >
              {characterName || 'Untitled Character'}
            </p>
            {characterTitle ? (
              <Badge
                variant="outline"
                className="hidden h-4 shrink-0 px-1 text-[8px] sm:inline-flex lg:h-3.5 lg:px-1 lg:text-[7px]"
              >
                {characterTitle}
              </Badge>
            ) : null}
            <span className="text-muted-foreground hidden shrink-0 text-[8px] lg:inline">
              T{tier} · {tierLabels[tier]}
            </span>
          </div>
          {identity?.heritageLine ? (
            <p className="text-muted-foreground mt-0.5 truncate text-[10px] leading-snug lg:text-[9px]">
              {identity.heritageLine}
              {identity.subclassName ? ` · ${identity.subclassName}` : ''}
            </p>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          {campaignSection}
          {editSection}
          {settingsSection}
          {!readOnly && undoControls}
          {readOnly ? (
            <Badge
              variant="outline"
              className="text-muted-foreground h-5 px-1 text-[8px] lg:h-4"
            >
              Read-only
            </Badge>
          ) : (
            <SaveIndicator isSaving={isSaving} lastSaved={lastSaved} />
          )}
        </div>
      </div>
      {footer ? <div className="mt-0.5">{footer}</div> : null}
    </header>
  );
}
