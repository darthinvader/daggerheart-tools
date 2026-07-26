import { Dices, Flame, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  normalizeRestDicePreferences,
  type RestDicePreferences,
} from '@/lib/character-sheet/rest-dice-prefs';
import {
  fearLine,
  presentationHeadline,
  recoveryLine,
  type RestDiceRollPresentation,
} from '@/lib/character-sheet/rest-dice-presentation';
import { cn } from '@/lib/utils';

import { REST_MOVE_CATEGORY_ICONS } from './constants';
import type { RestCharacterResources } from './rest-character-resources';
import {
  RestDiceBounceLayer,
  type RestDiceBounceRequest,
} from './rest-dice-bounce';
import type { RestPreviewLine } from './rest-preview';
import { calculateFearGain, rollRestRecovery } from './rest-utils';
import type { RestManualRolls } from './types';
import type { RestMove, RestMoveSelection, RestType } from './types';
import { MAX_SHORT_RESTS } from './use-rest-studio-state';

export function RestStepRail({
  step,
  restType,
}: {
  step: 'pick' | 'roll' | 'confirm';
  restType: RestType;
}) {
  const steps =
    restType === 'short'
      ? (['pick', 'roll', 'confirm'] as const)
      : (['pick', 'confirm'] as const);

  return (
    <div className="rest-studio-steps" role="list" aria-label="Rest steps">
      {steps.map((id, index) => {
        const active = step === id;
        const done =
          (id === 'pick' && (step === 'roll' || step === 'confirm')) ||
          (id === 'roll' && step === 'confirm');
        return (
          <div
            key={id}
            role="listitem"
            className={cn(
              'rest-studio-step',
              active && 'rest-studio-step-active',
              done && 'rest-studio-step-done'
            )}
          >
            <span className="rest-studio-step-dot" aria-hidden />
            <span className="rest-studio-step-label">
              {id === 'pick' ? 'Pick' : id === 'roll' ? 'Roll' : 'Apply'}
            </span>
            {index < steps.length - 1 ? (
              <span className="rest-studio-step-line" aria-hidden />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export function RestVitalsBoard({
  resources,
  shortRestsToday,
  variant = 'row',
}: {
  resources: RestCharacterResources;
  shortRestsToday?: number;
  variant?: 'row' | 'grid' | 'chips';
}) {
  const items = [
    {
      key: 'hp',
      label: 'HP',
      value: `${resources.hpMarked}/${resources.hpMax}`,
    },
    {
      key: 'stress',
      label: 'Stress',
      value: `${resources.stressCurrent}/${resources.stressMax}`,
    },
    {
      key: 'armor',
      label: 'Armor',
      value: `${resources.armorMarked}/${resources.armorTotal}`,
    },
    {
      key: 'hope',
      label: 'Hope',
      value: `${resources.hopeCurrent}/${resources.hopeMax}`,
    },
    ...(shortRestsToday !== undefined
      ? [
          {
            key: 'short',
            label: 'Short rests',
            value: `${shortRestsToday}/${MAX_SHORT_RESTS}`,
          },
        ]
      : []),
  ];

  return (
    <div className={cn('rest-studio-vitals', `rest-studio-vitals-${variant}`)}>
      {items.map(item => (
        <div key={item.key} className="rest-studio-vital">
          <span className="rest-studio-vital-label">{item.label}</span>
          <span className="rest-studio-vital-value">{item.value}</span>
        </div>
      ))}
    </div>
  );
}

function RestSlotDock({
  selection,
  disabled,
  onClear,
  variant = 'bar',
}: {
  selection: RestMoveSelection;
  disabled?: boolean;
  onClear: (slot: 1 | 2) => void;
  variant?: 'bar' | 'chips';
}) {
  const slots = [
    { slot: 1 as const, move: selection.move1 },
    { slot: 2 as const, move: selection.move2 },
  ];

  return (
    <div className={cn('rest-studio-slots', `rest-studio-slots-${variant}`)}>
      {slots.map(({ slot, move }) => (
        <div
          key={slot}
          className={cn('rest-studio-slot', move && 'rest-studio-slot-filled')}
        >
          {move ? (
            <>
              <span className="rest-studio-slot-badge">{slot}</span>
              <span className="rest-studio-slot-name">{move.name}</span>
              <button
                type="button"
                className="rest-studio-slot-clear"
                disabled={disabled}
                aria-label={`Remove ${move.name}`}
                onClick={() => onClear(slot)}
              >
                <X className="size-3.5" aria-hidden />
              </button>
            </>
          ) : (
            <span className="rest-studio-slot-empty">Move {slot}</span>
          )}
        </div>
      ))}
    </div>
  );
}

function RestMovePicker({
  moves,
  selection,
  disabled,
  onToggle,
  density,
}: {
  moves: RestMove[];
  selection: RestMoveSelection;
  disabled?: boolean;
  onToggle: (moveId: string) => void;
  density: 'icons' | 'tiles' | 'cards';
}) {
  return (
    <div className={cn('rest-studio-moves', `rest-studio-moves-${density}`)}>
      {moves.map(move => {
        const in1 = selection.move1?.id === move.id;
        const in2 = selection.move2?.id === move.id;
        const picked = in1 || in2;
        const tag = in1 && in2 ? '×2' : in1 ? '1' : in2 ? '2' : null;

        return (
          <button
            key={move.id}
            type="button"
            disabled={disabled}
            title={move.description}
            className={cn(
              'rest-studio-move',
              picked && 'rest-studio-move-picked'
            )}
            onClick={() => onToggle(move.id)}
          >
            <span className="rest-studio-move-icon" aria-hidden>
              {REST_MOVE_CATEGORY_ICONS[move.category] ?? '📋'}
            </span>
            {density !== 'icons' ? (
              <span className="rest-studio-move-copy">
                <span className="rest-studio-move-name">{move.name}</span>
                {density === 'cards' ? (
                  <span className="rest-studio-move-desc">
                    {move.description}
                  </span>
                ) : null}
              </span>
            ) : (
              <span className="rest-studio-move-short">{move.name}</span>
            )}
            {tag ? (
              <Badge variant="secondary" className="rest-studio-move-tag">
                {tag}
              </Badge>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

function RestPrepareToggle({
  checked,
  onChange,
  compact,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  compact?: boolean;
}) {
  return (
    <label className="rest-studio-prepare">
      <Checkbox checked={checked} onCheckedChange={() => onChange(!checked)} />
      <span>
        <span className="rest-studio-prepare-title">Prepare with party</span>
        {!compact ? (
          <span className="rest-studio-prepare-hint">+2 Hope per Prepare</span>
        ) : null}
      </span>
    </label>
  );
}

function RestDieBadge({ value }: { value: number }) {
  return (
    <span className="rest-studio-die-badge" aria-hidden>
      {value}
    </span>
  );
}

function needsRecoveryRoll(move: RestMove, restType: RestType): boolean {
  if (restType !== 'short') return false;
  if (move.id === 'prepare' || move.id === 'work-on-project') return false;
  return !move.isFullClear;
}

interface RecoverySlot {
  slot: 1 | 2;
  move: RestMove;
}

function RestRecoverySlotRow({
  slot,
  move,
  roll,
  rolling,
  rollingKey,
  onRoll,
}: {
  slot: 1 | 2;
  move: RestMove;
  roll: RestManualRolls['move1'];
  rolling: boolean;
  rollingKey: string | null;
  onRoll: (slot: 1 | 2) => void;
}) {
  return (
    <div className="rest-studio-dice-slot">
      <span className="rest-studio-dice-slot-label">
        #{slot} {move.name}
      </span>
      <div className="rest-studio-dice-slot-body">
        {roll && !rolling ? (
          <div className="rest-studio-dice-equation">
            <RestDieBadge value={roll.diceRoll} />
            <span>+{roll.tierBonus}=</span>
            <strong>{roll.total}</strong>
          </div>
        ) : (
          <span className="rest-studio-dice-prompt">
            {rolling ? 'Rolling…' : 'Tap Roll'}
          </span>
        )}
        <Button
          type="button"
          size="sm"
          variant={roll ? 'outline' : 'default'}
          className="rest-studio-dice-btn"
          disabled={rollingKey !== null}
          onClick={() => onRoll(slot)}
        >
          <Dices className="size-3.5" aria-hidden />
          {roll ? 'Re-roll' : 'Roll'}
        </Button>
      </div>
    </div>
  );
}

function RestRecoveryDiceSection({
  recoverySlots,
  rolls,
  rollingKey,
  tier,
  layout,
  onRollAll,
  onRollSlot,
}: {
  recoverySlots: RecoverySlot[];
  rolls: RestManualRolls;
  rollingKey: string | null;
  tier: number;
  layout: 'dock' | 'stage' | 'inline';
  onRollAll: () => void;
  onRollSlot: (slot: 1 | 2) => void;
}) {
  return (
    <div className="rest-studio-dice-recovery">
      {layout !== 'inline' ? (
        <div className="rest-studio-dice-head">
          <span className="rest-studio-dice-title">Recovery dice</span>
          <span className="rest-studio-dice-formula">1d4 + {tier}</span>
        </div>
      ) : null}
      {recoverySlots.length > 1 && layout !== 'inline' ? (
        <Button
          type="button"
          size="sm"
          variant="secondary"
          className="rest-studio-dice-all"
          disabled={rollingKey !== null}
          onClick={onRollAll}
        >
          <Dices className="size-3.5" aria-hidden />
          Roll both
        </Button>
      ) : null}
      <div className="rest-studio-dice-slots">
        {recoverySlots.map(({ slot, move }) => {
          const key = slot === 1 ? 'move1' : 'move2';
          return (
            <RestRecoverySlotRow
              key={key}
              slot={slot}
              move={move}
              roll={rolls[key]}
              rolling={rollingKey === key || rollingKey === 'all'}
              rollingKey={rollingKey}
              onRoll={onRollSlot}
            />
          );
        })}
      </div>
    </div>
  );
}

function RestFearDiceSection({
  fear,
  rollingKey,
  onRollFear,
}: {
  fear: RestManualRolls['fear'];
  rollingKey: string | null;
  onRollFear: () => void;
}) {
  return (
    <div className="rest-studio-dice-fear">
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="rest-studio-dice-btn"
        disabled={rollingKey !== null}
        onClick={onRollFear}
      >
        <Flame className="size-3 text-purple-500" aria-hidden />
        GM Fear
      </Button>
      {fear && rollingKey !== 'fear' ? (
        <span className="rest-studio-dice-fear-result">
          <RestDieBadge value={fear.diceRoll} />
          <strong>{fear.total}</strong>
        </span>
      ) : null}
    </div>
  );
}

type StartBounce = (
  key: string,
  label: string,
  dice: RestDiceBounceRequest['dice'],
  presentation: RestDiceRollPresentation,
  apply: () => void
) => void;

function useRestTheaterRollers({
  restType,
  tier,
  move1,
  move2,
  recoverySlots,
  rollsRef,
  onRollsChange,
  startBounce,
}: {
  restType: RestType;
  tier: number;
  move1: RestMove | null;
  move2: RestMove | null;
  recoverySlots: RecoverySlot[];
  rollsRef: RefObject<RestManualRolls>;
  onRollsChange: (rolls: RestManualRolls) => void;
  startBounce: StartBounce;
}) {
  const rollSlot = (slot: 1 | 2) => {
    const key = slot === 1 ? 'move1' : 'move2';
    const result = rollRestRecovery(tier);
    const move = slot === 1 ? move1 : move2;
    startBounce(
      key,
      'Recovery roll',
      [{ rolled: result.diceRoll }],
      {
        lines: [
          recoveryLine(
            result,
            move ? move.name : slot === 1 ? 'Move 1' : 'Move 2'
          ),
        ],
      },
      () => onRollsChange({ ...rollsRef.current, [key]: result })
    );
  };

  const rollAll = () => {
    const batch = recoverySlots.map(({ slot, move }) => {
      const key: 'move1' | 'move2' = slot === 1 ? 'move1' : 'move2';
      return { key, move, result: rollRestRecovery(tier) };
    });
    startBounce(
      'all',
      'Recovery rolls',
      batch.map(entry => ({ rolled: entry.result.diceRoll })),
      {
        lines: batch.map(entry => recoveryLine(entry.result, entry.move.name)),
      },
      () => {
        const next = { ...rollsRef.current };
        for (const entry of batch) {
          next[entry.key] = entry.result;
        }
        onRollsChange(next);
      }
    );
  };

  const rollFear = () => {
    const fear = calculateFearGain(restType);
    startBounce(
      'fear',
      'GM Fear',
      [{ rolled: fear.diceRoll }],
      { lines: [fearLine(fear, restType)] },
      () =>
        onRollsChange({
          ...rollsRef.current,
          fear: {
            diceRoll: fear.diceRoll,
            total: fear.total,
            partyBonus: fear.partyBonus,
          },
        })
    );
  };

  return { rollSlot, rollAll, rollFear };
}

function RestDiceTheater({
  restType,
  tier,
  move1,
  move2,
  rolls,
  onRollsChange,
  layout,
  dicePrefs,
}: {
  restType: RestType;
  tier: number;
  move1: RestMove | null;
  move2: RestMove | null;
  rolls: RestManualRolls;
  onRollsChange: (rolls: RestManualRolls) => void;
  layout: 'dock' | 'stage' | 'inline';
  dicePrefs?: Partial<RestDicePreferences> | null;
}) {
  const resolvedDicePrefs = normalizeRestDicePreferences(dicePrefs);
  const [rollingKey, setRollingKey] = useState<string | null>(null);
  const [bounceRequest, setBounceRequest] =
    useState<RestDiceBounceRequest | null>(null);
  const rollsRef = useRef(rolls);

  useEffect(() => {
    rollsRef.current = rolls;
  }, [rolls]);

  const recoverySlots: { slot: 1 | 2; move: RestMove }[] = [];
  if (move1 && needsRecoveryRoll(move1, restType)) {
    recoverySlots.push({ slot: 1, move: move1 });
  }
  if (move2 && needsRecoveryRoll(move2, restType)) {
    recoverySlots.push({ slot: 2, move: move2 });
  }

  const startBounce = useCallback(
    (
      key: string,
      label: string,
      dice: RestDiceBounceRequest['dice'],
      presentation: RestDiceRollPresentation,
      apply: () => void
    ) => {
      if (bounceRequest) return;
      if (!resolvedDicePrefs.enabled) {
        apply();
        return;
      }
      setRollingKey(key);
      setBounceRequest({
        id: `${key}-${Date.now()}`,
        label,
        dice,
        presentation: {
          ...presentation,
          headline: presentation.headline ?? presentationHeadline(label),
        },
        onApply: () => apply(),
        onDismiss: () => {
          setBounceRequest(null);
          setRollingKey(null);
        },
      });
    },
    [bounceRequest, resolvedDicePrefs.enabled]
  );

  const { rollSlot, rollAll, rollFear } = useRestTheaterRollers({
    restType,
    tier,
    move1,
    move2,
    recoverySlots,
    rollsRef,
    onRollsChange,
    startBounce,
  });

  const showFear = move1 && move2;
  if (recoverySlots.length === 0 && !showFear) return null;

  return (
    <div className={cn('rest-studio-dice', `rest-studio-dice-${layout}`)}>
      <RestDiceBounceLayer
        request={bounceRequest}
        dicePrefs={resolvedDicePrefs}
      />
      {recoverySlots.length > 0 ? (
        <RestRecoveryDiceSection
          recoverySlots={recoverySlots}
          rolls={rolls}
          rollingKey={rollingKey}
          tier={tier}
          layout={layout}
          onRollAll={rollAll}
          onRollSlot={rollSlot}
        />
      ) : null}
      {showFear ? (
        <RestFearDiceSection
          fear={rolls.fear}
          rollingKey={rollingKey}
          onRollFear={rollFear}
        />
      ) : null}
    </div>
  );
}

export function RestOutcomeReceipt({
  lines,
  variant = 'list',
}: {
  lines: RestPreviewLine[];
  variant?: 'list' | 'compact' | 'hero';
}) {
  return (
    <div
      className={cn('rest-studio-outcome', `rest-studio-outcome-${variant}`)}
    >
      <h4 className="rest-studio-outcome-title">What changes</h4>
      <ul className="rest-studio-outcome-list">
        {lines.map(line => (
          <li key={line.id} className="rest-studio-outcome-row">
            <span className="rest-studio-outcome-icon" aria-hidden>
              {line.icon}
            </span>
            <div className="rest-studio-outcome-copy">
              <div className="rest-studio-outcome-name">{line.title}</div>
              <div className="rest-studio-outcome-delta">
                <span>{line.before}</span>
                <span aria-hidden>→</span>
                <strong>{line.after}</strong>
              </div>
              {line.note && variant !== 'compact' ? (
                <p className="rest-studio-outcome-note">{line.note}</p>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function RestApplyBar({
  restType,
  disabled,
  onApply,
  sticky,
  hint,
}: {
  restType: RestType;
  disabled?: boolean;
  onApply: () => void;
  sticky?: boolean;
  hint?: string;
}) {
  return (
    <div
      className={cn('rest-studio-apply', sticky && 'rest-studio-apply-sticky')}
    >
      {disabled && hint ? (
        <p className="rest-studio-apply-hint">{hint}</p>
      ) : null}
      <Button
        type="button"
        size="lg"
        className="rest-studio-apply-btn"
        disabled={disabled}
        onClick={onApply}
      >
        Apply {restType === 'short' ? 'short' : 'long'} rest
      </Button>
      <p className="rest-studio-apply-fear">
        <Flame className="size-3 text-purple-500" aria-hidden />
        {restType === 'short'
          ? 'GM +1d4 Fear on short rest'
          : 'GM +party +1d4 Fear on long rest'}
      </p>
    </div>
  );
}

export function RestStudioMovePhase({
  selection,
  shortRestBlocked,
  availableMoves,
  hasPrepareSelected,
  preparingWithParty,
  setPreparingWithParty,
  handleClearSlot,
  handleToggleMove,
  title,
  hint,
  density,
  prepareCompact,
  pane,
}: {
  selection: RestMoveSelection;
  shortRestBlocked: boolean;
  availableMoves: RestMove[];
  hasPrepareSelected: boolean;
  preparingWithParty: boolean;
  setPreparingWithParty: (value: boolean) => void;
  handleClearSlot: (slot: 1 | 2) => void;
  handleToggleMove: (moveId: string) => void;
  title?: string;
  hint?: string;
  density: 'tiles' | 'cards' | 'icons';
  prepareCompact?: boolean;
  pane?: boolean;
}) {
  const body = (
    <>
      {title ? <h4 className="rest-studio-pane-title">{title}</h4> : null}
      {hint ? <p className="rest-studio-pane-hint">{hint}</p> : null}
      <RestSlotDock
        selection={selection}
        disabled={shortRestBlocked}
        onClear={handleClearSlot}
        variant={density === 'icons' ? 'chips' : undefined}
      />
      <RestMovePicker
        moves={availableMoves}
        selection={selection}
        disabled={shortRestBlocked}
        onToggle={handleToggleMove}
        density={density}
      />
      {hasPrepareSelected ? (
        <RestPrepareToggle
          checked={preparingWithParty}
          onChange={setPreparingWithParty}
          compact={prepareCompact}
        />
      ) : null}
    </>
  );

  return pane ? <section className="rest-studio-pane">{body}</section> : body;
}

export function RestStudioRollPhase({
  restType,
  tier,
  selection,
  manualRolls,
  onRollsChange,
  dicePrefs,
  layout,
  receiptVariant,
  lines,
}: {
  restType: RestType;
  tier: number;
  selection: RestMoveSelection;
  manualRolls: RestManualRolls;
  onRollsChange: (rolls: RestManualRolls) => void;
  dicePrefs: RestDicePreferences;
  layout: 'inline' | 'dock' | 'stage';
  receiptVariant: 'compact' | 'hero' | 'list';
  lines: RestPreviewLine[];
}) {
  return (
    <>
      <RestDiceTheater
        restType={restType}
        tier={tier}
        move1={selection.move1}
        move2={selection.move2}
        rolls={manualRolls}
        onRollsChange={onRollsChange}
        layout={layout}
        dicePrefs={dicePrefs}
      />
      <RestOutcomeReceipt lines={lines} variant={receiptVariant} />
    </>
  );
}
