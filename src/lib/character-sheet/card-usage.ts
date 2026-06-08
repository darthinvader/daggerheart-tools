import type { CardUsageMap, CardUsageState } from '@/lib/schemas/card-state';

export function getCardUsageState(
  map: CardUsageMap | undefined,
  cardName: string
): CardUsageState | undefined {
  return map?.[cardName];
}

export function patchCardUsageMap(
  map: CardUsageMap,
  cardName: string,
  patch: Partial<CardUsageState>
): CardUsageMap {
  const current = map[cardName] ?? { tapped: false };
  return {
    ...map,
    [cardName]: { ...current, ...patch },
  };
}
