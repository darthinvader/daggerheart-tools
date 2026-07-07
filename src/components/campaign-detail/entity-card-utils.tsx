/**
 * Entity Card Utilities — shared hooks/components for campaign entity cards
 * (NPC, Quest, Location, Organization, Session).
 */
import { useCallback, useState } from 'react';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useAutoSave } from '@/hooks/use-auto-save';
import { generateId } from '@/lib/utils';

import { ENTITY_SYSTEM_KEYS, getEntityUpdates } from './entity-diff-utils';

interface UseEntityCardStateOptions<T> {
  entity: T;
  /** Fills in defaults */
  normalizer: (entity: T) => T;
  onUpdate: (updates: Partial<T>) => Promise<void>;
  onSaveStart?: () => void;
  onPendingChange?: () => void;
}

interface EntityCardState<T> {
  localEntity: T;
  setLocalEntity: React.Dispatch<React.SetStateAction<T>>;
  scheduleAutoSave: (data: T) => void;
  flush: () => void;
  handleTextChange: <K extends keyof T>(field: K, value: T[K]) => void;
  handleBlur: () => void;
}

/** Entity card state: ID tracking, local/base sync, auto-save integration. */
export function useEntityCardState<T extends { id: string }>({
  entity,
  normalizer,
  onUpdate,
  onSaveStart,
  onPendingChange,
}: UseEntityCardStateOptions<T>): EntityCardState<T> {
  const [trackedId, setTrackedId] = useState(entity.id);
  const [localEntity, setLocalEntity] = useState(() => normalizer(entity));
  const [baseEntity, setBaseEntity] = useState(() => normalizer(entity));

  if (trackedId !== entity.id) {
    setTrackedId(entity.id);
    setLocalEntity(normalizer(entity));
    setBaseEntity(normalizer(entity));
  }

  const getUpdates = useCallback(
    (current: T) =>
      getEntityUpdates(
        current,
        baseEntity,
        ENTITY_SYSTEM_KEYS as unknown as ReadonlyArray<keyof T>
      ),
    [baseEntity]
  );

  const { scheduleAutoSave, flush } = useAutoSave({
    onSave: async (data: T) => {
      const updates = getUpdates(data);
      if (Object.keys(updates).length === 0) return;
      setBaseEntity(prev => ({ ...prev, ...updates }));
      await onUpdate(updates);
    },
    onSaveStart,
    onPendingChange,
  });

  const handleTextChange = useCallback(
    <K extends keyof T>(field: K, value: T[K]) => {
      setLocalEntity(current => {
        const updated = { ...current, [field]: value };
        scheduleAutoSave(updated);
        return updated;
      });
    },
    [scheduleAutoSave]
  );

  const handleBlur = useCallback(() => {
    flush();
  }, [flush]);

  return {
    localEntity,
    setLocalEntity,
    scheduleAutoSave,
    flush,
    handleTextChange,
    handleBlur,
  };
}

interface UseEntityIdListHandlersOptions<T> {
  localEntity?: T;
  setLocalEntity: React.Dispatch<React.SetStateAction<T>>;
  scheduleAutoSave: (data: T) => void;
}

/** Memoized add/remove/toggle handlers for an ID-list field on an entity. */
export function useEntityIdListHandlers<T>(
  field: keyof T,
  { setLocalEntity, scheduleAutoSave }: UseEntityIdListHandlersOptions<T>
) {
  const handleAdd = useCallback(
    (id: string) => {
      setLocalEntity(current => {
        const currentIds = (current[field] as string[] | undefined) ?? [];
        if (currentIds.includes(id)) return current;
        const updated = { ...current, [field]: [...currentIds, id] };
        scheduleAutoSave(updated);
        return updated;
      });
    },
    [field, setLocalEntity, scheduleAutoSave]
  );

  const handleRemove = useCallback(
    (id: string) => {
      setLocalEntity(current => {
        const currentIds = (current[field] as string[] | undefined) ?? [];
        const updated = {
          ...current,
          [field]: currentIds.filter(existingId => existingId !== id),
        };
        scheduleAutoSave(updated);
        return updated;
      });
    },
    [field, setLocalEntity, scheduleAutoSave]
  );

  const handleToggle = useCallback(
    (id: string) => {
      setLocalEntity(current => {
        const currentIds = (current[field] as string[] | undefined) ?? [];
        const newIds = currentIds.includes(id)
          ? currentIds.filter(existingId => existingId !== id)
          : [...currentIds, id];
        const updated = { ...current, [field]: newIds };
        scheduleAutoSave(updated);
        return updated;
      });
    },
    [field, setLocalEntity, scheduleAutoSave]
  );

  return { handleAdd, handleRemove, handleToggle };
}

interface UseStringArrayHandlersOptions<T> {
  localEntity: T;
  setLocalEntity: React.Dispatch<React.SetStateAction<T>>;
  scheduleAutoSave: (data: T) => void;
}

/** Add/remove handlers for a string-array field (rewards, tags, highlights). */
export function useStringArrayHandlers<T>(
  field: keyof T,
  {
    localEntity,
    setLocalEntity,
    scheduleAutoSave,
  }: UseStringArrayHandlersOptions<T>
) {
  const handleAdd = useCallback(
    (value: string) => {
      const trimmed = value.trim();
      if (!trimmed) return;
      setLocalEntity(current => {
        const currentArr = (current[field] as string[] | undefined) ?? [];
        const updated = { ...current, [field]: [...currentArr, trimmed] };
        scheduleAutoSave(updated);
        return updated;
      });
    },
    [field, setLocalEntity, scheduleAutoSave]
  );

  const handleRemove = useCallback(
    (value: string) => {
      setLocalEntity(current => {
        const currentArr = (current[field] as string[] | undefined) ?? [];
        const updated = {
          ...current,
          [field]: currentArr.filter(item => item !== value),
        };
        scheduleAutoSave(updated);
        return updated;
      });
    },
    [field, setLocalEntity, scheduleAutoSave]
  );

  return {
    handleAdd,
    handleRemove,
    currentArray:
      ((localEntity as Record<string, unknown>)[field as string] as
        | string[]
        | undefined) ?? [],
  };
}

interface UseSelectChangeHandlerOptions<T> {
  setLocalEntity: React.Dispatch<React.SetStateAction<T>>;
  scheduleAutoSave: (data: T) => void;
}

/** Memoized select-change handler for one field (consolidates similar handlers). */
export function useSelectChangeHandler<T, K extends keyof T>(
  field: K,
  { setLocalEntity, scheduleAutoSave }: UseSelectChangeHandlerOptions<T>
) {
  return useCallback(
    (value: T[K]) => {
      setLocalEntity(current => {
        const updated = { ...current, [field]: value };
        scheduleAutoSave(updated);
        return updated;
      });
    },
    [field, setLocalEntity, scheduleAutoSave]
  );
}

interface QuestObjective {
  id: string;
  text: string;
  completed: boolean;
}

interface UseObjectivesHandlersOptions<T> {
  setLocalEntity: React.Dispatch<React.SetStateAction<T>>;
  scheduleAutoSave: (data: T) => void;
  objectivesField: keyof T;
}

export interface ObjectivesHandlers {
  addObjective: (text: string) => void;
  toggleObjective: (id: string) => void;
  removeObjective: (id: string) => void;
}

/** Quest objectives (add/toggle/remove) over `{ id, text, completed }[]`. */
export function useObjectivesHandlers<T>({
  setLocalEntity,
  scheduleAutoSave,
  objectivesField,
}: UseObjectivesHandlersOptions<T>): ObjectivesHandlers {
  const addObjective = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      setLocalEntity(current => {
        const currentObjectives =
          (current[objectivesField] as QuestObjective[] | undefined) ?? [];
        const newObj: QuestObjective = {
          id: generateId(),
          text: trimmed,
          completed: false,
        };
        const updated = {
          ...current,
          [objectivesField]: [...currentObjectives, newObj],
        };
        scheduleAutoSave(updated);
        return updated;
      });
    },
    [objectivesField, setLocalEntity, scheduleAutoSave]
  );

  const toggleObjective = useCallback(
    (id: string) => {
      setLocalEntity(current => {
        const currentObjectives =
          (current[objectivesField] as QuestObjective[] | undefined) ?? [];
        const updated = {
          ...current,
          [objectivesField]: currentObjectives.map(obj =>
            obj.id === id ? { ...obj, completed: !obj.completed } : obj
          ),
        };
        scheduleAutoSave(updated);
        return updated;
      });
    },
    [objectivesField, setLocalEntity, scheduleAutoSave]
  );

  const removeObjective = useCallback(
    (id: string) => {
      setLocalEntity(current => {
        const currentObjectives =
          (current[objectivesField] as QuestObjective[] | undefined) ?? [];
        const updated = {
          ...current,
          [objectivesField]: currentObjectives.filter(obj => obj.id !== id),
        };
        scheduleAutoSave(updated);
        return updated;
      });
    },
    [objectivesField, setLocalEntity, scheduleAutoSave]
  );

  return { addObjective, toggleObjective, removeObjective };
}

type ModalStateMap<K extends string> = Record<K, boolean>;

interface UseModalStateResult<K extends string> {
  modals: ModalStateMap<K>;
  openModal: (key: K) => void;
  closeModal: (key: K) => void;
  setModalOpen: (key: K, open: boolean) => void;
}

/** Multiple modal open/close states in one object (replaces N useState calls). */
export function useModalState<K extends string>(
  keys: readonly K[]
): UseModalStateResult<K> {
  const [modals, setModals] = useState<ModalStateMap<K>>(() =>
    keys.reduce(
      (acc, key) => ({ ...acc, [key]: false }),
      {} as ModalStateMap<K>
    )
  );

  const openModal = useCallback((key: K) => {
    setModals(prev => ({ ...prev, [key]: true }));
  }, []);

  const closeModal = useCallback((key: K) => {
    setModals(prev => ({ ...prev, [key]: false }));
  }, []);

  const setModalOpen = useCallback((key: K, open: boolean) => {
    setModals(prev => ({ ...prev, [key]: open }));
  }, []);

  return { modals, openModal, closeModal, setModalOpen };
}

export interface NPCPickerResult {
  npcId: string;
  npcName: string;
  role?: string;
  actionsTaken?: string;
  notes?: string;
  locationIds?: string[];
}

interface BaseNPCInvolvement {
  id: string;
  npcId: string;
}

interface UseNPCInvolvementHandlersOptions<
  TEntity,
  TInvolvement extends BaseNPCInvolvement,
> {
  setLocalEntity: React.Dispatch<React.SetStateAction<TEntity>>;
  scheduleAutoSave: (data: TEntity) => void;
  involvementField: keyof TEntity;
  createInvolvement: (result: NPCPickerResult) => TInvolvement;
}

export function useNPCInvolvementHandlers<
  TEntity,
  TInvolvement extends BaseNPCInvolvement,
>({
  setLocalEntity,
  scheduleAutoSave,
  involvementField,
  createInvolvement,
}: UseNPCInvolvementHandlersOptions<TEntity, TInvolvement>) {
  const handleAddNPC = useCallback(
    (result: NPCPickerResult) => {
      setLocalEntity(current => {
        const currentInvolvements =
          (current[involvementField] as TInvolvement[] | undefined) ?? [];
        if (currentInvolvements.some(inv => inv.npcId === result.npcId)) {
          return current;
        }
        const newInvolvement = createInvolvement(result);
        const updated = {
          ...current,
          [involvementField]: [...currentInvolvements, newInvolvement],
        };
        scheduleAutoSave(updated);
        return updated;
      });
    },
    [involvementField, setLocalEntity, scheduleAutoSave, createInvolvement]
  );

  /** Remove by npcId field */
  const handleRemoveNPC = useCallback(
    (npcId: string) => {
      setLocalEntity(current => {
        const currentInvolvements =
          (current[involvementField] as TInvolvement[] | undefined) ?? [];
        const updated = {
          ...current,
          [involvementField]: currentInvolvements.filter(
            inv => inv.npcId !== npcId
          ),
        };
        scheduleAutoSave(updated);
        return updated;
      });
    },
    [involvementField, setLocalEntity, scheduleAutoSave]
  );

  /** Remove by id field (the involvement record id) */
  const handleRemoveNPCById = useCallback(
    (involvementId: string) => {
      setLocalEntity(current => {
        const currentInvolvements =
          (current[involvementField] as TInvolvement[] | undefined) ?? [];
        const updated = {
          ...current,
          [involvementField]: currentInvolvements.filter(
            inv => inv.id !== involvementId
          ),
        };
        scheduleAutoSave(updated);
        return updated;
      });
    },
    [involvementField, setLocalEntity, scheduleAutoSave]
  );

  const handleUpdateNPCInvolvement = useCallback(
    (involvement: TInvolvement) => {
      setLocalEntity(current => {
        const currentInvolvements =
          (current[involvementField] as TInvolvement[] | undefined) ?? [];
        const updated = {
          ...current,
          [involvementField]: currentInvolvements.map(inv =>
            inv.id === involvement.id ? involvement : inv
          ),
        };
        scheduleAutoSave(updated);
        return updated;
      });
    },
    [involvementField, setLocalEntity, scheduleAutoSave]
  );

  return {
    handleAddNPC,
    handleRemoveNPC,
    handleRemoveNPCById,
    handleUpdateNPCInvolvement,
  };
}

/** Adds an item (or extracts ID from a picker result) and closes the modal. */
export function usePickerHandlerWithModal<T>(
  addHandler: (id: string) => void,
  closeModal: (key: T) => void,
  modalKey: T
) {
  return useCallback(
    (idOrResult: string | NPCPickerResult) => {
      const id = typeof idOrResult === 'string' ? idOrResult : idOrResult.npcId;
      addHandler(id);
      closeModal(modalKey);
    },
    [addHandler, closeModal, modalKey]
  );
}

interface DeleteConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entityType: string;
  entityName: string;
  onDelete: () => void;
}

export function DeleteConfirmDialog({
  open,
  onOpenChange,
  entityType,
  entityName,
  onDelete,
}: DeleteConfirmDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {entityType}</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete "{entityName}"? This action cannot
            be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={onDelete}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
