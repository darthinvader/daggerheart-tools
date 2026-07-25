/**
 * Homebrew Domain Card Form
 *
 * Form for creating and editing homebrew domain cards.
 */
import { useCallback, useMemo } from 'react';

import { GuidancePanel } from '@/components/homebrew/guidance-panel';
import { FeatureModifiersSection } from '@/components/shared/feature-modifiers-section';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { lintDomainCardBalance } from '@/lib/homebrew/balance-lint';
import { getHomebrewGuidance } from '@/lib/homebrew/guidance';
import { lintKeyTermFields } from '@/lib/homebrew/key-terms-lint';
import type { HomebrewDomainCard } from '@/lib/schemas/homebrew';
import {
  BasicInfoSection,
  CostsSection,
  DescriptionSection,
  DOMAIN_COLORS,
  TagsSection,
} from './domain-card-form-sections';
import {
  useDomainCardFormData,
  useModifierManagement,
  useTagManagement,
} from './use-domain-card-form-state';

interface DomainCardFormProps {
  initialData?: HomebrewDomainCard['content'];
  onSubmit: (data: HomebrewDomainCard['content']) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
  /** False when the host renders its own footer actions (inline panel). */
  showActions?: boolean;
}

export function DomainCardForm({
  initialData,
  onSubmit,
  onCancel,
  isSubmitting = false,
  showActions = true,
}: DomainCardFormProps) {
  const { formData, updateField, updateOptionalNumber } =
    useDomainCardFormData(initialData);
  const {
    tags,
    newTag,
    setNewTag,
    addTag,
    removeTag,
    addSuggestion,
    handleKeyDown,
  } = useTagManagement(initialData?.tags);
  const { modifiers, cleanModifiers, setFromFeatureModifiers } =
    useModifierManagement(initialData?.modifiers);

  const buildContent = useCallback(
    (): HomebrewDomainCard['content'] => ({
      ...formData,
      tags: tags.filter(t => t.trim()),
      modifiers: cleanModifiers(),
    }),
    [formData, tags, cleanModifiers]
  );

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      onSubmit(buildContent());
    },
    [buildContent, onSubmit]
  );

  const domainStyle = DOMAIN_COLORS[formData.domain] ?? DOMAIN_COLORS.Arcana;
  const isSubmitDisabled = isSubmitting || !formData.name.trim();
  const submitLabel = isSubmitting ? 'Saving...' : 'Save Domain Card';

  const balanceIssues = useMemo(
    () =>
      lintDomainCardBalance({
        level: formData.level,
        recallCost: formData.recallCost,
        type: String(formData.type).toLowerCase(),
      }),
    [formData.level, formData.recallCost, formData.type]
  );

  const termIssues = useMemo(
    () =>
      lintKeyTermFields({
        name: formData.name,
        description: formData.description,
      }),
    [formData.name, formData.description]
  );

  // Domain-structure copy condensed from the Homebrew Kit guidance data.
  const structureHint = useMemo(() => {
    const structure = getHomebrewGuidance('domain_card')?.sections.find(
      s => s.title === 'Structure'
    );
    const base =
      structure?.body.split('.')[0] ??
      '21 cards per domain: 3 at level 1, 2 each at levels 2–10';
    return `${base}; level 7 is the X-Touched card`;
  }, []);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="pr-1">
        <div className="space-y-4">
          <GuidancePanel
            contentType="domain_card"
            issues={balanceIssues}
            termIssues={termIssues}
          />

          <BasicInfoSection
            name={formData.name}
            domain={formData.domain}
            type={formData.type}
            level={formData.level}
            domainStyle={domainStyle}
            levelHint={structureHint}
            updateField={updateField}
          />

          <CostsSection
            hopeCost={formData.hopeCost}
            stressCost={formData.stressCost}
            recallCost={formData.recallCost}
            updateOptionalNumber={updateOptionalNumber}
          />

          <DescriptionSection
            description={formData.description}
            updateField={updateField}
          />

          <TagsSection
            tags={tags}
            newTag={newTag}
            setNewTag={setNewTag}
            addTag={addTag}
            removeTag={removeTag}
            addSuggestion={addSuggestion}
            handleKeyDown={handleKeyDown}
            domainStyle={domainStyle}
          />

          <Separator />

          <FeatureModifiersSection
            modifiers={
              modifiers as
                | import('@/lib/schemas/core').FeatureStatModifiers
                | undefined
            }
            onChange={setFromFeatureModifiers}
            title="Stat Modifiers"
            showTraits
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
            <Button type="submit" size="sm" disabled={isSubmitDisabled}>
              {submitLabel}
            </Button>
          </div>
        </>
      )}
    </form>
  );
}
