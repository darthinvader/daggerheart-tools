import { useState } from 'react';
import { toast } from 'sonner';
import type { EquipmentFormData } from '@/components/homebrew';
import { EquipmentForm } from '@/components/homebrew';
import { Button } from '@/components/ui/button';
import { useCreateHomebrewContent } from '@/features/homebrew';
import type {
  HomebrewContent,
  HomebrewEquipment,
} from '@/lib/schemas/homebrew';
import {
  createDefaultArmorContent,
  createDefaultCustomEquipmentContent,
  createDefaultWeaponContent,
  createDefaultWheelchairContent,
} from '@/lib/schemas/homebrew';

export type HomebrewCreatorKind =
  | 'weapon-primary'
  | 'weapon-secondary'
  | 'armor'
  | 'wheelchair'
  | 'custom-gear';

interface EquipmentHomebrewCreatorProps {
  kind: HomebrewCreatorKind;
  campaignId?: string;
  onCreated: (content: HomebrewContent) => void;
  onCancel: () => void;
}

function defaultFormData(kind: HomebrewCreatorKind): EquipmentFormData {
  switch (kind) {
    case 'weapon-primary': {
      const data = createDefaultWeaponContent();
      return { ...data, type: 'Primary' };
    }
    case 'weapon-secondary': {
      const data = createDefaultWeaponContent();
      return { ...data, type: 'Secondary' };
    }
    case 'armor':
      return createDefaultArmorContent();
    case 'wheelchair':
      return createDefaultWheelchairContent();
    case 'custom-gear':
      return createDefaultCustomEquipmentContent();
  }
}

function lockedType(
  kind: HomebrewCreatorKind
): 'weapon' | 'armor' | 'wheelchair' | 'custom' {
  switch (kind) {
    case 'weapon-primary':
    case 'weapon-secondary':
      return 'weapon';
    case 'armor':
      return 'armor';
    case 'wheelchair':
      return 'wheelchair';
    case 'custom-gear':
      return 'custom';
  }
}

export function EquipmentHomebrewCreator({
  kind,
  campaignId,
  onCreated,
  onCancel,
}: EquipmentHomebrewCreatorProps) {
  const createMutation = useCreateHomebrewContent();
  const [draft, setDraft] = useState<EquipmentFormData>(() =>
    defaultFormData(kind)
  );

  const handleSave = async () => {
    const name = draft.name?.trim();
    if (!name) {
      toast.error('Give your homebrew a name first');
      return;
    }

    try {
      const created = await createMutation.mutateAsync({
        contentType: 'equipment',
        name,
        description:
          draft.equipmentType === 'custom'
            ? draft.description
            : (draft.description ?? ''),
        visibility: 'private',
        campaignLinks: campaignId ? [campaignId] : [],
        content: draft as HomebrewEquipment['content'],
      });
      toast.success('Homebrew saved');
      onCreated(created);
    } catch {
      toast.error('Could not save homebrew');
    }
  };

  return (
    <div className="equipment-homebrew-creator">
      <p className="equipment-homebrew-creator-hint">
        Create homebrew gear — it saves to your library and equips on save.
      </p>
      <div className="equipment-homebrew-creator-form">
        <EquipmentForm
          initialData={defaultFormData(kind)}
          onChange={setDraft}
          showActions={false}
          lockedType={lockedType(kind)}
          compact
          studio
        />
      </div>
      <div className="equipment-homebrew-creator-footer">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-xs"
          onClick={onCancel}
        >
          Back
        </Button>
        <Button
          type="button"
          size="sm"
          className="h-7 px-3 text-xs"
          disabled={createMutation.isPending}
          onClick={() => void handleSave()}
        >
          {createMutation.isPending ? 'Saving…' : 'Save & equip'}
        </Button>
      </div>
    </div>
  );
}
