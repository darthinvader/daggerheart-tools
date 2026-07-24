import { describe, expect, it } from 'vitest';

import {
  countdownSpecToTrackerFields,
  extractAdvancement,
  getCountdownSpecFromFeatures,
  parseCountdownSpec,
  rollDiceNotation,
} from '@/components/battle-tracker/countdown-utils';

describe('parseCountdownSpec', () => {
  it('parses a plain numeric countdown', () => {
    expect(
      parseCountdownSpec('On My Signal - Reaction: Countdown (5). When...')
    ).toEqual({ value: 5, loop: false, dice: undefined });
  });

  it('parses loop countdowns', () => {
    expect(
      parseCountdownSpec('Countdown (Loop 6). When it triggers...')
    ).toEqual({ value: 6, loop: true, dice: undefined });
  });

  it('parses randomized starting values with an injected rng', () => {
    const spec = parseCountdownSpec('Countdown (Loop 1d6). ...', () => 0.999);
    expect(spec).toEqual({ value: 6, loop: true, dice: '1d6' });
  });

  it('rolls multi-dice notations', () => {
    const spec = parseCountdownSpec('Countdown (2d6). ...', () => 0);
    expect(spec).toEqual({ value: 2, loop: false, dice: '2d6' });
  });

  it('handles long-term / progress prefixes and decreasing', () => {
    expect(parseCountdownSpec('Long-Term Countdown (8).')).toMatchObject({
      value: 8,
      loop: false,
    });
    expect(parseCountdownSpec('Progress Countdown (8).')).toMatchObject({
      value: 8,
    });
    expect(parseCountdownSpec('Countdown (Decreasing 8).')).toMatchObject({
      value: 8,
      loop: false,
    });
  });

  it('returns null when no countdown is declared', () => {
    expect(parseCountdownSpec('Relentless (2) - Passive: ...')).toBeNull();
  });
});

describe('rollDiceNotation', () => {
  it('respects count and sides', () => {
    expect(rollDiceNotation('3d8', () => 0.5)).toBe(
      3 * (1 + Math.floor(0.5 * 8))
    );
  });
  it('defaults to a single die', () => {
    expect(rollDiceNotation('d12', () => 0)).toBe(1);
  });
});

describe('extractAdvancement', () => {
  it('captures the ticks-down clause', () => {
    expect(
      extractAdvancement(
        'Countdown (5). It ticks down when a PC makes an attack roll. When it triggers, ...'
      )
    ).toBe('ticks down when a PC makes an attack roll');
  });
  it('returns undefined without an advancement clause', () => {
    expect(extractAdvancement('Countdown (5).')).toBeUndefined();
  });
});

describe('getCountdownSpecFromFeatures', () => {
  it('finds the spec in object features and attaches the label', () => {
    const spec = getCountdownSpecFromFeatures([
      { name: 'Pack Tactics', description: 'No countdown here.' },
      {
        name: 'Rampage',
        description:
          'Reaction: Countdown (Loop 1d6). It ticks down when a PC acts. When it triggers, ...',
      },
    ]);
    expect(spec).toMatchObject({
      loop: true,
      dice: '1d6',
      label: 'Rampage',
      advancement: 'ticks down when a PC acts',
    });
    expect(spec!.value).toBeGreaterThanOrEqual(1);
    expect(spec!.value).toBeLessThanOrEqual(6);
  });

  it('derives a label from string features', () => {
    const spec = getCountdownSpecFromFeatures(
      [
        'On My Signal - Reaction: Countdown (5). It ticks down when a PC attacks.',
      ],
      () => 0
    );
    expect(spec).toMatchObject({ value: 5, label: 'On My Signal' });
  });

  it('returns null when no feature declares a countdown', () => {
    expect(
      getCountdownSpecFromFeatures([{ name: 'X', description: 'Nothing.' }])
    ).toBeNull();
  });
});

describe('countdownSpecToTrackerFields', () => {
  it('maps spec to tracker fields', () => {
    expect(
      countdownSpecToTrackerFields({ value: 4, loop: true, label: 'Doom' })
    ).toEqual({
      countdown: 4,
      countdownStart: 4,
      countdownLoop: true,
      countdownLabel: 'Doom',
    });
  });
});
