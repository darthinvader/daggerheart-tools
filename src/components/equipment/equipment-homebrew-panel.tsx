import { Plus } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import type { HomebrewContent } from '@/lib/schemas/homebrew';

import {
  EquipmentHomebrewCreator,
  type HomebrewCreatorKind,
} from './equipment-homebrew-creator';
import { HomebrewEquipmentBrowser } from './homebrew-equipment-browser';

type HomebrewBrowseType = 'weapon' | 'armor' | 'wheelchair' | 'custom';

const BROWSE_TYPE: Record<HomebrewCreatorKind, HomebrewBrowseType> = {
  'weapon-primary': 'weapon',
  'weapon-secondary': 'weapon',
  armor: 'armor',
  wheelchair: 'wheelchair',
  'custom-gear': 'custom',
};

interface EquipmentHomebrewPanelProps<T> {
  kind: HomebrewCreatorKind;
  campaignId?: string;
  selectedItem: T | null;
  onSelect: (item: T, contentId: string) => void;
  onCreated: (content: HomebrewContent) => void;
  emptyMessage?: string;
  studio?: boolean;
}

export function EquipmentHomebrewPanel<T>({
  kind,
  campaignId,
  selectedItem,
  onSelect,
  onCreated,
  emptyMessage,
  studio = true,
}: EquipmentHomebrewPanelProps<T>) {
  const [view, setView] = useState<'browse' | 'create'>('browse');
  const browseType = BROWSE_TYPE[kind];

  if (view === 'create') {
    return (
      <EquipmentHomebrewCreator
        kind={kind}
        campaignId={campaignId}
        onCreated={content => {
          onCreated(content);
          setView('browse');
        }}
        onCancel={() => setView('browse')}
      />
    );
  }

  return (
    <div className="equipment-homebrew-panel">
      <div className="equipment-homebrew-panel-toolbar">
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="equipment-homebrew-panel-new h-7 gap-1 text-xs"
          onClick={() => setView('create')}
        >
          <Plus className="size-3" aria-hidden />
          New homebrew
        </Button>
      </div>
      <HomebrewEquipmentBrowser<T>
        equipmentType={browseType}
        campaignId={campaignId}
        selectedItem={selectedItem}
        onSelect={onSelect}
        emptyMessage={emptyMessage}
        studio={studio}
      />
    </div>
  );
}
