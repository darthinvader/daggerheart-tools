export interface TraitValue {
  value: number;
  bonus: number;
  marked: boolean;
}

export interface TraitsState {
  Agility: TraitValue;
  Strength: TraitValue;
  Finesse: TraitValue;
  Instinct: TraitValue;
  Presence: TraitValue;
  Knowledge: TraitValue;
}

export type TraitName = keyof TraitsState;
