import { useSheetContentVariant } from '@/components/character-sheet/character-sheet-content-context';
import { SheetFlowZone } from '@/components/character-sheet/sheet-flow-layout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import type { SheetSectionMode } from '@/lib/character-sheet/section-mode';
import { ICON_SIZE_XL, Minus, Plus, Scroll } from '@/lib/icons';
import type { CardUsageMap, CardUsageState } from '@/lib/schemas/card-state';
import type { DomainCardLite, LoadoutSelection } from '@/lib/schemas/loadout';

import { ActiveLoadoutSection } from './active-loadout-section';
import { computePreviewLists } from './loadout-preview-utils';
import { LoadoutStats } from './loadout-stats';
import { SwapModeIndicator } from './swap-mode-indicator';
import { useLoadoutDragDrop } from './use-loadout-drag-drop';
import { VaultSection } from './vault-section';

function EmptyLoadout({ onEdit }: { onEdit?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <Scroll size={ICON_SIZE_XL} className="opacity-50" />
      <p className="text-muted-foreground mt-2">No domain cards selected</p>
      <p className="text-muted-foreground mb-4 text-sm">
        Build your domain card loadout
      </p>
      {onEdit && (
        <Button variant="outline" onClick={onEdit}>
          <Scroll size={16} className="mr-1 inline-block" />
          Select Domain Cards
        </Button>
      )}
    </div>
  );
}

function EmptyActiveLoadout({ onEdit }: { onEdit?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-8 text-center">
      <p className="text-muted-foreground mb-3 text-sm">
        No active cards — pick from the vault or open the card picker
      </p>
      {onEdit ? (
        <Button variant="outline" size="sm" onClick={onEdit}>
          <Scroll size={14} className="mr-1 inline-block" />
          Select cards
        </Button>
      ) : null}
    </div>
  );
}

function EmptyVaultHint() {
  return (
    <p className="text-muted-foreground rounded-lg border border-dashed py-6 text-center text-sm">
      Vault is empty — store extra domain cards here for later
    </p>
  );
}

export type LoadoutContentProps = {
  selection: LoadoutSelection;
  mode?: SheetSectionMode;
  activeOnly?: boolean;
  onSwapToVault?: (cardName: string) => void;
  onSwapToActive?: (cardName: string) => void;
  onMoveCard?: (
    from: { location: 'active' | 'vault'; index: number },
    to: { location: 'active' | 'vault'; index: number }
  ) => void;
  maxActiveCards?: number;
  onChangeMaxActiveCards?: (delta: number) => void;
  onConvertToHomebrew?: (card: DomainCardLite) => void;
  onRemoveActiveCard?: (cardName: string) => void;
  onRemoveVaultCard?: (cardName: string) => void;
  onToggleActivated?: (cardName: string) => void;
  onEdit?: () => void;
  cardUsage?: CardUsageMap;
  onCardUsageChange?: (
    cardName: string,
    patch: Partial<CardUsageState>
  ) => void;
};

export function LoadoutContent({
  selection,
  mode = 'build',
  activeOnly = false,
  onSwapToVault,
  onSwapToActive,
  onMoveCard,
  maxActiveCards = 5,
  onChangeMaxActiveCards,
  onConvertToHomebrew,
  onRemoveActiveCard,
  onRemoveVaultCard,
  onToggleActivated,
  onEdit,
  cardUsage,
  onCardUsageChange,
}: LoadoutContentProps) {
  const sheetVariant = useSheetContentVariant();
  const isSheetLayout = sheetVariant === 'flat';
  const isPlay = mode === 'play';

  const activeCards = selection?.activeCards ?? [];
  const vaultCards = activeOnly ? [] : (selection?.vaultCards ?? []);
  const hasCards = activeCards.length > 0 || vaultCards.length > 0;
  const buildMode = Boolean(onEdit);
  const canSwapToActive = activeCards.length < maxActiveCards;

  const dragDrop = useLoadoutDragDrop(onMoveCard);
  const { isSwapMode, isDragging, swapSource, dragSource, dragOverTarget } =
    dragDrop;

  if (!hasCards) {
    if (isSheetLayout && buildMode) {
      return (
        <>
          <div className="sheet-loadout-meta">
            <LoadoutStats selection={selection} />
            <Button
              variant="outline"
              size="sm"
              onClick={onEdit}
              className="text-muted-foreground h-7 shrink-0 gap-1.5 px-2.5 text-xs"
            >
              <Scroll size={14} />
              Edit loadout
            </Button>
          </div>
          <EmptyLoadout onEdit={onEdit} />
        </>
      );
    }
    return <EmptyLoadout onEdit={onEdit} />;
  }

  const previewLists =
    isDragging || isSwapMode
      ? computePreviewLists(
          selection,
          swapSource,
          dragSource,
          dragOverTarget,
          maxActiveCards
        )
      : null;

  const activeSectionProps = {
    activeCards: previewLists?.activeCards ?? selection.activeCards,
    originalCards: selection.activeCards,
    maxActiveCards,
    onChangeMaxActiveCards,
    onSwapToVault,
    onMoveCard: !!onMoveCard,
    onConvertToHomebrew,
    onRemoveCard: onRemoveActiveCard,
    onToggleActivated,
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
    compact: isSheetLayout,
    cardUsage,
    onCardUsageChange,
  };

  const vaultSectionProps = {
    vaultCards: previewLists?.vaultCards ?? selection.vaultCards,
    originalCards: selection.vaultCards,
    canSwapToActive,
    onSwapToActive,
    onMoveCard: !!onMoveCard,
    onConvertToHomebrew,
    onRemoveCard: onRemoveVaultCard,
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
    compact: isSheetLayout,
  };

  const statsBlock = (
    <>
      <LoadoutStats selection={selection} />
      <SwapModeIndicator
        isSwapMode={isSwapMode}
        onCancel={dragDrop.handleCancelSwap}
      />
    </>
  );

  if (isSheetLayout) {
    const activeCount = selection.activeCards.length;
    const vaultCount = selection.vaultCards.length;

    const maxCardsActions = onChangeMaxActiveCards ? (
      <div
        className="flex items-center gap-0.5"
        onClick={event => event.preventDefault()}
        onKeyDown={event => event.stopPropagation()}
      >
        <SmartTooltip content="Decrease max active cards">
          <Button
            variant="ghost"
            size="icon"
            className="size-6"
            onClick={() => onChangeMaxActiveCards(-1)}
            disabled={maxActiveCards <= activeCount || maxActiveCards <= 1}
          >
            <Minus className="size-3" />
          </Button>
        </SmartTooltip>
        <Badge
          variant="secondary"
          className="h-6 px-2 text-[10px] tabular-nums"
        >
          {activeCount}/{maxActiveCards}
        </Badge>
        <SmartTooltip content="Increase max active cards">
          <Button
            variant="ghost"
            size="icon"
            className="size-6"
            onClick={() => onChangeMaxActiveCards(1)}
          >
            <Plus className="size-3" />
          </Button>
        </SmartTooltip>
      </div>
    ) : null;

    return (
      <>
        <div className="sheet-loadout-meta">
          {statsBlock}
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
        {buildMode || activeCount > 0 ? (
          <SheetFlowZone
            id="loadout-active"
            title="Active loadout"
            hint={
              isPlay
                ? 'Tap to exhaust — swap uses 1 action when loadout is full'
                : 'Drag to reorder or move cards to vault'
            }
            actions={maxCardsActions}
            defaultOpen
          >
            {activeCount > 0 ? (
              <ActiveLoadoutSection {...activeSectionProps} />
            ) : (
              <EmptyActiveLoadout onEdit={onEdit} />
            )}
          </SheetFlowZone>
        ) : null}
        {buildMode || vaultCount > 0 ? (
          <SheetFlowZone
            id="loadout-vault"
            title={`Vault · ${vaultCount} card${vaultCount === 1 ? '' : 's'}`}
            hint={
              isPlay
                ? 'Swap into loadout — costs Stress per recall on the card'
                : 'Stored cards — move into loadout when you need them'
            }
          >
            {vaultCount > 0 ? (
              <VaultSection {...vaultSectionProps} />
            ) : (
              <EmptyVaultHint />
            )}
          </SheetFlowZone>
        ) : null}
      </>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {statsBlock}
      <div className="max-h-[16rem] overflow-y-auto">
        <ActiveLoadoutSection {...activeSectionProps} />
      </div>
      <div className="max-h-[16rem] overflow-y-auto">
        <VaultSection {...vaultSectionProps} />
      </div>
    </div>
  );
}
