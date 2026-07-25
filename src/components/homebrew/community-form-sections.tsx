/**
 * Community Form Section Components
 *
 * Extracted section components for the community form to reduce complexity.
 */
import { Home, Plus, Sparkles, Trash2, Users } from 'lucide-react';

import { FeatureModifiersSection } from '@/components/shared/feature-modifiers-section';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { FeatureStatModifiers } from '@/lib/schemas/core';
import { cn } from '@/lib/utils';

// =====================================================================================
// Constants
// =====================================================================================

const COMMON_TRAIT_SUGGESTIONS = [
  'amiable',
  'ambitious',
  'benevolent',
  'bold',
  'calculating',
  'candid',
  'clever',
  'composed',
  'conniving',
  'cooperative',
  'direct',
  'eloquent',
  'elusive',
  'enterprising',
  'exuberant',
  'fierce',
  'formidable',
  'hardy',
  'indomitable',
  'innovative',
  'inquisitive',
  'inscrutable',
  'loyal',
  'magnanimous',
  'mirthful',
  'nurturing',
  'ostentatious',
  'patient',
  'pensive',
  'perceptive',
  'prudent',
  'reclusive',
  'reliable',
  'reserved',
  'resolute',
  'resourceful',
  'rhapsodic',
  'sagacious',
  'sardonic',
  'savvy',
  'shrewd',
  'stoic',
  'stubborn',
  'tenacious',
  'unflappable',
  'unorthodox',
  'unpretentious',
  'vibrant',
  'weathered',
  'witty',
] as const;

function SectionHeader({
  icon: Icon,
  tone,
  title,
}: {
  icon: typeof Home;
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

// =====================================================================================
// CommunityInfoSection
// =====================================================================================

interface CommunityInfoSectionProps {
  name: string;
  description: string;
  onNameChange: (name: string) => void;
  onDescriptionChange: (description: string) => void;
}

export function CommunityInfoSection({
  name,
  description,
  onNameChange,
  onDescriptionChange,
}: CommunityInfoSectionProps) {
  return (
    <section className="border-border/60 space-y-3 rounded-lg border p-3">
      <SectionHeader
        icon={Home}
        tone="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
        title="Community Information"
      />

      <div className="space-y-1.5">
        <Label htmlFor="name" className="text-xs">
          Community Name *
        </Label>
        <Input
          id="name"
          value={name}
          onChange={e => onNameChange(e.target.value)}
          placeholder="e.g., Stormwatchers"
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
          value={description ?? ''}
          onChange={e => onDescriptionChange(e.target.value)}
          placeholder="Describe this community's culture, values, and way of life..."
          rows={4}
          required
        />
      </div>
    </section>
  );
}

// =====================================================================================
// CommonTraitsSection
// =====================================================================================

interface CommonTraitsSectionProps {
  commonTraits: string[];
  newTrait: string;
  setNewTrait: (value: string) => void;
  addTrait: (trait: string) => void;
  addCustomTrait: () => void;
  removeTrait: (trait: string) => void;
}

export function CommonTraitsSection({
  commonTraits,
  newTrait,
  setNewTrait,
  addTrait,
  addCustomTrait,
  removeTrait,
}: CommonTraitsSectionProps) {
  return (
    <section className="border-border/60 space-y-3 rounded-lg border p-3">
      <div className="space-y-1">
        <SectionHeader
          icon={Users}
          tone="bg-teal-500/10 text-teal-600 dark:text-teal-400"
          title="Common Traits"
        />
        <p className="text-muted-foreground text-xs leading-snug">
          Characteristics commonly found among members of this community.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {commonTraits.map(trait => (
          <Badge
            key={trait}
            variant="secondary"
            className="gap-1 border-teal-500/30 bg-teal-500/10 capitalize"
          >
            {trait}
            <button
              type="button"
              onClick={() => removeTrait(trait)}
              className="hover:text-destructive"
            >
              <Trash2 className="size-3" />
            </button>
          </Badge>
        ))}
      </div>

      <div className="space-y-1.5">
        <Label className="text-muted-foreground text-xs">Quick Add</Label>
        <div className="flex flex-wrap gap-1">
          {COMMON_TRAIT_SUGGESTIONS.filter(t => !commonTraits.includes(t))
            .slice(0, 12)
            .map(trait => (
              <Button
                key={trait}
                type="button"
                variant="outline"
                size="sm"
                className="border-border/60 h-7 text-xs capitalize hover:bg-teal-500/10"
                onClick={() => addTrait(trait)}
              >
                <Plus className="mr-1 size-3" /> {trait}
              </Button>
            ))}
        </div>
      </div>

      <div className="flex gap-1.5">
        <Input
          value={newTrait}
          onChange={e => setNewTrait(e.target.value)}
          placeholder="Custom trait (e.g., Resourceful)"
          className="h-8"
          onKeyDown={e => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addCustomTrait();
            }
          }}
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={addCustomTrait}
          className="size-8 shrink-0"
        >
          <Plus className="size-4" />
        </Button>
      </div>
    </section>
  );
}

// =====================================================================================
// CommunityFeatureSection
// =====================================================================================

interface CommunityFeatureSectionProps {
  featureName: string;
  featureDescription: string;
  featureModifiers?: FeatureStatModifiers;
  onFeatureNameChange: (name: string) => void;
  onFeatureDescriptionChange: (description: string) => void;
  onModifiersChange: (modifiers?: FeatureStatModifiers) => void;
}

export function CommunityFeatureSection({
  featureName,
  featureDescription,
  featureModifiers,
  onFeatureNameChange,
  onFeatureDescriptionChange,
  onModifiersChange,
}: CommunityFeatureSectionProps) {
  return (
    <section className="border-border/60 space-y-3 rounded-lg border p-3">
      <div className="space-y-1">
        <SectionHeader
          icon={Sparkles}
          tone="bg-purple-500/10 text-purple-600 dark:text-purple-400"
          title="Community Feature"
        />
        <p className="text-muted-foreground text-xs leading-snug">
          The special ability granted to characters from this community.
        </p>
      </div>

      <div className="border-border/60 bg-muted/20 space-y-2.5 rounded-md border p-2.5">
        <div className="space-y-1.5">
          <Label htmlFor="featureName" className="text-xs">
            Feature Name *
          </Label>
          <Input
            id="featureName"
            value={featureName}
            onChange={e => onFeatureNameChange(e.target.value)}
            placeholder="e.g., Storm Reader"
            required
            className="h-8"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="featureDesc" className="text-xs">
            Description *
          </Label>
          <Textarea
            id="featureDesc"
            value={featureDescription}
            onChange={e => onFeatureDescriptionChange(e.target.value)}
            placeholder="Describe what this feature does..."
            rows={4}
            required
          />
          <p className="text-muted-foreground text-[11px] leading-snug">
            Frame it as: “I’m &lt;community&gt;, so of course I know how to…”
          </p>
        </div>

        <FeatureModifiersSection
          modifiers={featureModifiers}
          onChange={onModifiersChange}
          title="Feature Modifiers"
          colorClass="text-purple-500"
          showTraits
        />
      </div>
    </section>
  );
}
