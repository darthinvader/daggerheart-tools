import { useRestStudioLayout } from '@/components/rest/rest-studio-context';
import type { Gold } from '@/lib/schemas/character-state';

import type { EquipmentPickerKind } from './equipment-picker-filters';
import { EquipmentPickerItemRow } from './equipment-picker-item-row';
import { EquipmentPickerShell } from './equipment-picker-shell';

interface EquipmentSectionProps<T extends { name: string; tier: string }> {
  title: string;
  items: T[];
  selectedItem: T | null;
  onSelect: (item: T | null) => void;
  emptyMessage?: string;
  allowedTiers?: string[];
  studio?: boolean;
  pickerKind: EquipmentPickerKind;
  goldDisplay?: Pick<Gold, 'displayDenomination' | 'showCoins'>;
}

export function EquipmentSection<T extends { name: string; tier: string }>({
  title,
  items,
  selectedItem,
  onSelect,
  emptyMessage = 'No items available',
  allowedTiers,
  studio = false,
  pickerKind,
  goldDisplay,
}: EquipmentSectionProps<T>) {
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
