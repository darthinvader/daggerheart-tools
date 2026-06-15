import { useCallback, useState } from 'react';

import type { Countdown } from '@/components/countdown-tracker/types';
import {
  normalizeRestDicePreferences,
  type RestDicePreferences,
} from '@/lib/character-sheet/rest-dice-prefs';
import { resolveDualityRoll, rollDuality } from '@/lib/mechanics/dice-engine';
import type { ResolvedDualityRoll } from '@/lib/schemas/dice';
import { cn } from '@/lib/utils';

import { DowntimeActivityList } from './downtime-activity-list';
import {
  ProjectDualityRollHost,
  type ProjectRollOutcome,
} from './project-duality-roll-host';
import { ProjectProgressPanel } from './project-progress-panel';
import type { useDowntimeStudioState } from './use-downtime-studio-state';

type StudioState = ReturnType<typeof useDowntimeStudioState>;

export function DowntimeProjectHub({
  studio,
  countdowns,
  onCountdownsChange,
  compact,
  dicePrefs,
  onHopeChange,
  onStressClear,
}: {
  studio: StudioState;
  countdowns: Countdown[];
  onCountdownsChange: (countdowns: Countdown[]) => void;
  compact?: boolean;
  dicePrefs?: Partial<RestDicePreferences> | null;
  onHopeChange?: (delta: number) => void;
  onStressClear?: () => void;
}) {
  const [rollOutcomes, setRollOutcomes] = useState<
    Record<string, ResolvedDualityRoll | undefined>
  >({});

  const legacyPending = studio.sorted.filter(
    a => !a.completed && a.advanceMode === 'roll'
  );

  const handleRollOutcome = useCallback(
    ({ projectId, result }: ProjectRollOutcome) => {
      setRollOutcomes(prev => ({ ...prev, [projectId]: result }));
    },
    []
  );

  const clearRollOutcome = useCallback((projectId: string) => {
    setRollOutcomes(prev => {
      if (!prev[projectId]) return prev;
      const next = { ...prev };
      delete next[projectId];
      return next;
    });
  }, []);

  const runRollWithout3d = useCallback(
    (projectId: string) => {
      const raw = rollDuality(0);
      const resolved = resolveDualityRoll(raw);
      if (resolved.hopeGenerated > 0) {
        onHopeChange?.(resolved.hopeGenerated);
      }
      if (resolved.clearsStress) {
        onStressClear?.();
      }
      handleRollOutcome({ projectId, result: resolved });
    },
    [handleRollOutcome, onHopeChange, onStressClear]
  );

  const diceEnabled = normalizeRestDicePreferences(dicePrefs).enabled;

  const panel = (startRoll: (projectId: string) => void) => (
    <>
      <p className="downtime-project-hub-lede">
        <span className="downtime-project-hub-badge">Long rest</span>
        Pick <strong>Work on a Project</strong> in the long-rest panel above,
        then mark progress here — one segment per pick.
      </p>

      <ProjectProgressPanel
        countdowns={countdowns}
        onCountdownsChange={onCountdownsChange}
        onLogWork={studio.logProjectWork}
        onStartRoll={projectId =>
          diceEnabled ? startRoll(projectId) : runRollWithout3d(projectId)
        }
        rollOutcomes={rollOutcomes}
        onClearRollOutcome={clearRollOutcome}
        compact={compact}
      />

      {legacyPending.length > 0 ? (
        <section className="downtime-project-hub-log">
          <h4 className="downtime-project-hub-log-title">
            Older pending rolls
          </h4>
          <p className="downtime-project-hub-log-hint">
            These were logged before the roll flow changed. Mark success or
            delete.
          </p>
          <DowntimeActivityList
            activities={legacyPending}
            countdowns={countdowns}
            onComplete={studio.completeActivity}
            onDelete={studio.deleteActivity}
          />
        </section>
      ) : null}
    </>
  );

  return (
    <div className={cn('downtime-project-hub', compact && 'is-compact')}>
      {diceEnabled ? (
        <ProjectDualityRollHost
          dicePrefs={dicePrefs}
          onHopeChange={onHopeChange}
          onStressClear={onStressClear}
          onRollOutcome={handleRollOutcome}
        >
          {startRoll => panel(startRoll)}
        </ProjectDualityRollHost>
      ) : (
        panel(() => {})
      )}
    </div>
  );
}
