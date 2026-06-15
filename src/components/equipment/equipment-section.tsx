import type { ComponentType } from 'react';

import { useRestStudioLayout } from '@/components/rest/rest-studio-context';
import type { Gold } from '@/lib/schemas/character-state';

import type { EquipmentPickerKind } from './equipment-picker-filters';
import { EquipmentPickerItemRow } from './equipment-picker-item-row';
import { EquipmentPickerShell } from './equipment-picker-shell';

type IconComponent = ComponentType<{ className?: string }>;

interface EquipmentSectionProps<T extends { name: string; tier: string }> {
  title: string;
  icon: IconComponent;
  items: T[];
  selectedItem: T | null;
  onSelect: (item: T | null) => void;
  emptyMessage?: string;
  allowedTiers?: string[];
  studio?: boolean;
  pickerKind: EquipmentPickerKind;
  stripeClass?: string;
  goldDisplay?: Pick<Gold, 'displayDenomination' | 'showCoins'>;
}

export function EquipmentSection<T extends { name: string; tier: string }>({
  title,
  icon: _Icon,
  items,
  selectedItem,
  onSelect,
  emptyMessage = 'No items available',
  allowedTiers,
  studio = false,
  pickerKind,
  stripeClass,
  goldDisplay,
}: EquipmentSectionProps<T>) {
  void _Icon;
  const layout = useRestStudioLayout();
  const compactRows = studio && (layout === 'sliver' || layout === 'compact');

  return (
    <EquipmentPickerShell
      kind={pickerKind}
      items={items}
      searchPlaceholder={`Search ${title.toLowerCase()}…`}
      emptyMessage={
        emptyMessage === 'No items available'
          ? 'No gear matches — try another filter or search'
          : emptyMessage
      }
      studio={studio}
      allowedTiers={allowedTiers}
    >
      {filteredItems =>
        (filteredItems as T[]).map(item => (
          <EquipmentPickerItemRow
            key={item.name}
            item={item}
            kind={pickerKind}
            stripeClass={stripeClass}
            isSelected={item.name === selectedItem?.name}
            dense={compactRows}
            goldDisplay={goldDisplay}
            onSelect={() =>
              onSelect(item.name === selectedItem?.name ? null : item)
            }
          />
        ))
      }
    </EquipmentPickerShell>
  );
}
