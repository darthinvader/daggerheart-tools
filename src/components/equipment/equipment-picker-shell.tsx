import { type ReactNode, useMemo, useState } from 'react';

import { useRestStudioLayout } from '@/components/rest/rest-studio-context';
import { GearBazaarQueryBar } from '@/components/shared/gear-bazaar';
import { cn } from '@/lib/utils';

import {
  buildPickerFilterChips,
  type EquipmentPickerKind,
  filterPickerItems,
  toggleEquipmentPickerFilter,
} from './equipment-picker-filters';

interface EquipmentPickerShellProps {
  kind: EquipmentPickerKind;
  items: unknown[];
  searchPlaceholder: string;
  emptyMessage: string;
  studio?: boolean;
  allowedTiers?: string[];
  children: (filteredItems: unknown[]) => ReactNode;
}

export function EquipmentPickerShell({
  kind,
  items,
  searchPlaceholder,
  emptyMessage,
  studio = false,
  allowedTiers,
  children,
}: EquipmentPickerShellProps) {
  const layout = useRestStudioLayout();
  const [search, setSearch] = useState('');
  const [activeFilters, setActiveFilters] = useState<Set<string>>(() => {
    if (allowedTiers?.length === 1) {
      return new Set([`tier:${allowedTiers[0]}`]);
    }
    return new Set();
  });

  const tierScopedItems = useMemo(() => {
    if (!allowedTiers || allowedTiers.length === 0) return items;
    return items.filter(item => {
      const tier = (item as { tier?: string }).tier;
      return tier && allowedTiers.includes(tier);
    });
  }, [allowedTiers, items]);

  const chips = useMemo(
    () => buildPickerFilterChips(kind, tierScopedItems, activeFilters),
    [kind, tierScopedItems, activeFilters]
  );

  const filteredItems = useMemo(
    () =>
      filterPickerItems(
        kind,
        tierScopedItems as Array<{ name: string }>,
        search,
        activeFilters
      ),
    [kind, tierScopedItems, search, activeFilters]
  );

  const activeChipCount = chips.filter(chip => chip.active).length;

  const clearAll = () => {
    setActiveFilters(new Set());
    setSearch('');
  };

  return (
    <div
      className={cn(
        'equipment-picker gear-bazaar-picker',
        studio && 'equipment-picker-studio',
        studio && `equipment-picker-layout-${layout}`,
        `equipment-picker-${kind}`
      )}
    >
      <GearBazaarQueryBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder={searchPlaceholder}
        chips={chips}
        onToggleChip={chipId =>
          setActiveFilters(prev => toggleEquipmentPickerFilter(prev, chipId))
        }
        onClear={clearAll}
        activeCount={activeChipCount}
        resultCount={filteredItems.length}
      />

      <div
        className="gear-bazaar-catalog equipment-picker-list"
        role="listbox"
        aria-label={searchPlaceholder}
      >
        {filteredItems.length === 0 ? (
          <p className="gear-bazaar-empty equipment-picker-empty">
            {emptyMessage}
          </p>
        ) : (
          children(filteredItems)
        )}
      </div>
    </div>
  );
}
