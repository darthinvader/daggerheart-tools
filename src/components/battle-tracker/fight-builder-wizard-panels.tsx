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

export function AdversarySearchBar({
  search,
  onSearchChange,
  partyTier,
  availableCount,
}: {
  search: string;
  onSearchChange: (value: string) => void;
  partyTier: Adversary['tier'];
  availableCount: number;
}) {
  return (
    <div className="border-b p-4">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Swords className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            value={search}
            onChange={e => onSearchChange(e.target.value)}
            placeholder={`Search Tier ${partyTier} adversaries...`}
            className="pl-9"
          />
        </div>
        <Badge variant="secondary" className="shrink-0">
          {availableCount} available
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
}: {
  selectedAdversaries: SelectedAdversary[];
  onReset: () => void;
  onRemove: (name: string) => void;
}) {
  if (selectedAdversaries.length === 0) return null;
  return (
    <div className="bg-muted/30 shrink-0 border-b p-4">
      <div className="mb-2 flex items-center justify-between text-sm font-semibold">
        <span>Selected ({getSelectedCount(selectedAdversaries)})</span>
        <Button
          variant="ghost"
          size="sm"
          onClick={onReset}
          className="h-6 text-xs"
        >
          Clear All
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {selectedAdversaries.map(({ adversary, count }) => (
          <Badge
            key={adversary.name}
            variant="secondary"
            className="gap-2 pr-1"
          >
            <span>{adversary.name}</span>
            <span className="text-amber-500">×{count}</span>
            <span className="text-muted-foreground text-xs">
              ({ROLE_POINT_COSTS[adversary.role] ?? 2}pt each)
            </span>
            <Button
              size="icon"
              variant="ghost"
              className="hover:bg-destructive/20 size-5"
              onClick={() => onRemove(adversary.name)}
            >
              <Minus className="size-3" />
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
}: {
  filteredAdversaries: Adversary[];
  selectedAdversaries: SelectedAdversary[];
  remainingPoints: number;
  viewingAdversary: Adversary | null;
  onAdd: (adversary: Adversary) => void;
  onRemove: (name: string) => void;
  onView: (adversary: Adversary) => void;
}) {
  return (
    <ScrollArea className="min-h-0 flex-1">
      <div className="grid gap-2 p-4 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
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
}: {
  onOpenCustomBuilder: () => void;
}) {
  return (
    <DialogHeader className="border-b bg-gradient-to-r from-amber-500/10 to-orange-500/10 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-full bg-amber-500/20">
            <Wand2 className="size-5 text-amber-500" />
          </div>
          <div>
            <DialogTitle className="text-xl">Fight Builder Setup</DialogTitle>
            <p className="text-muted-foreground text-sm">
              Build balanced encounters using Battle Points
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="gap-2"
          onClick={onOpenCustomBuilder}
        >
          <PlusCircle className="size-4" />
          Custom Adversary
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
}: {
  isBalanced: boolean;
  isOverBudget: boolean;
  spentPoints: number;
  modifiedPoints: number;
  selectedCount: number;
  onCancel: () => void;
  onConfirm: () => void;
  disableConfirm: boolean;
}) {
  return (
    <DialogFooter className="border-t px-6 py-4">
      <div className="flex w-full items-center justify-between">
        <div className="flex items-center gap-2 text-sm">
          <Scale
            className={cn(
              'size-5',
              isBalanced && 'text-emerald-500',
              isOverBudget && 'text-red-500',
              !isBalanced && !isOverBudget && 'text-amber-500'
            )}
          />
          <span>
            {spentPoints} / {modifiedPoints} points used
          </span>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            disabled={disableConfirm}
            className="gap-2"
          >
            <Swords className="size-4" />
            Add {selectedCount} Adversaries
          </Button>
        </div>
      </div>
    </DialogFooter>
  );
}
