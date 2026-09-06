import { Library, Package, Scroll, Star, Wrench, Zap } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { CustomIcon } from '@/components/shared/icons/emoji-icons';
import {
  type ModeOption,
  ModeTabs,
} from '@/components/shared/mode-tabs/mode-tabs';
import { useHomebrewForCharacter } from '@/features/homebrew/use-homebrew-query';
import type { LucideIcon } from '@/lib/icons';
import type { DomainCard } from '@/lib/schemas/domains';
import type {
  HomebrewDomainCardContent as DomainCardLibraryContent,
  HomebrewDomainCard as HomebrewDomainCardContent,
} from '@/lib/schemas/homebrew';
import type {
  HomebrewDomainCard,
  LoadoutMode,
  LoadoutSelection,
} from '@/lib/schemas/loadout';

import { CampaignHomebrewCardGrid } from './campaign-homebrew-card-grid';
import { CardGrid } from './card-grid';
import { DomainFilter } from './domain-filter';
import { HomebrewCardForm } from './homebrew-card-form';
import { HomebrewFromCardModal } from './homebrew-from-card-modal';
import { campaignHomebrewToDomainCard } from './loadout-utils';
import { useLoadoutState } from './use-loadout-state';

const LOADOUT_MODE_ICONS: Record<string, LucideIcon> = {
  standard: Library,
  allCards: Star,
  homebrew: Wrench,
};

const LOADOUT_MODES: ModeOption<LoadoutMode>[] = [
  {
    value: 'class-domains',
    label: 'Class Domains',
    shortLabel: 'Class',
    icon: <LOADOUT_MODE_ICONS.standard size={16} />,
  },
  {
    value: 'all-domains',
    label: 'All Domains',
    shortLabel: 'All',
    icon: <LOADOUT_MODE_ICONS.allCards size={16} />,
  },
  {
    value: 'homebrew',
    label: 'Homebrew',
    shortLabel: 'Homebrew',
    icon: <LOADOUT_MODE_ICONS.homebrew size={16} />,
  },
  {
    value: 'custom',
    label: 'Custom',
    shortLabel: 'Custom',
    icon: <CustomIcon size={16} />,
  },
];

interface LoadoutSelectorProps {
  value?: LoadoutSelection;
  onChange?: (selection: LoadoutSelection) => void;
  onComplete?: (selection: LoadoutSelection) => void;
  classDomains: string[];
  /** Character level (1-10). Used to restrict domain card selection per SRD. */
  level?: number;
  hideHeader?: boolean;
  campaignId?: string;
  /** Sheet build edit — SRD class-domain cards only (no custom/homebrew tabs). */
  vanillaOnly?: boolean;
  /** Hide the "show higher level cards" toggle and enforce the level cap. */
  hideHigherLevelToggle?: boolean;
  /** Advanced creation only: save the custom card draft to the library. */
  onSaveCustomToLibrary?: (content: DomainCardLibraryContent) => void;
  saveCustomToLibraryPending?: boolean;
}

function LoadoutHeader({
  maxActiveCards,
  maxVaultCards,
}: {
  maxActiveCards: number;
  maxVaultCards: number;
}) {
  return (
    <div className="space-y-4">
      <h2 className="flex items-center gap-2 text-xl font-semibold">
        <Scroll size={20} />
        <span>Build Your Domain Loadout</span>
      </h2>
      <p className="text-muted-foreground">
        Select cards for your active loadout (
        <Zap size={14} className="inline-block" />) and vault (
        <Package size={14} className="inline-block" />
        ). You can equip up to <strong>{maxActiveCards}</strong> active cards
        and store <strong>{maxVaultCards}</strong> in your vault.
      </p>
    </div>
  );
}

interface StandardDomainCardsProps {
  state: ReturnType<typeof useLoadoutState>;
  onHomebrewEdit?: (card: DomainCard) => void;
  hideHigherLevelToggle?: boolean;
}

function StandardDomainCards({
  state,
  onHomebrewEdit,
  hideHigherLevelToggle,
}: StandardDomainCardsProps) {
  return (
    <>
      <DomainFilter
        domains={state.domainsToShow}
        selectedDomains={state.selectedDomains}
        onToggle={state.handleToggleDomain}
        onSelectAll={state.handleSelectAllDomains}
        onClearAll={state.handleClearDomains}
      />

      <CardGrid
        cards={state.availableCards}
        activeCards={state.activeCards}
        vaultCards={state.vaultCards}
        onToggleActive={state.handleToggleActive}
        onToggleVault={state.handleToggleVault}
        maxActiveCards={state.rules.maxActiveCards}
        maxVaultCards={state.rules.maxVaultCards}
        activeCardNames={state.activeCardNames}
        vaultCardNames={state.vaultCardNames}
        maxLevel={state.rules.maxCardLevel}
        filters={state.cardFilters}
        onFiltersChange={state.setCardFilters}
        onHomebrewEdit={onHomebrewEdit}
        hideHigherLevelToggle={hideHigherLevelToggle}
      />
    </>
  );
}

export function LoadoutSelector({
  value,
  onChange,
  onComplete,
  classDomains,
  level = 1,
  hideHeader = false,
  campaignId,
  vanillaOnly = false,
  hideHigherLevelToggle = false,
  onSaveCustomToLibrary,
  saveCustomToLibraryPending = false,
}: LoadoutSelectorProps) {
  const effectiveLevel = level;

  // Fetch campaign homebrew domain cards (skipped entirely in vanillaOnly
  // mode — starter creation must not surface homebrew at all).
  const { data: campaignHomebrew } = useHomebrewForCharacter(
    'domain_card',
    vanillaOnly ? undefined : campaignId,
    !vanillaOnly
  );

  // Convert campaign homebrew to DomainCard format
  const campaignHomebrewCards = useMemo(() => {
    if (vanillaOnly || !campaignHomebrew || campaignHomebrew.length === 0)
      return [];
    return campaignHomebrew
      .filter(h => h.contentType === 'domain_card')
      .map(h => campaignHomebrewToDomainCard(h as HomebrewDomainCardContent));
  }, [vanillaOnly, campaignHomebrew]);

  const state = useLoadoutState({
    value,
    onChange,
    onComplete,
    classDomains,
    level: effectiveLevel,
    campaignHomebrewCards,
    lockMaxCardLevel: hideHigherLevelToggle,
  });

  const [homebrewEditCard, setHomebrewEditCard] = useState<DomainCard | null>(
    null
  );

  const handleCloseHomebrewEdit = useCallback(() => {
    setHomebrewEditCard(null);
  }, []);

  const handleHomebrewSave = useCallback(
    (card: HomebrewDomainCard, destination: 'loadout' | 'vault') => {
      state.handleAddHomebrew(card);
      if (destination === 'loadout' && !state.isActiveFull) {
        state.handleAddHomebrewToLoadout(card);
      } else if (destination === 'vault' && !state.isVaultFull) {
        state.handleAddHomebrewToVault(card);
      }
      setHomebrewEditCard(null);
    },
    [state]
  );

  return (
    <div className="space-y-4">
      {!hideHeader && (
        <LoadoutHeader
          maxActiveCards={state.rules.maxActiveCards}
          maxVaultCards={state.rules.maxVaultCards ?? 0}
        />
      )}

      {!vanillaOnly ? (
        <ModeTabs
          modes={LOADOUT_MODES}
          activeMode={state.mode}
          onModeChange={state.handleModeChange}
        />
      ) : null}

      {!vanillaOnly && state.mode === 'custom' && (
        <HomebrewCardForm
          onAdd={state.handleAddHomebrew}
          onAddToLoadout={state.handleAddHomebrewToLoadout}
          onAddToVault={state.handleAddHomebrewToVault}
          isLoadoutFull={state.isActiveFull}
          isVaultFull={state.isVaultFull}
          onSaveToLibrary={onSaveCustomToLibrary}
          saveToLibraryPending={saveCustomToLibraryPending}
        />
      )}

      {!vanillaOnly && state.mode === 'homebrew' && (
        <CampaignHomebrewCardGrid
          campaignId={campaignId}
          activeCards={state.activeCards}
          vaultCards={state.vaultCards}
          onToggleActive={state.handleToggleActive}
          onToggleVault={state.handleToggleVault}
          maxActiveCards={state.rules.maxActiveCards}
          maxVaultCards={state.rules.maxVaultCards}
          activeCardNames={state.activeCardNames}
          vaultCardNames={state.vaultCardNames}
        />
      )}

      {(vanillaOnly ||
        state.mode === 'class-domains' ||
        state.mode === 'all-domains') && (
        <StandardDomainCards
          state={state}
          onHomebrewEdit={vanillaOnly ? undefined : setHomebrewEditCard}
          hideHigherLevelToggle={hideHigherLevelToggle}
        />
      )}

      {!vanillaOnly ? (
        <HomebrewFromCardModal
          card={homebrewEditCard}
          onClose={handleCloseHomebrewEdit}
          onSave={handleHomebrewSave}
          isLoadoutFull={state.isActiveFull}
          isVaultFull={state.isVaultFull}
        />
      ) : null}
    </div>
  );
}
