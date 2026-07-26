import { Button } from '@/components/ui/button';
import {
  GRID_SECTION_IDS,
  type GridSectionId,
} from '@/lib/character-sheet/section-grid';
import { cn } from '@/lib/utils';

import {
  DefaultPanelColorsSection,
  GridBehaviorSection,
  GridMarginsSection,
  GridSpacingHeader,
  PanelCornersSection,
  PanelSpacingSection,
  PanelVisibilitySection,
  SectionGridIntroCard,
  SubsectionTypographySection,
} from './section-grid-customizer-parts';
import {
  gridSectionLabel,
  useSectionGridCustomizerCore,
} from './use-section-grid-customizer-core';

export type { SectionGridCustomizerProps } from './use-section-grid-customizer-core';
import type { SectionGridCustomizerProps } from './use-section-grid-customizer-core';

/** Reusable grid spacing, typography, chrome, and panel visibility for any sheet section. */
export function SectionGridCustomizer({
  sectionId,
  quickView,
  onQuickViewChange,
  readOnly = false,
}: SectionGridCustomizerProps) {
  const {
    config,
    gridPrefs,
    sectionLabel,
    applyPatch,
    setGapXPx,
    setGapYPx,
    setGapBothPx,
    setFontSizePx,
    setHeaderFontSizePx,
    setInset,
    patchChromeDefaults,
    setPanelShelved,
    resetLayout,
    autoLayout,
    compactLayout,
  } = useSectionGridCustomizerCore({ sectionId, quickView, onQuickViewChange });

  return (
    <div className="space-y-4">
      <SectionGridIntroCard sectionLabel={sectionLabel} />
      <GridSpacingHeader sectionLabel={sectionLabel} />
      <PanelSpacingSection
        sectionId={sectionId}
        gridPrefs={gridPrefs}
        readOnly={readOnly}
        setGapXPx={setGapXPx}
        setGapYPx={setGapYPx}
        setGapBothPx={setGapBothPx}
      />
      <GridMarginsSection
        sectionId={sectionId}
        gridPrefs={gridPrefs}
        readOnly={readOnly}
        setInset={setInset}
      />
      <SubsectionTypographySection
        sectionLabel={sectionLabel}
        gridPrefs={gridPrefs}
        readOnly={readOnly}
        setHeaderFontSizePx={setHeaderFontSizePx}
        setFontSizePx={setFontSizePx}
      />
      <PanelCornersSection
        gridPrefs={gridPrefs}
        readOnly={readOnly}
        applyPatch={applyPatch}
      />
      <DefaultPanelColorsSection
        gridPrefs={gridPrefs}
        readOnly={readOnly}
        patchChromeDefaults={patchChromeDefaults}
      />
      <GridBehaviorSection
        sectionId={sectionId}
        quickView={quickView}
        gridPrefs={gridPrefs}
        readOnly={readOnly}
        applyPatch={applyPatch}
        autoLayout={autoLayout}
        compactLayout={compactLayout}
        resetLayout={resetLayout}
      />
      <PanelVisibilitySection
        sectionLabel={sectionLabel}
        config={config}
        gridPrefs={gridPrefs}
        readOnly={readOnly}
        setPanelShelved={setPanelShelved}
      />
    </div>
  );
}

export function SectionGridSectionPicker({
  value,
  onChange,
  className,
}: {
  value: GridSectionId;
  onChange: (id: GridSectionId) => void;
  className?: string;
}) {
  return (
    <div className={cn('space-y-2', className)}>
      <p className="text-sm font-medium">Section</p>
      <div className="flex flex-wrap gap-2">
        {GRID_SECTION_IDS.map(id => (
          <Button
            key={id}
            type="button"
            size="sm"
            variant={value === id ? 'default' : 'outline'}
            onClick={() => onChange(id)}
          >
            {gridSectionLabel(id)}
          </Button>
        ))}
      </div>
    </div>
  );
}
