import { describe, expect, it } from 'vitest';

import { DOMAIN_CARDS_MAP } from '@/lib/data/domains';
import { GRACE_DOMAIN_CARDS } from '@/lib/data/domains/grace-domain-cards';
import { VALOR_DOMAIN_CARDS } from '@/lib/data/domains/valor-domain-cards';
import type { DomainCard } from '@/lib/schemas/domains';
import { getCardCosts, getTotalStressCost } from '@/lib/utils/card-costs';

function card(name: string, description: string, recallCost = 0): DomainCard {
  return {
    name,
    level: 1,
    domain: 'Grace',
    type: 'Spell',
    recallCost,
    description,
  };
}

describe('getCardCosts', () => {
  it('extracts player Hope activation from description', () => {
    const costs = getCardCosts(
      card('DEFT DECEIVER', 'Spend a Hope to gain advantage on a roll.')
    );
    expect(costs.activationCosts).toEqual([{ amount: 1, type: 'Hope' }]);
  });

  it('does not count target Stress as player activation (Enrapture)', () => {
    const enrapture = GRACE_DOMAIN_CARDS.find(c => c.name === 'ENRAPTURE')!;
    const costs = getCardCosts(enrapture);
    const stress = costs.activationCosts.filter(c => c.type === 'Stress');
    expect(stress).toEqual([{ amount: 1, type: 'Stress' }]);
  });

  it('does not count target Stress as player activation (Tell No Lies)', () => {
    const tellNoLies = GRACE_DOMAIN_CARDS.find(c => c.name === 'TELL NO LIES')!;
    const costs = getCardCosts(tellNoLies);
    expect(costs.activationCosts.filter(c => c.type === 'Stress')).toEqual([]);
  });

  it('counts optional player Stress on Uncanny Disguise', () => {
    const costs = getCardCosts(
      card(
        'UNCANNY DISGUISE',
        'When you have a few minutes to prepare, you can mark a Stress to don the facade of any humanoid.'
      )
    );
    expect(costs.activationCosts).toEqual([{ amount: 1, type: 'Stress' }]);
  });

  it('uses recallCost field, not legacy hopeCost fallback', () => {
    const costs = getCardCosts({
      name: 'Legacy',
      level: 1,
      domain: 'Grace',
      type: 'Ability',
      hopeCost: 2,
      recallCost: 1,
      description: 'No activation costs here.',
    });
    expect(costs.recallCost).toBe(1);
  });

  it('extracts spend N Hope costs', () => {
    const supportTank = VALOR_DOMAIN_CARDS.find(
      c => c.name === 'SUPPORT TANK'
    )!;
    const costs = getCardCosts(supportTank);
    expect(costs.activationCosts).toContainEqual({ amount: 2, type: 'Hope' });
  });

  it('does not treat gain Hope as a player spend cost', () => {
    const costs = getCardCosts(
      card(
        'INSPIRATIONAL WORDS',
        'When you speak with an ally, you can spend a token from this card to give them one benefit: gain a Hope.'
      )
    );
    expect(costs.activationCosts.filter(c => c.type === 'Hope')).toEqual([]);
  });

  it('audit: spend-Hope phrases in SRD data resolve to player hope costs', () => {
    const misses: string[] = [];
    for (const cards of Object.values(DOMAIN_CARDS_MAP)) {
      for (const card of cards) {
        if (!/(?:you can |^)spend (?:a|\d+) hope/i.test(card.description)) {
          continue;
        }
        const hope = getCardCosts(card).activationCosts.filter(
          c => c.type === 'Hope'
        );
        if (hope.length === 0) misses.push(card.name);
      }
    }
    expect(misses).toEqual([]);
  });

  it('audit: no card claims more than 3 player stress activations', () => {
    const heavy: string[] = [];
    for (const cards of Object.values(DOMAIN_CARDS_MAP)) {
      for (const card of cards) {
        const stress = getCardCosts(card).activationCosts.filter(
          c => c.type === 'Stress'
        );
        if (stress.length > 3) heavy.push(card.name);
        const total = getTotalStressCost(stress);
        if (typeof total === 'number' && total > 5)
          heavy.push(`${card.name}:${total}`);
      }
    }
    expect(heavy).toEqual([]);
  });
});
