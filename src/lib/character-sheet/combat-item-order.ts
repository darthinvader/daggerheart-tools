import type { CombatPanelId } from '@/lib/character-sheet/combat-grid-layout';

export type CombatItemOrderMap = Partial<Record<CombatPanelId, string[]>>;

/** Merge stored order with live keys — unknown keys append in source order. */
export function mergePanelItemOrder(
  stored: string[] | undefined,
  keys: readonly string[]
): string[] {
  if (keys.length === 0) return [];
  const seen = new Set<string>();
  const merged: string[] = [];

  for (const key of stored ?? []) {
    if (!keys.includes(key) || seen.has(key)) continue;
    merged.push(key);
    seen.add(key);
  }

  for (const key of keys) {
    if (seen.has(key)) continue;
    merged.push(key);
    seen.add(key);
  }

  return merged;
}

export function sortByPanelItemOrder<T>(
  items: readonly T[],
  getKey: (item: T) => string,
  stored: string[] | undefined
): T[] {
  const keys = items.map(getKey);
  const order = mergePanelItemOrder(stored, keys);
  const indexByKey = new Map(order.map((key, index) => [key, index]));
  return [...items].sort((a, b) => {
    const ai = indexByKey.get(getKey(a)) ?? Number.MAX_SAFE_INTEGER;
    const bi = indexByKey.get(getKey(b)) ?? Number.MAX_SAFE_INTEGER;
    return ai - bi;
  });
}

export function moveKeyInPanelOrder(
  stored: string[] | undefined,
  keys: readonly string[],
  itemKey: string,
  direction: 'up' | 'down'
): string[] {
  const order = mergePanelItemOrder(stored, keys);
  const index = order.indexOf(itemKey);
  if (index < 0) return order;
  const target = direction === 'up' ? index - 1 : index + 1;
  if (target < 0 || target >= order.length) return order;
  const next = [...order];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function dragKeyToPanelOrder(
  stored: string[] | undefined,
  keys: readonly string[],
  fromKey: string,
  toKey: string
): string[] {
  if (fromKey === toKey) {
    return mergePanelItemOrder(stored, keys);
  }
  const order = mergePanelItemOrder(stored, keys);
  const fromIndex = order.indexOf(fromKey);
  const toIndex = order.indexOf(toKey);
  if (fromIndex < 0 || toIndex < 0) return order;
  const next = [...order];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}
