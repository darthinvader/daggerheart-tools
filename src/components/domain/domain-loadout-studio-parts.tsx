import { Check, HelpCircle } from 'lucide-react';
import { useCallback, useMemo } from 'react';

import { domainCardToReadProps } from '@/components/domain/domain-card-read-detail';
import { buildDomainLoadoutHandlers } from '@/components/domain/domain-loadout-handlers';
import {
  DomainLoadoutMaxStepper,
  DomainLoadoutPickerFilters,
  DomainLoadoutVaultMeta,
  filterDomainCatalogCards,
} from '@/components/domain/domain-loadout-picker-filters';
import {
  chooseCardForTarget,
  type DomainPickTarget,
  getDomainChooseState,
} from '@/components/domain/domain-loadout-picker-utils';
import {
  DomainLoadoutCardList,
  type DomainLoadoutManageHandlers,
  DomainLoadoutSlotBadge,
} from '@/components/domain/domain-loadout-rows';
import type { DomainLoadoutStudioCore } from '@/components/domain/use-domain-loadout-studio-core';
import { CardCostBadges } from '@/components/loadout-selector/card-cost-badges';
import type { LoadoutBuildModel } from '@/components/loadout-selector/use-loadout-build-model';
import { useLoadoutState } from '@/components/loadout-selector/use-loadout-state';
import { StatsHeritageReadShell } from '@/components/stats/stats-heritage-inline';
import {
  HeritagePickCatalog,
  HeritagePickFrameProvider,
} from '@/components/stats/stats-heritage-pick-flow';
import {
  HeritagePickTile,
  HeritageReadPanel,
} from '@/components/stats/stats-heritage-studio';
import { Button } from '@/components/ui/button';
import type { DomainCard } from '@/lib/schemas/domains';
import {
  DOMAIN_COLORS,
  getDomainIcon,
  type LoadoutRules,
  type LoadoutSelection,
} from '@/lib/schemas/loadout';
import { getCardCosts } from '@/lib/utils/card-costs';

function DomainLoadoutStudioPicker({
  draftSelection,
  onDraftChange,
  classDomains,
  level,
  pickTarget = 'both',
  model,
}: {
  draftSelection: LoadoutSelection;
  onDraftChange: (selection: LoadoutSelection) => void;
  classDomains: string[];
  level: number;
  pickTarget?: DomainPickTarget;
  model: LoadoutBuildModel;
}) {
  const state = useLoadoutState({
    value: draftSelection,
    onChange: onDraftChange,
    classDomains,
    level,
    maxActiveCards: model.rules.maxActiveCards,
    onChangeMaxActiveCards: model.handleChangeMaxActiveCards,
  });

  const {
    availableCards,
    activeCards,
    activeCardNames,
    vaultCardNames,
    handleToggleActive,
    handleToggleVault,
    handleRemoveActive,
    handleRemoveVault,
    isActiveFull,
    isVaultFull,
    selectedDomains,
    handleToggleDomain,
    cardFilters,
    setCardFilters,
    rules,
  } = state;

  const catalogCards = useMemo(
    () => filterDomainCatalogCards(availableCards, cardFilters),
    [availableCards, cardFilters]
  );

  const showMaxStepper = pickTarget === 'active' || pickTarget === 'both';

  const chooseCtx = useMemo(
    () => ({
      activeCardNames,
      vaultCardNames,
      isActiveFull,
      isVaultFull,
      removeActive: handleRemoveActive,
      removeVault: handleRemoveVault,
      toggleActive: handleToggleActive,
      toggleVault: handleToggleVault,
    }),
    [
      activeCardNames,
      handleRemoveActive,
      handleRemoveVault,
      handleToggleActive,
      handleToggleVault,
      isActiveFull,
      isVaultFull,
      vaultCardNames,
    ]
  );

  const handleChooseCard = useCallback(
    (card: DomainCard) => chooseCardForTarget(card, pickTarget, chooseCtx),
    [chooseCtx, pickTarget]
  );

  const slotLocationFor = useCallback(
    (card: DomainCard) => {
      if (activeCardNames.has(card.name)) return 'active' as const;
      if (vaultCardNames.has(card.name)) return 'vault' as const;
      return undefined;
    },
    [activeCardNames, vaultCardNames]
  );

  const getChooseLabel = useCallback(
    (card: DomainCard) =>
      getDomainChooseState(card, pickTarget, chooseCtx).label,
    [chooseCtx, pickTarget]
  );

  const getChooseDisabled = useCallback(
    (card: DomainCard) =>
      getDomainChooseState(card, pickTarget, chooseCtx).disabled,
    [chooseCtx, pickTarget]
  );

  const listHeader = useMemo(
    () => (
      <div className="domain-loadout-picker-intro">
        <p className="domain-loadout-picker-hint">
          Tap a card to read it in full, then add or remove from the detail
          view.
        </p>
        <DomainLoadoutPickerFilters
          classDomains={classDomains}
          selectedDomains={selectedDomains}
          onToggleDomain={handleToggleDomain}
          cardFilters={cardFilters}
          onCardFiltersChange={setCardFilters}
          maxCardLevel={rules.maxCardLevel}
          showMaxStepper={showMaxStepper}
          activeCount={activeCards.length}
          maxActiveCards={model.rules.maxActiveCards}
          onChangeMaxActiveCards={model.handleChangeMaxActiveCards}
        />
      </div>
    ),
    [
      activeCards.length,
      cardFilters,
      classDomains,
      handleToggleDomain,
      model.handleChangeMaxActiveCards,
      model.rules.maxActiveCards,
      rules.maxCardLevel,
      selectedDomains,
      setCardFilters,
      showMaxStepper,
    ]
  );

  return (
    <HeritagePickCatalog
      items={catalogCards}
      searchPlaceholder="Search domain cards…"
      getSearchText={card =>
        `${card.name} ${card.domain} ${card.type} ${card.description} L${card.level}`
      }
      listHeader={listHeader}
      isSelected={card =>
        activeCardNames.has(card.name) || vaultCardNames.has(card.name)
      }
      onChooseItem={handleChooseCard}
      getChooseLabel={getChooseLabel}
      getChooseDisabled={getChooseDisabled}
      renderDetail={card => (
        <HeritageReadPanel {...domainCardToReadProps(card)} />
      )}
      renderTile={(card, { selected, onOpen }) => {
        const DomainIcon = getDomainIcon(card.domain);
        const costs = getCardCosts(card);
        const slotLocation = slotLocationFor(card);
        return (
          <HeritagePickTile
            key={card.name}
            title={card.name}
            hook={`${card.domain} · L${card.level}`}
            meta={[card.type]}
            selected={selected}
            icon={DomainIcon as typeof HelpCircle}
            toneClass={DOMAIN_COLORS[card.domain]}
            trailing={
              <span className="domain-loadout-tile-trailing">
                {slotLocation ? (
                  <DomainLoadoutSlotBadge location={slotLocation} />
                ) : null}
                <CardCostBadges costs={costs} compact />
              </span>
            }
            onClick={onOpen}
          />
        );
      }}
    />
  );
}

function DomainLoadoutDraftEditor({
  model,
  classDomains,
  level,
  pickTarget,
}: {
  model: LoadoutBuildModel;
  classDomains: string[];
  level: number;
  pickTarget: DomainPickTarget;
}) {
  return (
    <div className="domain-loadout-draft-editor">
      <DomainLoadoutStudioPicker
        draftSelection={model.draftSelection}
        onDraftChange={model.handleChange}
        classDomains={classDomains}
        level={level}
        pickTarget={pickTarget}
        model={model}
      />
    </div>
  );
}

export function DomainLoadoutEditFocus({
  model,
  classDomains,
  level,
  pickTarget = 'both',
  title = 'Build loadout',
  onClose,
  onSave,
}: {
  model: LoadoutBuildModel;
  classDomains: string[];
  level: number;
  pickTarget?: DomainPickTarget;
  title?: string;
  onClose: () => void;
  onSave: () => void;
}) {
  return (
    <HeritagePickFrameProvider
      title={title}
      ariaLabel="Edit domain card loadout"
      onClose={onClose}
      footer={
        <>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            className="h-7 px-3 text-xs"
            onClick={onSave}
          >
            <Check className="mr-1 size-3" aria-hidden />
            Save
          </Button>
        </>
      }
    >
      <DomainLoadoutDraftEditor
        model={model}
        classDomains={classDomains}
        level={level}
        pickTarget={pickTarget}
      />
    </HeritagePickFrameProvider>
  );
}

function DomainLoadoutReadPanel({
  selection,
  rules,
  model,
  location,
  onOpenEdit,
  editLabel,
}: {
  selection: LoadoutSelection;
  rules: LoadoutRules;
  model: LoadoutBuildModel;
  location: 'active' | 'vault';
  onOpenEdit?: () => void;
  editLabel: string;
}) {
  const { activeCards, vaultCards } = selection;
  const cards = location === 'active' ? activeCards : vaultCards;
  const handlers = useMemo(
    () => buildDomainLoadoutHandlers(model, selection, false),
    [model, selection]
  );
  const manageHandlers: DomainLoadoutManageHandlers = model.canManageLoadout
    ? handlers
    : {};

  const content = (
    <div
      className={
        location === 'vault'
          ? 'domain-loadout-read domain-vault-read'
          : 'domain-loadout-read'
      }
    >
      {location === 'active' ? (
        <div className="domain-loadout-read-meta">
          <DomainLoadoutMaxStepper
            activeCount={activeCards.length}
            maxActiveCards={rules.maxActiveCards}
            onChangeMaxActiveCards={
              model.canPickCards ? model.handleChangeMaxActiveCards : undefined
            }
          />
          <span className="domain-loadout-read-hint">
            Tap to expand — several cards can stay open
          </span>
        </div>
      ) : cards.length > 0 ? (
        <div className="domain-loadout-read-meta">
          <DomainLoadoutVaultMeta
            count={vaultCards.length}
            max={rules.maxVaultCards}
          />
          <span className="domain-loadout-read-hint">
            Tap to expand — several cards can stay open
          </span>
        </div>
      ) : null}
      <DomainLoadoutCardList
        cards={cards}
        location={location}
        rules={rules}
        handlers={manageHandlers}
        activeCount={activeCards.length}
        emptyMessage={
          location === 'active'
            ? 'No active cards — edit loadout to pick from the catalog.'
            : 'Vault is empty — edit vault to store extra cards.'
        }
      />
    </div>
  );

  if (!onOpenEdit) return content;

  return (
    <StatsHeritageReadShell editLabel={editLabel} onEdit={onOpenEdit}>
      {content}
    </StatsHeritageReadShell>
  );
}

export function DomainLoadoutReadView({
  selection,
  rules,
  model,
  onOpenEdit,
  editLabel = 'Edit active domain loadout',
}: {
  selection: LoadoutSelection;
  rules: LoadoutRules;
  model: LoadoutBuildModel;
  onOpenEdit?: () => void;
  editLabel?: string;
}) {
  return (
    <DomainLoadoutReadPanel
      selection={selection}
      rules={rules}
      model={model}
      location="active"
      onOpenEdit={onOpenEdit}
      editLabel={editLabel}
    />
  );
}

export function DomainVaultReadView({
  selection,
  rules,
  model,
  onOpenEdit,
  editLabel = 'Edit vault',
}: {
  selection: LoadoutSelection;
  rules: LoadoutRules;
  model: LoadoutBuildModel;
  onOpenEdit?: () => void;
  editLabel?: string;
}) {
  return (
    <DomainLoadoutReadPanel
      selection={selection}
      rules={rules}
      model={model}
      location="vault"
      onOpenEdit={onOpenEdit}
      editLabel={editLabel}
    />
  );
}

export function DomainLoadoutHub({
  model,
  studio,
  classDomains,
  level,
  onEdit,
}: {
  model: LoadoutBuildModel;
  studio: DomainLoadoutStudioCore;
  classDomains: string[];
  level: number;
  onEdit?: () => void;
}) {
  if (studio.isEditingActive) {
    return (
      <div className="domain-loadout-subsection">
        <DomainLoadoutEditFocus
          model={model}
          classDomains={classDomains}
          level={level}
          pickTarget="active"
          title="Edit active loadout"
          onClose={() => studio.closeEdit('active')}
          onSave={() => studio.saveEdit('active')}
        />
      </div>
    );
  }

  return (
    <div className="gear-bazaar-shell domain-loadout-hub">
      <div className="shop-bazaar gear-bazaar domain-loadout-bazaar">
        <DomainLoadoutReadView
          selection={model.selection}
          rules={model.rules}
          model={model}
          onOpenEdit={onEdit}
        />
      </div>
    </div>
  );
}

export function DomainVaultHub({
  model,
  studio,
  classDomains,
  level,
  onEdit,
}: {
  model: LoadoutBuildModel;
  studio: DomainLoadoutStudioCore;
  classDomains: string[];
  level: number;
  onEdit?: () => void;
}) {
  if (studio.isEditingVault) {
    return (
      <div className="domain-loadout-subsection">
        <DomainLoadoutEditFocus
          model={model}
          classDomains={classDomains}
          level={level}
          pickTarget="vault"
          title="Edit vault"
          onClose={() => studio.closeEdit('vault')}
          onSave={() => studio.saveEdit('vault')}
        />
      </div>
    );
  }

  return (
    <div className="gear-bazaar-shell domain-vault-hub">
      <div className="shop-bazaar gear-bazaar domain-loadout-bazaar">
        <DomainVaultReadView
          selection={model.selection}
          rules={model.rules}
          model={model}
          onOpenEdit={onEdit}
        />
      </div>
    </div>
  );
}
