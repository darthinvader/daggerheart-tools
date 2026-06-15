import { describe, expect, it } from 'vitest';

import { WORK_ON_PROJECT_MOVE } from '@/components/downtime-moves/constants';
import { LONG_REST_MOVES, SHORT_REST_MOVES } from '@/components/rest/constants';

describe('SRD downtime moves', () => {
  it('short rest lists the four SRD picks', () => {
    expect(SHORT_REST_MOVES.map(m => m.name)).toEqual([
      'Tend to Wounds',
      'Clear Stress',
      'Repair Armor',
      'Prepare',
    ]);
  });

  it('long rest includes Work on a Project', () => {
    const names = LONG_REST_MOVES.map(m => m.name);
    expect(names).toContain('Work on a Project');
    expect(names).toContain('Tend to All Wounds');
    expect(names).toContain('Clear All Stress');
    expect(names).toContain('Repair All Armor');
    expect(names).toContain('Prepare');
  });

  it('project panel uses the SRD Work on a Project move only', () => {
    expect(WORK_ON_PROJECT_MOVE.id).toBe('work-on-project');
    expect(WORK_ON_PROJECT_MOVE.longRestOnly).toBe(true);
    expect(WORK_ON_PROJECT_MOVE.srdRestMoveId).toBe('work-on-project');
  });
});
