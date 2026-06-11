import { Moon, Sun } from 'lucide-react';

import type { TabProps } from '@/components/demo/demo-types';
import { useWarmRestDice } from '@/hooks/use-warm-rest-dice';
import { cn } from '@/lib/utils';
import {
  RestStudioMeasure,
  type RestStudioSurface,
  useRestStudioLayout,
} from './rest-studio-context';
import {
  RestApplyBar,
  RestDiceTheater,
  RestMovePicker,
  RestOutcomeReceipt,
  RestPrepareToggle,
  RestSlotDock,
  RestStepRail,
  RestVitalsBoard,
} from './rest-studio-parts';
import type { RestResult, RestType } from './types';
import { useRestStudioState } from './use-rest-studio-state';

export interface RestRecoveryPanelProps {
  state: TabProps['state'];
  handlers: TabProps['handlers'];
  onRest: (result: RestResult) => void;
  /** Mobile flow zones — single-column compact stack */
  surface?: RestStudioSurface;
}

const APPLY_HINT = 'Choose 2 moves above to enable apply.';

const REST_META: Record<
  RestType,
  {
    title: string;
    blurb: string;
    Icon: typeof Sun;
    tone: 'short' | 'long';
  }
> = {
  short: {
    title: 'Short rest',
    blurb: '~1 hour · 2 moves · recovery rolls 1d4+tier',
    Icon: Sun,
    tone: 'short',
  },
  long: {
    title: 'Long rest',
    blurb: 'Sleep · 2 moves · full clears · resets short rests',
    Icon: Moon,
    tone: 'long',
  },
};

function RestStudioHeader({
  restType,
  shortRestsToday,
  shortRestBlocked,
  step,
  minimal,
  flow,
}: {
  restType: RestType;
  shortRestsToday: number;
  shortRestBlocked: boolean;
  step: 'pick' | 'roll' | 'confirm';
  minimal?: boolean;
  flow?: boolean;
}) {
  const meta = REST_META[restType];
  const Icon = meta.Icon;

  return (
    <header
      className={cn(
        'rest-studio-header',
        minimal && 'rest-studio-header-min',
        flow && 'rest-studio-header-flow'
      )}
    >
      {!flow ? (
        <div className="rest-studio-header-top">
          <Icon
            className={cn(
              'rest-studio-header-icon',
              restType === 'short' ? 'text-amber-500' : 'text-indigo-400'
            )}
            aria-hidden
          />
          <div className="rest-studio-header-copy">
            <h3 className="rest-studio-header-title">{meta.title}</h3>
            {!minimal ? (
              <p className="rest-studio-header-blurb">{meta.blurb}</p>
            ) : null}
          </div>
          {restType === 'short' ? (
            <span
              className={cn(
                'rest-studio-counter',
                shortRestBlocked && 'rest-studio-counter-blocked'
              )}
            >
              {shortRestsToday}/3
            </span>
          ) : null}
        </div>
      ) : (
        <div className="rest-studio-header-flow-row">
          <RestStepRail step={step} restType={restType} />
          {restType === 'short' ? (
            <span
              className={cn(
                'rest-studio-counter',
                shortRestBlocked && 'rest-studio-counter-blocked'
              )}
            >
              {shortRestsToday}/3 today
            </span>
          ) : null}
        </div>
      )}
      {!minimal && !flow ? (
        <RestStepRail step={step} restType={restType} />
      ) : null}
      {shortRestBlocked ? (
        <p className="rest-studio-blocked">
          3 short rests used — long rest first.
        </p>
      ) : null}
    </header>
  );
}

function RestStudioSliver({
  restType,
  studio,
}: {
  restType: RestType;
  studio: ReturnType<typeof useRestStudioState>;
}) {
  return (
    <div
      className={cn(
        'rest-studio',
        'rest-studio-sliver',
        `rest-studio-${restType}`
      )}
    >
      <RestStudioHeader
        restType={restType}
        shortRestsToday={studio.shortRestsToday}
        shortRestBlocked={studio.shortRestBlocked}
        step={studio.step}
        minimal
      />
      <RestVitalsBoard
        resources={studio.resources}
        shortRestsToday={
          restType === 'short' ? studio.shortRestsToday : undefined
        }
        variant="chips"
      />
      <RestSlotDock
        selection={studio.selection}
        disabled={studio.shortRestBlocked}
        onClear={studio.handleClearSlot}
        variant="chips"
      />
      <RestMovePicker
        moves={studio.availableMoves}
        selection={studio.selection}
        disabled={studio.shortRestBlocked}
        onToggle={studio.handleToggleMove}
        density="icons"
      />
      {studio.hasPrepareSelected ? (
        <RestPrepareToggle
          checked={studio.preparingWithParty}
          onChange={studio.setPreparingWithParty}
          compact
        />
      ) : null}
      {studio.picksComplete ? (
        <>
          <RestDiceTheater
            restType={restType}
            tier={studio.tier}
            move1={studio.selection.move1}
            move2={studio.selection.move2}
            rolls={studio.manualRolls}
            onRollsChange={studio.setManualRolls}
            layout="inline"
            dicePrefs={studio.dicePrefs}
          />
          <RestOutcomeReceipt lines={studio.previewLines} variant="compact" />
        </>
      ) : null}
      <RestApplyBar
        restType={restType}
        disabled={!studio.canApply}
        onApply={studio.handleApply}
        sticky
        hint={!studio.canApply ? APPLY_HINT : undefined}
      />
    </div>
  );
}

function RestStudioCompact({
  restType,
  studio,
  flow,
}: {
  restType: RestType;
  studio: ReturnType<typeof useRestStudioState>;
  flow?: boolean;
}) {
  return (
    <div
      className={cn(
        'rest-studio',
        'rest-studio-compact',
        flow && 'rest-studio-compact-flow',
        `rest-studio-${restType}`
      )}
    >
      <RestStudioHeader
        restType={restType}
        shortRestsToday={studio.shortRestsToday}
        shortRestBlocked={studio.shortRestBlocked}
        step={studio.step}
        minimal={!flow}
        flow={flow}
      />
      <RestVitalsBoard
        resources={studio.resources}
        shortRestsToday={
          restType === 'short' ? studio.shortRestsToday : undefined
        }
        variant="row"
      />
      <div className="rest-studio-compact-body">
        <section className="rest-studio-pane">
          <h4 className="rest-studio-pane-title">Your 2 moves</h4>
          <RestSlotDock
            selection={studio.selection}
            disabled={studio.shortRestBlocked}
            onClear={studio.handleClearSlot}
          />
          <RestMovePicker
            moves={studio.availableMoves}
            selection={studio.selection}
            disabled={studio.shortRestBlocked}
            onToggle={studio.handleToggleMove}
            density="tiles"
          />
          {studio.hasPrepareSelected ? (
            <RestPrepareToggle
              checked={studio.preparingWithParty}
              onChange={studio.setPreparingWithParty}
              compact
            />
          ) : null}
        </section>
        {studio.picksComplete ? (
          <section className="rest-studio-pane">
            <RestDiceTheater
              restType={restType}
              tier={studio.tier}
              move1={studio.selection.move1}
              move2={studio.selection.move2}
              rolls={studio.manualRolls}
              onRollsChange={studio.setManualRolls}
              layout="dock"
              dicePrefs={studio.dicePrefs}
            />
            <RestOutcomeReceipt lines={studio.previewLines} variant="compact" />
          </section>
        ) : null}
        {flow ? (
          <RestOutcomeReceipt lines={studio.previewLines} variant="list" />
        ) : null}
      </div>
      <RestApplyBar
        restType={restType}
        disabled={!studio.canApply}
        onApply={studio.handleApply}
        sticky
        hint={!studio.canApply ? APPLY_HINT : undefined}
      />
    </div>
  );
}

function RestStudioStandard({
  restType,
  studio,
}: {
  restType: RestType;
  studio: ReturnType<typeof useRestStudioState>;
}) {
  return (
    <div
      className={cn(
        'rest-studio',
        'rest-studio-standard',
        `rest-studio-${restType}`
      )}
    >
      <RestStudioHeader
        restType={restType}
        shortRestsToday={studio.shortRestsToday}
        shortRestBlocked={studio.shortRestBlocked}
        step={studio.step}
      />
      <RestVitalsBoard
        resources={studio.resources}
        shortRestsToday={
          restType === 'short' ? studio.shortRestsToday : undefined
        }
        variant="grid"
      />
      <section className="rest-studio-pane">
        <h4 className="rest-studio-pane-title">Pick two downtime moves</h4>
        <RestSlotDock
          selection={studio.selection}
          disabled={studio.shortRestBlocked}
          onClear={studio.handleClearSlot}
        />
        <RestMovePicker
          moves={studio.availableMoves}
          selection={studio.selection}
          disabled={studio.shortRestBlocked}
          onToggle={studio.handleToggleMove}
          density="tiles"
        />
        {studio.hasPrepareSelected ? (
          <RestPrepareToggle
            checked={studio.preparingWithParty}
            onChange={studio.setPreparingWithParty}
          />
        ) : null}
      </section>
      {studio.picksComplete ? (
        <RestDiceTheater
          restType={restType}
          tier={studio.tier}
          move1={studio.selection.move1}
          move2={studio.selection.move2}
          rolls={studio.manualRolls}
          onRollsChange={studio.setManualRolls}
          layout="dock"
          dicePrefs={studio.dicePrefs}
        />
      ) : null}
      <RestOutcomeReceipt lines={studio.previewLines} variant="list" />
      <RestApplyBar
        restType={restType}
        disabled={!studio.canApply}
        onApply={studio.handleApply}
        hint={!studio.canApply ? APPLY_HINT : undefined}
      />
    </div>
  );
}

function RestStudioExpansive({
  restType,
  studio,
}: {
  restType: RestType;
  studio: ReturnType<typeof useRestStudioState>;
}) {
  return (
    <div
      className={cn(
        'rest-studio',
        'rest-studio-expansive',
        `rest-studio-${restType}`
      )}
    >
      <div className="rest-studio-hero">
        <RestStudioHeader
          restType={restType}
          shortRestsToday={studio.shortRestsToday}
          shortRestBlocked={studio.shortRestBlocked}
          step={studio.step}
        />
        <RestVitalsBoard
          resources={studio.resources}
          shortRestsToday={
            restType === 'short' ? studio.shortRestsToday : undefined
          }
          variant="grid"
        />
      </div>

      <div className="rest-studio-split">
        <div className="rest-studio-split-main">
          <section className="rest-studio-pane">
            <h4 className="rest-studio-pane-title">Pick two downtime moves</h4>
            <p className="rest-studio-pane-hint">
              Tap to fill slot 1, then slot 2. Clear a slot with the × on hover.
            </p>
            <RestSlotDock
              selection={studio.selection}
              disabled={studio.shortRestBlocked}
              onClear={studio.handleClearSlot}
            />
            <RestMovePicker
              moves={studio.availableMoves}
              selection={studio.selection}
              disabled={studio.shortRestBlocked}
              onToggle={studio.handleToggleMove}
              density="cards"
            />
            {studio.hasPrepareSelected ? (
              <RestPrepareToggle
                checked={studio.preparingWithParty}
                onChange={studio.setPreparingWithParty}
              />
            ) : null}
          </section>
        </div>

        <aside className="rest-studio-split-side">
          {studio.picksComplete ? (
            <RestDiceTheater
              restType={restType}
              tier={studio.tier}
              move1={studio.selection.move1}
              move2={studio.selection.move2}
              rolls={studio.manualRolls}
              onRollsChange={studio.setManualRolls}
              layout="stage"
              dicePrefs={studio.dicePrefs}
            />
          ) : null}
          <RestOutcomeReceipt lines={studio.previewLines} variant="hero" />
          <RestApplyBar
            restType={restType}
            disabled={!studio.canApply}
            onApply={studio.handleApply}
            hint={!studio.canApply ? APPLY_HINT : undefined}
          />
        </aside>
      </div>
    </div>
  );
}

function RestStudioGridBody({
  restType,
  studio,
}: {
  restType: RestType;
  studio: ReturnType<typeof useRestStudioState>;
}) {
  const layout = useRestStudioLayout();

  switch (layout) {
    case 'sliver':
      return <RestStudioSliver restType={restType} studio={studio} />;
    case 'compact':
      return <RestStudioCompact restType={restType} studio={studio} />;
    case 'expansive':
      return <RestStudioExpansive restType={restType} studio={studio} />;
    default:
      return <RestStudioStandard restType={restType} studio={studio} />;
  }
}

function RestStudioBody({
  restType,
  state,
  handlers,
  onRest,
  surface = 'grid',
}: RestRecoveryPanelProps & { restType: RestType }) {
  const studio = useRestStudioState({ restType, state, handlers, onRest });
  useWarmRestDice(studio.dicePrefs);

  if (surface === 'flow') {
    return <RestStudioCompact restType={restType} studio={studio} flow />;
  }

  return <RestStudioGridBody restType={restType} studio={studio} />;
}

export function RestTypeInlinePanel({
  restType,
  surface = 'grid',
  ...props
}: RestRecoveryPanelProps & { restType: RestType }) {
  return (
    <RestStudioMeasure surface={surface}>
      <RestStudioBody restType={restType} surface={surface} {...props} />
    </RestStudioMeasure>
  );
}

export function RestShortRestPanel(props: RestRecoveryPanelProps) {
  return <RestTypeInlinePanel restType="short" {...props} />;
}

export function RestLongRestPanel(props: RestRecoveryPanelProps) {
  return <RestTypeInlinePanel restType="long" {...props} />;
}
