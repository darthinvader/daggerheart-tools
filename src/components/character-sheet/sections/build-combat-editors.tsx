import {
  BookOpen,
  Footprints,
  Plus,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

import type { CoreScoresState } from '@/components/core-scores';
import type { CoreScoresAutoContext } from '@/components/core-scores/core-scores-display';
import type {
  ExperienceItem,
  ExperiencesState,
} from '@/components/experiences/experiences-display';
import { EXPERIENCE_SUGGESTIONS } from '@/components/identity-editor/trait-suggestions';
import { StatsAutoChip } from '@/components/stats/stats-studio-parts';
import type {
  TraitName,
  TraitsState,
} from '@/components/traits/traits-display';
import {
  applySrdStartingTraits,
  matchesSrdStartingTraits,
} from '@/lib/character-sheet/srd-starting-traits';
import type { CustomFeature } from '@/lib/schemas/character-state';
import { cn, generateId } from '@/lib/utils';

import {
  CombatAxis,
  CombatChip,
  CombatEmpty,
  CombatFlowList,
  CombatInlineStepper,
  CombatPanel,
} from './combat-panel-ui';

const TRAIT_NAMES: TraitName[] = [
  'Agility',
  'Strength',
  'Finesse',
  'Instinct',
  'Presence',
  'Knowledge',
];

function computeAutoEvasion(ctx: CoreScoresAutoContext): number {
  return (
    (ctx.classEvasion ?? 10) +
    (ctx.armorEvasionModifier ?? 0) +
    (ctx.equipmentEvasionModifier ?? 0) +
    (ctx.bonusEvasionModifier ?? 0) +
    (ctx.beastformEvasionModifier ?? 0)
  );
}

function computeAutoProficiency(ctx: CoreScoresAutoContext): number {
  const level = ctx.level ?? 1;
  let base = 1;
  if (level >= 2) base += 1;
  if (level >= 5) base += 1;
  if (level >= 8) base += 1;
  return base + (ctx.equipmentProficiencyModifier ?? 0);
}

interface ExperienceEditRowProps {
  exp: ExperienceItem;
  onUpdate: (patch: Partial<ExperienceItem>) => void;
  onRemove: () => void;
}

function ExperienceEditRow({
  exp,
  onUpdate,
  onRemove,
}: ExperienceEditRowProps) {
  return (
    <article
      className={cn(
        'combat-flow-row combat-flow-row-experience combat-flow-row-build-edit combat-build-experience-row'
      )}
    >
      <div className="combat-flow-row-main">
        <div className="combat-flow-row-body">
          <input
            type="text"
            className="combat-flow-row-name-input"
            value={exp.name}
            placeholder="Experience name"
            onChange={e => onUpdate({ name: e.target.value })}
          />
        </div>
      </div>
      <div className="combat-flow-row-actions">
        <CombatInlineStepper
          value={exp.value}
          onChange={val => onUpdate({ value: val })}
          min={1}
          max={99}
        />
        <button
          type="button"
          className="combat-build-remove-btn"
          aria-label={`Remove ${exp.name || 'experience'}`}
          onClick={onRemove}
        >
          <Trash2 className="size-3" aria-hidden />
        </button>
      </div>
    </article>
  );
}

/** Experiences — compact combat flow rows with inline name + bonus stepper. */
export function BuildExperiencesEditor({
  experiences,
  onChange,
  bare,
}: {
  experiences: ExperiencesState;
  onChange: (experiences: ExperiencesState) => void;
  bare?: boolean;
}) {
  const [newName, setNewName] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const blurTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const items = experiences?.items ?? [];

  useEffect(() => {
    return () => {
      if (blurTimeoutRef.current) clearTimeout(blurTimeoutRef.current);
    };
  }, []);

  const filteredSuggestions = EXPERIENCE_SUGGESTIONS.filter(
    s =>
      s.toLowerCase().includes(newName.toLowerCase()) &&
      !items.some(item => item.name.toLowerCase() === s.toLowerCase())
  );

  const addExperience = (name?: string) => {
    const experienceName = name ?? newName;
    if (!experienceName.trim()) return;
    onChange({
      items: [
        ...items,
        { id: generateId(), name: experienceName.trim(), value: 2 },
      ],
    });
    setNewName('');
    setShowSuggestions(false);
  };

  const updateExperience = (id: string, updates: Partial<ExperienceItem>) => {
    onChange({
      items: items.map(exp => (exp.id === id ? { ...exp, ...updates } : exp)),
    });
  };

  const removeExperience = (id: string) => {
    onChange({ items: items.filter(exp => exp.id !== id) });
  };

  return (
    <CombatPanel
      className={cn('combat-build-experiences', bare && 'combat-panel-bare')}
    >
      <CombatAxis from="Experience" to="+bonus" />
      {items.length === 0 ? (
        <CombatEmpty
          icon={BookOpen}
          title="No experiences"
          hint="Add a named bonus below."
        />
      ) : (
        <CombatFlowList variant="grid" itemCount={items.length}>
          {items.map(exp => (
            <ExperienceEditRow
              key={exp.id}
              exp={exp}
              onUpdate={patch => updateExperience(exp.id, patch)}
              onRemove={() => removeExperience(exp.id)}
            />
          ))}
        </CombatFlowList>
      )}
      <div className="combat-build-add-row">
        <div className="combat-build-add-input-wrap">
          <input
            type="text"
            className="combat-flow-row-name-input"
            placeholder="New experience…"
            value={newName}
            onChange={e => {
              setNewName(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => {
              blurTimeoutRef.current = setTimeout(
                () => setShowSuggestions(false),
                200
              );
            }}
            onKeyDown={e => e.key === 'Enter' && addExperience()}
          />
          {showSuggestions && filteredSuggestions.length > 0 ? (
            <div className="combat-build-suggestions">
              {filteredSuggestions.slice(0, 8).map(suggestion => (
                <button
                  key={suggestion}
                  type="button"
                  className="combat-build-suggestion"
                  onMouseDown={() => addExperience(suggestion)}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          ) : null}
        </div>
        <button
          type="button"
          className="combat-flow-row-uses"
          disabled={!newName.trim()}
          onClick={() => addExperience()}
        >
          <Plus className="mr-0.5 inline size-3" aria-hidden />
          Add
        </button>
      </div>
    </CombatPanel>
  );
}

/** Traits — combat tile grid with score stepper + mark toggle. */
export function BuildTraitsEditor({
  traits,
  onChange,
  bare,
  compact,
  level = 1,
  hideToolbar,
}: {
  traits: TraitsState;
  onChange: (traits: TraitsState) => void;
  bare?: boolean;
  compact?: boolean;
  level?: number;
  hideToolbar?: boolean;
}) {
  const updateTrait = useCallback(
    (name: TraitName, updates: Partial<TraitsState[TraitName]>) => {
      onChange({ ...traits, [name]: { ...traits[name], ...updates } });
    },
    [onChange, traits]
  );

  const applySrd = useCallback(() => {
    onChange(applySrdStartingTraits(traits));
  }, [onChange, traits]);

  const srdActive = matchesSrdStartingTraits(traits);

  return (
    <CombatPanel
      className={cn(
        'combat-build-traits',
        bare && 'combat-panel-bare',
        compact && 'combat-build-traits-compact'
      )}
    >
      {!hideToolbar ? (
        <div className="build-traits-header">
          {!compact ? (
            <CombatAxis
              from="Score"
              to="tap dot to mark"
              className="min-w-0 flex-1"
            />
          ) : null}
          {level <= 1 ? (
            <div className="build-traits-actions">
              <CombatChip
                label="Reset SRD"
                detail="+2/+1/+1/0/0/−1"
                tone="trait"
                onClick={applySrd}
              />
              <CombatChip
                label="Auto"
                detail={srdActive ? 'SRD spread' : 'custom'}
                tone="trait"
                active={srdActive}
                onClick={applySrd}
              />
            </div>
          ) : null}
        </div>
      ) : null}
      <div
        className={cn(
          'build-traits-grid',
          compact ? 'build-traits-grid-compact' : 'build-traits-grid-standard'
        )}
      >
        {TRAIT_NAMES.map(name => {
          const trait = traits[name];
          const sign = trait.value >= 0 ? '+' : '';
          return (
            <div
              key={name}
              className={cn(
                'build-trait-card',
                trait.marked && 'build-trait-card-marked'
              )}
            >
              <span className="build-trait-card-label">{name.slice(0, 3)}</span>
              <CombatInlineStepper
                value={trait.value}
                onChange={val => updateTrait(name, { value: val })}
                min={-5}
                max={5}
                compact
              />
              <button
                type="button"
                className="build-trait-mark-btn"
                aria-pressed={trait.marked}
                aria-label={`${trait.marked ? 'Unmark' : 'Mark'} ${name}`}
                onClick={() => updateTrait(name, { marked: !trait.marked })}
              >
                <span className="build-trait-mark-dot" aria-hidden />
                <span className="build-trait-mark-text">
                  {trait.marked ? 'Marked' : 'Mark'}
                </span>
              </button>
              {trait.bonus !== 0 ? (
                <span className="build-trait-card-sub">
                  {trait.bonus > 0 ? '+' : ''}
                  {trait.bonus} bonus
                </span>
              ) : (
                <span className="build-trait-card-sub">
                  {sign}
                  {trait.value} base
                </span>
              )}
            </div>
          );
        })}
      </div>
    </CombatPanel>
  );
}

/** Core scores — evasion + proficiency with in-tile auto toggles. */
export function BuildCoreScoresEditor({
  scores,
  onChange,
  autoContext,
  bare,
  compact,
}: {
  scores: CoreScoresState;
  onChange: (scores: CoreScoresState) => void;
  autoContext?: CoreScoresAutoContext;
  bare?: boolean;
  compact?: boolean;
}) {
  const autoEvasion = computeAutoEvasion(autoContext ?? {});
  const autoProficiency = computeAutoProficiency(autoContext ?? {});
  const hasAutoContext = Boolean(autoContext);
  const isAutoEvasion = hasAutoContext && (scores.autoCalculateEvasion ?? true);
  const isAutoProficiency =
    hasAutoContext && (scores.autoCalculateProficiency ?? true);

  const handleEvasionAutoToggle = () => {
    const nextAuto = !(scores.autoCalculateEvasion ?? true);
    onChange({
      ...scores,
      autoCalculateEvasion: nextAuto,
      evasion: nextAuto ? autoEvasion : scores.evasion,
    });
  };

  const handleProficiencyAutoToggle = () => {
    const nextAuto = !(scores.autoCalculateProficiency ?? true);
    onChange({
      ...scores,
      autoCalculateProficiency: nextAuto,
      proficiency: nextAuto ? autoProficiency : scores.proficiency,
    });
  };

  return (
    <CombatPanel
      className={cn(
        'combat-build-core',
        bare && 'combat-panel-bare',
        compact && 'combat-build-core-compact'
      )}
    >
      <div
        className={cn('build-core-grid', compact && 'build-core-grid-compact')}
      >
        <article className="build-core-score-card">
          <header className="build-core-score-head">
            <Footprints className="build-core-score-icon" aria-hidden />
            <span className="build-core-score-label">Evasion</span>
            {hasAutoContext ? (
              <StatsAutoChip
                id="build-auto-evasion"
                checked={isAutoEvasion}
                onToggle={handleEvasionAutoToggle}
                label="Auto"
                tooltip={`Auto evasion: ${autoEvasion}`}
              />
            ) : null}
          </header>
          <div className="build-core-score-value">
            {isAutoEvasion ? (
              <span className="build-core-score-reading">{autoEvasion}</span>
            ) : (
              <CombatInlineStepper
                value={scores.evasion}
                onChange={val => onChange({ ...scores, evasion: val })}
                min={0}
                compact
              />
            )}
          </div>
        </article>

        <article className="build-core-score-card">
          <header className="build-core-score-head">
            <Target className="build-core-score-icon" aria-hidden />
            <span className="build-core-score-label">Proficiency</span>
            {hasAutoContext ? (
              <StatsAutoChip
                id="build-auto-proficiency"
                checked={isAutoProficiency}
                onToggle={handleProficiencyAutoToggle}
                label="Auto"
                tooltip={`Auto proficiency: +${autoProficiency} (tier ${autoContext?.level ?? 1})`}
              />
            ) : null}
          </header>
          <div className="build-core-score-value">
            {isAutoProficiency ? (
              <span className="build-core-score-reading">
                +{autoProficiency}
              </span>
            ) : (
              <CombatInlineStepper
                value={scores.proficiency}
                onChange={val => onChange({ ...scores, proficiency: val })}
                min={0}
                compact
              />
            )}
          </div>
        </article>
      </div>
    </CombatPanel>
  );
}

function CustomFeatureEditRow({
  feature,
  index,
  onChange,
  onRemove,
}: {
  feature: CustomFeature;
  index: number;
  onChange: (index: number, feature: CustomFeature) => void;
  onRemove: (index: number) => void;
}) {
  return (
    <article className="combat-flow-row combat-flow-row-feature combat-flow-row-build-edit">
      <div className="combat-flow-row-main">
        <div className="combat-flow-row-body">
          <input
            type="text"
            className="combat-flow-row-name-input"
            value={feature.name}
            placeholder="Feature name"
            onChange={e =>
              onChange(index, { ...feature, name: e.target.value })
            }
          />
          <textarea
            className="combat-flow-row-desc-input"
            value={feature.description}
            placeholder="What does it do?"
            rows={2}
            onChange={e =>
              onChange(index, { ...feature, description: e.target.value })
            }
          />
          {feature.unlockCondition ? (
            <span className="combat-flow-row-attrs">
              Unlock: {feature.unlockCondition}
            </span>
          ) : null}
        </div>
      </div>
      <div className="combat-flow-row-actions">
        <CombatInlineStepper
          value={feature.level}
          onChange={val => onChange(index, { ...feature, level: val })}
          min={1}
          max={10}
          compact
        />
        <button
          type="button"
          className="combat-build-remove-btn"
          aria-label={`Remove ${feature.name || 'feature'}`}
          onClick={() => onRemove(index)}
        >
          <Trash2 className="size-3" aria-hidden />
        </button>
      </div>
    </article>
  );
}

/** Custom features — combat flow rows with inline fields. */
export function BuildCustomFeaturesEditor({
  features,
  onChange,
  className,
  bare,
}: {
  features: CustomFeature[];
  onChange: (features: CustomFeature[]) => void;
  className?: string;
  bare?: boolean;
}) {
  const addFeature = useCallback(() => {
    onChange([...features, { name: '', description: '', level: 1 }]);
  }, [features, onChange]);

  const updateFeature = useCallback(
    (index: number, feature: CustomFeature) => {
      onChange(features.map((f, i) => (i === index ? feature : f)));
    },
    [features, onChange]
  );

  const removeFeature = useCallback(
    (index: number) => {
      onChange(features.filter((_, i) => i !== index));
    },
    [features, onChange]
  );

  return (
    <CombatPanel
      className={cn(
        'combat-build-custom-features',
        bare && 'combat-panel-bare',
        className
      )}
    >
      <CombatAxis from="Custom" to="level gained" />
      {features.length === 0 ? (
        <CombatEmpty
          icon={Sparkles}
          title="No custom features"
          hint="House rules and campaign gifts go here."
        />
      ) : (
        <CombatFlowList variant="grid" itemCount={features.length}>
          {features.map((feature, index) => (
            <CustomFeatureEditRow
              key={index}
              feature={feature}
              index={index}
              onChange={updateFeature}
              onRemove={removeFeature}
            />
          ))}
        </CombatFlowList>
      )}
      <div className="combat-build-add-row combat-build-add-row-center">
        <button
          type="button"
          className="combat-flow-row-uses"
          onClick={addFeature}
        >
          <Plus className="mr-0.5 inline size-3" aria-hidden />
          Add feature
        </button>
      </div>
    </CombatPanel>
  );
}
