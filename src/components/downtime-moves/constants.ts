import type { DowntimeMove } from './types';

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
