import { generateId } from '@/lib/utils';

import type { DowntimeActivity, DowntimeMove } from './types';

export function createDowntimeActivity(
  move: DowntimeMove,
  notes: string = '',
  countdownId?: string,
  countdownAdvance = 1,
  advanceMode: DowntimeActivity['advanceMode'] = 'auto'
): DowntimeActivity {
  return {
    id: generateId(),
    moveId: move.id,
    moveName: move.name,
    notes,
    countdownId,
    countdownAdvance,
    advanceMode,
    completed: advanceMode === 'auto',
    sessionDate: new Date().toISOString(),
  };
}

export function sortActivities(
  activities: DowntimeActivity[]
): DowntimeActivity[] {
  return [...activities].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return (
      new Date(b.sessionDate).getTime() - new Date(a.sessionDate).getTime()
    );
  });
}

export function getActivityStats(activities: DowntimeActivity[]) {
  const total = activities.length;
  const completed = activities.filter(a => a.completed).length;
  const totalSteps = activities.reduce(
    (sum, a) => sum + (a.countdownAdvance ?? a.hoursSpent ?? 1),
    0
  );
  return { total, completed, pending: total - completed, totalSteps };
}

export function suggestedProjectSegments(move: DowntimeMove): number {
  return move.defaultProjectSegments ?? 6;
}
