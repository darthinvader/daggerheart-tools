import { useCallback, useEffect, useRef, useState } from 'react';
import { generateId } from '@/lib/utils';

import type { CustomEquipment } from './custom-slot-editor';
import type { EquipmentState } from './equipment-types';

type EditingSection =
  'primary' | 'secondary' | 'armor' | 'wheelchair' | 'custom' | null;

export function useEquipmentEditor(
  equipment: EquipmentState,
  onChange?: (equipment: EquipmentState) => void
) {
  const [editingSection, setEditingSection] = useState<EditingSection>(null);
  const [draftEquipment, setDraftEquipment] =
    useState<EquipmentState>(equipment);
  // Mirror of draft state for commitPatch (event-phase read; effect-assigned
  // per react-hooks/refs).
  const draftRef = useRef(draftEquipment);
  useEffect(() => {
    draftRef.current = draftEquipment;
  });

  const openSection = useCallback(
    (section: EditingSection) => {
      setDraftEquipment(equipment);
      setEditingSection(section);
    },
    [equipment]
  );

  const closeSection = useCallback(() => {
    setEditingSection(null);
  }, []);

  const handleSave = useCallback(() => {
    onChange?.(draftEquipment);
    setEditingSection(null);
  }, [draftEquipment, onChange]);

  const updateDraft = useCallback((updates: Partial<EquipmentState>) => {
    setDraftEquipment(prev => ({ ...prev, ...updates }));
  }, []);

  const commitPatch = useCallback(
    (updates: Partial<EquipmentState>, close = false) => {
      // onChange must stay out of the setState updater — updaters run during
      // render (and twice under StrictMode), so a parent setState there is a
      // cross-component render-phase update.
      const next = { ...draftRef.current, ...updates };
      draftRef.current = next;
      setDraftEquipment(next);
      onChange?.(next);
      if (close) setEditingSection(null);
    },
    [onChange]
  );

  const handleAddCustomSlot = useCallback(() => {
    const newSlot: CustomEquipment = {
      id: generateId(),
      name: '',
      slotName: 'Ring',
      slotIconKey: 'ring',
      description: '',
      features: [],
    };
    setDraftEquipment(prev => ({
      ...prev,
      customSlots: [...(prev.customSlots ?? []), newSlot],
    }));
  }, []);

  return {
    editingSection,
    draftEquipment,
    openSection,
    closeSection,
    handleSave,
    updateDraft,
    commitPatch,
    handleAddCustomSlot,
  };
}

export function getSectionTitle(section: EditingSection): string {
  switch (section) {
    case 'primary':
      return 'Primary Weapon';
    case 'secondary':
      return 'Secondary Weapon';
    case 'armor':
      return 'Armor';
    case 'wheelchair':
      return 'Combat Wheelchair';
    case 'custom':
      return 'Custom Equipment';
    default:
      return 'Equipment';
  }
}

export type { EditingSection };
