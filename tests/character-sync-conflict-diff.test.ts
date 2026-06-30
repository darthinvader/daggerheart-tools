import { describe, expect, it } from 'vitest';

import { createDefaultCharacter } from '@/lib/api/defaults';
import {
  diffCharacterRecords,
  mergeCharacterWithSectionPicks,
} from '@/lib/local-characters/conflict-diff';

describe('conflict diff quickView coverage', () => {
  it('includes quickView in section diffs', () => {
    const local = createDefaultCharacter('qv-1');
    local.quickView = {
      gridPanelFusion: true,
      sectionGrids: {
        combat: { layout: 'grid', itemOrder: ['vitals'] },
      },
    };

    const cloud = createDefaultCharacter('qv-1');
    cloud.quickView = {
      gridPanelFusion: false,
      sectionGrids: {
        combat: { layout: 'grid', itemOrder: ['vitals'] },
      },
    };

    const sections = diffCharacterRecords(local, cloud);
    expect(sections.some(section => section.id === 'quickView')).toBe(true);
  });

  it('merges quickView picks in section merge helper', () => {
    const local = createDefaultCharacter('qv-2');
    local.quickView = { gridPanelFusion: true };
    const cloud = createDefaultCharacter('qv-2');
    cloud.quickView = { gridPanelFusion: false };

    const merged = mergeCharacterWithSectionPicks(local, cloud, {
      quickView: 'local',
    });
    expect(merged.quickView?.gridPanelFusion).toBe(true);
  });
});
