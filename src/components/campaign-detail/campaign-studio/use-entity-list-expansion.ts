import { useCallback, useMemo, useState } from 'react';

export function useEntityListExpansion(itemIds: string[]) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

  const idKey = useMemo(() => itemIds.join('\0'), [itemIds]);

  const isExpanded = useCallback(
    (id: string) => expandedIds.has(id),
    [expandedIds]
  );

  const toggle = useCallback((id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const expandAll = useCallback(() => {
    setExpandedIds(new Set(itemIds));
  }, [itemIds]);

  const collapseAll = useCallback(() => {
    setExpandedIds(new Set());
  }, []);

  const expandOnly = useCallback((id: string) => {
    setExpandedIds(new Set([id]));
  }, []);

  const expandIncluding = useCallback((id: string) => {
    setExpandedIds(prev => new Set(prev).add(id));
  }, []);

  const expandedCount = expandedIds.size;

  return {
    idKey,
    expandedIds,
    setExpandedIds,
    isExpanded,
    toggle,
    expandAll,
    collapseAll,
    expandOnly,
    expandIncluding,
    expandedCount,
  };
}
