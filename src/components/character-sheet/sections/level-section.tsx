import { ChevronUp, Crown, Flame, Sprout, Star, Sword } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import type { TabProps } from '@/components/demo/demo-types';
import { ExperiencesEditor } from '@/components/experiences/experiences-display';
import { LevelHistoryDisplay } from '@/components/level-history/level-history-display';
import { SheetSectionGuard } from '@/components/shared/sheet-section-guard';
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
import { LEVEL_ZONES } from '@/lib/character-sheet/section-zones';
import { getTierForLevel } from '@/lib/schemas/core';
import { cn } from '@/lib/utils';

import {
  SheetFlowRail,
  SheetFlowSurface,
  SheetFlowZone,
  SheetFlowZones,
} from '../section-layout';
import { CombatPanel } from './combat-panel-ui';
import { SheetSectionGridShell } from './sheet-section-grid-shell';

const LEVEL_RAIL = [
  { id: LEVEL_ZONES.overview, label: 'Overview' },
  { id: LEVEL_ZONES.points, label: 'Points' },
  { id: LEVEL_ZONES.history, label: 'History' },
] as const;

const TIER_COLORS: Record<string, string> = {
  '1': 'text-green-600 border-green-500/30 bg-green-500/10',
  '2-4': 'text-blue-600 border-blue-500/30 bg-blue-500/10',
  '5-7': 'text-purple-600 border-purple-500/30 bg-purple-500/10',
  '8-10': 'text-amber-600 border-amber-500/30 bg-amber-500/10',
};

const TIER_ICONS: Record<string, typeof Star> = {
  '1': Sprout,
  '2-4': Sword,
  '5-7': Flame,
  '8-10': Crown,
};

function InlineLevelPicker({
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
      <div className="grid grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(lvl => {
          const tier = getTierForLevel(lvl);
          return (
            <Button
              key={lvl}
              type="button"
              variant={level === lvl ? 'default' : 'outline'}
              size="sm"
              onClick={() => handlePick(lvl)}
              className={cn(level === lvl && TIER_COLORS[tier])}
            >
              {lvl}
            </Button>
          );
        })}
      </div>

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

/** Build: level, tier, XP, and advancement history. */
export function LevelSection({ state, handlers }: TabProps) {
  const { progression } = state;
  const tier = progression.currentTier;
  const TierIcon = TIER_ICONS[tier] ?? Star;
  const canLevelUp = progression.currentLevel < 10;

  const handleLevelSelect = (nextLevel: number) => {
    handlers.setProgression({
      ...progression,
      currentLevel: nextLevel,
      currentTier: getTierForLevel(nextLevel),
    });
  };

  const heroBlock = (
    <div className="sheet-section-level-hero">
      <div className="sheet-section-level-badge-wrap">
        <div className={cn('sheet-section-level-ring', TIER_COLORS[tier])}>
          {progression.currentLevel}
        </div>
        <div>
          <p className="text-muted-foreground text-xs tracking-wide uppercase">
            Level {progression.currentLevel}
          </p>
          <p className="flex items-center gap-1.5 font-semibold">
            <TierIcon className="size-4" />
            Tier {getTierForLevel(progression.currentLevel)}
          </p>
        </div>
      </div>
      <Button
        type="button"
        variant={canLevelUp ? 'default' : 'outline'}
        size="sm"
        onClick={handlers.onLevelUp}
        disabled={!canLevelUp}
        className="gap-2"
      >
        <ChevronUp className="size-4" />
        Level Up
      </Button>
    </div>
  );

  const overviewPanel = (
    <CombatPanel>
      <div className="space-y-4">
        {heroBlock}
        <InlineLevelPicker
          level={progression.currentLevel}
          onSelect={handleLevelSelect}
        />
      </div>
    </CombatPanel>
  );

  const panels = useMemo(
    () => ({
      overview: overviewPanel,
      points: (
        <ExperiencesEditor
          experiences={state.experiences}
          onChange={handlers.setExperiences}
        />
      ),
      history: (
        <CombatPanel>
          <SheetSectionGuard
            section="levelHistory"
            preferences={state.quickView}
          >
            <LevelHistoryDisplay
              entries={state.leveling}
              currentLevel={progression.currentLevel}
              embedded
            />
          </SheetSectionGuard>
        </CombatPanel>
      ),
    }),
    [overviewPanel, state, handlers, progression.currentLevel]
  );

  const mobile = (
    <SheetFlowSurface>
      <SheetFlowRail items={[...LEVEL_RAIL]} />
      <SheetFlowZones>
        <SheetFlowZone
          id={LEVEL_ZONES.overview}
          title="Level & progression"
          hint="Level, tier, and level-up"
          variant="lite"
          defaultOpen
        >
          <div className="space-y-4">
            {heroBlock}
            <InlineLevelPicker
              level={progression.currentLevel}
              onSelect={handleLevelSelect}
            />
          </div>
        </SheetFlowZone>
        <SheetFlowZone
          id={LEVEL_ZONES.points}
          title="Experiences"
          hint="Experience bonuses from advancement"
          variant="lite"
        >
          <ExperiencesEditor
            experiences={state.experiences}
            onChange={handlers.setExperiences}
          />
        </SheetFlowZone>
        <SheetFlowZone
          id={LEVEL_ZONES.history}
          title="Level history"
          hint="Past level-up selections"
          variant="lite"
        >
          <SheetSectionGuard
            section="levelHistory"
            preferences={state.quickView}
          >
            <LevelHistoryDisplay
              entries={state.leveling}
              currentLevel={progression.currentLevel}
              embedded
            />
          </SheetSectionGuard>
        </SheetFlowZone>
      </SheetFlowZones>
    </SheetFlowSurface>
  );

  return (
    <SheetSectionGridShell
      sectionId="level"
      state={state}
      handlers={handlers}
      panels={panels}
      mobile={mobile}
    />
  );
}
