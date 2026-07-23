// Campaigns list page — thin route shell composing the list submodules.

import {
  createFileRoute,
  type ErrorComponentProps,
  Link,
} from '@tanstack/react-router';
import { FolderOpen, LogIn, Plus } from 'lucide-react';

import { GmWorkspacePage } from '@/components/gm/gm-workspace-page';
import { useAuth } from '@/components/providers';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { RouteErrorFallback } from '@/components/ui/route-error-fallback';

import { CampaignGrid } from './-campaigns-list/campaign-grid';
import { CampaignSearchBar } from './-campaigns-list/campaign-search-bar';
import { CampaignsLoadingSkeleton } from './-campaigns-list/campaigns-loading-skeleton';
import { ConfirmDialog } from './-campaigns-list/confirm-dialog';
import { RecycleBinSection } from './-campaigns-list/recycle-bin';
import { useCampaignsListFiltering } from './-campaigns-list/use-campaigns-list-filtering';
import { useCampaignsListState } from './-use-campaigns-list-state';

export const Route = createFileRoute('/gm/campaigns/')({
  component: CampaignsList,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <RouteErrorFallback error={error} />
  ),
});

function CampaignsList() {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();

  const {
    campaigns,
    trashedCampaigns,
    loading,
    deleteTarget,
    setDeleteTarget,
    permanentDeleteTarget,
    setPermanentDeleteTarget,
    showEmptyTrashConfirm,
    setShowEmptyTrashConfirm,
    trashOpen,
    setTrashOpen,
    handleDelete,
    handleRestore,
    handlePermanentDelete,
    handleEmptyTrash,
  } = useCampaignsListState();

  const {
    searchQuery,
    setSearchQuery,
    complexityFilter,
    setComplexityFilter,
    sortOrder,
    toggleSortOrder,
    filteredCampaigns,
    isFiltered,
    clearFilters,
  } = useCampaignsListFiltering(campaigns);

  const clearDeleteTarget = () => setDeleteTarget(null);
  const clearPermanentDeleteTarget = () => setPermanentDeleteTarget(null);

  if (loading) {
    return <CampaignsLoadingSkeleton />;
  }

  return (
    <GmWorkspacePage
      icon={FolderOpen}
      tone="blue"
      title="My campaigns"
      description="Manage campaign frames, chronicle, and party settings."
      contentWidth="full"
      actions={
        <Button asChild disabled={!isAuthenticated} size="sm">
          <Link to="/gm/campaigns/new">
            <Plus className="mr-1.5 size-4" />
            New campaign
          </Link>
        </Button>
      }
    >
      {!isAuthLoading && !isAuthenticated && (
        <Alert className="mb-3 border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950">
          <LogIn className="size-4 text-amber-600 dark:text-amber-400" />
          <AlertTitle className="text-amber-800 dark:text-amber-200">
            Account Required
          </AlertTitle>
          <AlertDescription className="text-amber-700 dark:text-amber-300">
            You need to{' '}
            <Link
              to="/login"
              className="font-medium underline hover:no-underline"
            >
              sign in
            </Link>{' '}
            to create and manage campaigns.
          </AlertDescription>
        </Alert>
      )}

      {/* Search, Filter & Sort Controls */}
      {campaigns.length > 0 ? (
        <>
          <CampaignSearchBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            complexityFilter={complexityFilter}
            onComplexityFilterChange={setComplexityFilter}
            sortOrder={sortOrder}
            onSortOrderToggle={toggleSortOrder}
          />
          {isFiltered ? (
            <p className="text-muted-foreground mb-4 text-sm">
              Showing {filteredCampaigns.length} of {campaigns.length} campaign
              {campaigns.length === 1 ? '' : 's'}
            </p>
          ) : null}
        </>
      ) : null}

      <CampaignGrid
        campaigns={filteredCampaigns}
        onDelete={campaign => setDeleteTarget(campaign)}
        isFiltered={isFiltered}
        onClearFilters={clearFilters}
      />

      <RecycleBinSection
        trashedCampaigns={trashedCampaigns}
        trashOpen={trashOpen}
        onTrashOpenChange={setTrashOpen}
        onEmptyTrash={() => setShowEmptyTrashConfirm(true)}
        onRestore={handleRestore}
        onPermanentDelete={setPermanentDeleteTarget}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={clearDeleteTarget}
        title="Move to Trash"
        description={`Are you sure you want to move "${deleteTarget?.name}" to the recycle bin? You can restore it later.`}
        actionLabel="Move to Trash"
        onAction={handleDelete}
      />

      <ConfirmDialog
        open={!!permanentDeleteTarget}
        onOpenChange={clearPermanentDeleteTarget}
        title="Delete Permanently"
        description={`Are you sure you want to permanently delete "${permanentDeleteTarget?.name}"? This action cannot be undone.`}
        actionLabel="Delete Forever"
        onAction={handlePermanentDelete}
      />

      <ConfirmDialog
        open={showEmptyTrashConfirm}
        onOpenChange={setShowEmptyTrashConfirm}
        title="Empty Recycle Bin"
        description={`Are you sure you want to permanently delete all ${trashedCampaigns.length} campaign(s) in the recycle bin? This action cannot be undone.`}
        actionLabel="Empty Trash"
        onAction={handleEmptyTrash}
      />
    </GmWorkspacePage>
  );
}
