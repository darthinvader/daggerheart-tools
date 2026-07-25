/**
 * Homebrew Item Form
 *
 * Form for creating and editing homebrew general items.
 * Unified with inventory custom item form - includes inventory management fields.
 */
import { useCallback } from 'react';

import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { lintKeyTermFields } from '@/lib/homebrew/key-terms-lint';

import { GuidancePanel } from './guidance-panel';
import {
  CATEGORY_COLORS,
  ItemBasicInfoSection,
  ItemClassificationSection,
  ItemFeaturesSection,
  ItemInventorySection,
  ItemModifiersSection,
} from './item-form-sections';
import { type ItemFormData, useItemFormState } from './use-item-form-state';

// Re-export for backwards compatibility
export type { ItemFormData } from './use-item-form-state';

interface ItemFormProps {
  initialData?: ItemFormData;
  /** Called on form submit (dialog mode) */
  onSubmit?: (data: ItemFormData) => void;
  /** Called on cancel (dialog mode) */
  onCancel?: () => void;
  /** Called on every change (inline mode) */
  onChange?: (data: ItemFormData) => void;
  isSubmitting?: boolean;
  /** Show submit/cancel buttons (default: true, set false for inline mode) */
  showActions?: boolean;
}

export function ItemForm({
  initialData,
  onSubmit,
  onCancel,
  onChange,
  isSubmitting = false,
  showActions = true,
}: ItemFormProps) {
  const {
    formData,
    features,
    buildCurrentData,
    updateField,
    updateOptionalString,
    updateMaxQuantity,
    toggleConsumable,
    addFeature,
    removeFeature,
    updateFeature,
  } = useItemFormState(initialData, onChange);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (onSubmit) {
        onSubmit(buildCurrentData());
      }
    },
    [onSubmit, buildCurrentData]
  );

  const handleModifiersChange = useCallback(
    (modifiers: ItemFormData['modifiers']) => {
      updateField('modifiers', modifiers);
    },
    [updateField]
  );

  // Get color based on current category
  const categoryStyle =
    CATEGORY_COLORS[formData.category] ?? CATEGORY_COLORS.Utility;

  // Live SRD terminology lint over description + feature texts
  const termIssues = lintKeyTermFields({
    Description: formData.description,
    ...Object.fromEntries(
      features.map((f, i) => [`Feature ${i + 1}`, `${f.name} ${f.description}`])
    ),
  });

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="pr-1">
        <div className="space-y-4">
          <GuidancePanel contentType="item" termIssues={termIssues} />

          <ItemBasicInfoSection
            name={formData.name}
            description={formData.description ?? ''}
            categoryStyle={categoryStyle}
            updateField={updateField}
          />

          <Separator />

          <ItemClassificationSection
            category={formData.category}
            rarity={formData.rarity}
            tier={formData.tier}
            value={formData.value}
            weight={formData.weight}
            updateField={updateField}
            updateOptionalString={updateOptionalString}
          />

          <Separator />

          <ItemInventorySection
            maxQuantity={formData.maxQuantity}
            isConsumable={formData.isConsumable}
            updateMaxQuantity={updateMaxQuantity}
            toggleConsumable={toggleConsumable}
          />

          <Separator />

          <ItemFeaturesSection
            features={features}
            addFeature={addFeature}
            removeFeature={removeFeature}
            updateFeature={updateFeature}
          />

          <Separator />

          <ItemModifiersSection
            modifiers={formData.modifiers}
            onChange={handleModifiersChange}
          />
        </div>
      </div>

      {showActions && (
        <>
          <Separator />

          {/* Actions */}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onCancel}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSubmitting || !formData.name.trim()}
            >
              {isSubmitting ? 'Saving...' : 'Save Item'}
            </Button>
          </div>
        </>
      )}
    </form>
  );
}
