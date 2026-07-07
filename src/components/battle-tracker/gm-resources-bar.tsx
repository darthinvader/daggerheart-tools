/**
 * GM Resources Bar — main component (shell).
 *
 * Composes Fear, action tokens, GM die, massive toggle, save DC, turn timer,
 * difficulty reference, undo/redo, tick-all-countdowns, party rest, and the
 * active/empty environment panel. Parts live in the `gm-resources-bar-*`
 * siblings.
 */
import { Moon, Timer } from 'lucide-react';
import { useCallback, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { UndoActions } from '@/lib/undo';
import type { FearGainResult } from '../rest';
import GlobalSaveDC from './global-save-dc';
import {
  ActionTokenTracker,
  ActiveEnvironmentPanel,
  EmptyEnvironmentPanel,
} from './gm-resources-bar-controls';
import {
  DifficultyReference,
  FearCounter,
  GmDieRoller,
  MassiveToggle,
} from './gm-resources-bar-parts';
import { PartyRestDialog } from './party-rest-dialog';
import { TurnTimer } from './turn-timer';
import type {
  AdversaryTracker,
  EnvironmentTracker,
  TrackerSelection,
} from './types';
import { UndoRedoControls } from './undo-redo-controls';
import { useGmDieRoll } from './use-gm-die-roll';

type Selection = TrackerSelection | null;
type Spotlight = { id: string; kind: string } | null;

export function GMResourcesBar({
  characterCount,
  environments,
  adversaries,
  fearPool,
  maxFear: maxFearProp,
  selection,
  spotlight,
  useMassiveThreshold,
  undoActions,
  onFearChange,
  onUseMassiveThresholdChange,
  onAddEnvironment,
  onSelectEnvironment,
  onRemoveEnvironment,
  onSpotlightEnvironment,
  onEditEnvironment,
  onEnvironmentChange,
  onAdversaryChange: _onAdversaryChange,
  onReduceAllCountdowns,
}: {
  characterCount: number;
  environments: EnvironmentTracker[];
  adversaries: AdversaryTracker[];
  fearPool: number;
  /**
   * Maximum fear pool size. If not provided, defaults to 2 * characterCount.
   * Per Daggerheart rules, fear caps are typically based on party size.
   */
  maxFear?: number;
  selection: Selection | null;
  spotlight: Spotlight | null;
  useMassiveThreshold: boolean;
  undoActions?: UndoActions;
  onFearChange: (value: number) => void;
  onUseMassiveThresholdChange: (value: boolean) => void;
  onAddEnvironment: () => void;
  onSelectEnvironment: (env: EnvironmentTracker) => void;
  onRemoveEnvironment: (env: EnvironmentTracker) => void;
  onSpotlightEnvironment: (env: EnvironmentTracker) => void;
  onEditEnvironment: (env: EnvironmentTracker) => void;
  onEnvironmentChange: (
    id: string,
    fn: (e: EnvironmentTracker) => EnvironmentTracker
  ) => void;
  onAdversaryChange: (
    id: string,
    fn: (a: AdversaryTracker) => AdversaryTracker
  ) => void;
  onReduceAllCountdowns: () => void;
}) {
  // Fear has no hard cap in Daggerheart rules - use a high default (99) for practical display
  const maxFear = maxFearProp ?? 99;
  const activeEnvironment = environments[0] ?? null;
  const { gmDieResult, isRolling, rollGmDie } = useGmDieRoll();

  const [isPartyRestOpen, setIsPartyRestOpen] = useState(false);
  const [saveDC, setSaveDC] = useState(15);

  const handlePartyRestComplete = useCallback(
    (fearGain: FearGainResult) => {
      const newFear = Math.min(maxFear, fearPool + fearGain.total);
      onFearChange(newFear);
    },
    [fearPool, maxFear, onFearChange]
  );

  const enabledCountdowns =
    environments.filter(e => e.countdownEnabled).length +
    adversaries.filter(a => a.countdownEnabled).length;

  return (
    <Card className="battle-command-bar border-muted-foreground/15 from-muted/20 via-background to-muted/20 mb-4 border bg-gradient-to-r shadow-sm">
      <CardContent className="flex flex-wrap items-center justify-center gap-2 px-3 py-3">
        <FearCounter
          fearPool={fearPool}
          maxFear={maxFear}
          characterCount={characterCount}
          onFearChange={onFearChange}
        />
        <ActionTokenTracker characterCount={characterCount} />
        <GmDieRoller
          gmDieResult={gmDieResult}
          isRolling={isRolling}
          onRoll={rollGmDie}
        />
        <MassiveToggle
          useMassiveThreshold={useMassiveThreshold}
          onUseMassiveThresholdChange={onUseMassiveThresholdChange}
        />
        <GlobalSaveDC value={saveDC} onChange={setSaveDC} />
        <TurnTimer compact spotlightActive={!!spotlight} />
        <DifficultyReference />
        {/* Undo/Redo Controls */}
        {undoActions && (
          <UndoRedoControls
            canUndo={undoActions.canUndo}
            canRedo={undoActions.canRedo}
            undoStack={undoActions.undoStack}
            redoStack={undoActions.redoStack}
            onUndo={undoActions.undo}
            onRedo={undoActions.redo}
            onClearHistory={undoActions.clearHistory}
          />
        )}
        {/* Reduce All Counters Button */}
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="min-h-[3.25rem] gap-1.5 rounded-xl border-2 border-amber-500/30 bg-gradient-to-r from-amber-500/10 to-orange-500/10 px-2.5 text-amber-600 hover:bg-amber-500/20 hover:text-amber-700 dark:text-amber-400"
                onClick={onReduceAllCountdowns}
                disabled={enabledCountdowns === 0}
              >
                <Timer className="size-4" />
                <span className="hidden text-sm font-bold md:inline">Tick</span>
                <Badge
                  variant="secondary"
                  className="h-5 bg-amber-500/20 px-1.5 text-xs"
                >
                  {enabledCountdowns}
                </Badge>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {enabledCountdowns > 0
                ? 'Reduce all enabled countdowns by 1'
                : 'No active countdowns'}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        {/* Party Rest Button - triggers Fear gain per Chapter 3 */}
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="min-h-[3.25rem] gap-1.5 rounded-xl border-2 border-indigo-500/30 bg-gradient-to-r from-indigo-500/10 to-violet-500/10 px-2.5 text-indigo-600 hover:bg-indigo-500/20 hover:text-indigo-700 dark:text-indigo-400"
                onClick={() => setIsPartyRestOpen(true)}
                disabled={characterCount === 0}
              >
                <Moon className="size-4" />
                <span className="hidden text-sm font-bold md:inline">Rest</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Party takes a rest - GM gains Fear</p>
              <p className="text-muted-foreground text-xs">
                Short: 1d4, Long: {characterCount} PCs + 1d4
              </p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        {activeEnvironment ? (
          <ActiveEnvironmentPanel
            environment={activeEnvironment}
            selection={selection}
            spotlight={spotlight}
            onSelectEnvironment={onSelectEnvironment}
            onRemoveEnvironment={onRemoveEnvironment}
            onSpotlightEnvironment={onSpotlightEnvironment}
            onEditEnvironment={onEditEnvironment}
            onEnvironmentChange={onEnvironmentChange}
          />
        ) : (
          <EmptyEnvironmentPanel onAddEnvironment={onAddEnvironment} />
        )}
      </CardContent>

      {/* Party Rest Dialog */}
      <PartyRestDialog
        isOpen={isPartyRestOpen}
        onClose={() => setIsPartyRestOpen(false)}
        partySize={characterCount}
        currentFear={fearPool}
        maxFear={maxFear}
        onRestComplete={handlePartyRestComplete}
      />
    </Card>
  );
}
