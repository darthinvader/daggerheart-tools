import { beforeAll, describe, expect, it, vi } from 'vitest';

import {
  applyCreationFinishDefaults,
  getCreationCompletion,
} from '@/components/character-creation/creation-validation';
import type {
  CharacterSheetHandlers,
  CharacterSheetState,
} from '@/components/character-sheet/types';
import { preloadClassLookup } from '@/lib/data/classes/lookup';
import type { DomainCardLite } from '@/lib/schemas/loadout';

beforeAll(async () => {
  await preloadClassLookup();
});

const makeCard = (overrides: Partial<DomainCardLite> = {}): DomainCardLite => ({
  name: 'Test Card',
  level: 1,
  domain: 'Blade',
  type: 'Ability',
  description: '',
  isActivated: true,
  ...overrides,
});

const ZERO_GOLD = {
  handfuls: 0,
  bags: 0,
  chests: 0,
  coins: 0,
  showCoins: false,
  displayDenomination: 'handfuls' as const,
};

function makeState(
  overrides: Record<string, unknown> = {}
): CharacterSheetState {
  return {
    classSelection: {
      mode: 'standard',
      className: 'Warrior',
      subclassName: 'Call of the Brave',
      domains: ['Blade', 'Bone'],
      isHomebrew: false,
      isCustom: false,
    },
    companion: null,
    ancestry: { mode: 'standard', ancestry: { name: 'Human' } },
    community: { mode: 'standard', community: { name: 'Highborne' } },
    traits: {
      agility: { value: 2, bonus: 0, marked: false },
      strength: { value: 1, bonus: 0, marked: false },
      finesse: { value: 1, bonus: 0, marked: false },
      instinct: { value: 0, bonus: 0, marked: false },
      presence: { value: 0, bonus: 0, marked: false },
      knowledge: { value: -1, bonus: 0, marked: false },
    },
    identity: { name: 'Test Character' },
    experiences: {
      items: [
        { name: 'Scout', value: 2 },
        { name: 'Survivor', value: 2 },
      ],
    },
    equipment: {
      useCombatWheelchair: false,
      primaryWeapon: { name: 'Greatsword', burden: 'Two-Handed' },
      armor: { name: 'Chainmail' },
    },
    loadout: { activeCards: [], vaultCards: [], creationComplete: false },
    gold: { ...ZERO_GOLD },
    ...overrides,
  } as unknown as CharacterSheetState;
}

function makeHandlers() {
  return {
    setIdentity: vi.fn(),
    setLoadout: vi.fn(),
    setGold: vi.fn(),
    setCompanionEnabled: vi.fn(),
  } as unknown as CharacterSheetHandlers & {
    setGold: ReturnType<typeof vi.fn>;
  };
}

describe('getCreationCompletion — domains (hasValidLoadout)', () => {
  it('is complete with two valid level 1 in-domain cards', () => {
    const state = makeState({
      loadout: {
        activeCards: [makeCard(), makeCard({ name: 'Second', domain: 'Bone' })],
        vaultCards: [],
        creationComplete: false,
      },
    });
    expect(getCreationCompletion(state).domains).toBe(true);
  });

  it('counts a vault + loadout mix toward the two-card minimum', () => {
    const state = makeState({
      loadout: {
        activeCards: [makeCard()],
        vaultCards: [makeCard({ name: 'Vaulted' })],
        creationComplete: false,
      },
    });
    expect(getCreationCompletion(state).domains).toBe(true);
  });

  it('is incomplete when a card domain no longer matches after a class change', () => {
    const state = makeState({
      loadout: {
        activeCards: [
          makeCard(),
          makeCard({ name: 'Codex Card', domain: 'Codex' }),
        ],
        vaultCards: [],
        creationComplete: false,
      },
    });
    expect(getCreationCompletion(state).domains).toBe(false);
  });

  it('is incomplete when any card is above level 1', () => {
    const state = makeState({
      loadout: {
        activeCards: [makeCard(), makeCard({ name: 'Leveled', level: 2 })],
        vaultCards: [],
        creationComplete: false,
      },
    });
    expect(getCreationCompletion(state).domains).toBe(false);
  });

  it('is incomplete when no class is selected', () => {
    const state = makeState({
      classSelection: null,
      loadout: {
        activeCards: [makeCard(), makeCard({ name: 'Second' })],
        vaultCards: [],
        creationComplete: false,
      },
    });
    expect(getCreationCompletion(state).domains).toBe(false);
  });

  it('is incomplete with fewer than two cards', () => {
    const state = makeState({
      loadout: {
        activeCards: [makeCard()],
        vaultCards: [],
        creationComplete: false,
      },
    });
    expect(getCreationCompletion(state).domains).toBe(false);
  });
});

describe('applyCreationFinishDefaults — starting gold', () => {
  it('seeds one handful of gold when gold is entirely zero', () => {
    const state = makeState();
    const handlers = makeHandlers();
    applyCreationFinishDefaults(state, handlers);

    expect(handlers.setGold).toHaveBeenCalledTimes(1);
    const next = handlers.setGold.mock.calls[0][0];
    expect(next).toEqual({ ...ZERO_GOLD, handfuls: 1 });
  });

  it('leaves player-set gold untouched', () => {
    const state = makeState({ gold: { ...ZERO_GOLD, handfuls: 3 } });
    const handlers = makeHandlers();
    applyCreationFinishDefaults(state, handlers);

    expect(handlers.setGold).not.toHaveBeenCalled();
  });
});
