/**
 * Generic hook for managing array entity CRUD handlers.
 * Eliminates duplicated add/remove/toggle patterns across entity card components.
 */
import { useCallback, useMemo } from 'react';

/** Configuration for identifying and creating items */
interface ArrayEntityConfig<T, TField extends string> {
  /** Field name that holds the array (e.g., 'npcs', 'locations') */
  field: TField;
  /** Factory to create a new item from user input */
  createItem: (value: string) => T;
  /** Function to match an item (used for remove/toggle) */
  matchItem: (item: T, value: string) => boolean;
}

interface ArrayEntityHandlers {
  add: (value: string) => void;
  remove: (value: string) => void;
  /** Toggle between user input and field value (for dual-mode entities) */
  toggle: (target: { userInput: string; fieldValue: string }) => void;
  update: (
    index: number,
    key: string,
    value: string | boolean | number
  ) => void;
}

/**
 * Generic handlers for managing an array of entities attached to a parent object.
 * Example usage: NPCs in campaigns, objectives in quests, etc.
 */
export function useArrayEntityHandlers<
  T,
  TParent extends Record<string, unknown>,
  TField extends string,
>({
  field,
  createItem,
  matchItem,
  parent,
  setParent,
}: ArrayEntityConfig<T, TField> & {
  parent: TParent;
  setParent: (value: TParent) => void;
}): ArrayEntityHandlers {
  const items = useMemo(() => (parent[field] as T[]) ?? [], [parent, field]);

  const add = useCallback(
    (value: string) => {
      if (!value.trim()) return;
      const exists = items.some(item => matchItem(item, value));
      if (exists) return;
      const newItem = createItem(value.trim());
      setParent({ ...parent, [field]: [...items, newItem] });
    },
    [items, parent, setParent, field, createItem, matchItem]
  );

  const remove = useCallback(
    (value: string) => {
      setParent({
        ...parent,
        [field]: items.filter(item => !matchItem(item, value)),
      });
    },
    [parent, setParent, field, items, matchItem]
  );

  const toggle = useCallback(
    (target: { userInput: string; fieldValue: string }) => {
      const normalized = target.userInput.trim();
      if (!normalized) {
        // User cleared input: fall back to field value
        remove(target.fieldValue);
        return;
      }
      if (normalized !== target.fieldValue) {
        remove(target.fieldValue);
        add(normalized);
      }
    },
    [remove, add]
  );

  const update = useCallback(
    (index: number, key: string, value: string | boolean | number) => {
      const updated = items.map((item, i) =>
        i === index ? { ...item, [key]: value } : item
      );
      setParent({ ...parent, [field]: updated });
    },
    [items, parent, setParent, field]
  );

  return { add, remove, toggle, update };
}
