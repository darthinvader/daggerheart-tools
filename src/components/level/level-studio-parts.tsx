import { ChevronUp, ScrollText } from 'lucide-react';
import { type ReactNode, useCallback, useState } from 'react';

import {
  CombatChip,
  CombatTile,
  CombatTileGrid,
} from '@/components/character-sheet/sections/combat-panel-ui';
import type { RestStudioSurface } from '@/components/rest/rest-studio-context';
import {
  BuildStudioBody,
  type BuildStudioMeta,
} from '@/components/shared/build-studio-parts';
import type { ProgressionState } from '@/components/shared/progression-display.parts';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { getTierForLevel } from '@/lib/schemas/core';
import { cn } from '@/lib/utils';

const TIER_COLORS: Record<string, string> = {
  '1': 'text-green-600 border-green-500/30 bg-green-500/10',
  '2-4': 'text-blue-600 border-blue-500/30 bg-blue-500/10',
  '5-7': 'text-purple-600 border-purple-500/30 bg-purple-500/10',
  '8-10': 'text-amber-600 border-amber-500/30 bg-amber-500/10',
};

export const LEVEL_STUDIO_META = {
  overview: {
    title: 'Level & progression',
    blurb: 'Set level, tier, and open level-up',
    Icon: ScrollText,
  },
  history: {
    title: 'Level history',
    blurb: 'Past level-up selections',
    Icon: ScrollText,
  },
} satisfies Record<string, BuildStudioMeta>;

function LevelUpTrailing({
  progression,
  onLevelUp,
}: {
  progression: ProgressionState;
  onLevelUp?: () => void;
}) {
  const tier = progression.currentTier;
  const canLevelUp = progression.currentLevel < 10;

  return (
    <div className="level-studio-header-actions">
      <CombatChip
        tone="neutral"
        className={cn(TIER_COLORS[tier])}
        label="Level"
        value={String(progression.currentLevel)}
      />
      {onLevelUp ? (
        <Button
          type="button"
          variant={canLevelUp ? 'default' : 'outline'}
          size="sm"
          onClick={onLevelUp}
          disabled={!canLevelUp}
          className="level-studio-level-up h-7 gap-1 px-2.5 text-xs"
        >
          <ChevronUp className="size-3.5" />
          Level Up
        </Button>
      ) : null}
    </div>
  );
}

export function InlineLevelPicker({
  level,
  onSelect,
}: {
  level: number;
  onSelect: (level: number) => void;
}) {
  const [pendingLevel, setPendingLevel] = useState<number | null>(null);

  const applyLevel = useCallback(
    (next: number) => {
      onSelect(next);
      setPendingLevel(null);
    },
    [onSelect]
  );

  const handlePick = (next: number) => {
    if (next === level) return;
    if (next < level) {
      setPendingLevel(next);
      return;
    }
    applyLevel(next);
  };

  return (
    <>
      <CombatTileGrid columns={3} className="level-studio-picker-grid">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(lvl => (
          <CombatTile
            key={lvl}
            value={lvl}
            label={`Level ${lvl}`}
            tone="neutral"
            active={level === lvl}
            onClick={() => handlePick(lvl)}
            className={cn(level === lvl && TIER_COLORS[getTierForLevel(lvl)])}
          />
        ))}
      </CombatTileGrid>

      <AlertDialog
        open={pendingLevel !== null}
        onOpenChange={open => !open && setPendingLevel(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Lower level retroactively?</AlertDialogTitle>
            <AlertDialogDescription>
              Changing from level {level} to level {pendingLevel} may undo tier
              choices and advancement. Review Stats, Features, and Domain Cards
              after saving.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => pendingLevel !== null && applyLevel(pendingLevel)}
            >
              Change level
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export function LevelStudioBody({
  subsection,
  surface,
  progression,
  onLevelUp,
  children,
}: {
  subsection: keyof typeof LEVEL_STUDIO_META;
  surface?: RestStudioSurface;
  progression: ProgressionState;
  onLevelUp?: () => void;
  children: ReactNode;
}) {
  return (
    <BuildStudioBody
      namespace="level"
      surface={surface}
      meta={LEVEL_STUDIO_META[subsection]}
      trailing={
        subsection === 'overview' ? (
          <LevelUpTrailing progression={progression} onLevelUp={onLevelUp} />
        ) : undefined
      }
      headerMinimal
    >
      {children}
    </BuildStudioBody>
  );
}
