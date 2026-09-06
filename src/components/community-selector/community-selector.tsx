import { useCallback, useState } from 'react';

import type { CommunityFormData } from '@/components/homebrew';
import { HomebrewContentBrowser } from '@/components/shared/homebrew-content-browser/homebrew-content-browser';
import {
  CustomIcon,
  HomebrewIcon,
  StandardIcon,
} from '@/components/shared/icons/emoji-icons';
import {
  type ModeOption,
  ModeTabs,
} from '@/components/shared/mode-tabs/mode-tabs';
import type {
  Community,
  CommunityMode,
  CommunitySelection,
  CustomCommunity,
  HomebrewCommunity,
} from '@/lib/schemas/identity';

import { HomebrewCommunityCard } from './homebrew-community-card';
import { HomebrewCommunityForm } from './homebrew-community-form';
import { StandardCommunityList } from './standard-community-list';

const COMMUNITY_MODES: ModeOption<CommunityMode>[] = [
  { value: 'standard', label: 'Standard', icon: <StandardIcon /> },
  { value: 'homebrew', label: 'Homebrew', icon: <HomebrewIcon /> },
  { value: 'custom', label: 'Custom', icon: <CustomIcon /> },
];

interface CommunitySelectorProps {
  value?: CommunitySelection;
  onChange?: (selection: CommunitySelection) => void;
  campaignId?: string;
  /** Restrict visible mode tabs (e.g. starter creation = standard only). */
  allowedModes?: readonly CommunityMode[];
  /** Advanced creation only: save the custom community draft to the library. */
  onSaveCustomToLibrary?: (content: CommunityFormData) => void;
  saveCustomToLibraryPending?: boolean;
}

export function CommunitySelector({
  value,
  onChange,
  campaignId,
  allowedModes,
  onSaveCustomToLibrary,
  saveCustomToLibraryPending = false,
}: CommunitySelectorProps) {
  const [mode, setMode] = useState<CommunityMode>(value?.mode ?? 'standard');

  const [standardSelection, setStandardSelection] = useState<Community | null>(
    value?.mode === 'standard' ? value.community : null
  );
  const [homebrewSelection, setHomebrewSelection] =
    useState<HomebrewCommunity | null>(
      value?.mode === 'homebrew' ? value.homebrew : null
    );
  const [customSelection, setCustomSelection] =
    useState<CustomCommunity | null>(
      value?.mode === 'custom' ? value.custom : null
    );

  // Use local mode state for tab display - value.mode only sets initial state.
  // A disallowed persisted mode is coerced to the first allowed tab.
  const activeMode: CommunityMode =
    allowedModes && !allowedModes.includes(mode)
      ? (allowedModes[0] ?? 'standard')
      : mode;
  // Use local selections, falling back to value if not yet set locally
  const activeStandardSelection = standardSelection;
  const activeHomebrewSelection = homebrewSelection;
  const activeCustomSelection = customSelection;

  const handleModeChange = useCallback((newMode: CommunityMode) => {
    setMode(newMode);
  }, []);

  const handleStandardSelect = useCallback(
    (community: Community) => {
      setStandardSelection(community);
      onChange?.({ mode: 'standard', community });
    },
    [onChange]
  );

  const handleHomebrewSelect = useCallback(
    (homebrew: HomebrewCommunity, homebrewContentId: string) => {
      setHomebrewSelection(homebrew);
      onChange?.({ mode: 'homebrew', homebrew, homebrewContentId });
    },
    [onChange]
  );

  const handleCustomChange = useCallback(
    (custom: CustomCommunity) => {
      setCustomSelection(custom);
      onChange?.({ mode: 'custom', custom });
    },
    [onChange]
  );

  const visibleModes = allowedModes
    ? COMMUNITY_MODES.filter(option => allowedModes.includes(option.value))
    : COMMUNITY_MODES;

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
        <StandardCommunityList
          selectedCommunity={activeStandardSelection}
          onSelect={handleStandardSelect}
          campaignId={campaignId}
          includeHomebrew={!allowedModes || allowedModes.includes('homebrew')}
        />
      )}

      {activeMode === 'homebrew' && (
        <HomebrewContentBrowser<HomebrewCommunity>
          contentType="community"
          campaignId={campaignId}
          selectedItem={activeHomebrewSelection}
          onSelect={handleHomebrewSelect}
          renderItem={(content, isSelected, onClick) => (
            <HomebrewCommunityCard
              key={content.id}
              content={content}
              isSelected={isSelected}
              onClick={onClick}
            />
          )}
          extractContent={c => c.content as unknown as HomebrewCommunity}
          emptyMessage="No homebrew communities found."
        />
      )}

      {activeMode === 'custom' && (
        <HomebrewCommunityForm
          homebrew={activeCustomSelection}
          onChange={handleCustomChange}
          onSaveToLibrary={onSaveCustomToLibrary}
          saveToLibraryPending={saveCustomToLibraryPending}
        />
      )}
    </div>
  );
}
