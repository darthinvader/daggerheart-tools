/**
 * Homebrew Equipment Browser — compact list picker aligned with SRD reference UI.
 */
import { Check, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';

import { CompactListItem } from '@/components/references/browser';
import { FilterChipBar } from '@/components/references/browser/filter-chip-bar';
import { MetaBadge } from '@/components/references/browser/reference-detail-layout';
import { getTierValueHint } from '@/components/references/browser/reference-tooltips';
import { HomebrewSourceTabs } from '@/components/shared/homebrew-source-tabs';
import { Input } from '@/components/ui/input';
import type { HomebrewContent } from '@/lib/schemas/homebrew';
import { cn } from '@/lib/utils';
import { tierColors } from '@/lib/utils/tier-colors';

import {
  buildHomebrewPickerFilterChips,
  type EquipmentPickerKind,
  filterHomebrewPickerItems,
  toggleEquipmentPickerFilter,
} from './equipment-picker-filters';
import { useHomebrewEquipmentData } from './use-homebrew-equipment-data';

type EquipmentTypeFilter = 'weapon' | 'armor' | 'wheelchair' | 'custom';

interface HomebrewEquipmentBrowserProps<T> {
  equipmentType: EquipmentTypeFilter;
  campaignId?: string;
  selectedItem: T | null;
  onSelect: (item: T, contentId: string) => void;
  emptyMessage?: string;
  studio?: boolean;
}

function homebrewSubtitle(content: HomebrewContent) {
  const equipment = content.content as {
    trait?: string;
    range?: string;
    armorType?: string;
    baseScore?: number;
    slotName?: string;
    equipmentType?: string;
  };
  const parts: string[] = [];
  if (equipment.slotName && equipment.equipmentType === 'custom') {
    parts.push(equipment.slotName);
  }
  if (equipment.trait) parts.push(equipment.trait);
  if (equipment.range) parts.push(equipment.range);
  if (equipment.armorType) parts.push(equipment.armorType);
  if (equipment.baseScore != null) parts.push(`Score ${equipment.baseScore}`);
  return parts.join(' · ') || 'Homebrew';
}

const PICKER_KIND: Record<EquipmentTypeFilter, EquipmentPickerKind> = {
  weapon: 'weapon',
  armor: 'armor',
  wheelchair: 'wheelchair',
  custom: 'custom',
};

export function HomebrewEquipmentBrowser<T>({
  equipmentType,
  campaignId,
  selectedItem,
  onSelect,
  emptyMessage = 'No homebrew equipment found.',
  studio = false,
}: HomebrewEquipmentBrowserProps<T>) {
  const {
    source,
    setSource,
    searchQuery,
    setSearchQuery,
    filteredItems,
    isLoading,
    hasCampaign,
  } = useHomebrewEquipmentData({ equipmentType, campaignId });

  const [activeFilters, setActiveFilters] = useState<Set<string>>(
    () => new Set()
  );

  const pickerKind = PICKER_KIND[equipmentType];

  const chips = useMemo(
    () =>
      buildHomebrewPickerFilterChips(pickerKind, filteredItems, activeFilters),
    [pickerKind, filteredItems, activeFilters]
  );

  const chipFilteredItems = useMemo(
    () =>
      filterHomebrewPickerItems(
        pickerKind,
        filteredItems,
        activeFilters
      ) as HomebrewContent[],
    [pickerKind, filteredItems, activeFilters]
  );

  const activeChipCount = chips.filter(chip => chip.active).length;

  const handleSelect = (content: HomebrewContent) => {
    const extracted = content.content as unknown as T;
    onSelect(extracted, content.id);
  };

  const isItemSelected = (content: HomebrewContent) => {
    if (!selectedItem) return false;
    const contentData = content.content as { name?: string };
    const selectedData = selectedItem as { name?: string };
    return contentData?.name === selectedData?.name;
  };

  const selectedName = (selectedItem as { name?: string } | null)?.name ?? null;

  return (
    <div
      className={cn(
        'equipment-picker equipment-picker-homebrew',
        studio && 'equipment-picker-studio'
      )}
    >
      <HomebrewSourceTabs
        activeSource={source}
        onSourceChange={setSource}
        hasCampaign={hasCampaign}
        compact={studio}
      />

      {selectedName && studio ? (
        <div className="equipment-picker-selection">
          <span className="equipment-picker-selection-label">Equipped</span>
          <span className="equipment-picker-selection-name">
            {selectedName}
          </span>
          <button
            type="button"
            className="equipment-picker-selection-clear"
            onClick={() => onSelect(null as T, '')}
          >
            Clear
          </button>
        </div>
      ) : null}

      <div className="equipment-picker-toolbar">
        <div className="equipment-picker-search">
          <Search className="equipment-picker-search-icon" aria-hidden />
          <Input
            type="text"
            placeholder="Search homebrew…"
            value={searchQuery}
            onChange={event => setSearchQuery(event.target.value)}
            className="equipment-picker-search-input"
          />
          {searchQuery ? (
            <button
              type="button"
              className="equipment-picker-search-clear"
              aria-label="Clear search"
              onClick={() => setSearchQuery('')}
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>
        <span className="equipment-picker-count">
          {chipFilteredItems.length}
        </span>
      </div>

      {chips.length > 0 ? (
        <FilterChipBar
          chips={chips}
          onToggle={chipId =>
            setActiveFilters(prev => toggleEquipmentPickerFilter(prev, chipId))
          }
          onClear={() => {
            setActiveFilters(new Set());
            setSearchQuery('');
          }}
          activeCount={activeChipCount}
          hasSearch={searchQuery.trim().length > 0}
        />
      ) : null}

      <div className="equipment-picker-list" role="listbox">
        {isLoading ? (
          <div className="equipment-picker-skeleton">
            {Array.from({ length: studio ? 3 : 5 }).map((_, i) => (
              <div key={i} className="equipment-picker-skeleton-row" />
            ))}
          </div>
        ) : chipFilteredItems.length === 0 ? (
          <p className="equipment-picker-empty">{emptyMessage}</p>
        ) : (
          chipFilteredItems.map(content => {
            const equipment = content.content as {
              name: string;
              tier?: string;
            };
            const selected = isItemSelected(content);
            return (
              <CompactListItem
                key={content.id}
                id={content.id}
                isSelected={selected}
                onClick={() => handleSelect(content)}
                colorStripe="bg-violet-500"
                title={equipment.name}
                subtitle={homebrewSubtitle(content)}
                badges={
                  equipment.tier ? (
                    <MetaBadge
                      compact
                      hint={getTierValueHint(equipment.tier)}
                      className={tierColors[equipment.tier]}
                      variant="outline"
                    >
                      T{equipment.tier}
                    </MetaBadge>
                  ) : null
                }
                rightContent={
                  selected ? (
                    <span className="equipment-picker-row-check" aria-hidden>
                      <Check className="size-3" />
                    </span>
                  ) : null
                }
              />
            );
          })
        )}
      </div>
    </div>
  );
}
