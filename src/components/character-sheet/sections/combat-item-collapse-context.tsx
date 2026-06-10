import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
} from 'react';

import type { CombatPanelId } from '@/lib/character-sheet/combat-grid-layout';
import type { CombatPanelListLayout } from '@/lib/character-sheet/combat-grid-prefs';

export type CombatItemShelvedEntry = { label: string };
export type CombatItemShelvedMap = Record<string, CombatItemShelvedEntry>;

const ShelveContext = createContext<{
  shelved: CombatItemShelvedMap;
  isShelved: (key: string) => boolean;
  shelfItem: (key: string, label: string) => void;
  restoreItem: (key: string) => void;
} | null>(null);

const PanelContext = createContext<CombatPanelId | null>(null);
const PanelListLayoutContext = createContext<CombatPanelListLayout>('auto');

export function combatItemShelveKey(
  panelId: CombatPanelId,
  itemKey: string
): string {
  return `${panelId}:${itemKey}`;
}

interface CombatItemShelveProviderProps {
  shelved?: CombatItemShelvedMap;
  onShelvedChange: (next: CombatItemShelvedMap) => void;
  children: ReactNode;
}

/** Persists closed combat panel items — restore from per-panel shelved strip. */
export function CombatItemShelveProvider({
  shelved = {},
  onShelvedChange,
  children,
}: CombatItemShelveProviderProps) {
  const isShelved = useCallback(
    (key: string) => Boolean(shelved[key]),
    [shelved]
  );

  const shelfItem = useCallback(
    (key: string, label: string) => {
      onShelvedChange({
        ...shelved,
        [key]: { label },
      });
    },
    [onShelvedChange, shelved]
  );

  const restoreItem = useCallback(
    (key: string) => {
      if (!shelved[key]) return;
      const next = { ...shelved };
      delete next[key];
      onShelvedChange(next);
    },
    [onShelvedChange, shelved]
  );

  const value = useMemo(
    () => ({ shelved, isShelved, shelfItem, restoreItem }),
    [isShelved, restoreItem, shelfItem, shelved]
  );

  return (
    <ShelveContext.Provider value={value}>{children}</ShelveContext.Provider>
  );
}

/** @deprecated use CombatItemShelveProvider */
export const CombatItemCollapseProvider = CombatItemShelveProvider;

export function CombatPanelScope({
  panelId,
  listLayout = 'auto',
  children,
}: {
  panelId: CombatPanelId;
  listLayout?: CombatPanelListLayout;
  children: ReactNode;
}) {
  return (
    <PanelContext.Provider value={panelId}>
      <PanelListLayoutContext.Provider value={listLayout}>
        {children}
      </PanelListLayoutContext.Provider>
    </PanelContext.Provider>
  );
}

export function useCombatPanelListLayout(): CombatPanelListLayout {
  return useContext(PanelListLayoutContext);
}

export function useCombatItemShelve(
  itemKey: string | undefined,
  label: string
) {
  const panelId = useContext(PanelContext);
  const ctx = useContext(ShelveContext);
  const fullKey =
    itemKey && panelId ? combatItemShelveKey(panelId, itemKey) : null;

  const shelved = fullKey ? (ctx?.isShelved(fullKey) ?? false) : false;

  const shelf = useCallback(() => {
    if (!fullKey || !ctx) return;
    ctx.shelfItem(fullKey, label);
  }, [ctx, fullKey, label]);

  const restore = useCallback(() => {
    if (!fullKey || !ctx) return;
    ctx.restoreItem(fullKey);
  }, [ctx, fullKey]);

  return {
    shelved,
    shelf,
    restore,
    enabled: Boolean(fullKey && ctx),
  };
}

export interface CombatPanelShelvedItem {
  key: string;
  label: string;
  restore: () => void;
}

export function useCombatPanelShelveState() {
  const panelId = useContext(PanelContext);
  const ctx = useContext(ShelveContext);

  const isItemShelved = useCallback(
    (itemKey: string) => {
      if (!panelId || !ctx) return false;
      return ctx.isShelved(combatItemShelveKey(panelId, itemKey));
    },
    [ctx, panelId]
  );

  return { panelId, isItemShelved };
}

/** Closed items for the current combat panel — drives the in-panel restore strip. */
export function useCombatPanelItemShelved(itemKey: string): boolean {
  const { isItemShelved } = useCombatPanelShelveState();
  return isItemShelved(itemKey);
}

export function useCombatPanelShelvedItems(): CombatPanelShelvedItem[] {
  const panelId = useContext(PanelContext);
  const ctx = useContext(ShelveContext);
  const prefix = panelId ? `${panelId}:` : null;

  return useMemo(() => {
    if (!prefix || !ctx) return [];
    const items: CombatPanelShelvedItem[] = [];
    for (const [key, entry] of Object.entries(ctx.shelved)) {
      if (!key.startsWith(prefix)) continue;
      items.push({
        key,
        label: entry.label,
        restore: () => ctx.restoreItem(key),
      });
    }
    items.sort((a, b) => a.label.localeCompare(b.label));
    return items;
  }, [ctx, prefix]);
}
