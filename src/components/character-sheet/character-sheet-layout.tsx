import { Check, Loader2, Unlink, Users } from 'lucide-react';
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from 'react';

import { UndoRedoControls } from '@/components/battle-tracker/undo-redo-controls';
import type { LevelUpResult } from '@/components/level-up';
/** Tighter than hubPadding — content pane is already inset by the sidebar */
const sheetContentPadding = 'px-4 py-5 lg:px-5 xl:px-6';
import { useCompactSheet } from '@/hooks/use-compact-sheet';
import {
  type CharacterSectionId,
  DEFAULT_DESKTOP_SECTION,
  DEFAULT_MOBILE_SECTION,
  normalizeCharacterSection,
} from '@/lib/character-sheet/sections';

// Lazy-load heavy modals — only opened on user action
const LevelUpModal = lazy(() =>
  import('@/components/level-up/level-up-modal')
    .then(m => ({ default: m.LevelUpModal }))
    .catch(() => ({ default: () => <ModalLoadError name="Level Up" /> }))
);
const CharacterOnboardingWizard = lazy(() =>
  import('@/components/character-onboarding/character-onboarding-wizard')
    .then(m => ({ default: m.CharacterOnboardingWizard }))
    .catch(() => ({ default: () => <ModalLoadError name="Onboarding" /> }))
);
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import { getCharacterIdentitySummary } from '@/lib/character-sheet/character-identity';
import { autoLayoutCombatGridLayout } from '@/lib/character-sheet/combat-grid-auto-layout';
import {
  COMBAT_PANEL_IDS,
  type CombatPanelId,
  DEFAULT_COMBAT_GRID_LAYOUT,
  normalizeCombatGridLayout,
} from '@/lib/character-sheet/combat-grid-layout';
import { restoreCombatPanel } from '@/lib/character-sheet/combat-grid-prefs';
import {
  getSectionGridPrefs,
  type GridSectionId,
  isGridSectionId,
} from '@/lib/character-sheet/section-grid';
import type { Campaign } from '@/lib/schemas/campaign';
import {
  DEFAULT_SHOP_SETTINGS,
  type ShopSettings,
} from '@/lib/schemas/campaign';
import {
  normalizeQuickViewPreferences,
  type QuickViewPreferences,
} from '@/lib/schemas/quick-view';
import type { UndoActions } from '@/lib/undo';
import { cn } from '@/lib/utils';

import { CharacterSectionNavProvider } from './character-section-nav-context';
import { CharacterSectionRenderer } from './character-section-renderer';
import { CharacterSettingsDialog } from './character-settings-dialog';
import { CharacterSheetContentProvider } from './character-sheet-content-context';
import { CharacterSheetSidebar } from './character-sheet-sidebar';
import { EditAllHub } from './edit-all-hub';
import { EnhancedCharacterHeader } from './enhanced-header';
import { MobileBottomNav } from './mobile-bottom-nav';
import { restoreSectionGridPanel } from './sections/sheet-section-grid-shell';
import { SheetSectionShelvedStrip } from './sections/sheet-section-shelved-strip';
import type { CharacterSheetHandlers, CharacterSheetState } from './types.ts';
import { UndoRedoFab } from './undo-redo-fab';
import { useHasCompanionFeature } from './use-character-sheet-api';
import { useCharacterSheetAutoSync } from './use-character-sheet-auto-sync';
import { useScrollToSectionZone } from './use-scroll-to-section-zone';

/** Fallback UI shown when a modal chunk fails to load */
function ModalLoadError({ name }: { name: string }) {
  return (
    <div className="p-8 text-center text-red-500">
      <p className="font-medium">Failed to load {name}</p>
      <p className="text-sm">Please refresh the page and try again.</p>
    </div>
  );
}

interface CampaignSummary {
  id: string;
  name: string;
  status: Campaign['status'];
  role?: Campaign['players'][number]['role'];
}

interface CharacterSheetLayoutProps {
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

  useLayoutEffect(() => {
    window.dispatchEvent(new Event('resize'));
  }, [sidebarCollapsed]);

  useEffect(() => {
    if (!isCompactSheet && activeSection === 'quick') {
      onTabChange(DEFAULT_DESKTOP_SECTION);
    }
  }, [isCompactSheet, activeSection, onTabChange]);

  useEffect(() => {
    if (!isCompactSheet) return;
    const urlHasTab = new URLSearchParams(window.location.search).has('tab');
    if (!urlHasTab && activeSection === DEFAULT_DESKTOP_SECTION) {
      onTabChange(DEFAULT_MOBILE_SECTION);
    }
  }, [isCompactSheet, activeSection, onTabChange]);

  const handleSectionChange = useCallback(
    (section: CharacterSectionId, zone?: string) => {
      if (!isCompactSheet && section === 'quick') {
        onTabChange(DEFAULT_DESKTOP_SECTION, zone);
        return;
      }
      onTabChange(section, zone);
    },
    [isCompactSheet, onTabChange]
  );

  const handleEditAllNavigate = useCallback(
    (section: CharacterSectionId, zone: string) => {
      handleSectionChange(section, zone);
    },
    [handleSectionChange]
  );

  const identity = getCharacterIdentitySummary(state);

  const isNativeDruid =
    (state.classSelection?.className ?? '').toLowerCase() === 'druid';

  const hasCompanionFeature = useHasCompanionFeature(state);

  const handleRestoreGridPanel = (panelId: string) => {
    if (activeSection === 'combat') {
      handlers.setQuickView(prev => {
        const nextShelved = restoreCombatPanel(
          prev.combatGridShelved,
          panelId as CombatPanelId
        );
        const visible = COMBAT_PANEL_IDS.filter(
          id => !(nextShelved as readonly string[]).includes(id)
        );
        const nextLayout = normalizeCombatGridLayout(
          autoLayoutCombatGridLayout(
            prev.combatGridLayout ?? DEFAULT_COMBAT_GRID_LAYOUT,
            { shelved: nextShelved as CombatPanelId[], visible }
          ),
          'ultra'
        );

        return {
          ...prev,
          combatGridShelved: nextShelved,
          combatGridLayout: nextLayout,
        };
      });
      return;
    }

    handlers.setQuickView(prev =>
      restoreSectionGridPanel(prev, activeSection as GridSectionId, panelId)
    );
  };

  const gridShelvedFooter =
    isGridSectionDesktop &&
    activeGridPrefs &&
    activeGridPrefs.shelved.length > 0 ? (
      <SheetSectionShelvedStrip
        sectionId={activeSection as GridSectionId}
        shelved={activeGridPrefs.shelved}
        accents={activeGridPrefs.panelAccents}
        chrome={activeGridPrefs.panelChrome}
        chromeDefaults={activeGridPrefs.chromeDefaults}
        onRestore={handleRestoreGridPanel}
      />
    ) : null;

  const handleQuickViewChange = useCallback(
    (next: QuickViewPreferences) => {
      const prefs = normalizeQuickViewPreferences(next);
      handlers.setQuickView(next);
      if (
        prefs.sheetSections.criticalThreshold !==
        state.thresholds.enableCritical
      ) {
        handlers.setThresholds({
          ...state.thresholds,
          enableCritical: prefs.sheetSections.criticalThreshold,
        });
      }
      if (prefs.sheetSections.weightTracking !== state.inventory.trackWeight) {
        handlers.setInventory({
          ...state.inventory,
          trackWeight: prefs.sheetSections.weightTracking,
        });
      }
    },
    [handlers, state.inventory, state.thresholds]
  );

  const settingsSection = !readOnly ? (
    <CharacterSettingsDialog
      beastformEnabled={state.beastformEnabled}
      companionEnabled={state.companionEnabled}
      onBeastformEnabledChange={handlers.setBeastformEnabled}
      onCompanionEnabledChange={handlers.setCompanionEnabled}
      quickView={state.quickView}
      onQuickViewChange={handleQuickViewChange}
      isNativeDruid={isNativeDruid}
      hasNativeCompanion={hasCompanionFeature}
      readOnly={readOnly}
      onOpenEditAll={() => setEditAllOpen(true)}
      activeGridSection={
        isGridSectionId(activeSection) ? activeSection : 'combat'
      }
    />
  ) : undefined;

  const editAllHub = !readOnly ? (
    <EditAllHub
      open={editAllOpen}
      onOpenChange={setEditAllOpen}
      quickView={state.quickView}
      onQuickViewChange={handleQuickViewChange}
      onNavigate={handleEditAllNavigate}
      onLevelUp={onLevelUp}
      readOnly={readOnly}
    />
  ) : null;

  const undoControls =
    !readOnly && undoActions ? (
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
    ) : undefined;

  const campaignShopActive = Boolean(campaign?.shopEnabled);
  const standaloneShopEnabled = Boolean(state.quickView.standaloneShopEnabled);
  const shopSettings: ShopSettings | undefined = campaignShopActive
    ? (campaign!.shopSettings ?? DEFAULT_SHOP_SETTINGS)
    : standaloneShopEnabled
      ? DEFAULT_SHOP_SETTINGS
      : undefined;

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
      <EnhancedCharacterHeader
        characterName={state.identity.name || 'New Character'}
        characterTitle={state.identity.calling}
        identity={identity}
        level={state.progression.currentLevel}
        tier={tier}
        footer={gridShelvedFooter}
        readOnly={readOnly}
        isSaving={isSaving}
        lastSaved={lastSaved}
        onLevelUp={onLevelUp}
        editSection={undefined}
        campaignSection={
          <CharacterCampaignSection
            campaigns={campaignSummary}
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

      <div
        className={cn(
          'character-sheet-split min-h-0 flex-1 overflow-hidden',
          sidebarCollapsed && 'character-sheet-split--collapsed'
        )}
      >
        <CharacterSheetSidebar
          activeSection={activeSection}
          onSectionChange={handleSectionChange}
          collapsed={sidebarCollapsed}
          onCollapse={() => setSidebarCollapsed(true)}
          onExpand={() => setSidebarCollapsed(false)}
          visibility={{
            companionEnabled: state.companionEnabled || hasCompanionFeature,
            beastformEnabled: state.beastformEnabled || isNativeDruid,
          }}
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
            <CharacterSectionNavProvider
              activeSection={activeSection}
              onTabChange={onTabChange}
            >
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
                  campaignName={campaign?.name}
                  campaignShopActive={campaignShopActive}
                  campaignId={campaignId}
                  levelUp={levelUpContext}
                />
              </div>
            </CharacterSectionNavProvider>
          </CharacterSheetContentProvider>
        </main>
      </div>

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

      {!readOnly && undoActions && (
        <UndoRedoFab
          canUndo={undoActions.canUndo}
          canRedo={undoActions.canRedo}
          onUndo={undoActions.undo}
          onRedo={undoActions.redo}
        />
      )}

      <MobileBottomNav
        activeSection={activeSection}
        onSectionChange={handleSectionChange}
        visibility={{
          companionEnabled: state.companionEnabled || hasCompanionFeature,
          beastformEnabled: state.beastformEnabled || isNativeDruid,
        }}
      />
      {editAllHub}
    </div>
  );
}

function getTierNumber(level: number): number {
  if (level <= 1) return 1;
  if (level <= 4) return 2;
  if (level <= 7) return 3;
  return 4;
}

function CharacterOnboardingSection({
  isOpen,
  readOnly,
  onDismiss,
  onFinish,
  onFinishLater,
  state,
  handlers,
  campaignId,
}: {
  isOpen: boolean;
  readOnly: boolean;
  onDismiss: () => void;
  onFinish: () => void;
  onFinishLater: () => void;
  state: CharacterSheetState;
  handlers: CharacterSheetHandlers;
  campaignId?: string;
}) {
  if (readOnly) return null;
  if (!isOpen) return null;

  return (
    <Suspense fallback={null}>
      <CharacterOnboardingWizard
        isOpen={isOpen}
        onClose={onDismiss}
        onFinishLater={onFinishLater}
        onFinish={onFinish}
        state={state}
        handlers={handlers}
        campaignId={campaignId}
      />
    </Suspense>
  );
}

function CampaignListItem({
  campaign,
  isActive,
  multipleCampaigns,
  readOnly,
  isUnlinkingCampaign,
  onSelect,
  onUnlink,
}: {
  campaign: CampaignSummary;
  isActive: boolean;
  multipleCampaigns: boolean;
  readOnly: boolean;
  isUnlinkingCampaign: boolean;
  onSelect: () => void;
  onUnlink: (campaignId: string) => void;
}) {
  const handleUnlink = (e: React.MouseEvent) => {
    e.stopPropagation();
    onUnlink(campaign.id);
  };

  return (
    <button
      type="button"
      className={`flex w-full items-center justify-between rounded-lg border p-3 text-left transition-colors ${
        isActive
          ? 'border-primary bg-primary/5 ring-primary/20 ring-1'
          : 'bg-muted/50 hover:bg-muted'
      } ${multipleCampaigns ? 'cursor-pointer' : 'cursor-default'}`}
      onClick={onSelect}
    >
      <div className="flex items-center gap-2">
        {multipleCampaigns && (
          <div
            className={`flex size-4 items-center justify-center rounded-full border ${
              isActive
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-muted-foreground/40'
            }`}
          >
            {isActive && <Check className="size-3" />}
          </div>
        )}
        <span className="font-medium">{campaign.name}</span>
      </div>
      <div className="flex items-center gap-1.5">
        {isActive && multipleCampaigns && (
          <Badge variant="default" className="text-[10px]">
            Active
          </Badge>
        )}
        <Badge variant="outline" className="text-xs capitalize">
          {campaign.status}
        </Badge>
        {campaign.role && (
          <Badge variant="secondary" className="text-xs capitalize">
            {campaign.role}
          </Badge>
        )}
        {!readOnly && (
          <Button
            variant="ghost"
            size="sm"
            className="ml-1 h-7 w-7 p-0 text-red-500 hover:bg-red-100 hover:text-red-700 dark:hover:bg-red-950"
            onClick={handleUnlink}
            disabled={isUnlinkingCampaign}
          >
            {isUnlinkingCampaign ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Unlink className="size-3.5" />
            )}
            <span className="sr-only">Leave {campaign.name}</span>
          </Button>
        )}
      </div>
    </button>
  );
}

function JoinCampaignForm({
  inviteCode,
  onInviteCodeChange,
  onJoinCampaign,
  canJoinCampaign,
  isJoiningCampaign,
  joinCampaignError,
  joinCampaignSuccess,
}: {
  inviteCode: string;
  onInviteCodeChange: (value: string) => void;
  onJoinCampaign: () => void;
  canJoinCampaign: boolean;
  isJoiningCampaign: boolean;
  joinCampaignError: Error | null;
  joinCampaignSuccess: boolean;
}) {
  const handleCodeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onInviteCodeChange(event.target.value);
  };

  return (
    <div className="space-y-2">
      <h4 className="text-sm font-medium">Join a Campaign</h4>
      <div className="flex items-center gap-2">
        <Input
          id="campaign-invite-code"
          value={inviteCode}
          onChange={handleCodeChange}
          placeholder="Enter invite code"
          maxLength={12}
          className="font-mono uppercase"
        />
        <Button
          type="button"
          onClick={onJoinCampaign}
          disabled={!canJoinCampaign}
        >
          {isJoiningCampaign ? 'Joining...' : 'Join'}
        </Button>
      </div>
      {joinCampaignError && (
        <p className="text-destructive text-sm">
          Invalid invite code. Please try again.
        </p>
      )}
      {joinCampaignSuccess && (
        <p className="text-sm text-green-600">
          Successfully joined the campaign!
        </p>
      )}
    </div>
  );
}

function CharacterCampaignSection({
  campaigns,
  inviteCode,
  onInviteCodeChange,
  onJoinCampaign,
  canJoinCampaign,
  isJoiningCampaign,
  joinCampaignError,
  joinCampaignSuccess,
  readOnly,
  onUnlinkCampaign,
  isUnlinkingCampaign,
  selectedCampaignId,
  onSelectCampaign,
}: {
  campaigns: CampaignSummary[];
  inviteCode: string;
  onInviteCodeChange: (value: string) => void;
  onJoinCampaign: () => void;
  canJoinCampaign: boolean;
  isJoiningCampaign: boolean;
  joinCampaignError: Error | null;
  joinCampaignSuccess: boolean;
  readOnly: boolean;
  onUnlinkCampaign: (campaignId: string) => void;
  isUnlinkingCampaign: boolean;
  selectedCampaignId?: string;
  onSelectCampaign?: (campaignId: string) => void;
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const activeCampaign = selectedCampaignId
    ? campaigns.find(c => c.id === selectedCampaignId)
    : campaigns[0];
  const campaignLabel = activeCampaign?.name ?? 'No campaign';
  const multipleCampaigns = campaigns.length > 1;
  const defaultCampaignId = selectedCampaignId ?? campaigns[0]?.id;

  const handleOpenModal = () => setIsModalOpen(true);

  return (
    <>
      <SmartTooltip content="Manage campaign membership">
        <Button
          variant="outline"
          size="sm"
          className="h-7 gap-1.5 px-2 text-xs"
          onClick={handleOpenModal}
        >
          <Users className="size-3.5" />
          <span className="hidden sm:inline">{campaignLabel}</span>
          {multipleCampaigns && (
            <Badge variant="secondary" className="ml-1 h-4 px-1 text-[10px]">
              +{campaigns.length - 1}
            </Badge>
          )}
        </Button>
      </SmartTooltip>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Campaign Membership</DialogTitle>
            <DialogDescription>
              View your current campaigns or join a new one with an invite code.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Current campaigns */}
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Current Campaigns</h4>
              {campaigns.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  Not part of any campaign yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {campaigns.map(campaign => (
                    <CampaignListItem
                      key={campaign.id}
                      campaign={campaign}
                      isActive={campaign.id === defaultCampaignId}
                      multipleCampaigns={multipleCampaigns}
                      readOnly={readOnly}
                      isUnlinkingCampaign={isUnlinkingCampaign}
                      onSelect={() =>
                        multipleCampaigns && onSelectCampaign?.(campaign.id)
                      }
                      onUnlink={onUnlinkCampaign}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Join campaign */}
            {!readOnly && (
              <JoinCampaignForm
                inviteCode={inviteCode}
                onInviteCodeChange={onInviteCodeChange}
                onJoinCampaign={onJoinCampaign}
                canJoinCampaign={canJoinCampaign}
                isJoiningCampaign={isJoiningCampaign}
                joinCampaignError={joinCampaignError}
                joinCampaignSuccess={joinCampaignSuccess}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

function LevelUpSection({
  readOnly,
  isOpen,
  onClose,
  onConfirm,
  state,
  currentTraits,
  currentExperiences,
  ownedCardNames,
}: {
  readOnly: boolean;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (result: LevelUpResult) => void;
  state: CharacterSheetState;
  currentTraits: { name: string; marked: boolean }[];
  currentExperiences: { id: string; name: string; value: number }[];
  ownedCardNames: string[];
}) {
  if (readOnly || !isOpen) return null;

  return (
    <Suspense fallback={null}>
      <LevelUpModal
        isOpen={isOpen}
        onClose={onClose}
        onConfirm={onConfirm}
        currentLevel={state.progression.currentLevel}
        currentTier={state.progression.currentTier}
        currentTraits={currentTraits}
        currentExperiences={currentExperiences}
        tierHistory={state.progression.tierHistory}
        classSelection={state.classSelection}
        unlockedSubclassFeatures={state.unlockedSubclassFeatures}
        ownedCardNames={ownedCardNames}
        currentCompanionTraining={state.companion?.training}
        hasCompanion={!!state.companion}
        companionName={state.companion?.name}
        companionExperiences={state.companion?.experiences ?? []}
      />
    </Suspense>
  );
}
