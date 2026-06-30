/**
 * BeastformPanel — activate, change, or drop beastform (dialog or embedded).
 */

import { PawPrint } from 'lucide-react';

import { HeritagePickFrameProvider } from '@/components/stats/stats-heritage-pick-flow';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

import {
  type BeastformPanelProps,
  getDialogDescription,
  getDialogTitle,
} from './beastform-panel-config';
import {
  BeastformStepContent,
  BeastformTriggerButtons,
} from './beastform-panel-parts';
import { useBeastformPanelState } from './use-beastform-panel-state';

export type { BeastformPanelProps } from './beastform-panel-config';

export function BeastformPanel({
  availableForms,
  isActive,
  onActivateWithStress,
  onActivateWithEvolution,
  onDeactivate,
  readOnly,
  embedded = false,
}: BeastformPanelProps) {
  const {
    selectedFormId,
    step,
    isOpen,
    selectedForm,
    formsByTier,
    evolvedBaseFormId,
    hybridBaseFormIds,
    selectedAdvantages,
    selectedFeatures,
    handleOpen,
    handleOpenChange,
    handleFormSelect,
    handleConfigure,
    handleSetStep,
    handleActivateStress,
    handleActivateEvolution,
    handleToggleHybridBase,
    handleToggleAdvantage,
    handleToggleFeature,
    setEvolvedBaseFormId,
  } = useBeastformPanelState(
    availableForms,
    onActivateWithStress,
    onActivateWithEvolution
  );

  const stepContent = (
    <BeastformStepContent
      step={step}
      selectedFormId={selectedFormId}
      selectedForm={selectedForm}
      formsByTier={formsByTier}
      evolvedBaseFormId={evolvedBaseFormId}
      hybridBaseFormIds={hybridBaseFormIds}
      selectedAdvantages={selectedAdvantages}
      selectedFeatures={selectedFeatures}
      onSelectForm={handleFormSelect}
      onConfigure={handleConfigure}
      onActivateStress={handleActivateStress}
      onActivateEvolution={handleActivateEvolution}
      onSelectEvolvedBase={setEvolvedBaseFormId}
      onToggleHybridBase={handleToggleHybridBase}
      onToggleAdvantage={handleToggleAdvantage}
      onToggleFeature={handleToggleFeature}
      onSetStep={handleSetStep}
    />
  );

  if (embedded && isOpen) {
    return (
      <HeritagePickFrameProvider
        title={getDialogTitle(step, isActive)}
        ariaLabel={getDialogTitle(step, isActive)}
        onClose={() => handleOpenChange(false)}
      >
        <p className="text-muted-foreground mb-3 text-sm">
          {getDialogDescription(step, selectedFormId, selectedForm?.name)}
        </p>
        {stepContent}
      </HeritagePickFrameProvider>
    );
  }

  return (
    <>
      <BeastformTriggerButtons
        isActive={isActive}
        readOnly={readOnly}
        availableFormsCount={availableForms.length}
        onOpen={handleOpen}
        onDeactivate={onDeactivate}
      />

      {!embedded ? (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
          <DialogContent className="flex max-h-[85vh] max-w-lg flex-col gap-0 overflow-hidden p-0">
            <DialogHeader className="shrink-0 px-6 pt-6 pb-2">
              <DialogTitle className="flex items-center gap-2">
                <PawPrint className="size-5 text-emerald-500 dark:text-emerald-400" />
                {getDialogTitle(step, isActive)}
              </DialogTitle>
              <DialogDescription>
                {getDialogDescription(step, selectedFormId, selectedForm?.name)}
              </DialogDescription>
            </DialogHeader>

            {stepContent}
          </DialogContent>
        </Dialog>
      ) : null}
    </>
  );
}
