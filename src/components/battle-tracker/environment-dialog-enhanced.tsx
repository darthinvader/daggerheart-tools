import {
  Crosshair,
  Lightbulb,
  MapPin,
  Plus,
  Search,
  Skull,
  X,
  Zap,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { TIERS } from '@/lib/constants';
import type { Environment } from '@/lib/schemas/environments';
import { cn } from '@/lib/utils';

const TIER_OPTIONS = ['All', ...TIERS] as const;
const TYPE_OPTIONS = [
  'All',
  'Exploration',
  'Event',
  'Social',
  'Traversal',
] as const;

// ============== Style Constants ==============

const TIER_COLORS: Record<string, string> = {
  '1': 'bg-green-500/20 text-green-700 dark:text-green-400',
  '2': 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-400',
  '3': 'bg-orange-500/20 text-orange-700 dark:text-orange-400',
  '4': 'bg-red-500/20 text-red-700 dark:text-red-400',
};

const TYPE_ICONS: Record<string, string> = {
  Exploration: '🗺️',
  Event: '⚡',
  Social: '💬',
  Traversal: '🚶',
};

const FEATURE_TYPE_COLORS: Record<string, string> = {
  Passive: 'bg-gray-500/20 text-gray-700 dark:text-gray-300',
  Action: 'bg-green-500/20 text-green-700 dark:text-green-400',
  Reaction: 'bg-blue-500/20 text-blue-700 dark:text-blue-400',
  Feature: 'bg-purple-500/20 text-purple-700 dark:text-purple-400',
};

// ============== Feature helpers ==============

type EnvironmentFeature =
  | string
  | { name: string; type?: string; description?: string };

function getEnvFeatureType(f: EnvironmentFeature): string {
  if (typeof f === 'string') {
    if (f.includes('Passive')) return 'Passive';
    if (f.includes('Action')) return 'Action';
    if (f.includes('Reaction')) return 'Reaction';
    return 'Feature';
  }
  return f.type ?? 'Feature';
}

function getFeatureQuestions(f: EnvironmentFeature): string[] {
  // `questions` is optional on the schema; tolerate datasets that lack it.
  if (typeof f === 'string' || !('questions' in f)) return [];
  const questions = (f as { questions?: unknown }).questions;
  return Array.isArray(questions)
    ? questions.filter((q): q is string => typeof q === 'string')
    : [];
}

function EnvironmentFeatureItem({ feature }: { feature: EnvironmentFeature }) {
  const featureName =
    typeof feature === 'string' ? feature.split(' - ')[0] : feature.name;
  const featureDesc =
    typeof feature === 'string' ? feature : feature.description;
  const featureType = getEnvFeatureType(feature);
  const questions = getFeatureQuestions(feature);
  const isFearFeature =
    typeof featureDesc === 'string' && /spend a fear/i.test(featureDesc);

  return (
    <li className="bg-background/60 rounded-md border px-2 py-1.5">
      <div className="flex items-center gap-1.5">
        <Badge
          className={cn(
            'px-1 py-0 text-[9px]',
            FEATURE_TYPE_COLORS[featureType] ?? FEATURE_TYPE_COLORS.Feature
          )}
        >
          {featureType}
        </Badge>
        <span className="text-xs leading-tight font-medium">{featureName}</span>
        {isFearFeature && (
          <Skull
            className="size-3 shrink-0 text-purple-500"
            aria-label="Fear feature"
          />
        )}
      </div>
      <p className="text-muted-foreground mt-0.5 text-[11px] leading-snug">
        {featureDesc}
      </p>
      {questions.length > 0 && (
        <p className="mt-1 flex items-start gap-1 text-[10px] text-amber-600 italic dark:text-amber-400">
          <Lightbulb className="mt-0.5 size-2.5 shrink-0" />
          <span>{questions.join(' ')}</span>
        </p>
      )}
    </li>
  );
}

// ============== Filter chips ==============

function FilterChips<T extends string>({
  label,
  options,
  value,
  onChange,
  renderOption,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  renderOption?: (option: T) => string;
}) {
  return (
    <div className="flex items-center gap-1">
      <span className="text-muted-foreground text-[10px] font-semibold tracking-wide uppercase">
        {label}
      </span>
      {options.map(option => (
        <button
          key={option}
          type="button"
          onClick={() => onChange(option)}
          className={cn(
            'rounded-full border px-2 py-0.5 text-[10px] font-medium transition-colors',
            value === option
              ? 'border-primary bg-primary/10 text-primary'
              : 'text-muted-foreground hover:bg-muted hover:text-foreground'
          )}
        >
          {renderOption ? renderOption(option) : option}
        </button>
      ))}
    </div>
  );
}

// ============== Environment card ==============

function EnvironmentCard({
  environment,
  onAdd,
}: {
  environment: Environment;
  onAdd: () => void;
}) {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onAdd();
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onAdd}
      onKeyDown={handleKeyDown}
      aria-label={`Add ${environment.name} to battle`}
      className="group hover:border-primary/60 hover:ring-primary/30 bg-card flex cursor-pointer flex-col gap-2 rounded-lg border p-3 text-left transition-all hover:shadow-md hover:ring-2"
    >
      {/* Header */}
      <div className="flex items-center gap-2">
        <span className="text-base" title={environment.type}>
          {TYPE_ICONS[environment.type] ?? '🌲'}
        </span>
        <p className="min-w-0 flex-1 truncate text-sm font-semibold">
          {environment.name}
        </p>
        <Badge
          className={cn(
            'shrink-0 px-1.5 py-0 text-[10px]',
            TIER_COLORS[environment.tier]
          )}
        >
          T{environment.tier}
        </Badge>
      </div>

      {/* Meta badges */}
      <div className="flex flex-wrap items-center gap-1">
        <Badge variant="outline" className="px-1.5 py-0 text-[10px]">
          <MapPin className="mr-0.5 size-2.5" />
          {environment.type}
        </Badge>
        <Badge variant="outline" className="px-1.5 py-0 text-[10px]">
          <Crosshair className="mr-0.5 size-2.5" />
          Difficulty {environment.difficulty}
        </Badge>
        <Badge
          variant="outline"
          className="px-1.5 py-0 text-[10px] text-purple-600 dark:text-purple-400"
        >
          <Zap className="mr-0.5 size-2.5" />
          {environment.features.length} features
        </Badge>
      </div>

      {/* Description */}
      <p className="text-muted-foreground text-[11px] leading-snug">
        {environment.description}
      </p>

      {/* Impulses */}
      {environment.impulses.length > 0 && (
        <div className="flex flex-wrap items-center gap-1">
          <Lightbulb className="size-3 shrink-0 text-amber-500" />
          {environment.impulses.map(imp => (
            <Badge
              key={imp}
              className="bg-amber-500/15 px-1.5 py-0 text-[10px] font-normal text-amber-700 dark:text-amber-400"
            >
              {imp}
            </Badge>
          ))}
        </div>
      )}

      {/* Potential adversaries */}
      {environment.potentialAdversaries.length > 0 && (
        <div className="flex flex-wrap items-center gap-1">
          <Skull className="size-3 shrink-0 text-red-500" />
          {environment.potentialAdversaries.map((adv, i) => (
            <Badge
              key={i}
              variant="outline"
              className="border-red-500/30 px-1.5 py-0 text-[10px] font-normal text-red-600 dark:text-red-400"
            >
              {adv}
            </Badge>
          ))}
        </div>
      )}

      {/* Features — always visible, no expand needed */}
      {environment.features.length > 0 && (
        <ul className="space-y-1">
          {environment.features.map((f, i) => (
            <EnvironmentFeatureItem key={i} feature={f} />
          ))}
        </ul>
      )}

      <Button
        size="sm"
        className="mt-auto w-full gap-1"
        onClick={e => {
          e.stopPropagation();
          onAdd();
        }}
      >
        <Plus className="size-3.5" />
        Add to Battle
      </Button>
    </div>
  );
}

// ============== Main Component ==============

interface AddEnvironmentDialogEnhancedProps {
  isOpen: boolean;
  environments: Environment[];
  onOpenChange: (open: boolean) => void;
  onAdd: (environment: Environment) => void;
}

export function AddEnvironmentDialogEnhanced({
  isOpen,
  environments,
  onOpenChange,
  onAdd,
}: AddEnvironmentDialogEnhancedProps) {
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState<string>('All');
  const [typeFilter, setTypeFilter] = useState<string>('All');

  const filtered = useMemo(() => {
    return environments.filter(env => {
      const matchesSearch =
        search === '' ||
        env.name.toLowerCase().includes(search.toLowerCase()) ||
        env.description.toLowerCase().includes(search.toLowerCase());
      const matchesTier = tierFilter === 'All' || env.tier === tierFilter;
      const matchesType = typeFilter === 'All' || env.type === typeFilter;
      return matchesSearch && matchesTier && matchesType;
    });
  }, [environments, search, tierFilter, typeFilter]);

  const hasActiveFilters = tierFilter !== 'All' || typeFilter !== 'All';

  const clearFilters = () => {
    setTierFilter('All');
    setTypeFilter('All');
    setSearch('');
  };

  const handleAdd = (env: Environment) => {
    onAdd(env);
    toast.success(`${env.name} added to battle`);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        aria-describedby={undefined}
        className="flex h-full w-full flex-col gap-0 p-0 sm:h-auto sm:max-h-[85vh] sm:max-w-5xl"
      >
        <DialogHeader className="border-b px-4 py-3">
          <div className="flex flex-wrap items-center gap-3">
            <DialogTitle className="text-lg">Add Environment</DialogTitle>
            <span className="text-muted-foreground text-xs">
              {filtered.length} of {environments.length} — click a card to add
              it, no save step
            </span>
            <div className="relative ml-auto w-56">
              <Search className="text-muted-foreground absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
              <Input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search name or description..."
                className="h-8 pl-8 text-xs"
              />
            </div>
          </div>
        </DialogHeader>

        {/* Filter chips */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b px-4 py-2">
          <FilterChips
            label="Tier"
            options={TIER_OPTIONS}
            value={tierFilter}
            onChange={setTierFilter}
            renderOption={t => (t === 'All' ? 'All' : `T${t}`)}
          />
          <FilterChips
            label="Type"
            options={TYPE_OPTIONS}
            value={typeFilter}
            onChange={setTypeFilter}
          />
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="h-6 gap-1 px-1.5 text-[10px]"
            >
              <X className="size-3" /> Clear
            </Button>
          )}
        </div>

        {/* Cards */}
        <ScrollArea className="min-h-0 flex-1">
          <div className="grid items-start gap-2 p-3 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map(env => (
              <EnvironmentCard
                key={env.name}
                environment={env}
                onAdd={() => handleAdd(env)}
              />
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="text-muted-foreground py-12 text-center text-sm">
              No environments match your search
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
