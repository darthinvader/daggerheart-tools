/**
 * Fight Builder Wizard (shell).
 *
 * Wires the state hook into the sidebar / search / suggestions / selected
 * tray / adversary grid / detail panel / header / footer sub-views. Pure
 * helpers + sub-components live in the `-helpers` / `-parts` / `use-*`
 * siblings.
 */
import { AdversaryDetailPanel } from '@/components/battle-tracker/adversary-detail-panel';
import { CustomAdversaryBuilder } from '@/components/battle-tracker/custom-adversary-builder';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import type { Adversary } from '@/lib/schemas/adversaries';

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
import { useFightBuilderWizardState } from './use-fight-builder-wizard-state';

interface FightBuilderWizardProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onAddAdversaries: (
    adversaries: { adversary: Adversary; count: number }[]
  ) => void;
  currentCharacterCount: number;
}

export function FightBuilderWizard({
  isOpen,
  onOpenChange,
  onAddAdversaries,
  currentCharacterCount,
}: FightBuilderWizardProps) {
  const wizard = useFightBuilderWizardState({
    currentCharacterCount,
    onAddAdversaries,
    onOpenChange,
  });

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        aria-describedby={undefined}
        className="flex h-full w-full flex-col gap-0 p-0 sm:h-auto sm:max-h-[90vh] sm:max-w-[95vw]"
      >
        <WizardHeader onOpenCustomBuilder={wizard.handleOpenCustomBuilder} />

        <div className="flex min-h-0 flex-1 overflow-hidden">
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

          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <AdversarySearchBar
              search={wizard.search}
              onSearchChange={wizard.setSearch}
              partyTier={wizard.partyTier}
              availableCount={wizard.filteredAdversaries.length}
            />
            <SuggestionsPanel
              suggestions={wizard.suggestions}
              showSuggestions={wizard.showSuggestions}
              onShowSuggestions={wizard.setShowSuggestions}
              onApplySuggestion={wizard.applySuggestion}
            />
            <SelectedAdversariesPanel
              selectedAdversaries={wizard.selectedAdversaries}
              onReset={wizard.reset}
              onRemove={wizard.removeAdversary}
            />
            <AdversaryListGrid
              filteredAdversaries={wizard.filteredAdversaries}
              selectedAdversaries={wizard.selectedAdversaries}
              remainingPoints={wizard.remainingPoints}
              viewingAdversary={wizard.viewingAdversary}
              onAdd={wizard.addAdversary}
              onRemove={wizard.removeAdversary}
              onView={wizard.setViewingAdversary}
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
