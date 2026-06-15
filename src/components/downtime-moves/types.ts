export interface DowntimeMove {
  id: string;
  name: string;
  description: string;
  category: DowntimeCategory;
  /** Suggested progress countdown length when starting a new project (segments). */
  defaultProjectSegments?: number;
  /** When true, only available on a long rest per SRD. */
  longRestOnly?: boolean;
  /** Matches id in rest/constants.ts when the move is also a rest pick. */
  srdRestMoveId?: string;
  /** Extra moves from class, domain card, ancestry, etc. */
  requiredDomain?: string;
  requiredClass?: string;
  flavorText?: string;
}

export type DowntimeCategory = 'project';

export interface DowntimeActivity {
  id: string;
  moveId: string;
  moveName: string;
  notes: string;
  /** Linked project countdown (when logged). */
  countdownId?: string;
  /** Steps advanced on the project countdown this session. */
  countdownAdvance: number;
  /** Whether advancement was automatic or pending an action roll (GM’s choice per SRD). */
  advanceMode?: 'auto' | 'roll';
  /** @deprecated Legacy hour tracking — migrated to countdownAdvance. */
  hoursSpent?: number;
  completed: boolean;
  outcome?: string;
  sessionDate: string;
}

export interface DowntimeState {
  activities: DowntimeActivity[];
}
