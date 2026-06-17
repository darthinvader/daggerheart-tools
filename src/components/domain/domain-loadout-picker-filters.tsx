import { Minus, Plus } from 'lucide-react';
import { useMemo } from 'react';

import { setDomainSelection } from '@/components/domain/domain-loadout-picker-utils';
import {
  CARD_LEVELS,
  type CardFiltersState,
} from '@/components/loadout-selector/card-filters-utils';
import { DomainFilter } from '@/components/loadout-selector/domain-filter';
import { ALL_DOMAIN_NAMES } from '@/components/loadout-selector/loadout-utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import { Switch } from '@/components/ui/switch';
import type { DomainCard } from '@/lib/schemas/domains';
import { cn } from '@/lib/utils';

export function filterDomainCatalogCards(
  cards: DomainCard[],
  filters: CardFiltersState
): DomainCard[] {
  return cards.filter(
    card =>
      filters.types.includes(card.type) && filters.levels.includes(card.level)
  );
}

export function DomainLoadoutMaxStepper({
  activeCount,
  maxActiveCards,
  onChangeMaxActiveCards,
  className,
}: {
  activeCount: number;
  maxActiveCards: number;
  onChangeMaxActiveCards?: (delta: number) => void;
  className?: string;
}) {
  const canEdit = Boolean(onChangeMaxActiveCards);

  return (
    <div
      className={cn('domain-loadout-slots-bar', className)}
      data-heritage-interactive={canEdit ? true : undefined}
      onClick={canEdit ? event => event.stopPropagation() : undefined}
      onKeyDown={canEdit ? event => event.stopPropagation() : undefined}
    >
      <span className="domain-loadout-slots-label">Active slots</span>
      <div className="domain-loadout-slots-controls">
        {canEdit ? (
          <SmartTooltip content="Decrease max active cards">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="domain-loadout-slots-btn size-6 shrink-0"
              aria-label="Decrease max active cards"
              disabled={maxActiveCards <= activeCount || maxActiveCards <= 1}
              onClick={() => onChangeMaxActiveCards!(-1)}
            >
              <Minus className="size-3" />
            </Button>
          </SmartTooltip>
        ) : null}
        <span
          className="domain-loadout-slots-count"
          aria-label={`${activeCount} of ${maxActiveCards} active cards`}
        >
          {activeCount}/{maxActiveCards}
        </span>
        {canEdit ? (
          <SmartTooltip content="Increase max active cards">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="domain-loadout-slots-btn size-6 shrink-0"
              aria-label="Increase max active cards"
              onClick={() => onChangeMaxActiveCards!(1)}
            >
              <Plus className="size-3" />
            </Button>
          </SmartTooltip>
        ) : null}
      </div>
    </div>
  );
}

export function DomainLoadoutVaultMeta({
  count,
  max,
  className,
}: {
  count: number;
  max?: number | null;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'domain-loadout-slots-bar domain-loadout-vault-meta',
        className
      )}
    >
      <span className="domain-loadout-slots-label">Vault</span>
      <span
        className="domain-loadout-slots-count"
        aria-label={
          max != null
            ? `${count} of ${max} vault cards`
            : `${count} vault cards`
        }
      >
        {max != null ? `${count}/${max}` : count}
      </span>
    </div>
  );
}

function LevelFilterRow({
  filters,
  maxCardLevel,
  onChange,
}: {
  filters: CardFiltersState;
  maxCardLevel: number;
  onChange: (filters: CardFiltersState) => void;
}) {
  const effectiveMax = filters.showHigherLevelCards ? 10 : maxCardLevel;
  const availableLevels = CARD_LEVELS.filter(level => level <= effectiveMax);

  const toggleLevel = (level: number) => {
    const nextLevels = filters.levels.includes(level)
      ? filters.levels.filter(value => value !== level)
      : [...filters.levels, level].sort((a: number, b: number) => a - b);
    onChange({ ...filters, levels: nextLevels });
  };

  return (
    <div className="domain-loadout-filter-row">
      <div className="domain-loadout-filter-row-head">
        <span className="domain-loadout-filter-row-label">Level</span>
        <span className="domain-loadout-filter-row-actions">
          <button
            type="button"
            onClick={() =>
              onChange({ ...filters, levels: [...availableLevels] })
            }
          >
            All
          </button>
          <span aria-hidden>·</span>
          <button
            type="button"
            onClick={() => onChange({ ...filters, levels: [] })}
          >
            Clear
          </button>
        </span>
      </div>
      <div className="domain-loadout-filter-row-chips domain-loadout-level-row">
        {availableLevels.map(level => {
          const selected = filters.levels.includes(level);
          return (
            <Badge
              key={level}
              variant={selected ? 'default' : 'outline'}
              className="domain-loadout-level-chip cursor-pointer tabular-nums"
              role="button"
              tabIndex={0}
              onClick={() => toggleLevel(level)}
              onKeyDown={event => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  toggleLevel(level);
                }
              }}
            >
              L{level}
            </Badge>
          );
        })}
        {maxCardLevel < 10 ? (
          <label className="domain-loadout-higher-level-chip">
            <Switch
              id="domain-higher-level-toggle"
              className="scale-75"
              checked={filters.showHigherLevelCards}
              onCheckedChange={checked =>
                onChange({
                  ...filters,
                  showHigherLevelCards: checked,
                  levels: CARD_LEVELS.filter(value =>
                    checked ? value <= 10 : value <= maxCardLevel
                  ),
                })
              }
            />
            <Label
              htmlFor="domain-higher-level-toggle"
              className="domain-loadout-higher-level-label cursor-pointer"
            >
              Above L{maxCardLevel}
            </Label>
          </label>
        ) : null}
      </div>
    </div>
  );
}

export function DomainLoadoutPickerFilters({
  classDomains,
  selectedDomains,
  onToggleDomain,
  cardFilters,
  onCardFiltersChange,
  maxCardLevel,
  showMaxStepper,
  activeCount,
  maxActiveCards,
  onChangeMaxActiveCards,
}: {
  classDomains: string[];
  selectedDomains: string[];
  onToggleDomain: (domain: string) => void;
  cardFilters: CardFiltersState;
  onCardFiltersChange: (filters: CardFiltersState) => void;
  maxCardLevel: number;
  showMaxStepper?: boolean;
  activeCount?: number;
  maxActiveCards?: number;
  onChangeMaxActiveCards?: (delta: number) => void;
}) {
  const extraDomains = useMemo(
    () => ALL_DOMAIN_NAMES.filter(domain => !classDomains.includes(domain)),
    [classDomains]
  );

  return (
    <div className="domain-loadout-picker-filters">
      {showMaxStepper &&
      typeof activeCount === 'number' &&
      typeof maxActiveCards === 'number' ? (
        <DomainLoadoutMaxStepper
          activeCount={activeCount}
          maxActiveCards={maxActiveCards}
          onChangeMaxActiveCards={onChangeMaxActiveCards}
          className="domain-loadout-slots-bar-picker"
        />
      ) : null}

      <DomainFilter
        compact
        label="Class"
        domains={classDomains}
        selectedDomains={selectedDomains}
        onToggle={onToggleDomain}
        onSelectAll={() =>
          setDomainSelection(
            classDomains,
            selectedDomains,
            onToggleDomain,
            true
          )
        }
        onClearAll={() =>
          setDomainSelection(
            classDomains,
            selectedDomains,
            onToggleDomain,
            false
          )
        }
      />

      {extraDomains.length > 0 ? (
        <DomainFilter
          compact
          iconOnly
          label="Extra"
          domains={extraDomains}
          selectedDomains={selectedDomains}
          onToggle={onToggleDomain}
          onSelectAll={() =>
            setDomainSelection(
              extraDomains,
              selectedDomains,
              onToggleDomain,
              true
            )
          }
          onClearAll={() =>
            setDomainSelection(
              extraDomains,
              selectedDomains,
              onToggleDomain,
              false
            )
          }
        />
      ) : null}

      <LevelFilterRow
        filters={cardFilters}
        maxCardLevel={maxCardLevel}
        onChange={onCardFiltersChange}
      />
    </div>
  );
}
