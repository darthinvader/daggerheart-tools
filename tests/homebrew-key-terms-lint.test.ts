import { describe, expect, it } from 'vitest';

import { lintKeyTermFields, lintKeyTerms } from '@/lib/homebrew/key-terms-lint';

describe('lintKeyTerms', () => {
  it('returns no issues for clean Daggerheart text', () => {
    expect(
      lintKeyTerms(
        'Spend a Fear. The target must succeed on an Agility Reaction Roll (15) or mark 1d4 Stress.'
      )
    ).toEqual([]);
  });

  it('flags DC with a Difficulty suggestion', () => {
    const issues = lintKeyTerms('Make a DC 15 check to climb.');
    expect(issues).toHaveLength(1);
    expect(issues[0].term).toBe('DC 15');
    expect(issues[0].suggestion).toContain('Difficulty');
    expect(issues[0].severity).toBe('warning');
  });

  it('flags Armor Class and AC with digits', () => {
    expect(lintKeyTerms('Armor Class 14')[0].suggestion).toContain('Evasion');
    expect(lintKeyTerms('AC 12')[0].suggestion).toContain('Evasion');
  });

  it('flags saving throws with a reaction-roll suggestion', () => {
    const issues = lintKeyTerms('The target makes a saving throw.');
    expect(issues[0].suggestion).toContain('reaction roll');
  });

  it('flags spell slots and initiative', () => {
    expect(lintKeyTerms('Costs 2 spell slots.')[0].suggestion).toContain(
      'Stress'
    );
    expect(lintKeyTerms('Roll initiative.')[0].suggestion).toContain(
      'spotlight'
    );
  });

  it('flags DM as info severity', () => {
    const issues = lintKeyTerms('The DM decides.');
    expect(issues[0].severity).toBe('info');
    expect(issues[0].suggestion).toContain('GM');
  });

  it('flags "creature" as info, suggesting target', () => {
    const issues = lintKeyTerms('Choose a creature within range.');
    expect(issues.some(i => i.suggestion.includes('target'))).toBe(true);
  });

  it('flags proficiency bonus misuse', () => {
    const issues = lintKeyTerms('Add your proficiency bonus to the roll.');
    expect(issues[0].suggestion).toContain('damage dice');
  });

  it('does not flag plain "Proficiency" or "HP"', () => {
    expect(lintKeyTerms('Mark 2 HP. Proficiency 2.')).toEqual([]);
  });

  it('reports issues in source order', () => {
    const issues = lintKeyTerms('Roll initiative, then make a DC 12 check.');
    expect(issues.map(i => i.term)).toEqual(['initiative', 'DC 12']);
  });

  it('handles empty text', () => {
    expect(lintKeyTerms('')).toEqual([]);
  });
});

describe('lintKeyTermFields', () => {
  it('tags issues with their field name', () => {
    const issues = lintKeyTermFields({
      description: 'Roll initiative.',
      features: 'DC 10 to escape.',
      notes: undefined,
    });
    expect(issues).toHaveLength(2);
    expect(issues.find(i => i.field === 'description')).toBeDefined();
    expect(issues.find(i => i.field === 'features')).toBeDefined();
  });
});
