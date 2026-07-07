import { useCallback } from 'react';

export type EntityCardKind =
  | 'npc'
  | 'location'
  | 'quest'
  | 'organization'
  | 'session'
  | 'story-thread';

export function entityCardDomId(kind: EntityCardKind, id: string): string {
  return `${kind}-${id}`;
}

export function scrollToEntityCard(kind: EntityCardKind, id: string): void {
  requestAnimationFrame(() => {
    document
      .getElementById(entityCardDomId(kind, id))
      ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
}

/** After a successful add: clear filters, expand the card, scroll it into view. */
export function useEntityAddFocus(kind: EntityCardKind) {
  return useCallback(
    (
      id: string,
      options: {
        expand: (id: string) => void;
        clearFilters?: () => void;
      }
    ) => {
      options.clearFilters?.();
      options.expand(id);
      scrollToEntityCard(kind, id);
    },
    [kind]
  );
}
