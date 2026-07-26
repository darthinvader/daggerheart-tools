import { useMemo, useState } from 'react';

import type { LevelUpResult } from '@/components/level-up';
import { useCompactSheet } from '@/hooks/use-compact-sheet';
import { getCharacterIdentitySummary } from '@/lib/character-sheet/character-identity';
import {
  getSectionGridPrefs,
  isGridSectionId,
} from '@/lib/character-sheet/section-grid';
import { normalizeCharacterSection } from '@/lib/character-sheet/sections';
import type { Campaign } from '@/lib/schemas/campaign';
import {
  DEFAULT_SHOP_SETTINGS,
  type ShopSettings,
} from '@/lib/schemas/campaign';
import type { UndoActions } from '@/lib/undo';
import { cn } from '@/lib/utils';
import type { CampaignSummary } from './character-sheet-campaign-section';
import {
  GridShelvedFooter,
  SheetEditAllHub,
  SheetHeaderSection,
  SheetMainSplit,
  SheetSettingsSection,
  SheetUndoControls,
  SheetUndoFab,
} from './character-sheet-layout-parts';
import {
  CharacterOnboardingSection,
  LevelUpSection,
} from './character-sheet-modals';
import { MobileBottomNav } from './mobile-bottom-nav';
import type { CharacterSheetHandlers, CharacterSheetState } from './types.ts';
import { useHasCompanionFeature } from './use-character-sheet-api';
import { useCharacterSheetAutoSync } from './use-character-sheet-auto-sync';
import {
  useSheetLayoutHandlers,
  useSheetSectionNavigation,
  useSidebarResizeSync,
} from './use-character-sheet-layout';
import { useScrollToSectionZone } from './use-scroll-to-section-zone';

export interface CharacterSheetLayoutProps {
  activeTab: string;
  activeZone?: string;
  handlers: CharacterSheetHandlers;
  isHydrated: boolean;
  isLevelUpOpen: boolean;
  isOnboardingOpen: boolean;
  isSaving: boolean;
  lastSaved: Date | null;
  onDismissOnboarding: () => void;
  onFinishOnboarding: () => void;
  onLevelUp: () => void;
  onLevelUpClose: () => void;
  onTabChange: (tab: string, zone?: string) => void;
  readOnly: boolean;
  state: CharacterSheetState;
  handleLevelUpConfirm: (result: LevelUpResult) => void;
  currentTraitsForModal: { name: string; marked: boolean }[];
  currentExperiencesForModal: { id: string; name: string; value: number }[];
  ownedCardNames: string[];
  campaignId?: string;
  campaignSummary: CampaignSummary[];
  inviteCode: string;
  onInviteCodeChange: (value: string) => void;
  onJoinCampaign: () => void;
  canJoinCampaign: boolean;
  isJoiningCampaign: boolean;
  joinCampaignError: Error | null;
  joinCampaignSuccess: boolean;
  onUnlinkCampaign: (campaignId: string) => void;
  isUnlinkingCampaign: boolean;
  undoActions?: UndoActions;
  /** Full campaign object for shop settings */
  campaign?: Campaign;
  /** Push a single undo entry before compound mutations */
  pushUndo?: (label: string) => void;
  /** Currently selected campaign ID for shop pricing */
  selectedCampaignId?: string;
  /** Callback to select a different campaign */
  onSelectCampaign?: (campaignId: string) => void;
}

export function CharacterSheetLayout({
  activeTab,
  activeZone,
  handlers,
  isHydrated,
  isLevelUpOpen,
  isOnboardingOpen,
  isSaving,
  lastSaved,
  onDismissOnboarding,
  onFinishOnboarding,
  onLevelUp,
  onLevelUpClose,
  onTabChange,
  readOnly,
  state,
  handleLevelUpConfirm,
  currentTraitsForModal,
  currentExperiencesForModal,
  ownedCardNames,
  campaignId,
  campaignSummary,
  inviteCode,
  onInviteCodeChange,
  onJoinCampaign,
  canJoinCampaign,
  isJoiningCampaign,
  joinCampaignError,
  joinCampaignSuccess,
  onUnlinkCampaign,
  isUnlinkingCampaign,
  undoActions,
  campaign,
  pushUndo,
  selectedCampaignId,
  onSelectCampaign,
}: CharacterSheetLayoutProps) {
  const [editAllOpen, setEditAllOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const isCompactSheet = useCompactSheet();
  const activeSection = normalizeCharacterSection(activeTab);
  const levelUpInline = activeSection === 'level';
  const levelUpContext = useMemo(
    () =>
      isLevelUpOpen
        ? {
            isOpen: true,
            onClose: onLevelUpClose,
            onConfirm: handleLevelUpConfirm,
            currentTraits: currentTraitsForModal,
            currentExperiences: currentExperiencesForModal,
            ownedCardNames,
          }
        : undefined,
    [
      isLevelUpOpen,
      onLevelUpClose,
      handleLevelUpConfirm,
      currentTraitsForModal,
      currentExperiencesForModal,
      ownedCardNames,
    ]
  );
  const isGridSectionDesktop =
    !isCompactSheet && isGridSectionId(activeSection);
  const activeGridPrefs = isGridSectionDesktop
    ? getSectionGridPrefs(state.quickView, activeSection)
    : null;
  const tier = getTierNumber(state.progression.currentLevel);

  useScrollToSectionZone(activeSection, activeZone);
  useCharacterSheetAutoSync({ isHydrated, state, handlers });
  useSidebarResizeSync(sidebarCollapsed);

  const { handleSectionChange, handleEditAllNavigate } =
    useSheetSectionNavigation(isCompactSheet, activeSection, onTabChange);
  const { handleRestoreGridPanel, handleQuickViewChange } =
    useSheetLayoutHandlers(activeSection, handlers, state);

  const identity = getCharacterIdentitySummary(state);

  const isNativeDruid =
    (state.classSelection?.className ?? '').toLowerCase() === 'druid';

  const hasCompanionFeature = useHasCompanionFeature(state);

  const gridShelvedFooter =
    activeGridPrefs && activeGridPrefs.shelved.length > 0 ? (
      <GridShelvedFooter
        activeGridPrefs={activeGridPrefs}
        activeSection={activeSection}
        onRestore={handleRestoreGridPanel}
      />
    ) : null;

  const campaignShopActive = Boolean(campaign?.shopEnabled);
  const standaloneShopEnabled = Boolean(state.quickView.standaloneShopEnabled);
  const shopSettings: ShopSettings | undefined = campaignShopActive
    ? (campaign!.shopSettings ?? DEFAULT_SHOP_SETTINGS)
    : standaloneShopEnabled
      ? DEFAULT_SHOP_SETTINGS
      : undefined;

  const companionVisible = state.companionEnabled || hasCompanionFeature;
  const beastformVisible = state.beastformEnabled || isNativeDruid;

  return (
    <div
      className={cn(
        'has-bottom-nav flex min-h-0 w-full flex-1 flex-col',
        'lg:h-full lg:overflow-hidden',
        `tier-accent-${tier}`
      )}
    >
      <CharacterOnboardingSection
        isOpen={isOnboardingOpen}
        readOnly={readOnly}
        onDismiss={onDismissOnboarding}
        onFinish={onFinishOnboarding}
        onFinishLater={onDismissOnboarding}
        state={state}
        handlers={handlers}
        campaignId={campaignId}
      />
      <SheetHeaderSection
        identity={identity}
        tier={tier}
        characterName={state.identity.name || 'New Character'}
        characterTitle={state.identity.calling}
        level={state.progression.currentLevel}
        footer={gridShelvedFooter}
        readOnly={readOnly}
        isSaving={isSaving}
        lastSaved={lastSaved}
        onLevelUp={onLevelUp}
        campaigns={campaignSummary}
        inviteCode={inviteCode}
        onInviteCodeChange={onInviteCodeChange}
        onJoinCampaign={onJoinCampaign}
        canJoinCampaign={canJoinCampaign}
        isJoiningCampaign={isJoiningCampaign}
        joinCampaignError={joinCampaignError}
        joinCampaignSuccess={joinCampaignSuccess}
        onUnlinkCampaign={onUnlinkCampaign}
        isUnlinkingCampaign={isUnlinkingCampaign}
        selectedCampaignId={selectedCampaignId}
        onSelectCampaign={onSelectCampaign}
        settingsSection={
          <SheetSettingsSection
            readOnly={readOnly}
            state={state}
            handlers={handlers}
            onQuickViewChange={handleQuickViewChange}
            isNativeDruid={isNativeDruid}
            hasNativeCompanion={hasCompanionFeature}
            onOpenEditAll={() => setEditAllOpen(true)}
            activeGridSection={
              isGridSectionId(activeSection) ? activeSection : 'combat'
            }
          />
        }
        undoControls={
          <SheetUndoControls readOnly={readOnly} undoActions={undoActions} />
        }
      />
      <SheetMainSplit
        activeSection={activeSection}
        onSectionChange={handleSectionChange}
        sidebarCollapsed={sidebarCollapsed}
        onCollapse={() => setSidebarCollapsed(true)}
        onExpand={() => setSidebarCollapsed(false)}
        companionVisible={companionVisible}
        beastformVisible={beastformVisible}
        isGridSectionDesktop={isGridSectionDesktop}
        isCompactSheet={isCompactSheet}
        readOnly={readOnly}
        state={state}
        handlers={handlers}
        isHydrated={isHydrated}
        pushUndo={pushUndo}
        shopSettings={shopSettings}
        campaignName={campaign?.name}
        campaignShopActive={campaignShopActive}
        campaignId={campaignId}
        levelUp={levelUpContext}
      />
      <LevelUpSection
        readOnly={readOnly}
        isOpen={isLevelUpOpen && !levelUpInline}
        onClose={onLevelUpClose}
        onConfirm={handleLevelUpConfirm}
        state={state}
        currentTraits={currentTraitsForModal}
        currentExperiences={currentExperiencesForModal}
        ownedCardNames={ownedCardNames}
      />
      <SheetUndoFab readOnly={readOnly} undoActions={undoActions} />
      <MobileBottomNav
        activeSection={activeSection}
        onSectionChange={handleSectionChange}
        visibility={{
          companionEnabled: companionVisible,
          beastformEnabled: beastformVisible,
        }}
      />
      <SheetEditAllHub
        readOnly={readOnly}
        open={editAllOpen}
        onOpenChange={setEditAllOpen}
        quickView={state.quickView}
        onQuickViewChange={handleQuickViewChange}
        onNavigate={handleEditAllNavigate}
        onLevelUp={onLevelUp}
      />
    </div>
  );
}

function getTierNumber(level: number): number {
  if (level <= 1) return 1;
  if (level <= 4) return 2;
  if (level <= 7) return 3;
  return 4;
}
