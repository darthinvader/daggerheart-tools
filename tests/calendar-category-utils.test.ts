import { describe, expect, it } from 'vitest';

import {
  getCategoryColor,
  getCategoryLabel,
} from '../src/lib/calendar/calendar-category-utils';

describe('calendar-category-utils', () => {
  const custom = [{ id: 'fest', name: 'Festival', color: '#ff00ff' }];

  it('resolves built-in labels and colors', () => {
    expect(getCategoryLabel('combat', custom)).toBe('Combat');
    expect(getCategoryColor('combat', custom)).toBe('#ef4444');
  });

  it('resolves custom category by id', () => {
    expect(getCategoryLabel('fest', custom)).toBe('Festival');
    expect(getCategoryColor('fest', custom)).toBe('#ff00ff');
  });
});
