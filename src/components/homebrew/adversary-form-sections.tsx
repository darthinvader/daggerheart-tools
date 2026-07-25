/**
 * Adversary Form Sections
 *
 * Extracted section components for the AdversaryForm to reduce complexity.
 */
import {
  Award,
  Heart,
  type LucideIcon,
  Plus,
  Skull,
  Sparkles,
  Swords,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import type { Dispatch, ReactNode, SetStateAction } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { TIERS } from '@/lib/constants';
import { ADVERSARY_ROLE_NOTES } from '@/lib/homebrew/guidance';
import type { HomebrewAdversary } from '@/lib/schemas/homebrew';
import { cn } from '@/lib/utils';

import type { AdversaryFeatureState } from './use-adversary-form-state';

// Constants exported for reuse
const ROLES = [
  'Bruiser',
  'Horde',
  'Leader',
  'Minion',
  'Ranged',
  'Skulk',
  'Social',
  'Solo',
  'Standard',
  'Support',
] as const;

const FEATURE_TYPES = ['Passive', 'Action', 'Reaction', 'Feature'] as const;

export const ATTACK_NAMES = [
  'Bite',
  'Claw',
  'Claws',
  'Club',
  'Daggers',
  'Fangs',
  'Fist Slam',
  'Gore',
  'Proboscis',
  'Slam',
  'Stomp',
  'Strike',
  'Sword',
  'Tail Swipe',
  'Talons',
  'Vines',
  'Web',
] as const;

const ATTACK_RANGES = [
  'Melee',
  'Very Close',
  'Close',
  'Far',
  'Very Far',
] as const;

const PREDEFINED_EXPERIENCES = [
  'Ambusher',
  'Camouflage',
  'Climber',
  'Fearsome',
  'Flight',
  'Huge',
  'Keen Senses',
  'Magical Resistance',
  'Pack Tactics',
  'Poison',
  'Socialite',
  'Stealthy',
  'Swimmer',
  'Throw',
  'Tracker',
  'Tremor Sense',
  'Undead Fortitude',
] as const;

const TONE_ICON: Record<string, string> = {
  red: 'bg-red-500/10 text-red-600 dark:text-red-400',
  pink: 'bg-pink-500/10 text-pink-600 dark:text-pink-400',
  purple: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
  emerald: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  cyan: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
};

function SectionShell({
  icon: Icon,
  tone,
  title,
  action,
  children,
}: {
  icon: LucideIcon;
  tone: keyof typeof TONE_ICON;
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="border-border/60 space-y-3 rounded-lg border p-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-muted-foreground flex items-center gap-2 text-xs font-medium tracking-wide uppercase">
          <span
            className={cn(
              'flex size-6 shrink-0 items-center justify-center rounded-md',
              TONE_ICON[tone]
            )}
          >
            <Icon className="size-3.5" aria-hidden />
          </span>
          {title}
        </h3>
        {action}
      </div>
      {children}
    </section>
  );
}

type AdversaryContent = HomebrewAdversary['content'];

interface BasicInfoSectionProps {
  formData: AdversaryContent;
  setFormData: Dispatch<SetStateAction<AdversaryContent>>;
}

export function AdversaryBasicInfoSection({
  formData,
  setFormData,
}: BasicInfoSectionProps) {
  const roleNote = ADVERSARY_ROLE_NOTES[formData.role];
  return (
    <SectionShell icon={Skull} tone="red" title="Basic Information">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="name" className="text-xs">
            Name *
          </Label>
          <Input
            id="name"
            className="h-8"
            value={formData.name}
            onChange={e =>
              setFormData(prev => ({ ...prev, name: e.target.value }))
            }
            placeholder="e.g. Razortooth Marauder"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1.5">
            <Label className="text-xs">Tier *</Label>
            <Select
              value={String(formData.tier)}
              onValueChange={v =>
                setFormData(prev => ({
                  ...prev,
                  tier: v as typeof formData.tier,
                }))
              }
            >
              <SelectTrigger className="h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TIERS.map(tier => (
                  <SelectItem key={tier} value={tier}>
                    Tier {tier}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Role *</Label>
            <Select
              value={formData.role}
              onValueChange={v =>
                setFormData(prev => ({
                  ...prev,
                  role: v as typeof formData.role,
                }))
              }
            >
              <SelectTrigger className="h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ROLES.map(role => (
                  <SelectItem key={role} value={role}>
                    {role}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {roleNote ? (
        <p className="text-muted-foreground text-[11px] leading-snug">
          {roleNote}
        </p>
      ) : null}

      <div className="space-y-1.5">
        <Label htmlFor="description" className="text-xs">
          Description
        </Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={e =>
            setFormData(prev => ({
              ...prev,
              description: e.target.value,
            }))
          }
          placeholder="What does it look like? What does it want?"
          rows={3}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="motives" className="text-xs">
          Motives &amp; Tactics
        </Label>
        <Textarea
          id="motives"
          value={formData.motivesAndTactics ?? ''}
          onChange={e =>
            setFormData(prev => ({
              ...prev,
              motivesAndTactics: e.target.value,
            }))
          }
          placeholder="What drives this adversary? How do they fight?"
          rows={2}
        />
      </div>
    </SectionShell>
  );
}

interface CombatStatsSectionProps {
  formData: AdversaryContent;
  setFormData: Dispatch<SetStateAction<AdversaryContent>>;
  updateThreshold: (type: 'major' | 'severe', value: string) => void;
  getThresholdValue: (
    data: AdversaryContent,
    type: 'major' | 'severe'
  ) => string;
  getMassiveThreshold: (data: AdversaryContent) => string;
  thresholdError?: string;
}

export function AdversaryCombatStatsSection({
  formData,
  setFormData,
  updateThreshold,
  getThresholdValue,
  getMassiveThreshold,
  thresholdError,
}: CombatStatsSectionProps) {
  return (
    <SectionShell icon={Heart} tone="pink" title="Combat Stats">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="hp" className="text-xs">
            Hit Points *
          </Label>
          <Input
            id="hp"
            type="number"
            min={1}
            className="h-8 tabular-nums"
            value={formData.hp}
            onChange={e =>
              setFormData(prev => ({
                ...prev,
                hp: parseInt(e.target.value, 10) || 1,
              }))
            }
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="stress" className="text-xs">
            Stress *
          </Label>
          <Input
            id="stress"
            type="number"
            min={0}
            className="h-8 tabular-nums"
            value={formData.stress}
            onChange={e =>
              setFormData(prev => ({
                ...prev,
                stress: parseInt(e.target.value, 10) || 0,
              }))
            }
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="difficulty" className="text-xs">
            Difficulty *
          </Label>
          <Input
            id="difficulty"
            type="number"
            min={1}
            className="h-8 tabular-nums"
            value={formData.difficulty}
            onChange={e =>
              setFormData(prev => ({
                ...prev,
                difficulty: parseInt(e.target.value, 10) || 10,
              }))
            }
            required
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs">Damage Thresholds</Label>
        <div className="grid grid-cols-3 gap-2">
          <div className="space-y-1">
            <span className="text-muted-foreground text-[11px]">Major</span>
            <Input
              type="number"
              min={1}
              value={getThresholdValue(formData, 'major')}
              onChange={e => updateThreshold('major', e.target.value)}
              placeholder="5"
              className={cn(
                'h-8 tabular-nums',
                thresholdError && 'border-destructive'
              )}
            />
            {thresholdError && (
              <p className="text-destructive text-xs">{thresholdError}</p>
            )}
          </div>
          <div className="space-y-1">
            <span className="text-muted-foreground text-[11px]">Severe</span>
            <Input
              type="number"
              min={1}
              value={getThresholdValue(formData, 'severe')}
              onChange={e => updateThreshold('severe', e.target.value)}
              placeholder="10"
              className="h-8 tabular-nums"
            />
          </div>
          <div className="space-y-1">
            <span className="text-muted-foreground text-[11px]">
              Massive (2× Severe)
            </span>
            <div className="bg-muted border-border/60 flex h-8 items-center rounded-md border px-2.5 text-sm tabular-nums">
              {getMassiveThreshold(formData)}
            </div>
          </div>
        </div>
      </div>
    </SectionShell>
  );
}

interface AttackSectionProps {
  formData: AdversaryContent;
  setFormData: Dispatch<SetStateAction<AdversaryContent>>;
  attackNameMode: 'preset' | 'custom';
  setAttackNameMode: Dispatch<SetStateAction<'preset' | 'custom'>>;
  modifierError?: string;
  damageError?: string;
}

export function AdversaryAttackSection({
  formData,
  setFormData,
  attackNameMode,
  setAttackNameMode,
  modifierError,
  damageError,
}: AttackSectionProps) {
  return (
    <SectionShell icon={Swords} tone="red" title="Attack">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-xs">Attack Name *</Label>
          <Select
            value={
              attackNameMode === 'custom' ? 'custom' : formData.attack.name
            }
            onValueChange={v => {
              if (v === 'custom') {
                setAttackNameMode('custom');
              } else {
                setAttackNameMode('preset');
                setFormData(prev => ({
                  ...prev,
                  attack: { ...prev.attack, name: v },
                }));
              }
            }}
          >
            <SelectTrigger className="h-8">
              <SelectValue placeholder="Select attack name" />
            </SelectTrigger>
            <SelectContent>
              {ATTACK_NAMES.map(name => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
              <SelectItem value="custom">Custom...</SelectItem>
            </SelectContent>
          </Select>
          {attackNameMode === 'custom' && (
            <Input
              className="h-8"
              value={formData.attack.name}
              onChange={e =>
                setFormData(prev => ({
                  ...prev,
                  attack: { ...prev.attack, name: e.target.value },
                }))
              }
              placeholder="Custom attack name"
              required
            />
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="attackModifier" className="text-xs">
            Modifier *
          </Label>
          <Input
            id="attackModifier"
            className={cn('h-8', modifierError && 'border-destructive')}
            value={String(formData.attack.modifier)}
            onChange={e =>
              setFormData(prev => ({
                ...prev,
                attack: { ...prev.attack, modifier: e.target.value },
              }))
            }
            placeholder="+2"
            required
          />
          {modifierError && (
            <p className="text-destructive text-xs">{modifierError}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs">Range *</Label>
          <Select
            value={formData.attack.range}
            onValueChange={v =>
              setFormData(prev => ({
                ...prev,
                attack: { ...prev.attack, range: v },
              }))
            }
          >
            <SelectTrigger className="h-8">
              <SelectValue placeholder="Select range" />
            </SelectTrigger>
            <SelectContent>
              {ATTACK_RANGES.map(range => (
                <SelectItem key={range} value={range}>
                  {range}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="attackDamage" className="text-xs">
            Damage *
          </Label>
          <Input
            id="attackDamage"
            className={cn('h-8', damageError && 'border-destructive')}
            value={formData.attack.damage}
            onChange={e =>
              setFormData(prev => ({
                ...prev,
                attack: { ...prev.attack, damage: e.target.value },
              }))
            }
            placeholder="1d6+2"
            required
          />
          {damageError && (
            <p className="text-destructive text-xs">{damageError}</p>
          )}
        </div>
      </div>
    </SectionShell>
  );
}

interface FeaturesSectionProps {
  features: AdversaryFeatureState[];
  addFeature: () => void;
  removeFeature: (id: string) => void;
  updateFeature: (id: string, updates: Partial<AdversaryFeatureState>) => void;
}

export function AdversaryFeaturesSection({
  features,
  addFeature,
  removeFeature,
  updateFeature,
}: FeaturesSectionProps) {
  return (
    <SectionShell
      icon={Sparkles}
      tone="purple"
      title="Features"
      action={
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-7 text-xs"
          onClick={addFeature}
        >
          <Plus className="mr-1 size-3.5" /> Add Feature
        </Button>
      }
    >
      {features.length === 0 ? (
        <p className="text-muted-foreground text-xs">No features added yet.</p>
      ) : (
        <div className="space-y-2">
          {features.map(feature => (
            <div
              key={feature.id}
              className="border-border/60 space-y-2 rounded-md border p-2.5"
            >
              <div className="flex items-start gap-2">
                <div className="flex-1 space-y-2">
                  <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
                    <Input
                      className="h-8"
                      value={feature.name}
                      onChange={e =>
                        updateFeature(feature.id, {
                          name: e.target.value,
                        })
                      }
                      placeholder="Feature name"
                    />
                    <Select
                      value={feature.type}
                      onValueChange={v =>
                        updateFeature(feature.id, { type: v })
                      }
                    >
                      <SelectTrigger className="h-8 w-28">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {FEATURE_TYPES.map(type => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Textarea
                    value={feature.description}
                    onChange={e =>
                      updateFeature(feature.id, {
                        description: e.target.value,
                      })
                    }
                    placeholder="Feature description..."
                    rows={2}
                  />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeFeature(feature.id)}
                  className="text-destructive size-7"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </SectionShell>
  );
}

interface ExperiencesSectionProps {
  experiences: string[];
  customExperience: string;
  setCustomExperience: Dispatch<SetStateAction<string>>;
  addExperience: (exp: string) => void;
  removeExperience: (index: number) => void;
}

export function AdversaryExperiencesSection({
  experiences,
  customExperience,
  setCustomExperience,
  addExperience,
  removeExperience,
}: ExperiencesSectionProps) {
  return (
    <SectionShell icon={Award} tone="emerald" title="Experiences">
      {/* Current experiences */}
      {experiences.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {experiences.map((exp, i) => (
            <Badge
              key={i}
              variant="secondary"
              className="gap-1 border-emerald-500/20 bg-emerald-500/5"
            >
              {exp}
              <button
                type="button"
                onClick={() => removeExperience(i)}
                className="hover:text-destructive"
              >
                <X className="size-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}

      {/* Quick-add predefined experiences */}
      <div className="space-y-1.5">
        <span className="text-muted-foreground text-[11px] font-medium">
          Quick Add
        </span>
        <div className="flex flex-wrap gap-1">
          {PREDEFINED_EXPERIENCES.map(exp => (
            <Button
              key={exp}
              type="button"
              variant="outline"
              size="sm"
              className={cn(
                'h-7 text-xs',
                experiences.includes(exp) && 'opacity-50'
              )}
              disabled={experiences.includes(exp)}
              onClick={() => addExperience(exp)}
            >
              {exp}
            </Button>
          ))}
        </div>
      </div>

      {/* Custom experience input */}
      <div className="flex gap-2">
        <Input
          className="h-8"
          value={customExperience}
          onChange={e => setCustomExperience(e.target.value)}
          placeholder="Add custom experience..."
          onKeyDown={e => {
            if (e.key === 'Enter') {
              e.preventDefault();
              if (customExperience.trim()) {
                addExperience(customExperience);
                setCustomExperience('');
              }
            }
          }}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8"
          onClick={() => {
            if (customExperience.trim()) {
              addExperience(customExperience);
              setCustomExperience('');
            }
          }}
        >
          Add
        </Button>
      </div>
    </SectionShell>
  );
}

interface TagsSectionProps {
  tags: string[];
  newTag: string;
  setNewTag: Dispatch<SetStateAction<string>>;
  addTag: () => void;
  removeTag: (tag: string) => void;
}

export function AdversaryTagsSection({
  tags,
  newTag,
  setNewTag,
  addTag,
  removeTag,
}: TagsSectionProps) {
  return (
    <SectionShell icon={Tag} tone="cyan" title="Tags">
      <div className="flex flex-wrap gap-1.5">
        {tags.map(tag => (
          <Badge
            key={tag}
            variant="secondary"
            className="gap-1 border-cyan-500/20 bg-cyan-500/5"
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="hover:text-destructive"
            >
              <X className="size-3" />
            </button>
          </Badge>
        ))}
      </div>
      <div className="flex gap-2">
        <Input
          className="h-8"
          value={newTag}
          onChange={e => setNewTag(e.target.value)}
          placeholder="Add tag..."
          onKeyDown={e => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addTag();
            }
          }}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8"
          onClick={addTag}
        >
          Add
        </Button>
      </div>
    </SectionShell>
  );
}
