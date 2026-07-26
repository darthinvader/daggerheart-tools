/** Presentational pieces for the sheet customizer panel (tabs, option cards, labels). */

import type { LucideIcon } from 'lucide-react';
import {
  BookMarked,
  BookOpen,
  Check,
  Dices,
  LayoutGrid,
  SlidersHorizontal,
  Sparkles,
  User,
  Zap,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import {
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import { Switch } from '@/components/ui/switch';
import type { GridSectionId } from '@/lib/character-sheet/section-grid';
import {
  DEFAULT_IDENTITY_FIELD_PREFERENCES,
  DEFAULT_QUICK_VIEW_SECTIONS,
  type IdentityFieldPreferences,
  type NormalizedQuickViewPreferences,
  type QuickViewPreferences,
  type QuickViewSections,
  type SheetSectionPreferences,
} from '@/lib/schemas/quick-view';
import { cn } from '@/lib/utils';

import {
  SectionGridCustomizer,
  SectionGridSectionPicker,
} from './section-grid-customizer';
import { SHEET_PRESETS } from './sheet-customizer-presets';

function OptionCard({
  id,
  label,
  description,
  icon: Icon,
  checked,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  description?: string;
  icon?: LucideIcon;
  checked: boolean;
  disabled?: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      id={id}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className={cn(
        'sheet-option-card group text-left',
        checked && 'sheet-option-card-active',
        disabled && 'pointer-events-none opacity-50'
      )}
    >
      <div className="flex items-start gap-3">
        {Icon && (
          <div
            className={cn(
              'sheet-option-icon',
              checked && 'sheet-option-icon-active'
            )}
          >
            <Icon className="size-4" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">{label}</span>
            {checked && (
              <Check className="text-primary size-3.5 shrink-0" aria-hidden />
            )}
          </div>
          {description && (
            <p className="text-muted-foreground mt-0.5 text-xs leading-snug">
              {description}
            </p>
          )}
        </div>
      </div>
    </button>
  );
}

export function CustomizerHeader({
  readOnly,
  coveragePercent,
  optionalOn,
  optionalTotal,
}: {
  readOnly: boolean;
  coveragePercent: number;
  optionalOn: number;
  optionalTotal: number;
}) {
  return (
    <DialogHeader className="sheet-customizer-header space-y-3 px-5 pt-5 pb-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <DialogTitle className="flex items-center gap-2 text-lg">
            <SlidersHorizontal className="text-primary size-5" />
            Sheet Customizer
          </DialogTitle>
          <DialogDescription className="mt-1">
            Tailor what appears on your character sheet — like layout options on
            D&D Beyond or Pathbuilder.
          </DialogDescription>
        </div>
        {!readOnly && (
          <Badge variant="secondary" className="shrink-0 tabular-nums">
            {coveragePercent}% visible
          </Badge>
        )}
      </div>
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs">
          <span className="text-muted-foreground">Optional content shown</span>
          <span className="font-medium">
            {optionalOn}/{optionalTotal} blocks
          </span>
        </div>
        <Progress value={coveragePercent} className="h-1.5" />
      </div>
    </DialogHeader>
  );
}

export function PresetsTab({
  readOnly,
  onApply,
}: {
  readOnly: boolean;
  onApply: (prefs: QuickViewPreferences) => void;
}) {
  return (
    <>
      <p className="text-muted-foreground text-sm">
        One-click layouts for common play styles. You can fine-tune after
        applying a preset.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {SHEET_PRESETS.map(preset => (
          <button
            key={preset.id}
            type="button"
            disabled={readOnly}
            onClick={() => onApply(preset.preferences)}
            className="sheet-preset-card group text-left"
          >
            <span className="text-2xl" aria-hidden>
              {preset.emoji}
            </span>
            <span className="mt-2 block font-semibold">{preset.name}</span>
            <span className="text-muted-foreground mt-1 block text-xs leading-relaxed">
              {preset.tagline}
            </span>
          </button>
        ))}
      </div>
    </>
  );
}

export function GridTab({
  quickView,
  gridSectionId,
  onGridSectionChange,
  onQuickViewChange,
  onApplyPrefs,
  readOnly,
}: {
  quickView: QuickViewPreferences;
  gridSectionId: GridSectionId;
  onGridSectionChange: (id: GridSectionId) => void;
  onQuickViewChange: (v: QuickViewPreferences) => void;
  onApplyPrefs: (prefs: QuickViewPreferences) => void;
  readOnly: boolean;
}) {
  return (
    <>
      <div className="sheet-combat-toggle flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5">
        <div className="min-w-0 flex-1">
          <SmartTooltip content="Applies to every grid section unless a section or panel overrides it">
            <label
              htmlFor="sheet-grid-panel-fusion"
              className="text-sm font-medium"
            >
              Fused panels (sheet default)
            </label>
          </SmartTooltip>
          <p className="text-muted-foreground text-[10px] leading-snug">
            Hide subsection borders and headers until you hover a panel
          </p>
        </div>
        <Switch
          id="sheet-grid-panel-fusion"
          checked={quickView.gridPanelFusion ?? false}
          disabled={readOnly}
          onCheckedChange={gridPanelFusion =>
            onApplyPrefs({ ...quickView, gridPanelFusion })
          }
        />
      </div>
      <SectionGridSectionPicker
        value={gridSectionId}
        onChange={onGridSectionChange}
      />
      <SectionGridCustomizer
        sectionId={gridSectionId}
        quickView={quickView}
        onQuickViewChange={onQuickViewChange}
        readOnly={readOnly}
      />
    </>
  );
}

export function FeaturesTab({
  prefs,
  readOnly,
  isNativeDruid,
  hasNativeCompanion,
  beastformEnabled,
  companionEnabled,
  onBeastformEnabledChange,
  onCompanionEnabledChange,
  onPatchSheet,
  onApplyPrefs,
  onOpenDiceTab,
}: {
  prefs: NormalizedQuickViewPreferences;
  readOnly: boolean;
  isNativeDruid: boolean;
  hasNativeCompanion: boolean;
  beastformEnabled: boolean;
  companionEnabled: boolean;
  onBeastformEnabledChange: (v: boolean) => void;
  onCompanionEnabledChange: (v: boolean) => void;
  onPatchSheet: (
    section: keyof SheetSectionPreferences,
    value: boolean
  ) => void;
  onApplyPrefs: (prefs: QuickViewPreferences) => void;
  onOpenDiceTab: () => void;
}) {
  return (
    <>
      <OptionCard
        id="feat-beastform"
        label="Beastform"
        description={
          isNativeDruid
            ? 'Always enabled for Druids'
            : 'Track shapeshift forms and bonuses'
        }
        icon={Sparkles}
        checked={isNativeDruid || beastformEnabled}
        disabled={isNativeDruid || readOnly}
        onChange={onBeastformEnabledChange}
      />
      <OptionCard
        id="feat-companion"
        label="Companion"
        description={
          hasNativeCompanion
            ? 'Granted by your subclass'
            : 'Beastbound ally tracking'
        }
        icon={Zap}
        checked={hasNativeCompanion || companionEnabled}
        disabled={hasNativeCompanion || readOnly}
        onChange={onCompanionEnabledChange}
      />
      <OptionCard
        id="feat-multiclass"
        label="Multiclass info"
        description="Show extra class selections from level-up"
        icon={BookOpen}
        checked={prefs.sheetSections.multiclass}
        disabled={readOnly}
        onChange={v => onPatchSheet('multiclass', v)}
      />
      <OptionCard
        id="feat-critical"
        label="Critical threshold"
        description="Optional third damage tier (Massive)"
        icon={Zap}
        checked={prefs.sheetSections.criticalThreshold}
        disabled={readOnly}
        onChange={v => onPatchSheet('criticalThreshold', v)}
      />
      <OptionCard
        id="feat-weight"
        label="Inventory weight"
        description="Track encumbrance on gear tab"
        icon={LayoutGrid}
        checked={prefs.sheetSections.weightTracking}
        disabled={readOnly}
        onChange={v => onPatchSheet('weightTracking', v)}
      />
      <OptionCard
        id="feat-dice"
        label="Dice theater"
        description="3D rest rolls, cinematic reveal, quality & themes"
        icon={Dices}
        checked={prefs.restDice.enabled}
        disabled={readOnly}
        onChange={enabled =>
          onApplyPrefs({
            ...prefs,
            restDice: { ...prefs.restDice, enabled },
          })
        }
      />
      <button
        type="button"
        className="text-primary hover:text-primary/80 w-full rounded-lg border border-dashed px-3 py-2 text-left text-xs font-medium transition-colors"
        onClick={onOpenDiceTab}
      >
        Open full Dice settings →
      </button>
      <OptionCard
        id="feat-scars"
        label="Scars & extra Hope"
        description="Hope slots replaced by narrative scars"
        icon={Sparkles}
        checked={prefs.sheetSections.scars}
        disabled={readOnly}
        onChange={v => onPatchSheet('scars', v)}
      />
      <OptionCard
        id="feat-custom"
        label="Custom features"
        description="House rules and campaign rewards"
        icon={Sparkles}
        checked={prefs.sheetSections.customFeatures}
        disabled={readOnly}
        onChange={v => onPatchSheet('customFeatures', v)}
      />
      <OptionCard
        id="feat-level-history"
        label="Level-up history"
        description="Record of advancement choices"
        icon={BookMarked}
        checked={prefs.sheetSections.levelHistory}
        disabled={readOnly}
        onChange={v => onPatchSheet('levelHistory', v)}
      />
    </>
  );
}

export function IdentityTab({
  prefs,
  readOnly,
  onPatchIdentity,
}: {
  prefs: NormalizedQuickViewPreferences;
  readOnly: boolean;
  onPatchIdentity: (
    field: keyof IdentityFieldPreferences,
    value: boolean
  ) => void;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {(
        Object.keys(
          DEFAULT_IDENTITY_FIELD_PREFERENCES
        ) as (keyof IdentityFieldPreferences)[]
      ).map(field => (
        <OptionCard
          key={field}
          id={`id-${field}`}
          label={identityLabels[field]}
          description={identityDescriptions[field]}
          icon={User}
          checked={prefs.identityFields[field]}
          disabled={readOnly}
          onChange={v => onPatchIdentity(field, v)}
        />
      ))}
    </div>
  );
}

export function JournalTab({
  prefs,
  readOnly,
  onPatchSheet,
}: {
  prefs: NormalizedQuickViewPreferences;
  readOnly: boolean;
  onPatchSheet: (
    section: keyof SheetSectionPreferences,
    value: boolean
  ) => void;
}) {
  return (
    <>
      {JOURNAL_SECTIONS.map(section => (
        <OptionCard
          key={section}
          id={`journal-${section}`}
          label={journalLabels[section]}
          description={journalDescriptions[section]}
          icon={BookMarked}
          checked={prefs.sheetSections[section]}
          disabled={readOnly}
          onChange={v => onPatchSheet(section, v)}
        />
      ))}
    </>
  );
}

export function QuickTab({
  prefs,
  readOnly,
  onPatchQuick,
}: {
  prefs: NormalizedQuickViewPreferences;
  readOnly: boolean;
  onPatchQuick: (section: keyof QuickViewSections, value: boolean) => void;
}) {
  return (
    <>
      <p className="text-muted-foreground mb-3 text-xs">
        Collapsible blocks on the Quick tab — great for phones at the table.
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        {(
          Object.keys(
            DEFAULT_QUICK_VIEW_SECTIONS
          ) as (keyof QuickViewSections)[]
        ).map(section => (
          <OptionCard
            key={section}
            id={`quick-${section}`}
            label={quickLabels[section]}
            icon={LayoutGrid}
            checked={prefs.sections[section]}
            disabled={readOnly}
            onChange={v => onPatchQuick(section, v)}
          />
        ))}
      </div>
    </>
  );
}

const identityLabels: Record<keyof IdentityFieldPreferences, string> = {
  pronouns: 'Pronouns',
  calling: 'Calling / epithet',
  description: 'Character description',
  appearance: 'Appearance details',
  background: 'Freeform background',
  backgroundQuestions: 'Class background Q&A',
  connections: 'Party connections',
  classStartingItem: 'Class starting item',
};

const identityDescriptions: Partial<
  Record<keyof IdentityFieldPreferences, string>
> = {
  backgroundQuestions: 'SRD prompts from your class',
  classStartingItem: 'Narrative item from class list',
  connections: 'Bonds with other PCs',
};

const JOURNAL_SECTIONS = [
  'notes',
  'campaignNotes',
  'tableActions',
  'sessions',
  'downtime',
  'rest',
  'gameActions',
  'activeEffects',
] as const satisfies ReadonlyArray<keyof SheetSectionPreferences>;

type JournalSection = (typeof JOURNAL_SECTIONS)[number];

const journalLabels: Record<JournalSection, string> = {
  notes: 'Character notes',
  campaignNotes: 'Campaign notes',
  tableActions: 'Custom table shortcuts',
  sessions: 'Session log',
  downtime: 'Long-term projects (Rest tab)',
  rest: 'Rest management',
  gameActions: 'Hope & Tag Team actions',
  activeEffects: 'Potions & buffs',
};

const journalDescriptions: Partial<typeof journalLabels> = {
  gameActions: 'Critical success stress clear, Tag Team',
  activeEffects: 'Temporary bonuses from consumables',
};

const quickLabels: Record<keyof QuickViewSections, string> = {
  traits: 'Traits',
  vitals: 'Vitals bar',
  coreScores: 'Evasion & proficiency',
  thresholds: 'Damage thresholds',
  ancestry: 'Ancestry',
  community: 'Community',
  class: 'Class & subclass',
  gold: 'Gold',
  conditions: 'Conditions',
  companion: 'Companion',
  experiences: 'Experiences',
  equipment: 'Equipment',
  loadout: 'Domain loadout',
  inventory: 'Inventory',
  beastform: 'Beastform',
};
