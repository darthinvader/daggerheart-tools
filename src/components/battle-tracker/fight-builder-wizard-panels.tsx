/**
 * Fight Builder Wizard — main column panels (search, suggestions, selected
 * tray, adversary grid) and the dialog header/footer.
 */
import {
  Minus,
  PlusCircle,
  Scale,
  Sparkles,
  Swords,
  Wand2,
  X,
} from 'lucide-react';

import {
  AdversarySelectCard,
  ROLE_POINT_COSTS,
} from '@/components/battle-tracker/adversary-card-shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { Adversary } from '@/lib/schemas/adversaries';
import { cn } from '@/lib/utils';

import {
  type EncounterSuggestion,
  getSelectedCount,
  type SelectedAdversary,
} from './fight-builder-wizard-helpers';
import type { EncounterPickerMode } from './use-fight-builder-wizard-state';

const TIER_OPTIONS = ['All', '1', '2', '3', '4'] as const;
const ROLE_OPTIONS = [
  'All',
  'Solo',
  'Leader',
  'Bruiser',
  'Standard',
  'Support',
  'Ranged',
  'Skulk',
  'Social',
  'Horde',
  'Minion',
] as const;

export function AdversarySearchBar({
  search,
  onSearchChange,
  partyTier,
  availableCount,
  mode = 'builder',
  tierFilter,
  roleFilter,
  onTierFilterChange,
  onRoleFilterChange,
  activeFilters,
  onClearFilters,
}: {
  search: string;
  onSearchChange: (value: string) => void;
  partyTier: Adversary['tier'];
  availableCount: number;
  mode?: EncounterPickerMode;
  tierFilter?: string;
  roleFilter?: string;
  onTierFilterChange?: (value: string) => void;
  onRoleFilterChange?: (value: string) => void;
  activeFilters?: number;
  onClearFilters?: () => void;
}) {
  const isQuick = mode === 'quick';
  return (
    <div className="encounter-picker-search shrink-0 border-b px-3 py-2">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[12rem] flex-1">
          <Swords className="text-muted-foreground absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
          <Input
            value={search}
            onChange={e => onSearchChange(e.target.value)}
            placeholder={
              isQuick
                ? 'Search adversaries by name, role, or description...'
                : `Search Tier ${partyTier} adversaries...`
            }
            className="h-8 pl-8 text-sm"
          />
        </div>
        {isQuick && onTierFilterChange && onRoleFilterChange ? (
          <>
            <Select value={tierFilter} onValueChange={onTierFilterChange}>
              <SelectTrigger className="h-8 w-[5.5rem] text-xs">
                <SelectValue placeholder="Tier" />
              </SelectTrigger>
              <SelectContent>
                {TIER_OPTIONS.map(t => (
                  <SelectItem key={t} value={t} className="text-xs">
                    {t === 'All' ? 'All tiers' : `Tier ${t}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={roleFilter} onValueChange={onRoleFilterChange}>
              <SelectTrigger className="h-8 w-[6.5rem] text-xs">
                <SelectValue placeholder="Role" />
              </SelectTrigger>
              <SelectContent>
                {ROLE_OPTIONS.map(r => (
                  <SelectItem key={r} value={r} className="text-xs">
                    {r === 'All' ? 'All roles' : r}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {(activeFilters ?? 0) > 0 && onClearFilters ? (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2 text-xs"
                onClick={onClearFilters}
              >
                <X className="mr-1 size-3" />
                Clear
              </Button>
            ) : null}
          </>
        ) : null}
        <Badge variant="secondary" className="h-6 shrink-0 text-[10px]">
          {availableCount} found
        </Badge>
      </div>
    </div>
  );
}

export function SuggestionsPanel({
  suggestions,
  showSuggestions,
  onShowSuggestions,
  onApplySuggestion,
}: {
  suggestions: EncounterSuggestion[];
  showSuggestions: boolean;
  onShowSuggestions: (value: boolean) => void;
  onApplySuggestion: (suggestion: EncounterSuggestion) => void;
}) {
  if (suggestions.length === 0) return null;
  return (
    <div className="border-b bg-amber-500/5 p-4">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-amber-600 dark:text-amber-400">
          <Sparkles className="size-4" />
          Quick Suggestions
        </div>
        {!showSuggestions && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onShowSuggestions(true)}
            className="h-6 text-xs text-amber-600 dark:text-amber-400"
          >
            <Sparkles className="mr-1 size-3" />
            Show Suggestions
          </Button>
        )}
      </div>
      {showSuggestions && (
        <div className="flex flex-wrap gap-2">
          {suggestions.map((sug, i) => (
            <TooltipProvider key={i}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onApplySuggestion(sug)}
                    className="h-8"
                  >
                    {sug.name}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{sug.description}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          ))}
        </div>
      )}
    </div>
  );
}

export function SelectedAdversariesPanel({
  selectedAdversaries,
  onReset,
  onRemove,
  showPointCosts = true,
}: {
  selectedAdversaries: SelectedAdversary[];
  onReset: () => void;
  onRemove: (name: string) => void;
  showPointCosts?: boolean;
}) {
  if (selectedAdversaries.length === 0) return null;
  return (
    <div className="bg-muted/30 shrink-0 border-b px-3 py-2">
      <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
        <span>Selected ({getSelectedCount(selectedAdversaries)})</span>
        <Button
          variant="ghost"
          size="sm"
          onClick={onReset}
          className="h-6 text-[10px]"
        >
          Clear
        </Button>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {selectedAdversaries.map(({ adversary, count }) => (
          <Badge
            key={adversary.name}
            variant="secondary"
            className="h-6 gap-1 pr-0.5 text-[10px]"
          >
            <span className="max-w-[8rem] truncate">{adversary.name}</span>
            <span className="text-amber-500">×{count}</span>
            {showPointCosts ? (
              <span className="text-muted-foreground">
                ({ROLE_POINT_COSTS[adversary.role] ?? 2}pt)
              </span>
            ) : null}
            <Button
              size="icon"
              variant="ghost"
              className="hover:bg-destructive/20 size-4"
              onClick={() => onRemove(adversary.name)}
            >
              <Minus className="size-2.5" />
            </Button>
          </Badge>
        ))}
      </div>
    </div>
  );
}

export function AdversaryListGrid({
  filteredAdversaries,
  selectedAdversaries,
  remainingPoints,
  viewingAdversary,
  onAdd,
  onRemove,
  onView,
  showPointCost = true,
}: {
  filteredAdversaries: Adversary[];
  selectedAdversaries: SelectedAdversary[];
  remainingPoints: number;
  viewingAdversary: Adversary | null;
  onAdd: (adversary: Adversary) => void;
  onRemove: (name: string) => void;
  onView: (adversary: Adversary) => void;
  showPointCost?: boolean;
}) {
  return (
    <ScrollArea className="min-h-0 flex-1">
      <div className="encounter-picker-grid grid gap-1.5 p-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
        {filteredAdversaries.map(adv => {
          const selected = selectedAdversaries.find(
            s => s.adversary.name === adv.name
          );
          const cost = ROLE_POINT_COSTS[adv.role] ?? 2;
          const canAfford =
            remainingPoints >= cost || (selected?.count ?? 0) > 0;
          const isViewing = viewingAdversary?.name === adv.name;
          return (
            <div
              key={adv.name}
              className={cn(
                'cursor-pointer rounded-lg transition-all',
                isViewing && 'ring-primary ring-2 ring-offset-2'
              )}
              onClick={() => onView(adv)}
            >
              <AdversarySelectCard
                adversary={adv}
                selectedCount={selected?.count ?? 0}
                canAfford={canAfford}
                showExpandedDetails={false}
                showPointCost={showPointCost}
                onIncrement={() => onAdd(adv)}
                onDecrement={() => onRemove(adv.name)}
              />
            </div>
          );
        })}
      </div>
    </ScrollArea>
  );
}

export function WizardHeader({
  onOpenCustomBuilder,
  mode = 'builder',
}: {
  onOpenCustomBuilder: () => void;
  mode?: EncounterPickerMode;
}) {
  const isQuick = mode === 'quick';
  return (
    <DialogHeader className="encounter-picker-header border-b bg-gradient-to-r from-amber-500/10 to-orange-500/10 px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-amber-500/20">
            {isQuick ? (
              <Swords className="size-4 text-amber-500" />
            ) : (
              <Wand2 className="size-4 text-amber-500" />
            )}
          </div>
          <div className="min-w-0">
            <DialogTitle className="text-base">
              {isQuick ? 'Add to Encounter' : 'Fight Builder'}
            </DialogTitle>
            <p className="text-muted-foreground truncate text-xs">
              {isQuick
                ? 'Pick adversaries from the SRD — same cards as Fight Builder'
                : 'Balance foes with battle points for your party'}
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="h-8 shrink-0 gap-1.5 text-xs"
          onClick={onOpenCustomBuilder}
        >
          <PlusCircle className="size-3.5" />
          Custom
        </Button>
      </div>
    </DialogHeader>
  );
}

export function WizardFooter({
  isBalanced,
  isOverBudget,
  spentPoints,
  modifiedPoints,
  selectedCount,
  onCancel,
  onConfirm,
  disableConfirm,
  mode = 'builder',
}: {
  isBalanced: boolean;
  isOverBudget: boolean;
  spentPoints: number;
  modifiedPoints: number;
  selectedCount: number;
  onCancel: () => void;
  onConfirm: () => void;
  disableConfirm: boolean;
  mode?: EncounterPickerMode;
}) {
  const isQuick = mode === 'quick';
  return (
    <DialogFooter className="encounter-picker-footer border-t px-4 py-3">
      <div className="flex w-full items-center justify-between gap-3">
        {!isQuick ? (
          <div className="flex items-center gap-2 text-xs sm:text-sm">
            <Scale
              className={cn(
                'size-4',
                isBalanced && 'text-emerald-500',
                isOverBudget && 'text-red-500',
                !isBalanced && !isOverBudget && 'text-amber-500'
              )}
            />
            <span>
              {spentPoints} / {modifiedPoints} battle points
            </span>
          </div>
        ) : (
          <span className="text-muted-foreground text-xs">
            {selectedCount === 0
              ? 'Select adversaries to add'
              : `${selectedCount} selected`}
          </span>
        )}
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={onConfirm}
            disabled={disableConfirm}
            className="gap-1.5 whitespace-nowrap"
          >
            <Swords className="size-3.5" />
            {selectedCount > 0
              ? `Add ${selectedCount} Adversar${selectedCount === 1 ? 'y' : 'ies'}`
              : 'Add Adversaries'}
          </Button>
        </div>
      </div>
    </DialogFooter>
  );
}
