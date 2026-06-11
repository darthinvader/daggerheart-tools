import { Plus, Sparkles, Trash2 } from 'lucide-react';
import { useCallback, useState } from 'react';

import { BuildCustomFeaturesEditor } from '@/components/character-sheet/sections/build-combat-editors';
import { EditableSection } from '@/components/shared/editable-section';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { CustomFeature } from '@/lib/schemas/character-state';
import { cn } from '@/lib/utils';

interface CustomFeaturesDisplayProps {
  features: CustomFeature[];
  onChange?: (features: CustomFeature[]) => void;
  className?: string;
  readOnly?: boolean;
}

function createEmptyFeature(): CustomFeature {
  return {
    name: '',
    description: '',
    level: 1,
  };
}

function FeatureEditor({
  feature,
  index,
  onChange,
  onRemove,
}: {
  feature: CustomFeature;
  index: number;
  onChange: (index: number, feature: CustomFeature) => void;
  onRemove: (index: number) => void;
}) {
  return (
    <div className="space-y-3 rounded-lg border p-3">
      <div className="flex items-start justify-between gap-2">
        <Label className="text-muted-foreground text-xs">
          Custom feature {index + 1}
        </Label>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-destructive h-7 px-2"
          onClick={() => onRemove(index)}
          aria-label={`Remove custom feature ${index + 1}`}
        >
          <Trash2 className="size-3.5" />
        </Button>
      </div>
      <Input
        value={feature.name}
        placeholder="Feature name"
        onChange={e => onChange(index, { ...feature, name: e.target.value })}
      />
      <Textarea
        value={feature.description}
        placeholder="What does this feature do?"
        rows={3}
        onChange={e =>
          onChange(index, { ...feature, description: e.target.value })
        }
      />
      <div className="grid grid-cols-2 gap-2">
        <div>
          <Label className="text-xs">Level gained</Label>
          <Input
            type="number"
            min={1}
            max={10}
            value={feature.level}
            onChange={e =>
              onChange(index, {
                ...feature,
                level: Number.parseInt(e.target.value, 10) || 1,
              })
            }
          />
        </div>
        <div>
          <Label className="text-xs">Unlock condition (optional)</Label>
          <Input
            value={feature.unlockCondition ?? ''}
            placeholder="e.g. Level 5"
            onChange={e =>
              onChange(index, {
                ...feature,
                unlockCondition: e.target.value || undefined,
              })
            }
          />
        </div>
      </div>
    </div>
  );
}

function FeatureList({ features }: { features: CustomFeature[] }) {
  if (features.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">
        No custom features yet. Add house rules, campaign rewards, or other
        abilities not covered by your class or ancestry.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {features.map((feature, index) => (
        <div key={index} className="rounded-lg border p-3">
          <div className="flex items-center gap-2">
            <span className="font-medium">{feature.name}</span>
            <span className="text-muted-foreground text-xs">
              Lvl {feature.level}
            </span>
          </div>
          <p className="text-muted-foreground mt-1 text-sm whitespace-pre-wrap">
            {feature.description}
          </p>
          {feature.unlockCondition && (
            <p className="text-muted-foreground mt-1 text-xs">
              Unlock: {feature.unlockCondition}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

/** Always-inline editor for grid panels — matches ExperiencesEditor rhythm. */
export function CustomFeaturesEditor({
  features,
  onChange,
  className,
  readOnly = false,
}: CustomFeaturesDisplayProps) {
  if (readOnly || !onChange) {
    return <FeatureList features={features} />;
  }

  return (
    <BuildCustomFeaturesEditor
      features={features}
      onChange={onChange}
      className={className}
    />
  );
}

export function CustomFeaturesDisplay({
  features,
  onChange,
  className,
  readOnly = false,
}: CustomFeaturesDisplayProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<CustomFeature[]>(features);

  const handleEditToggle = useCallback(() => {
    if (!isEditing) setDraft(features);
    setIsEditing(prev => !prev);
  }, [features, isEditing]);

  const handleSave = useCallback(() => {
    onChange?.(draft.filter(f => f.name.trim() && f.description.trim()));
  }, [draft, onChange]);

  const updateFeature = useCallback((index: number, feature: CustomFeature) => {
    setDraft(prev => prev.map((f, i) => (i === index ? feature : f)));
  }, []);

  const removeFeature = useCallback((index: number) => {
    setDraft(prev => prev.filter((_, i) => i !== index));
  }, []);

  const addFeature = useCallback(() => {
    setDraft(prev => [...prev, createEmptyFeature()]);
  }, []);

  return (
    <EditableSection
      title="Custom Features"
      icon={Sparkles}
      isEditing={isEditing}
      onEditToggle={handleEditToggle}
      onSave={handleSave}
      showEditButton={!readOnly && Boolean(onChange)}
      className={cn(className)}
      editTitle="Edit Custom Features"
      editDescription="Track optional abilities from your table, campaign rewards, or narrative gifts."
      editContent={
        <div className="space-y-3">
          {draft.map((feature, index) => (
            <FeatureEditor
              key={index}
              feature={feature}
              index={index}
              onChange={updateFeature}
              onRemove={removeFeature}
            />
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addFeature}
          >
            <Plus className="mr-1 size-3.5" />
            Add feature
          </Button>
        </div>
      }
    >
      <FeatureList features={features} />
    </EditableSection>
  );
}
