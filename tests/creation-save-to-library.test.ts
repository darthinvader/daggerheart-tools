import { describe, expect, it } from 'vitest';

import { draftToDomainCardContent } from '@/components/loadout-selector/homebrew-card-form';
import { HomebrewDomainCardContentSchema } from '@/lib/schemas/homebrew';

describe('draftToDomainCardContent', () => {
  const draft = {
    name: 'Ember Step',
    level: 2,
    domain: 'Arcana',
    type: 'Spell',
    description: 'Teleport a short distance in a burst of flame.',
    hopeCost: 1,
    recallCost: 1,
    stressCost: 0,
    tags: ['movement', 'fire'],
    modifiers: undefined,
    isActivated: true,
  };

  it('produces content that passes the homebrew domain card schema', () => {
    const content = draftToDomainCardContent(draft);
    const result = HomebrewDomainCardContentSchema.safeParse(content);
    expect(result.success).toBe(true);
  });

  it('maps the library fields through unchanged', () => {
    const content = draftToDomainCardContent(draft);
    expect(content).toMatchObject({
      name: 'Ember Step',
      level: 2,
      domain: 'Arcana',
      type: 'Spell',
      description: 'Teleport a short distance in a burst of flame.',
      hopeCost: 1,
      recallCost: 1,
      stressCost: 0,
      tags: ['movement', 'fire'],
    });
  });

  it('drops character-only fields (isActivated) from the library content', () => {
    const content = draftToDomainCardContent(draft);
    expect(content).not.toHaveProperty('isActivated');
    expect(content).not.toHaveProperty('isHomebrew');
  });
});
