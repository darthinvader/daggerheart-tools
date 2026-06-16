import type {
  TraitName,
  TraitsState,
} from '@/components/traits/traits-display';

/** SRD level-1 starting spread: +2, +1, +1, 0, 0, −1 */
const SRD_STARTING_VALUES: Record<TraitName, number> = {
  Agility: 2,
  Strength: 1,
  Finesse: 1,
  Instinct: 0,
  Presence: 0,
  Knowledge: -1,
};

export function applySrdStartingTraits(traits: TraitsState): TraitsState {
  const next = { ...traits };
  for (const name of Object.keys(SRD_STARTING_VALUES) as TraitName[]) {
    next[name] = { ...next[name], value: SRD_STARTING_VALUES[name] };
  }
  return next;
}

export function matchesSrdStartingTraits(traits: TraitsState): boolean {
  return (Object.keys(SRD_STARTING_VALUES) as TraitName[]).every(
    name => traits[name].value === SRD_STARTING_VALUES[name]
  );
}
