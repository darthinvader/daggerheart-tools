/**
 * Homebrew Dashboard - My Homebrew Content
 *
 * Main page for viewing and managing personal homebrew content.
 */
import { createFileRoute } from '@tanstack/react-router';
import { Beaker, Plus } from 'lucide-react';
import { useState } from 'react';
import { z } from 'zod';

import { GmPageHeader } from '@/components/gm/gm-page-shell';
import { HomebrewEditorPanel, HomebrewViewPanel } from '@/components/homebrew';
import { HomebrewShareDialog } from '@/components/homebrew/homebrew-share-dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Tabs } from '@/components/ui/tabs';
import type { HomebrewContent } from '@/lib/schemas/homebrew';
import { CommunityTab } from './-community-tab';
import {
  CreateCollectionDialog,
  DesignPrinciplesDialog,
  InfiniteScrollLoader,
  SignInRequiredCard,
} from './-homebrew-dashboard-sections';
import {
  AllContentTab,
  CampaignLinkedTab,
  CollectionsTab,
  DraftsContentTab,
  HomebrewSidebarNav,
  HomebrewTabsList,
  OfficialContentTab,
  PrivateContentTab,
  PublicContentTab,
  QuicklistTab,
  RecycleBinTab,
  SharedTab,
} from './-homebrew-tabs';
import type { PendingAction } from './-use-homebrew-content-handlers';
import type { HomebrewDashboardPanel } from './-use-homebrew-dashboard-dialogs';
import { useHomebrewDashboardState } from './-use-homebrew-dashboard-state';

export const Route = createFileRoute('/homebrew/')({
  validateSearch: z.object({
    // Active dashboard tab; absent = 'private'. `q` pre-fills Community search
    // (global-search deep links).
    tab: z.string().optional().catch(undefined),
    q: z.string().optional().catch(undefined),
  }),
  component: HomebrewDashboard,
});

/** All modal dialogs rendered by the dashboard (view/edit are inline panels). */
function DashboardDialogs({
  viewingItem,
  viewShareOpen,
  setViewShareOpen,
  isCreateCollectionOpen,
  setIsCreateCollectionOpen,
  newCollectionName,
  setNewCollectionName,
  newCollectionDescription,
  setNewCollectionDescription,
  handleCreateCollection,
  isCreatingCollection,
  pendingAction,
  confirmPendingAction,
  cancelPendingAction,
}: {
  viewingItem: HomebrewContent | null;
  viewShareOpen: boolean;
  setViewShareOpen: (open: boolean) => void;
  isCreateCollectionOpen: boolean;
  setIsCreateCollectionOpen: (open: boolean) => void;
  newCollectionName: string;
  setNewCollectionName: (name: string) => void;
  newCollectionDescription: string;
  setNewCollectionDescription: (desc: string) => void;
  handleCreateCollection: () => void;
  isCreatingCollection: boolean;
  pendingAction: PendingAction | null;
  confirmPendingAction: () => Promise<void>;
  cancelPendingAction: () => void;
}) {
  return (
    <>
      {viewingItem && (
        <HomebrewShareDialog
          open={viewShareOpen}
          onOpenChange={setViewShareOpen}
          content={viewingItem}
        />
      )}

      <CreateCollectionDialog
        open={isCreateCollectionOpen}
        onOpenChange={setIsCreateCollectionOpen}
        name={newCollectionName}
        onNameChange={setNewCollectionName}
        description={newCollectionDescription}
        onDescriptionChange={setNewCollectionDescription}
        onSubmit={handleCreateCollection}
        isSubmitting={isCreatingCollection}
      />

      <DestructiveConfirmDialog
        pendingAction={pendingAction}
        onConfirm={confirmPendingAction}
        onCancel={cancelPendingAction}
      />
    </>
  );
}

/** Inline view/edit/create panel that replaces the tabs block when active. */
function DashboardPanel({
  panel,
  userId,
  viewingCanEdit,
  onBackFromView,
  onBackFromEdit,
  onEditFromView,
  onForkFromView,
  onShareFromView,
  onDeleteFromView,
  onFormSubmit,
  isSubmitting,
}: {
  panel: NonNullable<HomebrewDashboardPanel>;
  userId: string;
  viewingCanEdit: boolean;
  onBackFromView: () => void;
  onBackFromEdit: () => void;
  onEditFromView: () => void;
  onForkFromView: (() => void) | undefined;
  onShareFromView: (() => void) | undefined;
  onDeleteFromView: (() => void) | undefined;
  onFormSubmit: ReturnType<
    typeof useHomebrewDashboardState
  >['handleFormSubmit'];
  isSubmitting: boolean;
}) {
  if (panel.mode === 'view') {
    return (
      <HomebrewViewPanel
        content={panel.item}
        isOwner={panel.item.ownerId === userId}
        canEdit={viewingCanEdit}
        onBack={onBackFromView}
        onEdit={onEditFromView}
        onFork={onForkFromView}
        onShare={onShareFromView}
        onDelete={onDeleteFromView}
      />
    );
  }
  return (
    <HomebrewEditorPanel
      contentType={panel.mode === 'edit' ? panel.item.contentType : panel.type}
      initialData={panel.mode === 'edit' ? panel.item : undefined}
      isOwner={panel.mode === 'edit' ? panel.isOwner : true}
      onSubmit={onFormSubmit}
      isSubmitting={isSubmitting}
      onBack={onBackFromEdit}
    />
  );
}

function HomebrewDashboard() {
  // Active tab is URL-driven (?tab=) so deep links (e.g. the /homebrew/browse
  // redirect) land on the right section; absent param defaults to 'private'.
  const { tab: tabParam, q } = Route.useSearch();
  const activeTab = tabParam ?? 'private';
  // Share dialog opened from the view-panel header (owner-only action)
  const [viewShareOpen, setViewShareOpen] = useState(false);

  // Use consolidated meta-hook for all state
  const {
    user,
    navigate,
    myContent,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    tabCounts,
    starredItems,
    isStarredLoading,
    deletedItems,
    isDeletedLoading,
    sharedEntries,
    isSharedLoading,
    loadMoreRef,
    createMutation,
    updateMutation,
    restoreMutation,
    permanentDeleteMutation,
    emptyRecycleBinMutation,
    isCollectionsLoading,
    visibleCollections,
    setSelectedCollectionId,
    effectiveCollectionId,
    selectedCollection,
    orderedCollectionContent,
    isCollectionContentLoading,
    isCreateCollectionOpen,
    setIsCreateCollectionOpen,
    newCollectionName,
    setNewCollectionName,
    newCollectionDescription,
    setNewCollectionDescription,
    handleCreateCollection,
    isCreatingCollection,
    handleDeleteCollection,
    isDeletingCollection,
    panel,
    handleCreate,
    handleView,
    handleEdit,
    handleFormSubmit,
    handleBackFromEdit,
    closePanel,
    handleDelete,
    handleRestore,
    handlePermanentDelete,
    handleEmptyRecycleBin,
    handleFork,
    pendingAction,
    confirmPendingAction,
    cancelPendingAction,
  } = useHomebrewDashboardState();

  // Tab switches go through the URL (replace — no history spam per click)
  const setActiveTab = (value: string) => {
    navigate({
      to: '/homebrew',
      search: { tab: value },
      replace: true,
    });
  };

  if (!user) {
    return <SignInRequiredCard onSignIn={() => navigate({ to: '/login' })} />;
  }

  // Pre-compute filtered lists to keep JSX clean
  const publicContent = myContent.filter(c => c.visibility === 'public');
  const privateContent = myContent.filter(c => c.visibility === 'private');
  const draftContent = myContent.filter(c => c.visibility === 'draft');
  const linkedContent = myContent.filter(
    c => c.campaignLinks && c.campaignLinks.length > 0
  );

  // Named callbacks for inline handlers
  const handleNavigateToNew = () =>
    navigate({ to: '/homebrew/new', search: { forkFrom: undefined } });

  // IDs of shared items the user can co-author (editor collaborator role)
  const sharedEditorIds = new Set(
    sharedEntries.filter(e => e.role === 'editor').map(e => e.content.id)
  );

  // Editing a shared item: hide owner-only controls (visibility, etc.)
  const handleEditShared = (item: HomebrewContent) =>
    handleEdit(item, item.ownerId === user.id);

  // The item shown in the view panel (drives header actions + share dialog)
  const viewingItem = panel?.mode === 'view' ? panel.item : null;
  const viewingIsOwner = viewingItem?.ownerId === user.id;
  const viewingCanEdit =
    viewingIsOwner ||
    (viewingItem ? sharedEditorIds.has(viewingItem.id) : false);

  const handleEditFromView = () => {
    if (viewingItem) handleEdit(viewingItem, viewingItem.ownerId === user.id);
  };

  const handleForkFromView = viewingItem
    ? () => handleFork(viewingItem)
    : undefined;

  // View-panel header actions (owner-only): share + delete
  const handleShareFromView = viewingIsOwner
    ? () => setViewShareOpen(true)
    : undefined;
  const handleDeleteFromView =
    viewingItem && viewingIsOwner
      ? () => {
          handleDelete(viewingItem);
          closePanel();
        }
      : undefined;

  const handleOpenCreateCollection = () => setIsCreateCollectionOpen(true);

  const contentTabProps = {
    currentUserId: user.id,
    onView: handleView,
    onEdit: handleEdit,
    onDelete: handleDelete,
    onFork: handleFork,
    onCreate: handleCreate,
  };

  return (
    <div className="flex h-full w-full items-start gap-4 px-3 py-4 sm:px-4 lg:px-6">
      <HomebrewSidebarNav
        value={activeTab}
        onValueChange={setActiveTab}
        counts={{
          all: tabCounts.all,
          public: tabCounts.public,
          private: tabCounts.private,
          draft: tabCounts.draft,
          linked: tabCounts.linked,
          shared: sharedEntries.length,
          starred: starredItems.length,
          collections: visibleCollections.length,
          deleted: deletedItems.length,
        }}
      />

      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        <GmPageHeader
          icon={Beaker}
          tone="violet"
          title="My Homebrew"
          description="Create and manage your custom Daggerheart content."
          actions={
            <>
              <DesignPrinciplesDialog />
              <Button
                size="sm"
                className="h-8 gap-1.5"
                onClick={handleNavigateToNew}
              >
                <Plus className="size-3.5" />
                Create New
              </Button>
            </>
          }
        />

        {/* Inline panel swaps out the tabs block (view/edit/create) */}
        {panel ? (
          <div className="mt-3 min-h-0 flex-1 overflow-hidden">
            <DashboardPanel
              panel={panel}
              userId={user.id}
              viewingCanEdit={viewingCanEdit}
              onBackFromView={closePanel}
              onBackFromEdit={handleBackFromEdit}
              onEditFromView={handleEditFromView}
              onForkFromView={handleForkFromView}
              onShareFromView={handleShareFromView}
              onDeleteFromView={handleDeleteFromView}
              onFormSubmit={handleFormSubmit}
              isSubmitting={
                createMutation.isPending || updateMutation.isPending
              }
            />
          </div>
        ) : (
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="mt-3 flex min-h-0 flex-1 flex-col gap-0"
          >
            <HomebrewTabsList
              value={activeTab}
              onValueChange={setActiveTab}
              counts={{
                all: tabCounts.all,
                public: tabCounts.public,
                private: tabCounts.private,
                draft: tabCounts.draft,
                linked: tabCounts.linked,
                shared: sharedEntries.length,
                starred: starredItems.length,
                collections: visibleCollections.length,
                deleted: deletedItems.length,
              }}
            />

            <div className="min-h-0 flex-1 overflow-y-auto py-3">
              <AllContentTab
                items={myContent}
                isLoading={isLoading}
                currentUserId={user.id}
                onView={handleView}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onFork={handleFork}
                onCreate={handleCreate}
                emptyMessage="You haven't created any homebrew content yet. Click 'Create New' to get started!"
              />

              <PublicContentTab
                items={publicContent}
                isLoading={isLoading}
                currentUserId={user.id}
                onView={handleView}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onFork={handleFork}
                onCreate={handleCreate}
                emptyMessage="No public homebrew content. Share your creations with the community!"
              />

              <PrivateContentTab
                items={privateContent}
                isLoading={isLoading}
                currentUserId={user.id}
                onView={handleView}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onFork={handleFork}
                onCreate={handleCreate}
                emptyMessage="No private homebrew content."
              />

              <DraftsContentTab
                items={draftContent}
                isLoading={isLoading}
                currentUserId={user.id}
                onView={handleView}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onFork={handleFork}
                onCreate={handleCreate}
                emptyMessage="No drafts yet. New creations start as drafts until you release them."
              />

              <QuicklistTab
                items={starredItems}
                isLoading={isStarredLoading}
                currentUserId={user.id}
                onView={handleView}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onFork={handleFork}
                onCreate={handleCreate}
                emptyMessage="No items in your quicklist yet."
              />

              <CampaignLinkedTab
                items={linkedContent}
                isLoading={isLoading}
                currentUserId={user.id}
                onView={handleView}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onFork={handleFork}
                onCreate={handleCreate}
                emptyMessage="No homebrew linked to campaigns yet. Link your content from a campaign's homebrew tab!"
              />

              <SharedTab
                entries={sharedEntries}
                isLoading={isSharedLoading}
                currentUserId={user.id}
                onView={handleView}
                onEdit={handleEditShared}
                onFork={handleFork}
              />

              <CollectionsTab
                isLoading={isCollectionsLoading}
                collections={visibleCollections}
                selectedCollectionId={effectiveCollectionId}
                selectedCollection={selectedCollection}
                onSelectCollection={setSelectedCollectionId}
                onDeleteCollection={handleDeleteCollection}
                isDeletingCollection={isDeletingCollection}
                onCreateClick={handleOpenCreateCollection}
                isContentLoading={isCollectionContentLoading}
                orderedContent={orderedCollectionContent}
                currentUserId={user.id}
                contentTabProps={contentTabProps}
              />

              <CommunityTab
                currentUserId={user.id}
                initialSearchQuery={q ?? ''}
                onView={handleView}
                onFork={handleFork}
                onCreate={handleCreate}
              />

              <RecycleBinTab
                items={deletedItems}
                isLoading={isDeletedLoading}
                onRestore={handleRestore}
                onPermanentDelete={handlePermanentDelete}
                onEmptyBin={handleEmptyRecycleBin}
                isRestorePending={restoreMutation.isPending}
                isPermanentDeletePending={permanentDeleteMutation.isPending}
                isEmptyBinPending={emptyRecycleBinMutation.isPending}
              />

              <OfficialContentTab />

              <InfiniteScrollLoader
                loadMoreRef={loadMoreRef}
                isFetchingNextPage={isFetchingNextPage}
                hasNextPage={hasNextPage ?? false}
                hasContent={myContent.length > 0}
              />
            </div>
          </Tabs>
        )}

        <DashboardDialogs
          viewingItem={viewingItem}
          viewShareOpen={viewShareOpen}
          setViewShareOpen={setViewShareOpen}
          isCreateCollectionOpen={isCreateCollectionOpen}
          setIsCreateCollectionOpen={setIsCreateCollectionOpen}
          newCollectionName={newCollectionName}
          setNewCollectionName={setNewCollectionName}
          newCollectionDescription={newCollectionDescription}
          setNewCollectionDescription={setNewCollectionDescription}
          handleCreateCollection={handleCreateCollection}
          isCreatingCollection={isCreatingCollection}
          pendingAction={pendingAction}
          confirmPendingAction={confirmPendingAction}
          cancelPendingAction={cancelPendingAction}
        />
      </div>
    </div>
  );
}

/** Renders an AlertDialog for destructive action confirmation. */
function DestructiveConfirmDialog({
  pendingAction,
  onConfirm,
  onCancel,
}: {
  pendingAction: PendingAction | null;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
}) {
  const { title, description } = getConfirmDialogCopy(pendingAction);

  return (
    <AlertDialog
      open={pendingAction !== null}
      onOpenChange={open => {
        if (!open) onCancel();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onConfirm}>
            Confirm
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function getConfirmDialogCopy(action: PendingAction | null): {
  title: string;
  description: string;
} {
  if (!action) return { title: '', description: '' };

  switch (action.type) {
    case 'delete': {
      const base =
        'This item will be moved to the Recycle Bin. You can restore it later.';
      const notes: string[] = [];
      if (action.item.visibility === 'public') {
        notes.push(
          'It will disappear from Browse. Anyone who split it keeps their own copy.'
        );
      }
      const forkCount = action.item.forkCount ?? 0;
      if (forkCount > 0) {
        notes.push(`Split ${forkCount} time${forkCount === 1 ? '' : 's'}.`);
      }
      return {
        title: `Delete "${action.item.name}"?`,
        description: [base, ...notes].join(' '),
      };
    }
    case 'permanentDelete':
      return {
        title: `Permanently delete "${action.item.name}"?`,
        description:
          'This action cannot be undone. The item will be permanently removed.',
      };
    case 'emptyBin':
      return {
        title: 'Empty Recycle Bin?',
        description: `This will permanently delete all ${action.deletedItemsCount} items in the recycle bin. This action cannot be undone.`,
      };
  }
}
