/**
 * Sheet Customizer — RPG-style sheet layout panel with presets and visual toggles.
 * Inspired by D&D Beyond sheet options, Roll20 character sheet config, etc.
 */

import type { LucideIcon } from 'lucide-react';
import {
  BookMarked,
  BookOpen,
  Check,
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
import { Slider } from '@/components/ui/slider';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  autoLayoutCombatGridLayout,
  compactCombatGridLayout,
} from '@/lib/character-sheet/combat-grid-auto-layout';
import {
  COMBAT_PANEL_HINTS,
  COMBAT_PANEL_IDS,
  COMBAT_PANEL_LABELS,
  type CombatPanelId,
  DEFAULT_COMBAT_GRID_LAYOUT,
  normalizeCombatGridLayout,
} from '@/lib/character-sheet/combat-grid-layout';
import {
  COMBAT_FONT_SIZE_PRESETS,
  COMBAT_GRID_DENSITY_CONFIG,
  COMBAT_GRID_GAP_DEFAULT,
  COMBAT_GRID_GAP_MAX,
  COMBAT_GRID_GAP_MIN,
  COMBAT_GRID_GAP_PRESETS,
  COMBAT_GRID_INSET_MAX,
  COMBAT_GRID_INSET_MIN,
  COMBAT_GRID_PANEL_RADIUS_CONFIG,
  COMBAT_PANEL_FONT_SIZE_DEFAULT,
  COMBAT_PANEL_FONT_SIZE_MAX,
  COMBAT_PANEL_FONT_SIZE_MIN,
  type CombatGridChromeDefaults,
  type CombatGridPanelRadius,
  resolveCombatGridInsetLeftPx,
  resolveCombatGridInsetRightPx,
  resolveCombatGridInsetTopPx,
  restoreCombatPanel,
  shelfCombatPanel,
} from '@/lib/character-sheet/combat-grid-prefs';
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
import { CombatGridChromeDefaultsCustomizer } from '../sections/combat-panel-chrome';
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
}

type CustomizerTab =
  | 'presets'
  | 'combat'
  | 'features'
  | 'identity'
  | 'journal'
  | 'quick';

function countEnabled(obj: Record<string, boolean>): number {
  return Object.values(obj).filter(Boolean).length;
}

function CombatGridToggle({
  id,
  label,
  description,
  hint,
  checked,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  description?: string;
  hint?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (v: boolean) => void;
}) {
  const labelEl = (
    <label htmlFor={id} className="text-sm font-medium">
      {label}
    </label>
  );

  return (
    <div className="sheet-combat-toggle flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5">
      <div className="min-w-0 flex-1">
        {hint ? <SmartTooltip content={hint}>{labelEl}</SmartTooltip> : labelEl}
        {description ? (
          <p className="text-muted-foreground text-[10px] leading-snug">
            {description}
          </p>
        ) : null}
      </div>
      <Switch
        id={id}
        checked={checked}
        disabled={disabled}
        onCheckedChange={onChange}
      />
    </div>
  );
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

  const setCombatGapXPx = (gapXPx: number) => {
    const next = Math.min(
      COMBAT_GRID_GAP_MAX,
      Math.max(COMBAT_GRID_GAP_MIN, Math.round(gapXPx))
    );
    if (prefs.combatGridGapXPx === next) return;
    applyPrefs({ ...prefs, combatGridGapXPx: next });
  };

  const setCombatGapYPx = (gapYPx: number) => {
    const next = Math.min(
      COMBAT_GRID_GAP_MAX,
      Math.max(COMBAT_GRID_GAP_MIN, Math.round(gapYPx))
    );
    if (prefs.combatGridGapYPx === next) return;
    applyPrefs({ ...prefs, combatGridGapYPx: next });
  };

  const setCombatGapBothPx = (gapPx: number) => {
    const next = Math.min(
      COMBAT_GRID_GAP_MAX,
      Math.max(COMBAT_GRID_GAP_MIN, Math.round(gapPx))
    );
    if (prefs.combatGridGapXPx === next && prefs.combatGridGapYPx === next) {
      return;
    }
    applyPrefs({
      ...prefs,
      combatGridGapXPx: next,
      combatGridGapYPx: next,
    });
  };

  const setCombatFontSizePx = (fontSizePx: number) => {
    const next = Math.min(
      COMBAT_PANEL_FONT_SIZE_MAX,
      Math.max(COMBAT_PANEL_FONT_SIZE_MIN, Math.round(fontSizePx))
    );
    if (prefs.combatGridFontSizePx === next) return;
    applyPrefs({ ...prefs, combatGridFontSizePx: next });
  };

  const insetTopPx = resolveCombatGridInsetTopPx(prefs);
  const insetLeftPx = resolveCombatGridInsetLeftPx(prefs);
  const insetRightPx = resolveCombatGridInsetRightPx(prefs);

  const setCombatInsetTopPx = (value: number) => {
    const next = Math.min(
      COMBAT_GRID_INSET_MAX,
      Math.max(COMBAT_GRID_INSET_MIN, Math.round(value))
    );
    if (prefs.combatGridInsetTopPx === next) return;
    applyPrefs({ ...prefs, combatGridInsetTopPx: next });
  };

  const setCombatInsetLeftPx = (value: number) => {
    const next = Math.min(
      COMBAT_GRID_INSET_MAX,
      Math.max(COMBAT_GRID_INSET_MIN, Math.round(value))
    );
    if (prefs.combatGridInsetLeftPx === next) return;
    applyPrefs({ ...prefs, combatGridInsetLeftPx: next });
  };

  const setCombatInsetRightPx = (value: number) => {
    const next = Math.min(
      COMBAT_GRID_INSET_MAX,
      Math.max(COMBAT_GRID_INSET_MIN, Math.round(value))
    );
    if (prefs.combatGridInsetRightPx === next) return;
    applyPrefs({ ...prefs, combatGridInsetRightPx: next });
  };

  const patchChromeDefaults = (patch: Partial<CombatGridChromeDefaults>) => {
    applyPrefs({
      ...prefs,
      combatGridChromeDefaults: {
        ...(prefs.combatGridChromeDefaults ?? {}),
        ...patch,
      },
    });
  };

  const patchCombatGrid = <K extends keyof QuickViewPreferences>(
    key: K,
    value: QuickViewPreferences[K]
  ) => {
    applyPrefs({ ...prefs, [key]: value });
  };

  const setPanelShelved = (panelId: CombatPanelId, shelved: boolean) => {
    applyPrefs({
      ...prefs,
      combatGridShelved: shelved
        ? shelfCombatPanel(prefs.combatGridShelved, panelId)
        : restoreCombatPanel(prefs.combatGridShelved, panelId),
    });
  };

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
          <TabsList className="mx-5 grid w-auto shrink-0 grid-cols-3 sm:grid-cols-6">
            <TabsTrigger value="presets" className="text-xs sm:text-sm">
              Presets
            </TabsTrigger>
            <TabsTrigger value="combat" className="text-xs sm:text-sm">
              Combat
            </TabsTrigger>
            <TabsTrigger value="features" className="text-xs sm:text-sm">
              Features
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
              value="combat"
              className="mt-0 space-y-4 data-[state=inactive]:hidden"
            >
              <div className="border-primary/15 bg-primary/5 text-muted-foreground rounded-lg border px-3 py-2.5 text-xs leading-relaxed">
                <p className="text-foreground font-medium">Combat layout 101</p>
                <p className="mt-1">
                  Drag a panel by the{' '}
                  <strong className="font-medium">grip</strong> on its title
                  bar. Resize from the corner handles. Open the{' '}
                  <strong className="font-medium">palette</strong> on any panel
                  for its own colors and spacing.
                </p>
              </div>

              <div className="space-y-2">
                <SmartTooltip content="100-column square grid — drag and resize panels freely. Row height scales with width so cells stay square and fill the viewport.">
                  <p className="text-sm font-medium">Grid spacing & size</p>
                </SmartTooltip>
                <p className="text-muted-foreground text-xs">
                  {COMBAT_GRID_DENSITY_CONFIG.ultra.label} — gap between panels
                  and default text size for the whole combat tab.
                </p>
              </div>

              <div className="space-y-4">
                <SmartTooltip content="Space between panel edges horizontally and vertically (0–24px each).">
                  <p className="text-sm font-medium">Panel spacing</p>
                </SmartTooltip>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <SmartTooltip content="Horizontal gap between adjacent panels.">
                      <label
                        htmlFor="combat-gap-x"
                        className="text-xs font-medium"
                      >
                        Horizontal (X)
                      </label>
                    </SmartTooltip>
                    <span className="text-muted-foreground text-xs tabular-nums">
                      {prefs.combatGridGapXPx ?? COMBAT_GRID_GAP_DEFAULT}px
                    </span>
                  </div>
                  <Slider
                    id="combat-gap-x"
                    min={COMBAT_GRID_GAP_MIN}
                    max={COMBAT_GRID_GAP_MAX}
                    step={1}
                    value={[prefs.combatGridGapXPx ?? COMBAT_GRID_GAP_DEFAULT]}
                    disabled={readOnly}
                    onValueChange={([value]) => setCombatGapXPx(value ?? 0)}
                    aria-label="Horizontal panel spacing"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <SmartTooltip content="Vertical gap between stacked panel rows.">
                      <label
                        htmlFor="combat-gap-y"
                        className="text-xs font-medium"
                      >
                        Vertical (Y)
                      </label>
                    </SmartTooltip>
                    <span className="text-muted-foreground text-xs tabular-nums">
                      {prefs.combatGridGapYPx ?? COMBAT_GRID_GAP_DEFAULT}px
                    </span>
                  </div>
                  <Slider
                    id="combat-gap-y"
                    min={COMBAT_GRID_GAP_MIN}
                    max={COMBAT_GRID_GAP_MAX}
                    step={1}
                    value={[prefs.combatGridGapYPx ?? COMBAT_GRID_GAP_DEFAULT]}
                    disabled={readOnly}
                    onValueChange={([value]) => setCombatGapYPx(value ?? 0)}
                    aria-label="Vertical panel spacing"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  {COMBAT_GRID_GAP_PRESETS.map(preset => (
                    <Button
                      key={preset.label}
                      type="button"
                      size="sm"
                      variant={
                        (prefs.combatGridGapXPx ?? COMBAT_GRID_GAP_DEFAULT) ===
                          preset.px &&
                        (prefs.combatGridGapYPx ?? COMBAT_GRID_GAP_DEFAULT) ===
                          preset.px
                          ? 'default'
                          : 'outline'
                      }
                      disabled={readOnly}
                      onClick={() => setCombatGapBothPx(preset.px)}
                    >
                      {preset.label}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <SmartTooltip content="Padding between the combat grid edge and your panels. Bottom stays flush so the grid can scroll.">
                  <p className="text-sm font-medium">Grid margins</p>
                </SmartTooltip>
                <p className="text-muted-foreground text-xs">
                  Top, left, and right inset inside the combat area (0–32px).
                  Bottom is intentionally unset so content can scroll to the
                  edge.
                </p>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor="combat-inset-top"
                      className="text-xs font-medium"
                    >
                      Top
                    </label>
                    <span className="text-muted-foreground text-xs tabular-nums">
                      {insetTopPx}px
                    </span>
                  </div>
                  <Slider
                    id="combat-inset-top"
                    min={COMBAT_GRID_INSET_MIN}
                    max={COMBAT_GRID_INSET_MAX}
                    step={1}
                    value={[insetTopPx]}
                    disabled={readOnly}
                    onValueChange={([value]) => setCombatInsetTopPx(value ?? 0)}
                    aria-label="Top grid margin"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor="combat-inset-left"
                      className="text-xs font-medium"
                    >
                      Left
                    </label>
                    <span className="text-muted-foreground text-xs tabular-nums">
                      {insetLeftPx}px
                    </span>
                  </div>
                  <Slider
                    id="combat-inset-left"
                    min={COMBAT_GRID_INSET_MIN}
                    max={COMBAT_GRID_INSET_MAX}
                    step={1}
                    value={[insetLeftPx]}
                    disabled={readOnly}
                    onValueChange={([value]) =>
                      setCombatInsetLeftPx(value ?? 0)
                    }
                    aria-label="Left grid margin"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor="combat-inset-right"
                      className="text-xs font-medium"
                    >
                      Right
                    </label>
                    <span className="text-muted-foreground text-xs tabular-nums">
                      {insetRightPx}px
                    </span>
                  </div>
                  <Slider
                    id="combat-inset-right"
                    min={COMBAT_GRID_INSET_MIN}
                    max={COMBAT_GRID_INSET_MAX}
                    step={1}
                    value={[insetRightPx]}
                    disabled={readOnly}
                    onValueChange={([value]) =>
                      setCombatInsetRightPx(value ?? 0)
                    }
                    aria-label="Right grid margin"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <SmartTooltip content="Base font size for all combat subsections. Override per panel from the palette icon on each header. Scales up slightly in wide or tall panels.">
                  <p className="text-sm font-medium">Subsection font</p>
                </SmartTooltip>
                <p className="text-muted-foreground text-xs">
                  Shared body text size (8–18px). Per-panel overrides in each
                  subsection&apos;s palette menu.
                </p>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium">Size</span>
                  <span className="text-muted-foreground text-xs tabular-nums">
                    {prefs.combatGridFontSizePx ??
                      COMBAT_PANEL_FONT_SIZE_DEFAULT}
                    px
                  </span>
                </div>
                <Slider
                  min={COMBAT_PANEL_FONT_SIZE_MIN}
                  max={COMBAT_PANEL_FONT_SIZE_MAX}
                  step={1}
                  value={[
                    prefs.combatGridFontSizePx ??
                      COMBAT_PANEL_FONT_SIZE_DEFAULT,
                  ]}
                  disabled={readOnly}
                  onValueChange={([value]) =>
                    setCombatFontSizePx(value ?? COMBAT_PANEL_FONT_SIZE_DEFAULT)
                  }
                  aria-label="Combat subsection font size"
                />
                <div className="flex flex-wrap gap-2">
                  {COMBAT_FONT_SIZE_PRESETS.map(preset => (
                    <Button
                      key={preset.label}
                      type="button"
                      size="sm"
                      variant={
                        (prefs.combatGridFontSizePx ??
                          COMBAT_PANEL_FONT_SIZE_DEFAULT) === preset.px
                          ? 'default'
                          : 'outline'
                      }
                      disabled={readOnly}
                      onClick={() => setCombatFontSizePx(preset.px)}
                    >
                      {preset.label}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <SmartTooltip content="Round the outer corners of each combat subsection card.">
                  <p className="text-sm font-medium">Panel corners</p>
                </SmartTooltip>
                <p className="text-muted-foreground text-xs">
                  Round the edges of each combat subsection card.
                </p>
                <div className="flex flex-wrap gap-2">
                  {(
                    Object.keys(
                      COMBAT_GRID_PANEL_RADIUS_CONFIG
                    ) as CombatGridPanelRadius[]
                  ).map(key => (
                    <Button
                      key={key}
                      type="button"
                      size="sm"
                      variant={
                        (prefs.combatGridPanelRadius ?? 'rounded') === key
                          ? 'default'
                          : 'outline'
                      }
                      disabled={readOnly}
                      onClick={() =>
                        patchCombatGrid('combatGridPanelRadius', key)
                      }
                    >
                      {COMBAT_GRID_PANEL_RADIUS_CONFIG[key].label}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <SmartTooltip content="Default colors for every combat subsection — header stripe, outline, title bar, body, list stripe, and row fill. Override per panel from its palette menu.">
                  <p className="text-sm font-medium">Default panel colors</p>
                </SmartTooltip>
                <p className="text-muted-foreground text-xs">
                  Sheet-wide defaults for all subsections. Per-panel palette
                  menus still override individual panels.
                </p>
                <CombatGridChromeDefaultsCustomizer
                  value={prefs.combatGridChromeDefaults ?? {}}
                  disabled={readOnly}
                  onChange={patchChromeDefaults}
                />
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium">Grid behavior</p>
                <div className="space-y-2">
                  <CombatGridToggle
                    id="combat-grid-locked"
                    label="Lock layout"
                    description="Disable drag and resize while at the table"
                    hint="Prevents accidental moves during play — unlock to rearrange panels."
                    checked={prefs.combatGridLocked ?? false}
                    disabled={readOnly}
                    onChange={v => patchCombatGrid('combatGridLocked', v)}
                  />
                  <CombatGridToggle
                    id="combat-grid-labels"
                    label="Show panel titles"
                    description="Subsection names in each header bar"
                    hint="Hide titles for a cleaner look when you know your layout by heart."
                    checked={prefs.combatGridShowLabels ?? true}
                    disabled={readOnly}
                    onChange={v => patchCombatGrid('combatGridShowLabels', v)}
                  />
                  <CombatGridToggle
                    id="combat-grid-scroll"
                    label="Scroll panel content"
                    description="Let cramped panels scroll instead of clipping"
                    hint="When off, overflowing text is clipped — useful for minimal tiles."
                    checked={prefs.combatGridPanelScroll ?? true}
                    disabled={readOnly}
                    onChange={v => patchCombatGrid('combatGridPanelScroll', v)}
                  />
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <SmartTooltip content="Reflow visible panels into the default fight rows (vitals strip → features → gear → actions) using hand-tuned sizes. Shelved panels park below the grid.">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={readOnly}
                      onClick={() =>
                        patchCombatGrid(
                          'combatGridLayout',
                          normalizeCombatGridLayout(
                            autoLayoutCombatGridLayout(
                              prefs.combatGridLayout ??
                                DEFAULT_COMBAT_GRID_LAYOUT,
                              {
                                shelved: prefs.combatGridShelved ?? [],
                                visible: COMBAT_PANEL_IDS.filter(
                                  id =>
                                    !(prefs.combatGridShelved ?? []).includes(
                                      id
                                    )
                                ),
                              }
                            ),
                            'ultra'
                          )
                        )
                      }
                    >
                      Auto layout
                    </Button>
                  </SmartTooltip>
                  <SmartTooltip content="Pull panels upward to close vertical gaps without changing their horizontal positions — uses the same compaction algorithm as Grafana-style dashboards.">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={readOnly}
                      onClick={() =>
                        patchCombatGrid(
                          'combatGridLayout',
                          normalizeCombatGridLayout(
                            compactCombatGridLayout(
                              prefs.combatGridLayout ??
                                DEFAULT_COMBAT_GRID_LAYOUT,
                              {
                                shelved: prefs.combatGridShelved ?? [],
                                visible: COMBAT_PANEL_IDS.filter(
                                  id =>
                                    !(prefs.combatGridShelved ?? []).includes(
                                      id
                                    )
                                ),
                              }
                            ),
                            'ultra'
                          )
                        )
                      }
                    >
                      Compact gaps
                    </Button>
                  </SmartTooltip>
                  <SmartTooltip content="Restore the default combat grid panel sizes and positions.">
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={readOnly}
                      onClick={() =>
                        patchCombatGrid(
                          'combatGridLayout',
                          normalizeCombatGridLayout(
                            DEFAULT_COMBAT_GRID_LAYOUT,
                            'ultra'
                          )
                        )
                      }
                    >
                      <RotateCcw className="mr-1 size-3.5" />
                      Reset layout
                    </Button>
                  </SmartTooltip>
                </div>
              </div>

              <div className="space-y-2">
                <SmartTooltip content="Hide panels from the grid without losing data — restore from the shelved strip on Combat.">
                  <p className="text-sm font-medium">Which panels show up?</p>
                </SmartTooltip>
                <p className="text-muted-foreground text-xs">
                  <strong className="text-foreground font-medium">Shelf</strong>{' '}
                  hides a panel from the grid (your data stays).{' '}
                  <strong className="text-foreground font-medium">
                    Palette
                  </strong>{' '}
                  on each panel header opens colors, spacing, and overlap for
                  that subsection only.
                </p>
                <div className="space-y-2">
                  {COMBAT_PANEL_IDS.map(panelId => {
                    const shelved = (prefs.combatGridShelved ?? []).includes(
                      panelId
                    );
                    return (
                      <div
                        key={panelId}
                        className="sheet-combat-panel-row flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2"
                      >
                        <div className="min-w-0 flex-1">
                          <SmartTooltip content={COMBAT_PANEL_HINTS[panelId]}>
                            <p className="text-sm font-medium">
                              {COMBAT_PANEL_LABELS[panelId]}
                            </p>
                          </SmartTooltip>
                          <p className="text-muted-foreground text-[10px]">
                            {shelved ? 'Shelved' : 'On combat grid'}
                          </p>
                        </div>
                        <SmartTooltip
                          content={
                            shelved
                              ? 'Return this panel to the combat grid'
                              : 'Hide this panel from the grid (shelf it)'
                          }
                        >
                          <Button
                            type="button"
                            size="sm"
                            variant={shelved ? 'secondary' : 'outline'}
                            disabled={readOnly}
                            onClick={() => setPanelShelved(panelId, !shelved)}
                          >
                            {shelved ? 'Restore' : 'Shelf'}
                          </Button>
                        </SmartTooltip>
                      </div>
                    );
                  })}
                </div>
              </div>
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
