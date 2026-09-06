import { useCallback, useState } from 'react';

import type { AncestryFormData } from '@/components/homebrew';
import { HomebrewContentBrowser } from '@/components/shared/homebrew-content-browser/homebrew-content-browser';
import {
  CustomIcon,
  HomebrewIcon,
  MixedIcon,
  StandardIcon,
} from '@/components/shared/icons/emoji-icons';
import {
  type ModeOption,
  ModeTabs,
} from '@/components/shared/mode-tabs/mode-tabs';
import type {
  Ancestry,
  AncestryMode,
  AncestrySelection,
  CustomAncestry,
  HomebrewAncestry,
  MixedAncestry,
} from '@/lib/schemas/identity';

import { HomebrewAncestryCard } from './homebrew-ancestry-card';
import { HomebrewAncestryForm } from './homebrew-ancestry-form';
import { MixedAncestrySelector } from './mixed-ancestry-selector';
import { StandardAncestryList } from './standard-ancestry-list';

const ANCESTRY_MODES: ModeOption<AncestryMode>[] = [
  { value: 'standard', label: 'Standard', icon: <StandardIcon /> },
  { value: 'mixed', label: 'Mixed', icon: <MixedIcon /> },
  { value: 'homebrew', label: 'Homebrew', icon: <HomebrewIcon /> },
  { value: 'custom', label: 'Custom', icon: <CustomIcon /> },
];

interface AncestrySelectorProps {
  value?: AncestrySelection;
  onChange?: (selection: AncestrySelection) => void;
  campaignId?: string;
  /** Restrict visible mode tabs (e.g. starter creation = standard + mixed). */
  allowedModes?: readonly AncestryMode[];
  /** Hover tooltips per mode tab — starter creation explains each choice. */
  modeHints?: Partial<Record<AncestryMode, string>>;
  /** Advanced creation only: save the custom ancestry draft to the library. */
  onSaveCustomToLibrary?: (content: AncestryFormData) => void;
  saveCustomToLibraryPending?: boolean;
}

export function AncestrySelector({
  value,
  onChange,
  campaignId,
  allowedModes,
  modeHints,
  onSaveCustomToLibrary,
  saveCustomToLibraryPending = false,
}: AncestrySelectorProps) {
  const [mode, setMode] = useState<AncestryMode>(value?.mode ?? 'standard');

  const [standardSelection, setStandardSelection] = useState<Ancestry | null>(
    value?.mode === 'standard' ? value.ancestry : null
  );
  const [mixedSelection, setMixedSelection] = useState<MixedAncestry | null>(
    value?.mode === 'mixed' ? value.mixedAncestry : null
  );
  const [homebrewSelection, setHomebrewSelection] =
    useState<HomebrewAncestry | null>(
      value?.mode === 'homebrew' ? value.homebrew : null
    );
  const [customSelection, setCustomSelection] = useState<CustomAncestry | null>(
    value?.mode === 'custom' ? value.custom : null
  );

  // Use local mode state for tab display - value.mode only sets initial state.
  // A disallowed persisted mode is coerced to the first allowed tab.
  const activeMode: AncestryMode =
    allowedModes && !allowedModes.includes(mode)
      ? (allowedModes[0] ?? 'standard')
      : mode;
  // Use local selections, falling back to value if not yet set locally
  const activeStandardSelection = standardSelection;
  const activeMixedSelection = mixedSelection;
  const activeHomebrewSelection = homebrewSelection;
  const activeCustomSelection = customSelection;

  const handleModeChange = useCallback((newMode: AncestryMode) => {
    setMode(newMode);
  }, []);

  const handleStandardSelect = useCallback(
    (ancestry: Ancestry) => {
      setStandardSelection(ancestry);
      onChange?.({ mode: 'standard', ancestry });
    },
    [onChange]
  );

  const handleMixedChange = useCallback(
    (mixedAncestry: MixedAncestry) => {
      setMixedSelection(mixedAncestry);
      onChange?.({ mode: 'mixed', mixedAncestry });
    },
    [onChange]
  );

  const handleHomebrewSelect = useCallback(
    (homebrew: HomebrewAncestry, homebrewContentId: string) => {
      setHomebrewSelection(homebrew);
      onChange?.({ mode: 'homebrew', homebrew, homebrewContentId });
    },
    [onChange]
  );

  const handleCustomChange = useCallback(
    (custom: CustomAncestry) => {
      setCustomSelection(custom);
      onChange?.({ mode: 'custom', custom });
    },
    [onChange]
  );

  const visibleModes = (
    allowedModes
      ? ANCESTRY_MODES.filter(option => allowedModes.includes(option.value))
      : ANCESTRY_MODES
  ).map(option =>
    modeHints?.[option.value]
      ? { ...option, hint: modeHints[option.value] }
      : option
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="shrink-0">
        <ModeTabs
          modes={visibleModes}
          activeMode={activeMode}
          onModeChange={handleModeChange}
        />
      </div>

      {activeMode === 'standard' && (
        <StandardAncestryList
          selectedAncestry={activeStandardSelection}
          onSelect={handleStandardSelect}
          campaignId={campaignId}
          includeHomebrew={!allowedModes || allowedModes.includes('homebrew')}
        />
      )}

      {activeMode === 'mixed' && (
        <MixedAncestrySelector
          mixedAncestry={activeMixedSelection}
          onChange={handleMixedChange}
        />
      )}

      {activeMode === 'homebrew' && (
        <HomebrewContentBrowser<HomebrewAncestry>
          contentType="ancestry"
          campaignId={campaignId}
          selectedItem={activeHomebrewSelection}
          onSelect={handleHomebrewSelect}
          renderItem={(content, isSelected, onClick) => (
            <HomebrewAncestryCard
              key={content.id}
              content={content}
              isSelected={isSelected}
              onClick={onClick}
            />
          )}
          extractContent={c => c.content as unknown as HomebrewAncestry}
          emptyMessage="No homebrew ancestries found."
        />
      )}

      {activeMode === 'custom' && (
        <HomebrewAncestryForm
          homebrew={activeCustomSelection}
          onChange={handleCustomChange}
          hideSaveButton
          onSaveToLibrary={onSaveCustomToLibrary}
          saveToLibraryPending={saveCustomToLibraryPending}
        />
      )}
    </div>
  );
}
