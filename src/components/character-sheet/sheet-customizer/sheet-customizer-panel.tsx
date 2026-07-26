/**
 * Sheet Customizer — RPG-style sheet layout panel with presets and visual toggles.
 * Inspired by D&D Beyond sheet options, Roll20 character sheet config, etc.
 */

import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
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

import { EditAllHubLink } from '../edit-all-hub';
import { RestDiceSettingsPage } from './rest-dice-settings-page';
import {
  CustomizerHeader,
  FeaturesTab,
  GridTab,
  IdentityTab,
  JournalTab,
  PresetsTab,
  QuickTab,
} from './sheet-customizer-parts';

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

function SheetCustomizerPanel({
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
        <CustomizerHeader
          readOnly={readOnly}
          coveragePercent={coveragePercent}
          optionalOn={optionalOn}
          optionalTotal={optionalTotal}
        />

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
              <PresetsTab readOnly={readOnly} onApply={applyPrefs} />
            </TabsContent>

            <TabsContent
              value="grid"
              className="mt-0 space-y-4 data-[state=inactive]:hidden"
            >
              <GridTab
                quickView={quickView}
                gridSectionId={gridSectionId}
                onGridSectionChange={setGridSectionId}
                onQuickViewChange={onQuickViewChange}
                onApplyPrefs={applyPrefs}
                readOnly={readOnly}
              />
            </TabsContent>

            <TabsContent
              value="features"
              className="mt-0 space-y-3 data-[state=inactive]:hidden"
            >
              <FeaturesTab
                prefs={prefs}
                readOnly={readOnly}
                isNativeDruid={isNativeDruid}
                hasNativeCompanion={hasNativeCompanion}
                beastformEnabled={beastformEnabled}
                companionEnabled={companionEnabled}
                onBeastformEnabledChange={onBeastformEnabledChange}
                onCompanionEnabledChange={onCompanionEnabledChange}
                onPatchSheet={patchSheet}
                onApplyPrefs={applyPrefs}
                onOpenDiceTab={() => setActiveTab('dice')}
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
              <IdentityTab
                prefs={prefs}
                readOnly={readOnly}
                onPatchIdentity={patchIdentity}
              />
            </TabsContent>

            <TabsContent
              value="journal"
              className="mt-0 space-y-2 data-[state=inactive]:hidden"
            >
              <JournalTab
                prefs={prefs}
                readOnly={readOnly}
                onPatchSheet={patchSheet}
              />
            </TabsContent>

            <TabsContent
              value="quick"
              className="mt-0 data-[state=inactive]:hidden"
            >
              <QuickTab
                prefs={prefs}
                readOnly={readOnly}
                onPatchQuick={patchQuick}
              />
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
