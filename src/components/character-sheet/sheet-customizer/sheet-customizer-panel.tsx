/**
 * Sheet Customizer — RPG-style sheet layout panel with presets and visual toggles.
 * Inspired by D&D Beyond sheet options, Roll20 character sheet config, etc.
 */

import type { LucideIcon } from 'lucide-react';
import {
  BookMarked,
  BookOpen,
  Check,
  Dices,
  LayoutGrid,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  User,
  Zap,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  type GridSectionId,
  isGridSectionId,
} from '@/lib/character-sheet/section-grid';
import {
  DEFAULT_IDENTITY_FIELD_PREFERENCES,
  DEFAULT_QUICK_VIEW_PREFERENCES,
  DEFAULT_QUICK_VIEW_SECTIONS,
  DEFAULT_SHEET_SECTION_PREFERENCES,
  type IdentityFieldPreferences,
  normalizeQuickViewPreferences,
  type QuickViewPreferences,
  type QuickViewSections,
  type SheetSectionPreferences,
} from '@/lib/schemas/quick-view';
import { cn } from '@/lib/utils';

import { EditAllHubLink } from '../edit-all-hub';
import { RestDiceSettingsPage } from './rest-dice-settings-page';
import {
  SectionGridCustomizer,
  SectionGridSectionPicker,
} from './section-grid-customizer';
import { SHEET_PRESETS } from './sheet-customizer-presets';

interface SheetCustomizerPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  beastformEnabled: boolean;
  companionEnabled: boolean;
  onBeastformEnabledChange: (v: boolean) => void;
  onCompanionEnabledChange: (v: boolean) => void;
  quickView: QuickViewPreferences;
  onQuickViewChange: (v: QuickViewPreferences) => void;
  isNativeDruid: boolean;
  hasNativeCompanion: boolean;
  readOnly: boolean;
  onOpenEditAll?: () => void;
  /** Desktop section in view — pre-selects the Grid tab section picker */
  activeGridSection?: GridSectionId;
}

type CustomizerTab =
  | 'presets'
  | 'grid'
  | 'features'
  | 'dice'
  | 'identity'
  | 'journal'
  | 'quick';

function countEnabled(obj: Record<string, boolean>): number {
  return Object.values(obj).filter(Boolean).length;
}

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

export function SheetCustomizerPanel({
  open,
  onOpenChange,
  beastformEnabled,
  companionEnabled,
  onBeastformEnabledChange,
  onCompanionEnabledChange,
  quickView,
  onQuickViewChange,
  isNativeDruid,
  hasNativeCompanion,
  readOnly,
  onOpenEditAll,
  activeGridSection = 'combat',
}: SheetCustomizerPanelProps) {
  const [activeTab, setActiveTab] = useState<CustomizerTab>('presets');
  const prefs = useMemo(
    () => normalizeQuickViewPreferences(quickView),
    [quickView]
  );

  const optionalTotal =
    Object.keys(DEFAULT_SHEET_SECTION_PREFERENCES).length +
    Object.keys(DEFAULT_IDENTITY_FIELD_PREFERENCES).length +
    Object.keys(DEFAULT_QUICK_VIEW_SECTIONS).length;
  const optionalOn =
    countEnabled(prefs.sheetSections) +
    countEnabled(prefs.identityFields) +
    countEnabled(prefs.sections);
  const coveragePercent = Math.round((optionalOn / optionalTotal) * 100);

  const applyPrefs = (next: QuickViewPreferences) => {
    onQuickViewChange(normalizeQuickViewPreferences(next));
  };

  const patchIdentity = (
    field: keyof IdentityFieldPreferences,
    value: boolean
  ) => {
    applyPrefs({
      ...prefs,
      identityFields: { ...prefs.identityFields, [field]: value },
    });
  };

  const patchSheet = (
    section: keyof SheetSectionPreferences,
    value: boolean
  ) => {
    applyPrefs({
      ...prefs,
      sheetSections: { ...prefs.sheetSections, [section]: value },
    });
  };

  const patchQuick = (section: keyof QuickViewSections, value: boolean) => {
    applyPrefs({
      ...prefs,
      sections: { ...prefs.sections, [section]: value },
    });
  };

  const [gridSectionId, setGridSectionId] =
    useState<GridSectionId>(activeGridSection);
  const [prevOpen, setPrevOpen] = useState(open);

  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open && activeGridSection && isGridSectionId(activeGridSection)) {
      setGridSectionId(activeGridSection);
    }
  }

  const enableAll = () =>
    applyPrefs(normalizeQuickViewPreferences(DEFAULT_QUICK_VIEW_PREFERENCES));
  const resetDefaults = () =>
    applyPrefs(normalizeQuickViewPreferences(DEFAULT_QUICK_VIEW_PREFERENCES));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sheet-customizer-dialog flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
        <DialogHeader className="sheet-customizer-header space-y-3 px-5 pt-5 pb-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <DialogTitle className="flex items-center gap-2 text-lg">
                <SlidersHorizontal className="text-primary size-5" />
                Sheet Customizer
              </DialogTitle>
              <DialogDescription className="mt-1">
                Tailor what appears on your character sheet — like layout
                options on D&D Beyond or Pathbuilder.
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
              <span className="text-muted-foreground">
                Optional content shown
              </span>
              <span className="font-medium">
                {optionalOn}/{optionalTotal} blocks
              </span>
            </div>
            <Progress value={coveragePercent} className="h-1.5" />
          </div>
        </DialogHeader>

        <Tabs
          value={activeTab}
          onValueChange={v => setActiveTab(v as CustomizerTab)}
          className="flex min-h-0 flex-1 flex-col"
        >
          <TabsList className="mx-5 grid w-auto shrink-0 grid-cols-4 lg:grid-cols-7">
            <TabsTrigger value="presets" className="text-xs sm:text-sm">
              Presets
            </TabsTrigger>
            <TabsTrigger value="grid" className="text-xs sm:text-sm">
              Grid
            </TabsTrigger>
            <TabsTrigger value="features" className="text-xs sm:text-sm">
              Features
            </TabsTrigger>
            <TabsTrigger value="dice" className="text-xs sm:text-sm">
              Dice
            </TabsTrigger>
            <TabsTrigger value="identity" className="text-xs sm:text-sm">
              Identity
            </TabsTrigger>
            <TabsTrigger value="journal" className="text-xs sm:text-sm">
              Journal
            </TabsTrigger>
            <TabsTrigger value="quick" className="text-xs sm:text-sm">
              Quick
            </TabsTrigger>
          </TabsList>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
            <TabsContent
              value="presets"
              className="mt-0 space-y-3 data-[state=inactive]:hidden"
            >
              <p className="text-muted-foreground text-sm">
                One-click layouts for common play styles. You can fine-tune
                after applying a preset.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {SHEET_PRESETS.map(preset => (
                  <button
                    key={preset.id}
                    type="button"
                    disabled={readOnly}
                    onClick={() => applyPrefs(preset.preferences)}
                    className="sheet-preset-card group text-left"
                  >
                    <span className="text-2xl" aria-hidden>
                      {preset.emoji}
                    </span>
                    <span className="mt-2 block font-semibold">
                      {preset.name}
                    </span>
                    <span className="text-muted-foreground mt-1 block text-xs leading-relaxed">
                      {preset.tagline}
                    </span>
                  </button>
                ))}
              </div>
            </TabsContent>

            <TabsContent
              value="grid"
              className="mt-0 space-y-4 data-[state=inactive]:hidden"
            >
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
                    applyPrefs({ ...quickView, gridPanelFusion })
                  }
                />
              </div>
              <SectionGridSectionPicker
                value={gridSectionId}
                onChange={setGridSectionId}
              />
              <SectionGridCustomizer
                sectionId={gridSectionId}
                quickView={quickView}
                onQuickViewChange={onQuickViewChange}
                readOnly={readOnly}
              />
            </TabsContent>

            <TabsContent
              value="features"
              className="mt-0 space-y-3 data-[state=inactive]:hidden"
            >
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
                onChange={v => patchSheet('multiclass', v)}
              />
              <OptionCard
                id="feat-critical"
                label="Critical threshold"
                description="Optional third damage tier (Massive)"
                icon={Zap}
                checked={prefs.sheetSections.criticalThreshold}
                disabled={readOnly}
                onChange={v => patchSheet('criticalThreshold', v)}
              />
              <OptionCard
                id="feat-weight"
                label="Inventory weight"
                description="Track encumbrance on gear tab"
                icon={LayoutGrid}
                checked={prefs.sheetSections.weightTracking}
                disabled={readOnly}
                onChange={v => patchSheet('weightTracking', v)}
              />
              <OptionCard
                id="feat-dice"
                label="Dice theater"
                description="3D rest rolls, cinematic reveal, quality & themes"
                icon={Dices}
                checked={prefs.restDice.enabled}
                disabled={readOnly}
                onChange={enabled =>
                  applyPrefs({
                    ...prefs,
                    restDice: { ...prefs.restDice, enabled },
                  })
                }
              />
              <button
                type="button"
                className="text-primary hover:text-primary/80 w-full rounded-lg border border-dashed px-3 py-2 text-left text-xs font-medium transition-colors"
                onClick={() => setActiveTab('dice')}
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
                onChange={v => patchSheet('scars', v)}
              />
              <OptionCard
                id="feat-custom"
                label="Custom features"
                description="House rules and campaign rewards"
                icon={Sparkles}
                checked={prefs.sheetSections.customFeatures}
                disabled={readOnly}
                onChange={v => patchSheet('customFeatures', v)}
              />
              <OptionCard
                id="feat-level-history"
                label="Level-up history"
                description="Record of advancement choices"
                icon={BookMarked}
                checked={prefs.sheetSections.levelHistory}
                disabled={readOnly}
                onChange={v => patchSheet('levelHistory', v)}
              />
            </TabsContent>

            <TabsContent
              value="dice"
              className="mt-0 data-[state=inactive]:hidden"
            >
              <RestDiceSettingsPage
                quickView={quickView}
                onQuickViewChange={onQuickViewChange}
                readOnly={readOnly}
              />
            </TabsContent>

            <TabsContent
              value="identity"
              className="mt-0 data-[state=inactive]:hidden"
            >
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
                    onChange={v => patchIdentity(field, v)}
                  />
                ))}
              </div>
            </TabsContent>

            <TabsContent
              value="journal"
              className="mt-0 space-y-2 data-[state=inactive]:hidden"
            >
              {JOURNAL_SECTIONS.map(section => (
                <OptionCard
                  key={section}
                  id={`journal-${section}`}
                  label={journalLabels[section]}
                  description={journalDescriptions[section]}
                  icon={BookMarked}
                  checked={prefs.sheetSections[section]}
                  disabled={readOnly}
                  onChange={v => patchSheet(section, v)}
                />
              ))}
            </TabsContent>

            <TabsContent
              value="quick"
              className="mt-0 data-[state=inactive]:hidden"
            >
              <p className="text-muted-foreground mb-3 text-xs">
                Collapsible blocks on the Quick tab — great for phones at the
                table.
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
                    onChange={v => patchQuick(section, v)}
                  />
                ))}
              </div>
            </TabsContent>
          </div>

          {!readOnly && (
            <div className="flex shrink-0 flex-wrap items-center gap-2 border-t px-5 py-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={enableAll}
              >
                Show all optional
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={resetDefaults}
              >
                <RotateCcw className="mr-1 size-3.5" />
                Reset defaults
              </Button>
              {onOpenEditAll ? (
                <EditAllHubLink
                  onClick={() => {
                    onOpenChange(false);
                    onOpenEditAll();
                  }}
                />
              ) : null}
            </div>
          )}
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

/** Trigger button + panel wrapper for header use */
export function SheetCustomizerTrigger({
  beastformEnabled,
  companionEnabled,
  onBeastformEnabledChange,
  onCompanionEnabledChange,
  quickView,
  onQuickViewChange,
  isNativeDruid,
  hasNativeCompanion,
  readOnly,
  onOpenEditAll,
  activeGridSection,
}: Omit<SheetCustomizerPanelProps, 'open' | 'onOpenChange'>) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <SmartTooltip content="Customize sheet layout">
        <Button
          variant="ghost"
          size="sm"
          className="h-9 min-w-9 touch-manipulation gap-1.5 px-2 lg:h-8"
          onClick={() => setOpen(true)}
          aria-label="Customize character sheet"
        >
          <SlidersHorizontal className="size-3.5" />
          <span className="hidden md:inline">Sheet</span>
        </Button>
      </SmartTooltip>
      <SheetCustomizerPanel
        open={open}
        onOpenChange={setOpen}
        beastformEnabled={beastformEnabled}
        companionEnabled={companionEnabled}
        onBeastformEnabledChange={onBeastformEnabledChange}
        onCompanionEnabledChange={onCompanionEnabledChange}
        quickView={quickView}
        onQuickViewChange={onQuickViewChange}
        isNativeDruid={isNativeDruid}
        hasNativeCompanion={hasNativeCompanion}
        readOnly={readOnly}
        onOpenEditAll={onOpenEditAll}
        activeGridSection={activeGridSection}
      />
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
  'countdowns',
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
  countdowns: 'Countdown trackers',
  downtime: 'Downtime moves',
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
