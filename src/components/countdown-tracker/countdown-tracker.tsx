import { Plus } from 'lucide-react';
import { useCallback, useState } from 'react';

import { useSheetShellClasses } from '@/components/character-sheet/character-sheet-content-context';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

import { AddCountdownDialog } from './add-countdown-dialog';
import { CountdownCard } from './countdown-card';
import {
  advanceCountdownWithResult,
  createCountdown,
  resetCountdown,
  sortCountdowns,
  undoLastAdvancement,
} from './countdown-utils';
import type { Countdown, RollResult } from './types';

// --- Sub-components ---

function CountdownHeader({
  count,
  onAdd,
}: {
  count: number;
  onAdd: () => void;
}) {
  return (
    <div className="flex shrink-0 items-center justify-between border-b px-4 py-3 sm:px-6">
      <div className="flex items-center gap-2">
        <span className="text-xl">&#9201;</span>
        <h3 className="text-lg font-semibold">Countdowns</h3>
        {count > 0 && (
          <span className="text-muted-foreground text-sm">({count})</span>
        )}
      </div>
      <Button size="sm" onClick={onAdd}>
        <Plus className="mr-1 h-4 w-4" />
        Add
      </Button>
    </div>
  );
}

function CountdownEmptyState({ projectsOnly }: { projectsOnly?: boolean }) {
  return (
    <div className="text-muted-foreground rounded-lg border border-dashed p-4 text-center text-sm">
      {projectsOnly ? (
        <>
          <p>No projects yet</p>
          <p className="mt-1.5 text-xs leading-snug">
            Add a progress clock with GM approval. Each long-rest{' '}
            <em>Work on a Project</em> pick fills a segment.
          </p>
        </>
      ) : (
        <>
          <p>No active countdowns</p>
          <p className="mt-2 text-xs">
            Track threats, opportunities, and timed events with dynamic
            advancement
          </p>
        </>
      )}
    </div>
  );
}

function CountdownCardList({
  countdowns,
  onAdvance,
  onDelete,
  onToggleSegment,
  onReset,
  onUndo,
}: {
  countdowns: Countdown[];
  onAdvance: (id: string, amount: number, rollResult?: RollResult) => void;
  onDelete: (id: string) => void;
  onToggleSegment: (id: string, index: number) => void;
  onReset: (id: string) => void;
  onUndo: (id: string) => void;
}) {
  return (
    <div className="space-y-4">
      {countdowns.map(countdown => (
        <CountdownCard
          key={countdown.id}
          countdown={countdown}
          onAdvance={(amount, rollResult) =>
            onAdvance(countdown.id, amount, rollResult)
          }
          onDelete={() => onDelete(countdown.id)}
          onToggleSegment={index => onToggleSegment(countdown.id, index)}
          onReset={() => onReset(countdown.id)}
          onUndo={() => onUndo(countdown.id)}
        />
      ))}
    </div>
  );
}

// --- Main component ---

function CountdownQuickAdd({
  onAdd,
  onMoreOptions,
  projectsOnly,
}: {
  onAdd: (name: string, segments: number, type: Countdown['type']) => void;
  onMoreOptions: () => void;
  projectsOnly?: boolean;
}) {
  const [name, setName] = useState('');
  const [segments, setSegments] = useState('6');
  const [type, setType] = useState<Countdown['type']>('opportunity');

  const handleAdd = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const seg = Math.max(2, Math.min(24, Number.parseInt(segments, 10) || 6));
    onAdd(trimmed, seg, projectsOnly ? 'opportunity' : type);
    setName('');
  };

  return (
    <div className="combat-build-add-row">
      <div className="combat-build-add-input-wrap">
        <input
          type="text"
          className="combat-flow-row-name-input"
          placeholder={projectsOnly ? 'Project name…' : 'Clock name…'}
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleAdd()}
        />
      </div>
      <input
        type="number"
        min={2}
        max={24}
        className="combat-inline-stepper-value w-10 rounded border px-1 py-0.5 text-center"
        value={segments}
        onChange={e => setSegments(e.target.value)}
        aria-label={projectsOnly ? 'Project segments' : 'Segments'}
      />
      {projectsOnly ? null : (
        <Select
          value={type}
          onValueChange={v => setType(v as Countdown['type'])}
        >
          <SelectTrigger className="h-7 w-[6.5rem] text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="threat">Threat</SelectItem>
            <SelectItem value="opportunity">Opportunity</SelectItem>
            <SelectItem value="neutral">Neutral</SelectItem>
          </SelectContent>
        </Select>
      )}
      <button
        type="button"
        className="combat-flow-row-uses"
        disabled={!name.trim()}
        onClick={handleAdd}
      >
        <Plus className="mr-0.5 inline size-3" aria-hidden />
        Add
      </button>
      {projectsOnly ? null : (
        <button
          type="button"
          className="combat-flow-row-uses"
          onClick={onMoreOptions}
        >
          More…
        </button>
      )}
    </div>
  );
}

interface CountdownTrackerProps {
  countdowns: Countdown[];
  onChange: (countdowns: Countdown[]) => void;
  /** Strip outer shell when parent CombatPanel supplies chrome */
  embedded?: boolean;
  /** Long-term project clocks — simpler add row and copy */
  projectsOnly?: boolean;
  /** Optional callback when a countdown trigger fires */
  onTriggerFired?: (countdown: Countdown) => void;
  /** Optional callback when a countdown completes */
  onCountdownComplete?: (countdown: Countdown) => void;
  /** Optional callback when a countdown loops */
  onCountdownLoop?: (countdown: Countdown, loopCount: number) => void;
}

export function CountdownTracker({
  countdowns,
  onChange,
  embedded = false,
  projectsOnly = false,
  onTriggerFired,
  onCountdownComplete,
  onCountdownLoop,
}: CountdownTrackerProps) {
  const isMobile = useIsMobile();
  const useInlineAdd = embedded && !isMobile;
  const [isAdding, setIsAdding] = useState(false);

  const handleAdd = useCallback(
    (countdown: Countdown) => {
      onChange([...countdowns, countdown]);
    },
    [countdowns, onChange]
  );

  const handleAdvance = useCallback(
    (id: string, amount: number, rollResult?: RollResult) => {
      onChange(
        countdowns.map(c => {
          if (c.id !== id) return c;

          const result = advanceCountdownWithResult(c, amount, rollResult);

          if (result.completed) {
            onCountdownComplete?.(result.countdown);
          }
          if (result.triggerFired && result.trigger) {
            onTriggerFired?.(result.countdown);
          }
          if (result.looped) {
            onCountdownLoop?.(result.countdown, result.countdown.loopCount);
          }

          return result.countdown;
        })
      );
    },
    [countdowns, onChange, onCountdownComplete, onCountdownLoop, onTriggerFired]
  );

  const handleToggleSegment = useCallback(
    (id: string, index: number) => {
      onChange(
        countdowns.map(c => {
          if (c.id !== id) return c;
          const newFilled = index < c.filled ? index : index + 1;
          return { ...c, filled: newFilled };
        })
      );
    },
    [countdowns, onChange]
  );

  const handleReset = useCallback(
    (id: string) => {
      onChange(countdowns.map(c => (c.id === id ? resetCountdown(c) : c)));
    },
    [countdowns, onChange]
  );

  const handleUndo = useCallback(
    (id: string) => {
      onChange(countdowns.map(c => (c.id === id ? undoLastAdvancement(c) : c)));
    },
    [countdowns, onChange]
  );

  const handleDelete = useCallback(
    (id: string) => {
      onChange(countdowns.filter(c => c.id !== id));
    },
    [countdowns, onChange]
  );

  const openDialog = useCallback(() => setIsAdding(true), []);
  const closeDialog = useCallback(() => setIsAdding(false), []);

  const shell = useSheetShellClasses('h-[400px] overflow-hidden md:h-112');
  const sorted = sortCountdowns(countdowns);

  const handleQuickAdd = useCallback(
    (name: string, segments: number, type: Countdown['type']) => {
      handleAdd(createCountdown(name, segments, type));
    },
    [handleAdd]
  );

  const cardList =
    sorted.length === 0 ? (
      <CountdownEmptyState projectsOnly={projectsOnly} />
    ) : (
      <CountdownCardList
        countdowns={sorted}
        onAdvance={handleAdvance}
        onDelete={handleDelete}
        onToggleSegment={handleToggleSegment}
        onReset={handleReset}
        onUndo={handleUndo}
      />
    );

  if (embedded) {
    return (
      <div className="sheet-countdown-embedded flex min-h-0 flex-col gap-3">
        {useInlineAdd ? (
          <CountdownQuickAdd
            onAdd={handleQuickAdd}
            onMoreOptions={openDialog}
            projectsOnly={projectsOnly}
          />
        ) : (
          <div className="flex justify-end">
            <Button type="button" size="sm" onClick={openDialog}>
              <Plus className="mr-1 size-3.5" />
              {projectsOnly ? 'Add project' : 'Add countdown'}
            </Button>
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto">{cardList}</div>
        <AddCountdownDialog
          isOpen={isAdding}
          onClose={closeDialog}
          onAdd={handleAdd}
        />
      </div>
    );
  }

  return (
    <section className={shell.shell}>
      <CountdownHeader count={countdowns.length} onAdd={openDialog} />

      <div className={cn(shell.body, 'overflow-y-auto')}>{cardList}</div>

      <AddCountdownDialog
        isOpen={isAdding}
        onClose={closeDialog}
        onAdd={handleAdd}
      />
    </section>
  );
}
