import * as React from 'react';

interface UseBrowserSelectionOptions<T> {
  items: T[];
  getItemId: (item: T) => string;
  onSelect?: (item: T | null) => void;
}

/**
 * Hook for managing item selection and keyboard navigation in a browser list.
 *
 * - ArrowUp / ArrowDown: Navigate through items
 * - Enter: Confirms selection (calls onSelect)
 * - Escape: Clears selection
 */
export function useBrowserSelection<T>({
  items,
  getItemId,
  onSelect,
}: UseBrowserSelectionOptions<T>) {
  const [selectedId, setSelectedId] = React.useState<string | null>(null);

  const selectedItem = React.useMemo(
    () => items.find(item => getItemId(item) === selectedId) ?? null,
    [items, selectedId, getItemId]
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

  // Keyboard navigation
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      const currentIndex = items.findIndex(
        item => getItemId(item) === selectedId
      );

      switch (e.key) {
        case 'Escape':
          e.preventDefault();
          clearSelection();
          break;
        case 'ArrowDown':
          e.preventDefault();
          if (currentIndex < items.length - 1) {
            const nextItem = items[currentIndex + 1];
            selectItem(nextItem);
          } else if (currentIndex === -1 && items.length > 0) {
            selectItem(items[0]);
          }
          break;
        case 'ArrowUp':
          e.preventDefault();
          if (currentIndex > 0) {
            const prevItem = items[currentIndex - 1];
            selectItem(prevItem);
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [items, selectedId, selectItem, clearSelection, getItemId]);

  return {
    selectedId,
    selectedItem,
    selectItem,
    selectById,
    clearSelection,
  };
}
