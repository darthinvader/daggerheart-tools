import type { SpecialFormConfig } from '@/hooks/use-beastform';
import type { CharacterTrait } from '@/lib/character-stats-engine/types';
import type { BeastformDefinition } from '@/lib/data/beastforms';
import { getBeastformsForTier } from '@/lib/data/beastforms';

/* ── Special-form configuration tables ──────────────────────────── */

const EVOLVED_CONFIG: Record<
  string,
  {
    allowedTiers: number[];
    damageBonus: number;
    traitBonus: number;
    evasionBonus: number;
    dieSizeUp?: boolean;
  }
> = {
  'legendary-beast': {
    allowedTiers: [1],
    damageBonus: 6,
    traitBonus: 1,
    evasionBonus: 2,
  },
  'mythic-beast': {
    allowedTiers: [1, 2],
    damageBonus: 9,
    traitBonus: 2,
    evasionBonus: 3,
    dieSizeUp: true,
  },
};

const HYBRID_CONFIG: Record<
  string,
  {
    allowedTiers: number[];
    baseFormCount: number;
    advantageCount: number;
    featureCount: number;
    extraStress: number;
  }
> = {
  'legendary-hybrid': {
    allowedTiers: [1, 2],
    baseFormCount: 2,
    advantageCount: 4,
    featureCount: 2,
    extraStress: 1,
  },
  'mythic-hybrid': {
    allowedTiers: [1, 2, 3],
    baseFormCount: 3,
    advantageCount: 5,
    featureCount: 3,
    extraStress: 2,
  },
};

/** IDs of special forms — excluded from base-form pool for Hybrid/Evolved */
const SPECIAL_FORM_IDS = new Set([
  ...Object.keys(EVOLVED_CONFIG),
  ...Object.keys(HYBRID_CONFIG),
]);

function isEvolvedForm(id: string): boolean {
  return id in EVOLVED_CONFIG;
}

function isHybridForm(id: string): boolean {
  return id in HYBRID_CONFIG;
}

function isSpecialForm(id: string): boolean {
  return SPECIAL_FORM_IDS.has(id);
}

/** Get regular (non-special) forms available for the given tiers */
function getRegularFormsForTiers(tiers: number[]): BeastformDefinition[] {
  const maxTier = Math.max(...tiers);
  return getBeastformsForTier(maxTier).filter(
    (f: BeastformDefinition) => !isSpecialForm(f.id)
  );
}

export type PanelStep =
  | 'select-form'
  | 'evolved-base'
  | 'hybrid-bases'
  | 'hybrid-advantages'
  | 'hybrid-features'
  | 'evolution-trait';

/* ── Dialog header helpers ──────────────────────────────────────── */

const STEP_TITLES: Record<Exclude<PanelStep, 'select-form'>, string> = {
  'evolved-base': 'Choose Base Form to Evolve',
  'hybrid-bases': 'Choose Base Forms',
  'hybrid-advantages': 'Choose Advantages',
  'hybrid-features': 'Choose Features',
  'evolution-trait': 'Choose Evolution Trait',
};

function getDialogTitle(step: PanelStep, isActive: boolean): string {
  if (step === 'select-form') {
    return isActive ? 'Change Beastform' : 'Transform into Beastform';
  }
  return STEP_TITLES[step];
}

const STEP_DESCRIPTIONS: Record<string, string> = {
  'select-form':
    'Choose a creature form of your tier or lower. Mark a Stress to transform, or spend 3 Hope via Evolution.',
  'evolved-base':
    'Select a base form — you retain all its traits, features, and advantages with powerful bonuses on top.',
};

function getDialogDescription(
  step: PanelStep,
  selectedFormId: string | null,
  selectedFormName: string | undefined
): string {
  if (step === 'select-form' || step === 'evolved-base') {
    return STEP_DESCRIPTIONS[step];
  }

  const hybridCfg = selectedFormId ? HYBRID_CONFIG[selectedFormId] : undefined;

  if (step === 'hybrid-bases' && hybridCfg) {
    return `Pick ${hybridCfg.baseFormCount} forms to combine. You'll then choose advantages and features from them.`;
  }
  if (step === 'hybrid-advantages' && hybridCfg) {
    return `Choose ${hybridCfg.advantageCount} advantages from your selected base forms.`;
  }
  if (step === 'hybrid-features' && hybridCfg) {
    return `Choose ${hybridCfg.featureCount} features from your selected base forms.`;
  }
  if (step === 'evolution-trait' && selectedFormName) {
    return `Choose a trait to gain +1 while in ${selectedFormName} form (Evolution bonus).`;
  }
  return '';
}

/* ── Configure step lookup ──────────────────────────────────────── */

const CONFIGURE_STEP_MAP: Record<string, PanelStep> = {};
for (const id of Object.keys(EVOLVED_CONFIG)) {
  CONFIGURE_STEP_MAP[id] = 'evolved-base';
}
for (const id of Object.keys(HYBRID_CONFIG)) {
  CONFIGURE_STEP_MAP[id] = 'hybrid-bases';
}

/* ── Evolution-trait back-step lookup ────────────────────────────── */

function getEvolutionBackStep(formId: string | null): PanelStep {
  if (formId && isEvolvedForm(formId)) return 'evolved-base';
  if (formId && isHybridForm(formId)) return 'hybrid-features';
  return 'select-form';
}

/* ── Toggle helper (add/remove with max) ────────────────────────── */

function toggleInList<T>(
  list: T[],
  item: T,
  max: number,
  eq: (a: T, b: T) => boolean = (a, b) => a === b
): T[] {
  const idx = list.findIndex(x => eq(x, item));
  if (idx >= 0) return list.filter((_, i) => i !== idx);
  if (list.length < max) return [...list, item];
  return list;
}

export {
  CONFIGURE_STEP_MAP,
  EVOLVED_CONFIG,
  getDialogDescription,
  getDialogTitle,
  getEvolutionBackStep,
  getRegularFormsForTiers,
  HYBRID_CONFIG,
  isEvolvedForm,
  isHybridForm,
  isSpecialForm,
  toggleInList,
};

export interface BeastformPanelProps {
  availableForms: BeastformDefinition[];
  isActive: boolean;
  onActivateWithStress: (formId: string, config?: SpecialFormConfig) => void;
  onActivateWithEvolution: (
    formId: string,
    bonusTrait: CharacterTrait,
    config?: SpecialFormConfig
  ) => void;
  onDeactivate: () => void;
  readOnly?: boolean;
  /** Inline flow inside a studio subsection instead of a dialog. */
  embedded?: boolean;
}
