import { BeastformBanner } from '@/components/beastform/beastform-banner';
import { BeastformPanel } from '@/components/beastform/beastform-panel';
import type { TabProps } from '@/components/character-sheet/types';
import { Button } from '@/components/ui/button';
import { useBeastformActions, useBeastformState } from '@/hooks/use-beastform';

function BeastformSectionPanels({
  state,
  handlers,
  readOnly,
  panel,
}: TabProps & { readOnly?: boolean; panel: 'controls' | 'active-form' }) {
  const beastformState = useBeastformState(
    state.classSelection?.className ?? null,
    state.progression.currentLevel,
    state.beastform,
    state.beastformEnabled
  );
  const beastformActions = useBeastformActions(handlers.setBeastform);
  const isNativeDruid =
    (state.classSelection?.className ?? '').toLowerCase() === 'druid';

  if (panel === 'controls') {
    return (
      <div className="beastform-controls-panel min-h-0">
        {!readOnly ? (
          <BeastformPanel
            availableForms={beastformState.availableForms}
            isActive={beastformState.isActive}
            onActivateWithStress={beastformActions.activateWithStress}
            onActivateWithEvolution={beastformActions.activateWithEvolution}
            onDeactivate={beastformActions.deactivate}
            readOnly={readOnly}
            embedded
          />
        ) : null}
        {!isNativeDruid && !readOnly ? (
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground mt-2 text-xs"
            onClick={() => {
              beastformActions.deactivate();
              handlers.setBeastformEnabled(false);
            }}
          >
            Turn off beastform section
          </Button>
        ) : null}
      </div>
    );
  }

  if (beastformState.isActive && beastformState.activeForm) {
    return (
      <BeastformBanner
        activeForm={beastformState.activeForm}
        activationMethod={state.beastform.activationMethod}
        evolutionBonusTrait={state.beastform.evolutionBonusTrait}
        evolvedBaseFormId={state.beastform.evolvedBaseFormId}
        hybridBaseFormIds={state.beastform.hybridBaseFormIds}
        selectedAdvantages={state.beastform.selectedAdvantages}
        selectedFeatures={state.beastform.selectedFeatures}
        onDeactivate={beastformActions.deactivate}
        readOnly={readOnly}
      />
    );
  }

  return (
    <p className="notes-studio-empty text-muted-foreground text-center text-xs">
      Active form stats appear here when you transform. Pick a form in Controls.
    </p>
  );
}

export function BeastformControlsPanel(
  props: TabProps & { readOnly?: boolean }
) {
  return <BeastformSectionPanels {...props} panel="controls" />;
}

export function BeastformActivePanel(props: TabProps & { readOnly?: boolean }) {
  return <BeastformSectionPanels {...props} panel="active-form" />;
}
