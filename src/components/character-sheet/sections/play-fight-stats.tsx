import { Pencil, Swords } from 'lucide-react';
import { useState } from 'react';

import { CoreScoresDisplay } from '@/components/core-scores';
import type { TabProps } from '@/components/demo/demo-types';
import { QuickCombatSummary } from '@/components/quick-view/quick-combat-summary';
import { QuickThresholdsInfo } from '@/components/quick-view/quick-thresholds-info';
import { CharacterSectionLink } from '@/components/shared/character-section-link';
import { ThresholdsEditableSection } from '@/components/thresholds-editor';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

import { usePlayScoreContexts } from './play-utils';

interface PlayFightStatsProps extends TabProps {
  className?: string;
}

function FightStatsReadout({ state }: { state: TabProps['state'] }) {
  return (
    <div className="play-fight-stats-readout flex flex-col gap-3">
      <QuickCombatSummary
        coreScores={state.coreScores}
        thresholds={state.thresholds}
      />
      <QuickThresholdsInfo thresholds={state.thresholds} />
    </div>
  );
}

function FightStatsEditor({
  state,
  handlers,
}: Pick<TabProps, 'state' | 'handlers'>) {
  const { classStats, coreScoresAutoContext, thresholdsAutoContext } =
    usePlayScoreContexts(state);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <CoreScoresDisplay
        scores={state.coreScores}
        onChange={handlers.setCoreScores}
        autoContext={coreScoresAutoContext}
      />
      <ThresholdsEditableSection
        settings={state.thresholds}
        onChange={handlers.setThresholds}
        autoContext={thresholdsAutoContext}
        baseHp={classStats.hp}
      />
    </div>
  );
}

/** Evasion, proficiency, and damage thresholds — read at the table, edit in one action. */
export function PlayFightStats({
  state,
  handlers,
  className,
}: PlayFightStatsProps) {
  const isMobile = useIsMobile();
  const [editOpen, setEditOpen] = useState(false);

  const editor = <FightStatsEditor state={state} handlers={handlers} />;

  return (
    <div className={cn('play-fight-stats', className)}>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Swords className="text-muted-foreground size-4" />
          <span className="text-sm font-semibold">Fight stats</span>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-7 gap-1 text-xs"
            onClick={() => setEditOpen(true)}
          >
            <Pencil className="size-3" />
            Edit scores
          </Button>
          <CharacterSectionLink
            section="character"
            label="Build"
            variant="inline"
          />
        </div>
      </div>
      <FightStatsReadout state={state} />

      {isMobile ? (
        <Drawer open={editOpen} onOpenChange={setEditOpen}>
          <DrawerContent className="max-h-[92vh]">
            <DrawerHeader>
              <DrawerTitle>Fight stats</DrawerTitle>
              <DrawerDescription>
                Evasion, proficiency, and damage thresholds
              </DrawerDescription>
            </DrawerHeader>
            <div className="overflow-y-auto px-4 pb-6">
              {editOpen ? editor : null}
            </div>
          </DrawerContent>
        </Drawer>
      ) : (
        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
            <DialogHeader>
              <DialogTitle>Fight stats</DialogTitle>
              <DialogDescription>
                Evasion, proficiency, and damage thresholds
              </DialogDescription>
            </DialogHeader>
            {editOpen ? editor : null}
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
