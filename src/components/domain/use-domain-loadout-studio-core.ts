import { useCallback, useState } from 'react';

import type { LoadoutBuildModel } from '@/components/loadout-selector/use-loadout-build-model';

export type DomainLoadoutEditTarget = 'active' | 'vault';

export function useDomainLoadoutStudioCore(model: LoadoutBuildModel) {
  const [editTargets, setEditTargets] = useState<Set<DomainLoadoutEditTarget>>(
    new Set()
  );

  const endEditingIfIdle = useCallback(() => {
    if (model.isEditing) model.handleEditToggle();
  }, [model]);

  const openEdit = useCallback(
    (target: DomainLoadoutEditTarget) => {
      if (!model.canPickCards) return;
      setEditTargets(prev => {
        if (prev.size === 0 && !model.isEditing) model.handleEditToggle();
        const next = new Set(prev);
        next.add(target);
        return next;
      });
    },
    [model]
  );

  const closeEdit = useCallback(
    (target: DomainLoadoutEditTarget) => {
      setEditTargets(prev => {
        const next = new Set(prev);
        next.delete(target);
        if (next.size === 0) {
          model.handleCancel();
          endEditingIfIdle();
        }
        return next;
      });
    },
    [endEditingIfIdle, model]
  );

  const saveEdit = useCallback(
    (target: DomainLoadoutEditTarget) => {
      model.handleSave();
      setEditTargets(prev => {
        const next = new Set(prev);
        next.delete(target);
        if (next.size === 0) endEditingIfIdle();
        return next;
      });
    },
    [endEditingIfIdle, model]
  );

  const isEditingActive = model.isEditing && editTargets.has('active');
  const isEditingVault = model.isEditing && editTargets.has('vault');

  return {
    editTargets,
    openEdit,
    closeEdit,
    saveEdit,
    isEditingActive,
    isEditingVault,
  };
}

export type DomainLoadoutStudioCore = ReturnType<
  typeof useDomainLoadoutStudioCore
>;
