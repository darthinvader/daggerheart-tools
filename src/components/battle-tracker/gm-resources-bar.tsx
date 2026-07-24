/**
 * GM Resources Bar — main component (shell).
 *
 * Composes Fear, action tokens, GM die, massive toggle, save DC, difficulty
 * reference, GM moves cheat-sheet, undo/redo, tick-all-countdowns, party
 * rest, and the active/empty environment panel. Parts live in the
 * `gm-resources-bar-*` siblings.
 */
import { Moon, Timer } from 'lucide-react';
import { useCallback, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { UndoActions } from '@/lib/undo';
import { cn } from '@/lib/utils';
import type { FearGainResult } from '../rest';
import {
  BASE_MAX_FEAR,
  getEnvironmentMaxFearOverride,
} from './environment-synergy';
import GlobalSaveDC from './global-save-dc';
import { GmMovesCheatsheet } from './gm-moves-cheatsheet';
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
import { ToolsDivider, toolsSegmentLabelClass } from './gm-tools-segment';
import { PartyRestDialog } from './party-rest-dialog';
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
  className,
}: {
  characterCount: number;
  environments: EnvironmentTracker[];
  adversaries: AdversaryTracker[];
  fearPool: number;
  /**
   * Maximum fear pool size. Defaults to the SRD cap of 12; some environments
   * raise it while in play (e.g. Divine Usurpation → 15).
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
  className?: string;
}) {
  // SRD caps Fear at 12; an active environment feature can raise the cap.
  const activeEnvironment = environments[0] ?? null;
  const maxFear =
    maxFearProp ??
    getEnvironmentMaxFearOverride(activeEnvironment?.source) ??
    BASE_MAX_FEAR;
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

  const activeCountdowns = [
    ...environments
      .filter(e => e.countdownEnabled)
      .map(e => ({
        name: e.source.name,
        label: e.countdownLabel,
        value: e.countdown ?? 0,
        start: e.countdownStart,
        loop: e.countdownLoop ?? false,
      })),
    ...adversaries
      .filter(a => a.countdownEnabled)
      .map(a => ({
        name: a.source.name,
        label: a.countdownLabel,
        value: a.countdown ?? 0,
        start: a.countdownStart,
        loop: a.countdownLoop ?? false,
      })),
  ];
  const enabledCountdowns = activeCountdowns.length;
  const triggeredCountdowns = activeCountdowns.filter(c => c.value === 0);

  return (
    <div className={cn('battle-command-bar', className)}>
      <div className="flex flex-wrap items-center gap-1">
        {/* GM resources */}
        <FearCounter
          fearPool={fearPool}
          maxFear={maxFear}
          characterCount={characterCount}
          onFearChange={onFearChange}
        />
        <ActionTokenTracker characterCount={characterCount} />
        <ToolsDivider />
        {/* Rolls */}
        <GmDieRoller
          gmDieResult={gmDieResult}
          isRolling={isRolling}
          onRoll={rollGmDie}
        />
        <GlobalSaveDC value={saveDC} onChange={setSaveDC} />
        <DifficultyReference />
        <GmMovesCheatsheet />
        <ToolsDivider />
        {/* Rules */}
        <MassiveToggle
          useMassiveThreshold={useMassiveThreshold}
          onUseMassiveThresholdChange={onUseMassiveThresholdChange}
        />
        <ToolsDivider />
        {/* Session */}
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
        {/* Reduce All Counters Button — flashes while any countdown sits at 0 */}
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  'bg-muted/40 hover:bg-muted h-9 min-h-0 gap-1.5 rounded-lg border px-2',
                  triggeredCountdowns.length > 0 &&
                    'animate-pulse border-amber-500/60 bg-amber-500/15 hover:bg-amber-500/25'
                )}
                onClick={onReduceAllCountdowns}
                disabled={enabledCountdowns === 0}
              >
                <Timer className="size-4 text-amber-500" />
                <span className={toolsSegmentLabelClass}>Tick</span>
                <Badge
                  variant="secondary"
                  className={cn(
                    'h-4 px-1 text-[10px]',
                    triggeredCountdowns.length > 0 &&
                      'bg-amber-500/25 text-amber-600 dark:text-amber-400'
                  )}
                >
                  {triggeredCountdowns.length > 0
                    ? `${triggeredCountdowns.length}!`
                    : enabledCountdowns}
                </Badge>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="max-w-xs p-3">
              {enabledCountdowns > 0 ? (
                <div className="space-y-1.5">
                  <p className="font-medium">
                    Tick all countdowns −1 (SRD: standard countdowns tick on
                    every PC action roll). Shortcut: <strong>T</strong>
                  </p>
                  <ul className="space-y-0.5 text-xs">
                    {activeCountdowns.map((c, i) => (
                      <li key={i} className="flex items-center gap-1.5">
                        <span
                          className={cn(
                            'font-bold tabular-nums',
                            c.value === 0
                              ? 'text-amber-500'
                              : 'text-muted-foreground'
                          )}
                        >
                          {c.value}
                          {c.start !== undefined ? `/${c.start}` : ''}
                        </span>
                        <span className="truncate">
                          {c.name}
                          {c.label ? ` — ${c.label}` : ''}
                          {c.loop ? ' (loop)' : ''}
                        </span>
                        {c.value === 0 && (
                          <span className="font-bold text-amber-500">⚡</span>
                        )}
                      </li>
                    ))}
                  </ul>
                  {triggeredCountdowns.length > 0 && (
                    <p className="border-t pt-1.5 text-xs font-medium text-amber-500">
                      {triggeredCountdowns.length} triggered — apply effects,
                      then reset loops on the cards.
                    </p>
                  )}
                </div>
              ) : (
                'No active countdowns'
              )}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        {/* Party Rest Button - triggers Fear gain per Chapter 3 */}
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="bg-muted/40 hover:bg-muted h-9 min-h-0 gap-1.5 rounded-lg border px-2"
                onClick={() => setIsPartyRestOpen(true)}
                disabled={characterCount === 0}
              >
                <Moon className="size-4 text-indigo-500" />
                <span className={toolsSegmentLabelClass}>Rest</span>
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
        {/* Environment — empty state stays inline; active env gets its own row */}
        {!activeEnvironment && (
          <>
            <ToolsDivider />
            <EmptyEnvironmentPanel onAddEnvironment={onAddEnvironment} />
          </>
        )}
      </div>

      {activeEnvironment && (
        <div className="mt-1.5">
          <ActiveEnvironmentPanel
            environment={activeEnvironment}
            adversaries={adversaries}
            selection={selection}
            spotlight={spotlight}
            onSelectEnvironment={onSelectEnvironment}
            onRemoveEnvironment={onRemoveEnvironment}
            onSpotlightEnvironment={onSpotlightEnvironment}
            onEditEnvironment={onEditEnvironment}
            onEnvironmentChange={onEnvironmentChange}
          />
        </div>
      )}

      <PartyRestDialog
        isOpen={isPartyRestOpen}
        onClose={() => setIsPartyRestOpen(false)}
        partySize={characterCount}
        currentFear={fearPool}
        maxFear={maxFear}
        onRestComplete={handlePartyRestComplete}
      />
    </div>
  );
}
