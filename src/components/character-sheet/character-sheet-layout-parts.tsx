import type { ComponentProps, ReactNode } from 'react';

import { UndoRedoControls } from '@/components/battle-tracker/undo-redo-controls';
import type { getCharacterIdentitySummary } from '@/lib/character-sheet/character-identity';
import type {
  getSectionGridPrefs,
  GridSectionId,
} from '@/lib/character-sheet/section-grid';
import type { CharacterSectionId } from '@/lib/character-sheet/sections';
import type { ShopSettings } from '@/lib/schemas/campaign';
import type { QuickViewPreferences } from '@/lib/schemas/quick-view';
import type { UndoActions } from '@/lib/undo';
import { cn } from '@/lib/utils';
import { CharacterSectionRenderer } from './character-section-renderer';
import {
  type CampaignSummary,
  CharacterCampaignSection,
} from './character-sheet-campaign-section';
import { CharacterSheetContentProvider } from './character-sheet-content-context';
import { CharacterSheetSidebar } from './character-sheet-sidebar';
import { EditAllHub } from './edit-all-hub';
import { EnhancedCharacterHeader } from './enhanced-header';
import { SheetSectionShelvedStrip } from './sections/sheet-section-shelved-strip';
import { SheetCustomizerTrigger } from './sheet-customizer/sheet-customizer-panel';
import type { CharacterSheetHandlers, CharacterSheetState } from './types.ts';
import { UndoRedoFab } from './undo-redo-fab';

/** Tighter than hubPadding — content pane is already inset by the sidebar */
const sheetContentPadding = 'px-4 py-5 lg:px-5 xl:px-6';

type IdentitySummary = ReturnType<typeof getCharacterIdentitySummary>;
type SectionGridPrefs = ReturnType<typeof getSectionGridPrefs>;
type LevelUpContext = ComponentProps<
  typeof CharacterSectionRenderer
>['levelUp'];

interface GridShelvedFooterProps {
  activeGridPrefs: NonNullable<SectionGridPrefs>;
  activeSection: CharacterSectionId;
  onRestore: (panelId: string) => void;
}

export function GridShelvedFooter({
  activeGridPrefs,
  activeSection,
  onRestore,
}: GridShelvedFooterProps) {
  return (
    <SheetSectionShelvedStrip
      sectionId={activeSection as GridSectionId}
      shelved={activeGridPrefs.shelved}
      accents={activeGridPrefs.panelAccents}
      chrome={activeGridPrefs.panelChrome}
      chromeDefaults={activeGridPrefs.chromeDefaults}
      onRestore={onRestore}
    />
  );
}

interface SheetHeaderSectionProps {
  identity: IdentitySummary;
  tier: number;
  characterName: string;
  characterTitle: string;
  level: number;
  footer: ReactNode;
  readOnly: boolean;
  isSaving: boolean;
  lastSaved: Date | null;
  onLevelUp: () => void;
  campaigns: CampaignSummary[];
  inviteCode: string;
  onInviteCodeChange: (value: string) => void;
  onJoinCampaign: () => void;
  canJoinCampaign: boolean;
  isJoiningCampaign: boolean;
  joinCampaignError: Error | null;
  joinCampaignSuccess: boolean;
  onUnlinkCampaign: (campaignId: string) => void;
  isUnlinkingCampaign: boolean;
  selectedCampaignId?: string;
  onSelectCampaign?: (campaignId: string) => void;
  settingsSection: ReactNode;
  undoControls: ReactNode;
}

export function SheetHeaderSection({
  identity,
  tier,
  characterName,
  characterTitle,
  level,
  footer,
  readOnly,
  isSaving,
  lastSaved,
  onLevelUp,
  campaigns,
  inviteCode,
  onInviteCodeChange,
  onJoinCampaign,
  canJoinCampaign,
  isJoiningCampaign,
  joinCampaignError,
  joinCampaignSuccess,
  onUnlinkCampaign,
  isUnlinkingCampaign,
  selectedCampaignId,
  onSelectCampaign,
  settingsSection,
  undoControls,
}: SheetHeaderSectionProps) {
  return (
    <EnhancedCharacterHeader
      characterName={characterName}
      characterTitle={characterTitle}
      identity={identity}
      level={level}
      tier={tier}
      footer={footer}
      readOnly={readOnly}
      isSaving={isSaving}
      lastSaved={lastSaved}
      onLevelUp={onLevelUp}
      editSection={undefined}
      campaignSection={
        <CharacterCampaignSection
          campaigns={campaigns}
          inviteCode={inviteCode}
          onInviteCodeChange={onInviteCodeChange}
          onJoinCampaign={onJoinCampaign}
          canJoinCampaign={canJoinCampaign}
          isJoiningCampaign={isJoiningCampaign}
          joinCampaignError={joinCampaignError}
          joinCampaignSuccess={joinCampaignSuccess}
          readOnly={readOnly}
          onUnlinkCampaign={onUnlinkCampaign}
          isUnlinkingCampaign={isUnlinkingCampaign}
          selectedCampaignId={selectedCampaignId}
          onSelectCampaign={onSelectCampaign}
        />
      }
      settingsSection={settingsSection}
      undoControls={undoControls}
    />
  );
}

interface SheetSettingsSectionProps {
  readOnly: boolean;
  state: CharacterSheetState;
  handlers: CharacterSheetHandlers;
  onQuickViewChange: (next: QuickViewPreferences) => void;
  isNativeDruid: boolean;
  hasNativeCompanion: boolean;
  onOpenEditAll: () => void;
  activeGridSection: GridSectionId;
}

export function SheetSettingsSection({
  readOnly,
  state,
  handlers,
  onQuickViewChange,
  isNativeDruid,
  hasNativeCompanion,
  onOpenEditAll,
  activeGridSection,
}: SheetSettingsSectionProps) {
  if (readOnly) return null;
  return (
    <SheetCustomizerTrigger
      beastformEnabled={state.beastformEnabled}
      companionEnabled={state.companionEnabled}
      onBeastformEnabledChange={handlers.setBeastformEnabled}
      onCompanionEnabledChange={handlers.setCompanionEnabled}
      quickView={state.quickView}
      onQuickViewChange={onQuickViewChange}
      isNativeDruid={isNativeDruid}
      hasNativeCompanion={hasNativeCompanion}
      readOnly={readOnly}
      onOpenEditAll={onOpenEditAll}
      activeGridSection={activeGridSection}
    />
  );
}

export function SheetUndoControls({
  readOnly,
  undoActions,
}: {
  readOnly: boolean;
  undoActions?: UndoActions;
}) {
  if (readOnly || !undoActions) return null;
  return (
    <UndoRedoControls
      canUndo={undoActions.canUndo}
      canRedo={undoActions.canRedo}
      undoStack={undoActions.undoStack}
      redoStack={undoActions.redoStack}
      onUndo={undoActions.undo}
      onRedo={undoActions.redo}
      onClearHistory={undoActions.clearHistory}
      compact
    />
  );
}

export function SheetUndoFab({
  readOnly,
  undoActions,
}: {
  readOnly: boolean;
  undoActions?: UndoActions;
}) {
  if (readOnly || !undoActions) return null;
  return (
    <UndoRedoFab
      canUndo={undoActions.canUndo}
      canRedo={undoActions.canRedo}
      onUndo={undoActions.undo}
      onRedo={undoActions.redo}
    />
  );
}

interface SheetEditAllHubProps {
  readOnly: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  quickView: QuickViewPreferences;
  onQuickViewChange: (next: QuickViewPreferences) => void;
  onNavigate: (section: CharacterSectionId, zone: string) => void;
  onLevelUp: () => void;
}

export function SheetEditAllHub({
  readOnly,
  open,
  onOpenChange,
  quickView,
  onQuickViewChange,
  onNavigate,
  onLevelUp,
}: SheetEditAllHubProps) {
  if (readOnly) return null;
  return (
    <EditAllHub
      open={open}
      onOpenChange={onOpenChange}
      quickView={quickView}
      onQuickViewChange={onQuickViewChange}
      onNavigate={onNavigate}
      onLevelUp={onLevelUp}
      readOnly={readOnly}
    />
  );
}

interface SheetMainSplitProps {
  activeSection: CharacterSectionId;
  onSectionChange: (section: CharacterSectionId, zone?: string) => void;
  sidebarCollapsed: boolean;
  onCollapse: () => void;
  onExpand: () => void;
  companionVisible: boolean;
  beastformVisible: boolean;
  isGridSectionDesktop: boolean;
  isCompactSheet: boolean;
  readOnly: boolean;
  state: CharacterSheetState;
  handlers: CharacterSheetHandlers;
  isHydrated: boolean;
  pushUndo?: (label: string) => void;
  shopSettings?: ShopSettings;
  campaignName?: string;
  campaignShopActive: boolean;
  campaignId?: string;
  levelUp?: LevelUpContext;
}

export function SheetMainSplit({
  activeSection,
  onSectionChange,
  sidebarCollapsed,
  onCollapse,
  onExpand,
  companionVisible,
  beastformVisible,
  isGridSectionDesktop,
  isCompactSheet,
  readOnly,
  state,
  handlers,
  isHydrated,
  pushUndo,
  shopSettings,
  campaignName,
  campaignShopActive,
  campaignId,
  levelUp,
}: SheetMainSplitProps) {
  const visibility = {
    companionEnabled: companionVisible,
    beastformEnabled: beastformVisible,
  };
  return (
    <div
      className={cn(
        'character-sheet-split min-h-0 flex-1 overflow-hidden',
        sidebarCollapsed && 'character-sheet-split--collapsed'
      )}
    >
      <CharacterSheetSidebar
        activeSection={activeSection}
        onSectionChange={onSectionChange}
        collapsed={sidebarCollapsed}
        onCollapse={onCollapse}
        onExpand={onExpand}
        visibility={visibility}
      />
      <main
        className={cn(
          'character-sheet-content min-h-0 min-w-0 flex-1 overscroll-contain',
          isGridSectionDesktop
            ? 'bg-background overflow-hidden p-0'
            : isCompactSheet
              ? 'bg-background overflow-y-auto px-0 py-0'
              : cn(
                  'bg-background lg:bg-muted/10 overflow-y-auto',
                  sheetContentPadding
                )
        )}
      >
        <CharacterSheetContentProvider>
          <div
            key={activeSection}
            className={cn(
              'sheet-section-enter',
              isGridSectionDesktop && 'sheet-section-enter-grid',
              readOnly &&
                'relative opacity-80 [&_[role=slider]]:pointer-events-none [&_button]:pointer-events-none [&_input]:pointer-events-none [&_select]:pointer-events-none [&_textarea]:pointer-events-none'
            )}
          >
            <CharacterSectionRenderer
              section={activeSection}
              state={state}
              handlers={handlers}
              isHydrated={isHydrated}
              pushUndo={pushUndo}
              shopSettings={shopSettings}
              campaignName={campaignName}
              campaignShopActive={campaignShopActive}
              campaignId={campaignId}
              levelUp={levelUp}
            />
          </div>
        </CharacterSheetContentProvider>
      </main>
    </div>
  );
}
