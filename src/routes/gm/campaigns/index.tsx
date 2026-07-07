// Campaigns list page — thin route shell composing the list submodules.

import {
  createFileRoute,
  type ErrorComponentProps,
  Link,
} from '@tanstack/react-router';
import { FolderOpen, LogIn, Plus } from 'lucide-react';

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
    <div className="relative">
      {/* Decorative gradient header */}
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-64 bg-gradient-to-b from-blue-500/5 via-indigo-500/3 to-transparent" />

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-xl bg-blue-500/10">
              <FolderOpen className="size-6 text-blue-500" />
            </div>
            <div>
              <h1 className="text-xl font-bold sm:text-2xl lg:text-3xl">
                My Campaigns
              </h1>
              <p className="text-muted-foreground text-sm">
                Manage your campaign frames and settings
              </p>
            </div>
          </div>
          <Button asChild disabled={!isAuthenticated} size="lg">
            <Link to="/gm/campaigns/new">
              <Plus className="mr-2 size-5" />
              New Campaign
            </Link>
          </Button>
        </div>

        {!isAuthLoading && !isAuthenticated && (
          <Alert className="mb-6 border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950">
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
        {campaigns.length > 0 && (
          <CampaignSearchBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            complexityFilter={complexityFilter}
            onComplexityFilterChange={setComplexityFilter}
            sortOrder={sortOrder}
            onSortOrderToggle={toggleSortOrder}
          />
        )}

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
      </div>
    </div>
  );
}
