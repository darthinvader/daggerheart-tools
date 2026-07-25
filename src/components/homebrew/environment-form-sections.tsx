/**
 * Environment Form Section Components
 *
 * Extracted section components for EnvironmentForm to reduce complexity.
 */
import {
  AlertTriangle,
  type LucideIcon,
  Map,
  Plus,
  Skull,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { ReactNode } from 'react';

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
import type { HomebrewEnvironment } from '@/lib/schemas/homebrew';
import { cn } from '@/lib/utils';

const TYPES = ['Exploration', 'Event', 'Social', 'Traversal'] as const;

export interface FeatureState {
  id: string;
  name: string;
  type: string;
  description: string;
  /** One plot-hook question per line (SRD italicized feature questions). */
  questions: string;
}

const TONE_ICON: Record<string, string> = {
  emerald: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  amber: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  purple: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
  red: 'bg-red-500/10 text-red-600 dark:text-red-400',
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

// ─────────────────────────────────────────────────────────────────────────────
// Basic Info Section
// ─────────────────────────────────────────────────────────────────────────────

interface BasicInfoSectionProps {
  formData: HomebrewEnvironment['content'];
  onFormDataChange: (
    updater: (
      prev: HomebrewEnvironment['content']
    ) => HomebrewEnvironment['content']
  ) => void;
}

export function EnvironmentBasicInfoSection({
  formData,
  onFormDataChange,
}: BasicInfoSectionProps) {
  return (
    <SectionShell icon={Map} tone="emerald" title="Basic Information">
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
              onFormDataChange(prev => ({ ...prev, name: e.target.value }))
            }
            placeholder="Environment name"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1.5">
            <Label className="text-xs">Tier *</Label>
            <Select
              value={String(formData.tier)}
              onValueChange={v =>
                onFormDataChange(prev => ({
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
            <Label className="text-xs">Type *</Label>
            <Select
              value={String(formData.type)}
              onValueChange={v =>
                onFormDataChange(prev => ({
                  ...prev,
                  type: v as typeof formData.type,
                }))
              }
            >
              <SelectTrigger className="h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TYPES.map(type => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="description" className="text-xs">
          Description *
        </Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={e =>
            onFormDataChange(prev => ({
              ...prev,
              description: e.target.value,
            }))
          }
          placeholder="Describe the environment..."
          rows={3}
          required
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="difficulty" className="text-xs">
          Difficulty
        </Label>
        <Input
          id="difficulty"
          type="number"
          min={1}
          className="h-8 tabular-nums"
          value={
            typeof formData.difficulty === 'number' ? formData.difficulty : ''
          }
          onChange={e =>
            onFormDataChange(prev => ({
              ...prev,
              difficulty: e.target.value ? parseInt(e.target.value, 10) : 12,
            }))
          }
          placeholder="12"
        />
      </div>
    </SectionShell>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Impulses Section
// ─────────────────────────────────────────────────────────────────────────────

interface ImpulsesSectionProps {
  impulses: string[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  onUpdate: (index: number, value: string) => void;
}

export function EnvironmentImpulsesSection({
  impulses,
  onAdd,
  onRemove,
  onUpdate,
}: ImpulsesSectionProps) {
  return (
    <SectionShell
      icon={AlertTriangle}
      tone="amber"
      title="Impulses"
      action={
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-7 text-xs"
          onClick={onAdd}
        >
          <Plus className="mr-1 size-3.5" /> Add Impulse
        </Button>
      }
    >
      <p className="text-muted-foreground text-xs">
        What does this environment want to do? How does it threaten or challenge
        the players?
      </p>

      {impulses.length === 0 ? (
        <p className="text-muted-foreground text-xs italic">
          No impulses added yet.
        </p>
      ) : (
        <div className="space-y-2">
          {impulses.map((impulse, i) => (
            <div key={i} className="flex items-center gap-2">
              <Input
                className="h-8"
                value={impulse}
                onChange={e => onUpdate(i, e.target.value)}
                placeholder="e.g., To trap and confuse intruders"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => onRemove(i)}
                className="text-destructive size-7"
              >
                <X className="size-3.5" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </SectionShell>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Features Section
// ─────────────────────────────────────────────────────────────────────────────

interface FeaturesSectionProps {
  features: FeatureState[];
  onAdd: () => void;
  onRemove: (id: string) => void;
  onUpdate: (id: string, updates: Partial<FeatureState>) => void;
}

export function EnvironmentFeaturesSection({
  features,
  onAdd,
  onRemove,
  onUpdate,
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
          onClick={onAdd}
        >
          <Plus className="mr-1 size-3.5" /> Add Feature
        </Button>
      }
    >
      {features.length === 0 ? (
        <p className="text-muted-foreground text-xs italic">
          No features added yet.
        </p>
      ) : (
        <div className="space-y-2">
          {features.map(feature => (
            <div
              key={feature.id}
              className="border-border/60 space-y-2 rounded-md border p-2.5"
            >
              <div className="flex items-start gap-2">
                <div className="flex-1 space-y-2">
                  <Input
                    className="h-8"
                    value={feature.name}
                    onChange={e =>
                      onUpdate(feature.id, { name: e.target.value })
                    }
                    placeholder="Feature name"
                  />
                  <Textarea
                    value={feature.description}
                    onChange={e =>
                      onUpdate(feature.id, { description: e.target.value })
                    }
                    placeholder="Feature description..."
                    rows={2}
                  />
                  <div className="space-y-1">
                    <span className="text-muted-foreground text-[11px] font-medium">
                      Feature questions (one per line)
                    </span>
                    <Textarea
                      value={feature.questions}
                      onChange={e =>
                        onUpdate(feature.id, { questions: e.target.value })
                      }
                      placeholder="What lurks in the flooded tunnels?"
                      rows={2}
                    />
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => onRemove(feature.id)}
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

// ─────────────────────────────────────────────────────────────────────────────
// Adversaries Section
// ─────────────────────────────────────────────────────────────────────────────

interface AdversariesSectionProps {
  adversaries: string[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  onUpdate: (index: number, value: string) => void;
}

export function EnvironmentAdversariesSection({
  adversaries,
  onAdd,
  onRemove,
  onUpdate,
}: AdversariesSectionProps) {
  return (
    <SectionShell
      icon={Skull}
      tone="red"
      title="Potential Adversaries"
      action={
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-7 text-xs"
          onClick={onAdd}
        >
          <Plus className="mr-1 size-3.5" /> Add Adversary
        </Button>
      }
    >
      {adversaries.length === 0 ? (
        <p className="text-muted-foreground text-xs italic">
          No adversaries added yet.
        </p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {adversaries.map((adv, i) => (
            <div key={i} className="flex items-center gap-1">
              <Input
                value={adv}
                onChange={e => onUpdate(i, e.target.value)}
                placeholder="Adversary name"
                className="h-8 w-40"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => onRemove(i)}
                className="text-destructive size-7"
              >
                <X className="size-3.5" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </SectionShell>
  );
}
