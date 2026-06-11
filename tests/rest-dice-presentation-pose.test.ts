import { describe, expect, it } from 'vitest';

import {
  d4PresentationQuaternion,
  parsePredeterminedRollValues,
} from '@/lib/character-sheet/rest-dice-presentation-pose';

describe('rest dice presentation pose', () => {
  it('parsePredeterminedRollValues reads @ notation', () => {
    expect(parsePredeterminedRollValues('1d4@3')).toEqual([3]);
    expect(parsePredeterminedRollValues('2d4@2,4')).toEqual([2, 4]);
    expect(parsePredeterminedRollValues('1d4')).toEqual([]);
  });

  it('d4PresentationQuaternion returns distinct poses per face', () => {
    const q1 = d4PresentationQuaternion(1);
    const q2 = d4PresentationQuaternion(2);
    const q3 = d4PresentationQuaternion(3);
    expect(q1).not.toEqual(q2);
    expect(q2).not.toEqual(q3);
    expect(Math.hypot(q1.x, q1.y, q1.z, q1.w)).toBeCloseTo(1, 5);
  });
});
