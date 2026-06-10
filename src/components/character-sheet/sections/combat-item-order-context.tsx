import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
} from 'react';

import type { CombatPanelId } from '@/lib/character-sheet/combat-grid-layout';
import {
  type CombatItemOrderMap,
  dragKeyToPanelOrder,
  moveKeyInPanelOrder,
  sortByPanelItemOrder,
} from '@/lib/character-sheet/combat-item-order';

import { useCombatPanelShelveState } from './combat-item-collapse-context';

export type { CombatItemOrderMap };

export type CombatItemReorderProps = {
  reorderable?: boolean;
  orderIndex?: number;
  orderTotal?: number;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onDragReorderFrom?: (fromKey: string) => void;
  dragItemKey?: string;
};

const OrderContext = createContext<{
  order: CombatItemOrderMap;
  reorderable: boolean;
  setPanelOrder: (panelId: CombatPanelId, keys: string[]) => void;
} | null>(null);

interface CombatItemOrderProviderProps {
  order?: CombatItemOrderMap;
  onOrderChange: (next: CombatItemOrderMap) => void;
  reorderable?: boolean;
  children: ReactNode;
}

export function CombatItemOrderProvider({
  order = {},
  onOrderChange,
  reorderable = true,
  children,
}: CombatItemOrderProviderProps) {
  const setPanelOrder = useCallback(
    (panelId: CombatPanelId, keys: string[]) => {
      onOrderChange({ ...order, [panelId]: keys });
    },
    [onOrderChange, order]
  );

  const value = useMemo(
    () => ({ order, reorderable, setPanelOrder }),
    [order, reorderable, setPanelOrder]
  );

  return (
    <OrderContext.Provider value={value}>{children}</OrderContext.Provider>
  );
}

export function useCombatPanelSortedItems<T>(
  items: readonly T[],
  getKey: (item: T) => string,
  options?: { filter?: (item: T) => boolean }
) {
  const { panelId, isItemShelved } = useCombatPanelShelveState();
  const orderCtx = useContext(OrderContext);

  const itemFilter = options?.filter;
  const filtered = useMemo(() => {
    const base = itemFilter ? items.filter(itemFilter) : [...items];
    return base.filter(item => !isItemShelved(getKey(item)));
  }, [getKey, isItemShelved, itemFilter, items]);

  const sortedItems = useMemo(() => {
    const stored = panelId ? orderCtx?.order[panelId] : undefined;
    return sortByPanelItemOrder(filtered, getKey, stored);
  }, [filtered, getKey, orderCtx?.order, panelId]);

  const reorderEnabled = Boolean(
    orderCtx?.reorderable && panelId && sortedItems.length > 1
  );

  const moveItem = useCallback(
    (itemKey: string, direction: 'up' | 'down') => {
      if (!panelId || !orderCtx) return;
      const keys = sortedItems.map(getKey);
      const next = moveKeyInPanelOrder(
        orderCtx.order[panelId],
        keys,
        itemKey,
        direction
      );
      orderCtx.setPanelOrder(panelId, next);
    },
    [getKey, orderCtx, panelId, sortedItems]
  );

  const dragReorder = useCallback(
    (fromKey: string, toKey: string) => {
      if (!panelId || !orderCtx) return;
      const keys = sortedItems.map(getKey);
      const next = dragKeyToPanelOrder(
        orderCtx.order[panelId],
        keys,
        fromKey,
        toKey
      );
      orderCtx.setPanelOrder(panelId, next);
    },
    [getKey, orderCtx, panelId, sortedItems]
  );

  const getReorderProps = useCallback(
    (itemKey: string, index: number): CombatItemReorderProps => ({
      reorderable: reorderEnabled,
      orderIndex: index + 1,
      orderTotal: sortedItems.length,
      canMoveUp: index > 0,
      canMoveDown: index < sortedItems.length - 1,
      onMoveUp: () => moveItem(itemKey, 'up'),
      onMoveDown: () => moveItem(itemKey, 'down'),
      onDragReorderFrom: fromKey => dragReorder(fromKey, itemKey),
      dragItemKey: itemKey,
    }),
    [dragReorder, moveItem, reorderEnabled, sortedItems.length]
  );

  return { sortedItems, getReorderProps, reorderEnabled };
}
