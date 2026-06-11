import { lazy, Suspense, useMemo } from 'react';

import type { TabProps } from '@/components/demo/demo-types';
import { ActiveLoadoutSection } from '@/components/loadout-selector/active-loadout-section';
import { computePreviewLists } from '@/components/loadout-selector/loadout-preview-utils';
import { LoadoutSelector } from '@/components/loadout-selector/loadout-selector';
import { LoadoutStats } from '@/components/loadout-selector/loadout-stats';
import { useLoadoutBuildModel } from '@/components/loadout-selector/use-loadout-build-model';
import { useLoadoutDragDrop } from '@/components/loadout-selector/use-loadout-drag-drop';
import { VaultSection } from '@/components/loadout-selector/vault-section';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Scroll } from '@/lib/icons';

import { CombatPanel } from './combat-panel-ui';

const HomebrewEditModal = lazy(() =>
  import('@/components/loadout-selector/homebrew-edit-modal').then(m => ({
    default: m.HomebrewEditModal,
  }))
);

function DomainLoadoutEditModal({
  model,
  classDomains,
  tier,
}: {
  model: ReturnType<typeof useLoadoutBuildModel>;
  classDomains: string[];
  tier: string;
}) {
  const handleOpenChange = (open: boolean) => {
    if (!open) {
      model.handleCancel();
      if (model.isEditing) model.handleEditToggle();
    }
  };

  return (
    <Dialog open={model.isEditing} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Build Your Domain Loadout</DialogTitle>
          <DialogDescription>
            Select domain cards for your active loadout and vault.
          </DialogDescription>
        </DialogHeader>
        <LoadoutSelector
          value={model.draftSelection}
          onChange={model.handleChange}
          onComplete={model.handleComplete}
          classDomains={classDomains}
          tier={tier}
          hideHeader
        />
        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => {
              model.handleCancel();
              model.handleEditToggle();
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={() => {
              model.handleSave();
              model.handleEditToggle();
            }}
          >
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DomainLoadoutMeta({
  model,
  onEdit,
}: {
  model: ReturnType<typeof useLoadoutBuildModel>;
  onEdit?: () => void;
}) {
  return (
    <div className="sheet-loadout-meta mb-3 flex flex-wrap items-center gap-2">
      <LoadoutStats selection={model.selection} />
      {onEdit ? (
        <Button
          variant="outline"
          size="sm"
          onClick={onEdit}
          className="text-muted-foreground h-7 shrink-0 gap-1.5 px-2.5 text-xs"
        >
          <Scroll size={14} />
          Edit loadout
        </Button>
      ) : null}
    </div>
  );
}

function useLoadoutSectionProps(
  model: ReturnType<typeof useLoadoutBuildModel>
) {
  const dragDrop = useLoadoutDragDrop(model.handleMoveCard);
  const { isSwapMode, isDragging, swapSource, dragSource, dragOverTarget } =
    dragDrop;

  const previewLists =
    isDragging || isSwapMode
      ? computePreviewLists(
          model.selection,
          swapSource,
          dragSource,
          dragOverTarget,
          model.rules.maxActiveCards
        )
      : null;

  const canSwapToActive =
    model.selection.activeCards.length < model.rules.maxActiveCards;

  const activeSectionProps = {
    activeCards: previewLists?.activeCards ?? model.selection.activeCards,
    originalCards: model.selection.activeCards,
    maxActiveCards: model.rules.maxActiveCards,
    onChangeMaxActiveCards: model.canPickCards
      ? model.handleChangeMaxActiveCards
      : undefined,
    onSwapToVault: model.canManageLoadout ? model.handleSwapToVault : undefined,
    onMoveCard: !!model.handleMoveCard,
    onConvertToHomebrew: model.canPickCards
      ? model.setHomebrewEditCard
      : undefined,
    onRemoveCard: model.canPickCards ? model.handleRemoveActiveCard : undefined,
    onToggleActivated: model.canManageLoadout
      ? model.handleToggleActivation
      : undefined,
    dragSource,
    dragOverTarget,
    swapSource,
    isSwapMode,
    isDragging,
    handleDragStart: dragDrop.handleDragStart,
    handleDragOver: dragDrop.handleDragOver,
    handleDragLeave: dragDrop.handleDragLeave,
    handleDragEnd: dragDrop.handleDragEnd,
    handleDrop: dragDrop.handleDrop,
    handleSelectForSwap: dragDrop.handleSelectForSwap,
    handleCancelSwap: dragDrop.handleCancelSwap,
    compact: true,
    cardUsage: model.cardUsage,
    onCardUsageChange: model.onCardUsageChange,
  };

  const vaultSectionProps = {
    vaultCards: previewLists?.vaultCards ?? model.selection.vaultCards,
    originalCards: model.selection.vaultCards,
    canSwapToActive,
    onSwapToActive: model.canManageLoadout
      ? model.handleSwapToActive
      : undefined,
    onMoveCard: !!model.handleMoveCard,
    onConvertToHomebrew: model.canPickCards
      ? model.setHomebrewEditCard
      : undefined,
    onRemoveCard: model.canPickCards ? model.handleRemoveVaultCard : undefined,
    dragSource,
    dragOverTarget,
    swapSource,
    isSwapMode,
    isDragging,
    handleDragStart: dragDrop.handleDragStart,
    handleDragOver: dragDrop.handleDragOver,
    handleDragLeave: dragDrop.handleDragLeave,
    handleDragEnd: dragDrop.handleDragEnd,
    handleDrop: dragDrop.handleDrop,
    handleSelectForSwap: dragDrop.handleSelectForSwap,
    handleCancelSwap: dragDrop.handleCancelSwap,
    compact: true,
  };

  return { activeSectionProps, vaultSectionProps };
}

export function useDomainLoadoutPanels(props: TabProps) {
  const tier = props.state.progression.currentTier as
    | '1'
    | '2-4'
    | '5-7'
    | '8-10';
  const classDomains = props.state.classSelection?.domains ?? [
    'Arcana',
    'Codex',
  ];

  const model = useLoadoutBuildModel({
    selection: props.state.loadout,
    onChange: props.handlers.setLoadout,
    tier,
    mode: 'build',
  });

  const { activeSectionProps, vaultSectionProps } =
    useLoadoutSectionProps(model);

  const onEdit = model.canPickCards ? model.handleEditToggle : undefined;

  const panels = useMemo(
    () => ({
      active: (
        <CombatPanel>
          <DomainLoadoutMeta model={model} onEdit={onEdit} />
          <ActiveLoadoutSection {...activeSectionProps} />
        </CombatPanel>
      ),
      vault: (
        <CombatPanel>
          <VaultSection {...vaultSectionProps} />
        </CombatPanel>
      ),
    }),
    [activeSectionProps, model, onEdit, vaultSectionProps]
  );

  const chrome = (
    <>
      {model.homebrewEditCard ? (
        <Suspense fallback={null}>
          <HomebrewEditModal
            card={model.homebrewEditCard}
            selection={model.selection}
            onClose={() => model.setHomebrewEditCard(null)}
            onSave={model.handleHomebrewSave}
          />
        </Suspense>
      ) : null}
      <DomainLoadoutEditModal
        model={model}
        classDomains={classDomains}
        tier={tier}
      />
    </>
  );

  return { panels, chrome, model, classDomains, tier };
}
