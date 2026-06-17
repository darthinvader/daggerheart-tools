import { BeastformBanner } from '@/components/beastform/beastform-banner';
import { BeastformPanel } from '@/components/beastform/beastform-panel';
import type { TabProps } from '@/components/demo/demo-types';
import { Button } from '@/components/ui/button';
import { useBeastformActions, useBeastformState } from '@/hooks/use-beastform';
import { cn } from '@/lib/utils';

export function BeastformControlsPanel({
  state,
  handlers,
  readOnly,
}: TabProps & { readOnly?: boolean }) {
  const beastformState = useBeastformState(
    state.classSelection?.className ?? null,
    state.progression.currentLevel,
    state.beastform,
    state.beastformEnabled
  );
  const beastformActions = useBeastformActions(handlers.setBeastform);
  const isNativeDruid =
    (state.classSelection?.className ?? '').toLowerCase() === 'druid';

  if (!beastformState.isDruid) return null;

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
      {!isNativeDruid && !beastformState.isActive && !readOnly ? (
        <Button
          variant="ghost"
          size="sm"
          className="text-muted-foreground mt-2 text-xs"
          onClick={() => {
            beastformActions.deactivate();
            handlers.setBeastformEnabled(false);
          }}
        >
          Remove
        </Button>
      ) : null}
    </div>
  );
}

export function BeastformActivePanel({
  state,
  handlers,
  readOnly,
}: TabProps & { readOnly?: boolean }) {
  const beastformState = useBeastformState(
    state.classSelection?.className ?? null,
    state.progression.currentLevel,
    state.beastform,
    state.beastformEnabled
  );
  const beastformActions = useBeastformActions(handlers.setBeastform);

  if (!beastformState.isDruid) return null;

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
    <p className={cn('text-muted-foreground text-center text-sm')}>
      No beastform active. Use the controls panel to transform.
    </p>
  );
}
