/**
 * Fight Builder Wizard (shell).
 *
 * `mode="builder"` — party sidebar + battle points + suggestions.
 * `mode="quick"` — same center grid + detail panel as builder, no sidebar
 * (used for “Add to encounter”).
 */
import { AdversaryDetailPanel } from '@/components/battle-tracker/adversary-detail-panel';
import { CustomAdversaryBuilder } from '@/components/battle-tracker/custom-adversary-builder';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import type { Adversary } from '@/lib/schemas/adversaries';
import { cn } from '@/lib/utils';

import { WizardSidebar } from './fight-builder-wizard-controls';
import { getSelectedCount } from './fight-builder-wizard-helpers';
import {
  AdversaryListGrid,
  AdversarySearchBar,
  SelectedAdversariesPanel,
  SuggestionsPanel,
  WizardFooter,
  WizardHeader,
} from './fight-builder-wizard-panels';
import {
  type EncounterPickerMode,
  useFightBuilderWizardState,
} from './use-fight-builder-wizard-state';

interface FightBuilderWizardProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onAddAdversaries: (
    adversaries: { adversary: Adversary; count: number }[]
  ) => void;
  currentCharacterCount?: number;
  mode?: EncounterPickerMode;
  adversariesPool?: Adversary[];
}

export function FightBuilderWizard({
  isOpen,
  onOpenChange,
  onAddAdversaries,
  currentCharacterCount = 4,
  mode = 'builder',
  adversariesPool,
}: FightBuilderWizardProps) {
  const isQuick = mode === 'quick';
  const wizard = useFightBuilderWizardState({
    mode,
    adversariesPool,
    currentCharacterCount,
    onAddAdversaries,
    onOpenChange,
  });

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        aria-describedby={undefined}
        className={cn(
          'encounter-picker-dialog flex h-full w-full flex-col gap-0 p-0 sm:h-[92vh] sm:max-h-[92vh]',
          isQuick ? 'sm:max-w-[94vw]' : 'sm:max-w-[96vw]'
        )}
      >
        <WizardHeader
          mode={mode}
          onOpenCustomBuilder={wizard.handleOpenCustomBuilder}
        />

        <div className="flex min-h-0 flex-1 overflow-hidden">
          {!isQuick ? (
            <WizardSidebar
              pcCount={wizard.pcCount}
              onPcCountChange={wizard.setPcCount}
              partyTier={wizard.partyTier}
              onPartyTierChange={wizard.setPartyTier}
              difficulty={wizard.difficulty}
              onDifficultyChange={wizard.setDifficulty}
              baseBattlePoints={wizard.baseBattlePoints}
              modifiedPoints={wizard.modifiedPoints}
              spentPoints={wizard.spentPoints}
              remainingPoints={wizard.remainingPoints}
              isBalanced={wizard.isBalanced}
              isOverBudget={wizard.isOverBudget}
            />
          ) : null}

          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <AdversarySearchBar
              mode={mode}
              search={wizard.search}
              onSearchChange={wizard.setSearch}
              partyTier={wizard.partyTier}
              availableCount={wizard.filteredAdversaries.length}
              tierFilter={wizard.tierFilter}
              roleFilter={wizard.roleFilter}
              onTierFilterChange={wizard.setTierFilter}
              onRoleFilterChange={wizard.setRoleFilter}
              activeFilters={wizard.activeFilters}
              onClearFilters={wizard.clearFilters}
            />
            {!isQuick ? (
              <SuggestionsPanel
                suggestions={wizard.suggestions}
                showSuggestions={wizard.showSuggestions}
                onShowSuggestions={wizard.setShowSuggestions}
                onApplySuggestion={wizard.applySuggestion}
              />
            ) : null}
            <SelectedAdversariesPanel
              selectedAdversaries={wizard.selectedAdversaries}
              onReset={wizard.reset}
              onRemove={wizard.removeAdversary}
              showPointCosts={!isQuick}
            />
            <AdversaryListGrid
              filteredAdversaries={wizard.filteredAdversaries}
              selectedAdversaries={wizard.selectedAdversaries}
              remainingPoints={wizard.remainingPoints}
              viewingAdversary={wizard.viewingAdversary}
              onAdd={wizard.addAdversary}
              onRemove={wizard.removeAdversary}
              onView={wizard.setViewingAdversary}
              showPointCost={!isQuick}
            />
          </div>

          <AdversaryDetailPanel
            adversary={wizard.viewingAdversary}
            onClose={wizard.handleCloseDetail}
            onAdd={wizard.addAdversary}
            canAdd={wizard.canAffordViewing}
          />
        </div>

        <WizardFooter
          mode={mode}
          isBalanced={wizard.isBalanced}
          isOverBudget={wizard.isOverBudget}
          spentPoints={wizard.spentPoints}
          modifiedPoints={wizard.modifiedPoints}
          selectedCount={getSelectedCount(wizard.selectedAdversaries)}
          onCancel={wizard.handleCancel}
          onConfirm={wizard.handleConfirm}
          disableConfirm={wizard.selectedAdversaries.length === 0}
        />
      </DialogContent>

      <CustomAdversaryBuilder
        isOpen={wizard.showCustomBuilder}
        onOpenChange={wizard.setShowCustomBuilder}
        onSave={wizard.handleAddCustomAdversary}
      />
    </Dialog>
  );
}
