import {
  Layers,
  LayoutGrid,
  Palette,
  PanelTop,
  Ruler,
  Sparkles,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  COMBAT_PANEL_LABELS,
  combatPanelSupportsListLayout,
} from '@/lib/character-sheet/combat-grid-layout';
import {
  COMBAT_PANEL_FONT_SIZE_DEFAULT,
  COMBAT_PANEL_HEADER_FONT_SIZE_DEFAULT,
  type CombatGridChromeDefaults,
  type CombatGridPanelChromeEntry,
} from '@/lib/character-sheet/combat-grid-prefs';

import { CombatPanelChromeCustomizer } from './chrome-customizer';
import {
  CombatPanelFusionCustomizer,
  CombatPanelLayerControls,
  CombatPanelListLayoutCustomizer,
  CombatPanelSettingsSection,
  CombatPanelSpacingCustomizer,
} from './panel-settings-parts';
import type { CombatPanelId } from './shared';

interface CombatPanelHeaderSettingsProps {
  panelId: CombatPanelId;
  value: CombatGridPanelChromeEntry;
  chromeDefaults?: Partial<CombatGridChromeDefaults>;
  globalFontSizePx?: number;
  globalHeaderFontSizePx?: number;
  autoLayerZ?: number;
  inheritedPanelFusion?: boolean;
  onChange: (patch: Partial<CombatGridPanelChromeEntry>) => void;
  onLayerAdjust?: (direction: 'forward' | 'back') => void;
  disabled?: boolean;
}

/** Inline colors + spacing — opens from the panel header. */
export function CombatPanelHeaderSettings({
  panelId,
  value,
  chromeDefaults,
  globalFontSizePx = COMBAT_PANEL_FONT_SIZE_DEFAULT,
  globalHeaderFontSizePx = COMBAT_PANEL_HEADER_FONT_SIZE_DEFAULT,
  autoLayerZ = 1,
  inheritedPanelFusion = false,
  onChange,
  onLayerAdjust,
  disabled,
}: CombatPanelHeaderSettingsProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const panel = triggerRef.current?.closest('.combat-grid-panel');
    if (!panel) return;
    if (open) {
      panel.setAttribute('data-panel-chrome-pinned', '');
    } else {
      panel.removeAttribute('data-panel-chrome-pinned');
    }
    return () => {
      panel.removeAttribute('data-panel-chrome-pinned');
    };
  }, [open]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          ref={triggerRef}
          type="button"
          variant="ghost"
          size="icon"
          className="combat-grid-panel-settings size-5 shrink-0"
          disabled={disabled}
          aria-label={`Customize ${COMBAT_PANEL_LABELS[panelId]} panel`}
          title="Colors, spacing, and stack order for this panel"
          onPointerDown={event => event.stopPropagation()}
          onMouseDown={event => event.stopPropagation()}
          onClick={event => event.stopPropagation()}
        >
          <Palette className="size-3" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="combat-panel-settings-popover w-[min(100vw-1.5rem,20rem)] p-0"
        align="end"
        side="bottom"
        onOpenAutoFocus={event => event.preventDefault()}
        onPointerDown={event => event.stopPropagation()}
      >
        <div className="combat-panel-settings-intro">
          <p className="combat-panel-settings-intro-title">
            {COMBAT_PANEL_LABELS[panelId]}
          </p>
          <p className="combat-panel-settings-intro-hint">
            Tweak how this subsection looks. Changes save with your character.
          </p>
        </div>
        <div className="combat-panel-settings-body">
          <CombatPanelSettingsSection icon={PanelTop} title="Chrome">
            <CombatPanelFusionCustomizer
              value={value.fusion}
              inheritedFusion={inheritedPanelFusion}
              disabled={disabled}
              onChange={fusion => onChange({ fusion })}
            />
          </CombatPanelSettingsSection>
          <CombatPanelSettingsSection icon={Sparkles} title="Colors">
            <CombatPanelChromeCustomizer
              panelId={panelId}
              value={value}
              chromeDefaults={chromeDefaults}
              onChange={onChange}
              disabled={disabled}
            />
          </CombatPanelSettingsSection>
          <CombatPanelSettingsSection icon={Ruler} title="Spacing & text">
            <CombatPanelSpacingCustomizer
              panelId={panelId}
              value={value}
              globalFontSizePx={globalFontSizePx}
              globalHeaderFontSizePx={globalHeaderFontSizePx}
              onChange={onChange}
              disabled={disabled}
            />
          </CombatPanelSettingsSection>
          {combatPanelSupportsListLayout(panelId) ? (
            <CombatPanelSettingsSection icon={LayoutGrid} title="List layout">
              <CombatPanelListLayoutCustomizer
                value={value}
                onChange={onChange}
                disabled={disabled}
              />
            </CombatPanelSettingsSection>
          ) : null}
          <CombatPanelSettingsSection icon={Layers} title="Overlap">
            <CombatPanelLayerControls
              value={value}
              autoLayerZ={autoLayerZ}
              onChange={onChange}
              onLayerAdjust={onLayerAdjust}
              disabled={disabled}
            />
          </CombatPanelSettingsSection>
        </div>
      </PopoverContent>
    </Popover>
  );
}
