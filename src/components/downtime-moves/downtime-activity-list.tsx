import { Check, Trash2 } from 'lucide-react';

import type { Countdown } from '@/components/countdown-tracker/types';
import { cn } from '@/lib/utils';

import type { DowntimeActivity } from './types';

export function DowntimeActivityList({
  activities,
  countdowns,
  onComplete,
  onDelete,
}: {
  activities: DowntimeActivity[];
  countdowns?: Countdown[];
  onComplete: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  if (activities.length === 0) return null;

  const nameById = new Map(countdowns?.map(c => [c.id, c.name]) ?? []);

  return (
    <div className="downtime-studio-activities">
      {activities.map(activity => {
        const advance = activity.countdownAdvance ?? activity.hoursSpent ?? 1;
        const projectName = activity.countdownId
          ? nameById.get(activity.countdownId)
          : undefined;

        return (
          <article
            key={activity.id}
            className={cn(
              'downtime-studio-activity',
              activity.completed && 'downtime-studio-activity-done'
            )}
          >
            <div className="downtime-studio-activity-main">
              <span className="downtime-studio-activity-name">
                {activity.completed ? (
                  <Check
                    className="size-3.5 shrink-0 text-emerald-500"
                    aria-hidden
                  />
                ) : null}
                {projectName ?? activity.moveName}
              </span>
              <span className="downtime-studio-activity-meta">
                {activity.advanceMode === 'roll' && !activity.completed
                  ? 'Awaiting success'
                  : `+${advance} segment${advance === 1 ? '' : 's'}`}
              </span>
              {activity.notes ? (
                <p className="downtime-studio-activity-notes">
                  {activity.notes}
                </p>
              ) : null}
            </div>
            <div className="downtime-studio-activity-actions">
              {!activity.completed ? (
                <button
                  type="button"
                  className="downtime-studio-activity-btn"
                  onClick={() => onComplete(activity.id)}
                >
                  Success — +1 segment
                </button>
              ) : null}
              <button
                type="button"
                className="downtime-studio-activity-btn downtime-studio-activity-btn-danger"
                aria-label="Delete log entry"
                onClick={() => onDelete(activity.id)}
              >
                <Trash2 className="size-3.5" aria-hidden />
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
