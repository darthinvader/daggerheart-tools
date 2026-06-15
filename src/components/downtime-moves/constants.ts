import { Hammer } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import type { DowntimeCategory, DowntimeMove } from './types';

/**
 * SRD downtime moves that advance project countdowns.
 * @see https://daggerheartsrd.com/rules/downtime/
 *
 * Other downtime moves (Tend to Wounds, Clear Stress, Repair Armor, Prepare)
 * are handled in the short/long rest panels above — each rest grants two picks.
 */
export const DowntimeMoveIcons: Record<DowntimeCategory, LucideIcon> = {
  project: Hammer,
} as const;

export const DOWNTIME_CATEGORIES: {
  value: DowntimeCategory;
  label: string;
  icon: LucideIcon;
}[] = [
  { value: 'project', label: 'Projects', icon: DowntimeMoveIcons.project },
];

/** Long-rest-only SRD move — links to the same id in rest/constants.ts */
export const WORK_ON_PROJECT_MOVE: DowntimeMove = {
  id: 'work-on-project',
  name: 'Work on a Project',
  description:
    'With GM approval, pursue a long-term project (decipher a text, craft a weapon, etc.). On first use, assign a progress countdown. Each use advances it automatically or via an action roll (GM’s choice).',
  category: 'project',
  longRestOnly: true,
  defaultProjectSegments: 6,
  srdRestMoveId: 'work-on-project',
};

/** Moves shown in the project tracker — SRD core plus character-granted extras. */
export const STANDARD_DOWNTIME_MOVES: DowntimeMove[] = [WORK_ON_PROJECT_MOVE];

export const DOWNTIME_CATEGORY_MAP = Object.fromEntries(
  DOWNTIME_CATEGORIES.map(c => [c.value, c])
) as Record<DowntimeCategory, (typeof DOWNTIME_CATEGORIES)[number]>;
