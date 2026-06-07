import * as React from 'react';

interface UseBrowserSelectionOptions<T> {
  items: T[];
  getItemId: (item: T) => string;
  onSelect?: (item: T | null) => void;
  initialId?: string | null;
  autoSelectFirst?: boolean;
}

/**
 * Hook for managing item selection and keyboard navigation in a browser list.
 */
export function useBrowserSelection<T>({
  items,
  getItemId,
  onSelect,
  initialId = null,
  autoSelectFirst = false,
}: UseBrowserSelectionOptions<T>) {
  const [selectedId, setSelectedId] = React.useState<string | null>(
    initialId ?? null
  );

  const itemIdSet = React.useMemo(
    () => new Set(items.map(item => getItemId(item))),
    [items, getItemId]
  );

  const resolvedId = React.useMemo(() => {
    if (selectedId && itemIdSet.has(selectedId)) {
      return selectedId;
    }
    if (initialId && itemIdSet.has(initialId)) {
      return initialId;
    }
    if (autoSelectFirst && items.length > 0) {
      return getItemId(items[0]);
    }
    return null;
  }, [selectedId, initialId, items, getItemId, autoSelectFirst, itemIdSet]);

  const selectedItem = React.useMemo(
    () => items.find(item => getItemId(item) === resolvedId) ?? null,
    [items, resolvedId, getItemId]
  );

  const selectItem = React.useCallback(
    (item: T | null) => {
      const id = item ? getItemId(item) : null;
      setSelectedId(id);
      onSelect?.(item);
    },
    [getItemId, onSelect]
  );

  const selectById = React.useCallback(
    (id: string | null) => {
      setSelectedId(id);
      if (id) {
        const item = items.find(i => getItemId(i) === id);
        if (item) onSelect?.(item);
      } else {
        onSelect?.(null);
      }
    },
    [items, getItemId, onSelect]
  );

  const clearSelection = React.useCallback(() => {
    setSelectedId(null);
    onSelect?.(null);
  }, [onSelect]);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      const currentIndex = items.findIndex(
        item => getItemId(item) === resolvedId
      );

      switch (e.key) {
        case 'Escape':
          e.preventDefault();
          clearSelection();
          break;
        case 'ArrowDown':
          e.preventDefault();
          if (currentIndex < items.length - 1) {
            selectItem(items[currentIndex + 1]);
          } else if (currentIndex === -1 && items.length > 0) {
            selectItem(items[0]);
          }
          break;
        case 'ArrowUp':
          e.preventDefault();
          if (currentIndex > 0) {
            selectItem(items[currentIndex - 1]);
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [items, resolvedId, selectItem, clearSelection, getItemId]);

  return {
    selectedId: resolvedId,
    selectedItem,
    selectItem,
    selectById,
    clearSelection,
  };
}
