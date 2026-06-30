import type { ResourcesState } from './types';

export const DEFAULT_RESOURCES_STATE: ResourcesState = {
  hp: { current: 10, max: 10 },
  stress: { current: 0, max: 6 },
  hope: { current: 2, max: 6 },
  armorScore: { current: 0, max: 0 },
  autoCalculateHp: true,
  autoCalculateEvasion: true,
  autoCalculateArmorScore: true,
  autoCalculateStress: true,
  autoCalculateThresholds: true,
  autoCalculateHopeMax: true,
};
