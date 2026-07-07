import { describe, expect, it } from 'vitest';

import {
  filterGmTools,
  GM_TOOL_DEFINITIONS,
} from '@/lib/gm-tools/filter-tools';

describe('filterGmTools', () => {
  it('returns all tools when filter is empty and section is all', () => {
    expect(filterGmTools(GM_TOOL_DEFINITIONS, '', 'all')).toHaveLength(
      GM_TOOL_DEFINITIONS.length
    );
  });

  it('filters by name substring', () => {
    const result = filterGmTools(GM_TOOL_DEFINITIONS, 'dice', 'all');
    expect(result.map(t => t.name)).toEqual(['Dice Roller']);
  });

  it('filters by section', () => {
    const result = filterGmTools(GM_TOOL_DEFINITIONS, '', 'generators');
    expect(result.every(t => t.section === 'generators')).toBe(true);
    expect(result.length).toBeGreaterThan(0);
  });

  it('combines name and section filters', () => {
    const result = filterGmTools(GM_TOOL_DEFINITIONS, 'loot', 'generators');
    expect(result.map(t => t.name)).toEqual(['Loot Generator']);
  });

  it('returns empty when nothing matches', () => {
    expect(filterGmTools(GM_TOOL_DEFINITIONS, 'zzzznotfound', 'all')).toEqual(
      []
    );
  });
});
