import { Check, Dices, Minus, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';

import { CombatInlineStepper } from '@/components/character-sheet/sections/combat-panel-ui';
import {
  advanceCountdownWithResult,
  createCountdown,
} from '@/components/countdown-tracker/countdown-utils';
import type { Countdown } from '@/components/countdown-tracker/types';
import type { ResolvedDualityRoll } from '@/lib/schemas/dice';
import { cn } from '@/lib/utils';

import { WORK_ON_PROJECT_MOVE } from './constants';
import type { DowntimeActivity } from './types';

type AdvanceMode = NonNullable<DowntimeActivity['advanceMode']>;

interface ProjectProgressPanelProps {
  countdowns: Countdown[];
  onCountdownsChange: (countdowns: Countdown[]) => void;
  onLogWork: (
    countdownId: string,
    notes: string,
    advance: number,
    advanceMode: DowntimeActivity['advanceMode']
  ) => void;
  onStartRoll: (projectId: string) => void;
  rollOutcomes: Record<string, ResolvedDualityRoll | undefined>;
  onClearRollOutcome: (projectId: string) => void;
  compact?: boolean;
}

const OUTCOME_HINT: Record<ResolvedDualityRoll['outcome'], string> = {
  critical_success: 'Critical success — doubles!',
  success_with_hope: 'Success with Hope',
  success_with_fear: 'Success with Fear',
  failure_with_hope: 'Failure with Hope',
  failure_with_fear: 'Failure with Fear',
};

export function ProjectProgressPanel({
  countdowns,
  onCountdownsChange,
  onLogWork,
  onStartRoll,
  rollOutcomes,
  onClearRollOutcome,
  compact,
}: ProjectProgressPanelProps) {
  const [newName, setNewName] = useState('');
  const [newSegments, setNewSegments] = useState(6);

  const handleAddProject = () => {
    const name = newName.trim();
    if (!name) return;
    onCountdownsChange([
      ...countdowns,
      createCountdown({
        name,
        segments: newSegments,
        type: 'opportunity',
        description: WORK_ON_PROJECT_MOVE.description,
      }),
    ]);
    setNewName('');
  };

  return (
    <div className="downtime-project-panel">
      <div className="downtime-project-add-row combat-build-add-row">
        <div className="combat-build-add-input-wrap">
          <input
            type="text"
            className="combat-flow-row-name-input downtime-project-add-name"
            value={newName}
            onChange={e => setNewName(e.target.value)}
            placeholder={
              compact ? 'Project name…' : 'New project (GM approval)…'
            }
            aria-label="New project name"
            onKeyDown={e => e.key === 'Enter' && handleAddProject()}
          />
        </div>
        <CombatInlineStepper
          value={newSegments}
          min={2}
          max={24}
          compact
          className="downtime-project-add-stepper"
          onChange={setNewSegments}
        />
        <button
          type="button"
          className="combat-flow-row-uses downtime-project-add-btn"
          disabled={!newName.trim()}
          onClick={handleAddProject}
        >
          Add
        </button>
      </div>

      {countdowns.length === 0 ? (
        <p className="downtime-project-empty">
          Add a project above. Each long-rest pick fills one segment.
        </p>
      ) : (
        <ul className="downtime-project-list">
          {countdowns.map(project => (
            <ProjectRow
              key={project.id}
              project={project}
              rollResult={rollOutcomes[project.id]}
              onUpdate={updated =>
                onCountdownsChange(
                  countdowns.map(c => (c.id === project.id ? updated : c))
                )
              }
              onDelete={() =>
                onCountdownsChange(countdowns.filter(c => c.id !== project.id))
              }
              onLogWork={onLogWork}
              onStartRoll={() => onStartRoll(project.id)}
              onClearRollOutcome={() => onClearRollOutcome(project.id)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function ProjectSegmentBar({
  project,
  onToggle,
}: {
  project: Countdown;
  onToggle: (index: number) => void;
}) {
  return (
    <div
      className="downtime-project-segments"
      role="group"
      aria-label={`${project.filled} of ${project.segments} segments filled`}
    >
      {Array.from({ length: project.segments }).map((_, index) => {
        const filled = index < project.filled;
        return (
          <button
            key={index}
            type="button"
            className={cn(
              'downtime-project-segment',
              filled && 'is-filled',
              project.filled >= project.segments && 'is-complete'
            )}
            aria-label={`Segment ${index + 1}${filled ? ', filled' : ', empty'}`}
            aria-pressed={filled}
            onClick={() => onToggle(index)}
          />
        );
      })}
    </div>
  );
}

function ProjectRow({
  project,
  rollResult,
  onUpdate,
  onDelete,
  onLogWork,
  onStartRoll,
  onClearRollOutcome,
}: {
  project: Countdown;
  rollResult?: ResolvedDualityRoll;
  onUpdate: (project: Countdown) => void;
  onDelete: () => void;
  onLogWork: ProjectProgressPanelProps['onLogWork'];
  onStartRoll: () => void;
  onClearRollOutcome: () => void;
}) {
  const [notes, setNotes] = useState('');
  const [advanceMode, setAdvanceMode] = useState<AdvanceMode>('auto');
  const complete = project.filled >= project.segments;

  const toggleSegment = (index: number) => {
    const filled = index < project.filled ? index : index + 1;
    onUpdate({ ...project, filled });
  };

  const undoSegment = () => {
    if (project.filled <= 0) return;
    onUpdate({ ...project, filled: project.filled - 1 });
  };

  const advanceSegment = () => {
    if (complete) return;
    onLogWork(project.id, notes, 1, 'auto');
    onUpdate(advanceCountdownWithResult(project, 1).countdown);
    setNotes('');
  };

  const confirmRollSuccess = () => {
    if (complete) return;
    const rollNote = rollResult
      ? `Roll: Hope ${rollResult.hopeDie} + Fear ${rollResult.fearDie} = ${rollResult.total}`
      : '';
    const combinedNotes = [rollNote, notes.trim()].filter(Boolean).join(' — ');
    onLogWork(project.id, combinedNotes, 1, 'auto');
    onUpdate(advanceCountdownWithResult(project, 1).countdown);
    setNotes('');
    onClearRollOutcome();
  };

  const dismissRoll = () => {
    onClearRollOutcome();
  };

  return (
    <li
      className={cn(
        'downtime-project-item',
        complete && 'downtime-project-item-complete',
        rollResult && 'downtime-project-item-awaiting'
      )}
    >
      <div className="downtime-project-item-top">
        <span className="downtime-project-item-name">{project.name}</span>
        <span className="downtime-project-item-count">
          {project.filled}/{project.segments}
        </span>
      </div>

      <ProjectSegmentBar project={project} onToggle={toggleSegment} />

      {!complete ? (
        <>
          <div
            className="downtime-project-mode"
            role="group"
            aria-label="How this pick advances"
          >
            <span className="downtime-project-mode-label">This pick:</span>
            <button
              type="button"
              className={cn(
                'downtime-project-mode-btn',
                advanceMode === 'auto' && 'is-active'
              )}
              aria-pressed={advanceMode === 'auto'}
              onClick={() => {
                setAdvanceMode('auto');
                onClearRollOutcome();
              }}
            >
              Auto +1
            </button>
            <button
              type="button"
              className={cn(
                'downtime-project-mode-btn',
                advanceMode === 'roll' && 'is-active'
              )}
              aria-pressed={advanceMode === 'roll'}
              onClick={() => {
                setAdvanceMode('roll');
                onClearRollOutcome();
              }}
            >
              GM wants a roll
            </button>
          </div>

          {rollResult ? (
            <div className="downtime-project-roll-result">
              <p className="downtime-project-roll-summary">
                <strong>You rolled {rollResult.total}</strong>
                <span className="downtime-project-roll-dice">
                  (Hope {rollResult.hopeDie} + Fear {rollResult.fearDie})
                </span>
              </p>
              <p className="downtime-project-roll-hint">
                {OUTCOME_HINT[rollResult.outcome]}. Ask your GM: did you
                succeed?
              </p>
              <div className="downtime-project-roll-pick">
                <button
                  type="button"
                  className="downtime-project-chip downtime-project-chip-success"
                  onClick={confirmRollSuccess}
                >
                  <Check className="size-3" aria-hidden />
                  Success — +1 segment
                </button>
                <button
                  type="button"
                  className="downtime-project-chip downtime-project-chip-muted"
                  onClick={dismissRoll}
                >
                  <X className="size-3" aria-hidden />
                  Failed — no progress
                </button>
              </div>
            </div>
          ) : (
            <div className="downtime-project-item-rail">
              {advanceMode === 'auto' ? (
                <>
                  <button
                    type="button"
                    className="downtime-project-chip downtime-project-chip-muted"
                    aria-label="Remove one segment"
                    disabled={project.filled <= 0}
                    onClick={undoSegment}
                  >
                    <Minus className="size-3" aria-hidden />
                    −1
                  </button>
                  <button
                    type="button"
                    className="downtime-project-chip downtime-project-chip-primary"
                    aria-label="Advance one segment"
                    onClick={advanceSegment}
                  >
                    <Plus className="size-3" aria-hidden />
                    +1 segment
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="downtime-project-chip downtime-project-chip-roll"
                  aria-label="Roll 2d12 for this project"
                  onClick={onStartRoll}
                >
                  <Dices className="size-3.5" aria-hidden />
                  Roll 2d12
                </button>
              )}
              <button
                type="button"
                className="downtime-project-chip downtime-project-chip-danger"
                aria-label={`Remove ${project.name}`}
                onClick={onDelete}
              >
                <Trash2 className="size-3" aria-hidden />
              </button>
            </div>
          )}

          {advanceMode === 'roll' && !rollResult ? (
            <p className="downtime-project-step-hint">
              Step 1: Roll your Hope and Fear dice. Step 2: Tell the sheet if
              you succeeded.
            </p>
          ) : null}

          {advanceMode === 'auto' ? (
            <input
              type="text"
              className="combat-flow-row-desc-input downtime-project-note-input"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Optional note (what did you work on?)"
            />
          ) : null}
        </>
      ) : (
        <div className="downtime-project-item-rail">
          <span className="downtime-project-done-label">Project complete</span>
          <button
            type="button"
            className="downtime-project-chip downtime-project-chip-danger"
            aria-label={`Remove ${project.name}`}
            onClick={onDelete}
          >
            <Trash2 className="size-3" aria-hidden />
          </button>
        </div>
      )}
    </li>
  );
}
