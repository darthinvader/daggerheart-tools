import { Pencil } from 'lucide-react';
import { lazy, Suspense, useDeferredValue, useState } from 'react';

import { useSheetShellClasses } from '@/components/character-sheet/character-sheet-content-context';
import { Button } from '@/components/ui/button';
import {
  resolveDisplayMode,
  type SheetDisplayModeProps,
  showsHeaderEditButton,
  showsInlineEditButton,
} from '@/lib/character-sheet/section-mode';
import { Backpack, ICON_SIZE_MD, Package } from '@/lib/icons';
import type { InventoryState } from '@/lib/schemas/equipment';
import { cn } from '@/lib/utils';

import { InventoryContent } from './inventory-content';
import { useInventoryHandlers } from './use-inventory-handlers';

const ItemPickerModal = lazy(() =>
  import('./item-picker-modal').then(m => ({ default: m.ItemPickerModal }))
);
const CustomItemForm = lazy(() =>
  import('./custom-item-form').then(m => ({ default: m.CustomItemForm }))
);

interface InventoryDisplayProps extends SheetDisplayModeProps {
  inventory: InventoryState;
  onChange?: (inventory: InventoryState) => void;
  className?: string;
  readOnly?: boolean;
  /** Hide card header when parent section supplies the title */
  hideHeader?: boolean;
  allowedTiers?: string[];
  shopSlot?: React.ReactNode;
  campaignId?: string;
}

export function InventoryDisplay({
  inventory,
  onChange,
  className,
  readOnly = false,
  playMode = false,
  buildMode = false,
  hideHeader = false,
  allowedTiers,
  shopSlot,
  campaignId,
}: InventoryDisplayProps) {
  const shell = useSheetShellClasses(className);
  const mode = resolveDisplayMode({ playMode, buildMode });
  const itemReadOnly = readOnly || mode === 'play';
  const editCtx = {
    playMode,
    buildMode,
    readOnly,
    hideHeader,
    canChange: Boolean(onChange),
  };
  const showHeaderEdit = showsHeaderEditButton(editCtx);
  const showInlineEdit = showsInlineEditButton(editCtx);
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearchQuery = useDeferredValue(searchQuery);

  const {
    pickerOpen,
    setPickerOpen,
    customFormOpen,
    editingItem,
    handleQuantityChange,
    handleUnlimitedQuantityChange,
    handleRemove,
    handleEdit,
    handleAddItems,
    handleAddCustomItem,
    handleCustomFormClose,
  } = useInventoryHandlers({ inventory, onChange });

  const emptyStateActions =
    itemReadOnly || !onChange ? undefined : (
      <>
        <Button
          size="sm"
          onClick={() => setPickerOpen(true)}
          className="gap-1.5 bg-sky-600 text-white hover:bg-sky-700 dark:bg-sky-700 dark:hover:bg-sky-600"
        >
          <Package size={ICON_SIZE_MD} /> Add Items
        </Button>
        {shopSlot}
      </>
    );

  return (
    <section className={shell.shell}>
      {!hideHeader ? (
        <div className={shell.header}>
          <div className="flex items-center gap-2">
            <Backpack className="size-5" />
            <h3 className={shell.title}>Inventory</h3>
          </div>
          {showHeaderEdit ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPickerOpen(true)}
              className="gap-2"
            >
              <Pencil className="size-4" />
              <span className="hidden sm:inline">Manage inventory</span>
            </Button>
          ) : null}
        </div>
      ) : null}

      {showInlineEdit ? (
        <div className="sheet-inline-edit-row flex justify-end pb-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPickerOpen(true)}
            className="text-muted-foreground h-7 gap-1.5 px-2.5 text-xs"
          >
            <Pencil className="size-3.5" />
            Manage inventory
          </Button>
        </div>
      ) : null}

      <div className={cn(shell.bodyPadded, hideHeader && 'pt-0')}>
        <InventoryContent
          inventory={inventory}
          searchQuery={deferredSearchQuery}
          onSearchChange={itemReadOnly ? undefined : setSearchQuery}
          onQuantityChange={itemReadOnly ? undefined : handleQuantityChange}
          onRemove={itemReadOnly ? undefined : handleRemove}
          onEdit={itemReadOnly ? undefined : handleEdit}
          onUnlimitedQuantityChange={
            itemReadOnly ? undefined : handleUnlimitedQuantityChange
          }
          onAddClick={itemReadOnly ? undefined : () => setPickerOpen(true)}
          readOnly={itemReadOnly}
          shopSlot={shopSlot}
          emptyStateActions={emptyStateActions}
        />
      </div>

      {pickerOpen && (
        <Suspense fallback={null}>
          <ItemPickerModal
            open={pickerOpen}
            onOpenChange={setPickerOpen}
            onSelectItems={handleAddItems}
            onAddCustomItem={handleAddCustomItem}
            inventoryItems={inventory.items}
            unlimitedQuantity={inventory.unlimitedQuantity}
            allowedTiers={allowedTiers}
            campaignId={campaignId}
          />
        </Suspense>
      )}
      {customFormOpen && (
        <Suspense fallback={null}>
          <CustomItemForm
            open={customFormOpen}
            onOpenChange={handleCustomFormClose}
            onSave={handleAddCustomItem}
            initialItem={editingItem}
          />
        </Suspense>
      )}
    </section>
  );
}
