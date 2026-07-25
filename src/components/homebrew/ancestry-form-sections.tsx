/**
 * Ancestry Form Section Components
 *
 * Extracted section components for AncestryForm to reduce complexity.
 */
import { Dna, Plus, Sparkles, Trash2, Users } from 'lucide-react';

import { FeatureModifiersSection } from '@/components/shared/feature-modifiers-section';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { getHomebrewGuidance } from '@/lib/homebrew/guidance';
import type { FeatureStatModifiers } from '@/lib/schemas/core';
import { cn } from '@/lib/utils';

// Predefined physical characteristics from official ancestries
const PHYSICAL_CHARACTERISTIC_SUGGESTIONS = [
  'Pointed ears',
  'Thick protective scales',
  'Luminous eyes',
  'Sharp claws',
  'Natural camouflage',
  'Bioluminescent markings',
  'Thick fur or hair',
  'Horns or antlers',
  'Tail (prehensile or decorative)',
  'Wings (functional or vestigial)',
  'Gills or aquatic features',
  'Elongated limbs',
  'Dense musculature',
  'Crystalline skin',
  'Elemental features',
  'Multiple arms',
  'Extra eyes',
  'Feathers',
  'Natural armor plating',
  'Retractable claws',
] as const;

function SectionHeader({
  icon: Icon,
  tone,
  title,
}: {
  icon: typeof Users;
  tone: string;
  title: string;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <span
        className={cn(
          'flex size-6 shrink-0 items-center justify-center rounded-md',
          tone
        )}
      >
        <Icon className="size-3.5" aria-hidden />
      </span>
      <h3 className="text-sm leading-tight font-medium">{title}</h3>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Basic Info Section
// ─────────────────────────────────────────────────────────────────────────────

interface BasicInfoSectionProps {
  name: string;
  description: string;
  onNameChange: (name: string) => void;
  onDescriptionChange: (description: string) => void;
}

export function AncestryBasicInfoSection({
  name,
  description,
  onNameChange,
  onDescriptionChange,
}: BasicInfoSectionProps) {
  return (
    <section className="border-border/60 space-y-3 rounded-lg border p-3">
      <SectionHeader
        icon={Users}
        tone="bg-amber-500/10 text-amber-600 dark:text-amber-400"
        title="Ancestry Information"
      />

      <div className="space-y-1.5">
        <Label htmlFor="name" className="text-xs">
          Ancestry Name *
        </Label>
        <Input
          id="name"
          value={name}
          onChange={e => onNameChange(e.target.value)}
          placeholder="e.g., Cloudkin"
          required
          className="h-8"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="description" className="text-xs">
          Description *
        </Label>
        <Textarea
          id="description"
          value={description}
          onChange={e => onDescriptionChange(e.target.value)}
          placeholder="Describe this ancestry's culture, origins, and typical traits..."
          rows={3}
          required
        />
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Physical Characteristics Section
// ─────────────────────────────────────────────────────────────────────────────

interface PhysicalCharacteristicsSectionProps {
  heightRange: string;
  lifespan: string;
  characteristics: string[];
  newCharacteristic: string;
  onHeightRangeChange: (value: string) => void;
  onLifespanChange: (value: string) => void;
  onAddCharacteristic: (value: string) => void;
  onRemoveCharacteristic: (index: number) => void;
  onNewCharacteristicChange: (value: string) => void;
  onAddCustomCharacteristic: () => void;
}

export function AncestryPhysicalCharacteristicsSection({
  heightRange,
  lifespan,
  characteristics,
  newCharacteristic,
  onHeightRangeChange,
  onLifespanChange,
  onAddCharacteristic,
  onRemoveCharacteristic,
  onNewCharacteristicChange,
  onAddCustomCharacteristic,
}: PhysicalCharacteristicsSectionProps) {
  return (
    <section className="border-border/60 space-y-3 rounded-lg border p-3">
      <SectionHeader
        icon={Dna}
        tone="bg-cyan-500/10 text-cyan-600 dark:text-cyan-400"
        title="Physical Characteristics"
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="heightRange" className="text-xs">
            Height Range
          </Label>
          <Input
            id="heightRange"
            value={heightRange}
            onChange={e => onHeightRangeChange(e.target.value)}
            placeholder={'e.g., 5\'0" to 6\'4"'}
            className="h-8"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="lifespan" className="text-xs">
            Lifespan
          </Label>
          <Input
            id="lifespan"
            value={lifespan}
            onChange={e => onLifespanChange(e.target.value)}
            placeholder="e.g., 80-120 years"
            className="h-8"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs">Physical Traits</Label>

        {/* Quick-add suggestions */}
        <div className="flex flex-wrap gap-1">
          {PHYSICAL_CHARACTERISTIC_SUGGESTIONS.filter(
            trait => !characteristics.includes(trait)
          )
            .slice(0, 12)
            .map(trait => (
              <Button
                key={trait}
                type="button"
                variant="outline"
                size="sm"
                className="border-border/60 h-7 text-xs hover:bg-cyan-500/10"
                onClick={() => onAddCharacteristic(trait)}
              >
                <Plus className="mr-1 size-3" /> {trait}
              </Button>
            ))}
        </div>

        {/* Selected characteristics */}
        <div className="flex flex-wrap gap-1.5">
          {characteristics.map((char, index) => (
            <Badge
              key={index}
              variant="secondary"
              className="gap-1 border-cyan-500/30 bg-cyan-500/10"
            >
              {char}
              <button
                type="button"
                onClick={() => onRemoveCharacteristic(index)}
                className="hover:text-destructive"
              >
                <Trash2 className="size-3" />
              </button>
            </Badge>
          ))}
        </div>

        {/* Custom input */}
        <div className="flex gap-1.5">
          <Input
            value={newCharacteristic}
            onChange={e => onNewCharacteristicChange(e.target.value)}
            placeholder="Add custom physical trait..."
            className="h-8"
            onKeyDown={e => {
              if (e.key === 'Enter') {
                e.preventDefault();
                onAddCustomCharacteristic();
              }
            }}
          />
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={onAddCustomCharacteristic}
            className="size-8 shrink-0"
          >
            <Plus className="size-4" />
          </Button>
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Feature Section (Top/Bottom)
// ─────────────────────────────────────────────────────────────────────────────

interface FeatureData {
  name: string;
  description: string;
  type: 'primary' | 'secondary';
  modifiers?: FeatureStatModifiers;
}

interface FeatureSectionProps {
  feature: FeatureData;
  onChange: (feature: FeatureData) => void;
  variant: 'primary' | 'secondary';
}

const FEATURE_VARIANT_STYLES = {
  primary: {
    tone: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
    accentText: 'text-violet-500',
  },
  secondary: {
    tone: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
    accentText: 'text-indigo-500',
  },
} as const;

const ANCESTRY_GUIDANCE = getHomebrewGuidance('ancestry');

export function AncestryFeatureSection({
  feature,
  onChange,
  variant,
}: FeatureSectionProps) {
  const isPrimary = variant === 'primary';
  const styles = FEATURE_VARIANT_STYLES[variant];
  const title = isPrimary
    ? 'Top feature — what the ancestry IS'
    : 'Bottom feature — what it DOES';
  const namePlaceholder = isPrimary
    ? 'e.g., Cloud Form'
    : 'e.g., Wind Affinity';

  // Mechanic-category hints from the Homebrew Kit guidance (see guidance.ts)
  const mechanicHint = isPrimary
    ? ANCESTRY_GUIDANCE?.sections[0]?.body
    : ANCESTRY_GUIDANCE?.sections[1]?.body;
  const guardrails = ANCESTRY_GUIDANCE?.sections[2];

  return (
    <section className="border-border/60 space-y-3 rounded-lg border p-3">
      <div className="space-y-1">
        <SectionHeader icon={Sparkles} tone={styles.tone} title={title} />
        {mechanicHint ? (
          <p className="text-muted-foreground text-xs leading-snug">
            {mechanicHint}
          </p>
        ) : null}
        {guardrails ? (
          <p className="text-muted-foreground text-[11px] leading-snug">
            {guardrails.tips.join(' ')} {guardrails.body}
          </p>
        ) : null}
      </div>

      <div className="border-border/60 bg-muted/20 space-y-2.5 rounded-md border p-2.5">
        <div className="space-y-1.5">
          <Label htmlFor={`${variant}FeatureName`} className="text-xs">
            Feature Name *
          </Label>
          <Input
            id={`${variant}FeatureName`}
            value={feature.name}
            onChange={e => onChange({ ...feature, name: e.target.value })}
            placeholder={namePlaceholder}
            required
            className="h-8"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${variant}FeatureDesc`} className="text-xs">
            Description *
          </Label>
          <Textarea
            id={`${variant}FeatureDesc`}
            value={feature.description}
            onChange={e =>
              onChange({ ...feature, description: e.target.value })
            }
            placeholder="Describe what this feature does..."
            rows={3}
            required
          />
        </div>

        <FeatureModifiersSection
          modifiers={feature.modifiers}
          onChange={modifiers => onChange({ ...feature, modifiers })}
          title={
            isPrimary ? 'Top Feature Modifiers' : 'Bottom Feature Modifiers'
          }
          colorClass={styles.accentText}
          showTraits
        />
      </div>
    </section>
  );
}
