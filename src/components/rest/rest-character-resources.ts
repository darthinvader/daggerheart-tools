import type { TabProps } from '@/components/demo/demo-types';

/** Vitals snapshot used for rest previews and applying moves. */
export interface RestCharacterResources {
  hpMarked: number;
  hpMax: number;
  stressCurrent: number;
  stressMax: number;
  armorMarked: number;
  armorTotal: number;
  hopeCurrent: number;
  hopeMax: number;
}

export function restResourcesFromState(
  state: TabProps['state']
): RestCharacterResources {
  const { resources, hopeWithScars } = state;
  return {
    hpMarked: resources.hp.current,
    hpMax: resources.hp.max,
    stressCurrent: resources.stress.current,
    stressMax: resources.stress.max,
    armorMarked: resources.armorScore.max - resources.armorScore.current,
    armorTotal: resources.armorScore.max,
    hopeCurrent: hopeWithScars.current,
    hopeMax: hopeWithScars.max,
  };
}

export function toRestMoveResources(resources: RestCharacterResources) {
  return {
    currentHp: resources.hpMarked,
    maxHp: resources.hpMax,
    currentStress: resources.stressCurrent,
    maxStress: resources.stressMax,
    currentArmorMarked: resources.armorMarked,
    totalArmorSlots: resources.armorTotal,
  };
}
