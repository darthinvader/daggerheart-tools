import { useMemo } from 'react';

import { advanceCountdownWithResult } from '@/components/countdown-tracker/countdown-utils';
import type { Countdown } from '@/components/countdown-tracker/types';

import { WORK_ON_PROJECT_MOVE } from './constants';
import { createDowntimeActivity, sortActivities } from './downtime-utils';
import type { DowntimeActivity } from './types';

export function useDowntimeStudioState(
  activities: DowntimeActivity[],
  onChange: (activities: DowntimeActivity[]) => void,
  countdowns: Countdown[],
  onCountdownsChange: (countdowns: Countdown[]) => void
) {
  const sorted = useMemo(() => sortActivities(activities), [activities]);

  const logProjectWork = (
    countdownId: string,
    notes: string,
    advance: number,
    advanceMode: DowntimeActivity['advanceMode'] = 'auto'
  ) => {
    onChange([
      ...activities,
      createDowntimeActivity(
        WORK_ON_PROJECT_MOVE,
        notes,
        countdownId,
        advance,
        advanceMode
      ),
    ]);
  };

  const completeActivity = (id: string) => {
    const activity = activities.find(a => a.id === id);
    if (!activity || activity.completed) return;

    if (activity.advanceMode === 'roll' && activity.countdownId) {
      onCountdownsChange(
        countdowns.map(c => {
          if (c.id !== activity.countdownId) return c;
          return advanceCountdownWithResult(c, activity.countdownAdvance)
            .countdown;
        })
      );
    }

    onChange(
      activities.map(a => (a.id === id ? { ...a, completed: true } : a))
    );
  };

  const deleteActivity = (id: string) => {
    onChange(activities.filter(a => a.id !== id));
  };

  return {
    sorted,
    logProjectWork,
    completeActivity,
    deleteActivity,
  };
}
