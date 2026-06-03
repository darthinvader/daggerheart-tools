// Campaigns list page with inline campaign card components

import {
  createFileRoute,
  type ErrorComponentProps,
  Link,
} from '@tanstack/react-router';
import {
  ArrowDownAZ,
  ArrowUpAZ,
  ChevronDown,
  Clock,
  FolderOpen,
  LogIn,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
  User,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import { useAuth } from '@/components/providers';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { RouteErrorFallback } from '@/components/ui/route-error-fallback';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { Campaign } from '@/lib/schemas/campaign';
import {
  type TrashedCampaign,
  useCampaignsListState,
} from './-use-campaigns-list-state';

type ComplexityLabel = { label: string; color: string; bar: string };

const COMPLEXITY_LABELS: Record<'1' | '2' | '3' | '4', ComplexityLabel> = {
  '1': {
    label: 'Simple',
    color: 'bg-green-500/15 text-green-600 dark:text-green-400',
    bar: 'bg-green-500',
  },
  '2': {
    label: 'Standard',
    color: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
    bar: 'bg-blue-500',
  },
  '3': {
    label: 'Complex',
    color: 'bg-purple-500/15 text-purple-600 dark:text-purple-400',
    bar: 'bg-purple-500',
  },
  '4': {
    label: 'Epic',
    color: 'bg-red-500/15 text-red-600 dark:text-red-400',
    bar: 'bg-red-500',
  },
};

function getComplexityLabel(
  complexity: '1' | '2' | '3' | '4'
): ComplexityLabel {
  return COMPLEXITY_LABELS[complexity];
}

const STATUS_CONFIG: Record<
  string,
  { label: string; color: string; icon: React.ReactNode }
> = {
  active: {
    label: 'Active',
    color: 'bg-green-500/15 text-green-600 dark:text-green-400',
    icon: <div className="size-1.5 rounded-full bg-green-500" />,
  },
  draft: {
    label: 'Draft',
    color: 'bg-zinc-500/15 text-zinc-500 dark:text-zinc-400',
    icon: <div className="size-1.5 rounded-full bg-zinc-400" />,
  },
  paused: {
    label: 'Paused',
    color: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
    icon: <div className="size-1.5 rounded-full bg-amber-500" />,
  },
  completed: {
    label: 'Completed',
    color: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
    icon: <div className="size-1.5 rounded-full bg-blue-500" />,
  },
};

function formatRelativeTime(dateString: string): string {
  const now = Date.now();
  const then = new Date(dateString).getTime();
  const diffMs = now - then;
  const diffMins = Math.floor(diffMs / 60_000);
  const diffHours = Math.floor(diffMs / 3_600_000);
  const diffDays = Math.floor(diffMs / 86_400_000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 30) return `${diffDays}d ago`;
  return new Date(dateString).toLocaleDateString();
}

function formatDeletedDate(dateStr: string) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString();
}

function getCampaignInitials(name: string): string {
  return name
    .split(' ')
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

interface CampaignCardProps {
  campaign: Campaign;
  onDelete: (campaign: Campaign) => void;
}

function CampaignContentBar({ campaign }: { campaign: Campaign }) {
  const total =
    campaign.sessions.length +
    campaign.npcs.length +
    campaign.locations.length +
    campaign.quests.length;
  if (total === 0) return null;

  const segments = [
    { count: campaign.sessions.length, color: 'bg-blue-400' },
    { count: campaign.npcs.length, color: 'bg-indigo-400' },
    { count: campaign.locations.length, color: 'bg-rose-400' },
    { count: campaign.quests.length, color: 'bg-amber-400' },
  ];

  return (
    <div className="space-y-1">
      <div className="bg-muted flex h-1.5 overflow-hidden rounded-full">
        {segments.map(
          (seg, i) =>
            seg.count > 0 && (
              <div
                key={i}
                className={seg.color}
                style={{ width: `${(seg.count / total) * 100}%` }}
              />
            )
        )}
      </div>
    </div>
  );
}

function CampaignCard({ campaign, onDelete }: CampaignCardProps) {
  const complexity = getComplexityLabel(campaign.frame.complexity);
  const statusCfg = STATUS_CONFIG[campaign.status] ?? STATUS_CONFIG.draft;

  const avatarColors = [
    'bg-blue-500/10 text-blue-600',
    'bg-emerald-500/10 text-emerald-600',
    'bg-violet-500/10 text-violet-600',
    'bg-rose-500/10 text-rose-600',
    'bg-amber-500/10 text-amber-600',
  ];
  const colorIndex = campaign.name.charCodeAt(0) % avatarColors.length;

  return (
    <Card className="group relative cursor-pointer overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      {/* Top accent bar */}
      <div className={`h-1 w-full ${complexity.bar}`} />

      <Link
        to="/gm/campaigns/$id"
        params={{ id: campaign.id }}
        search={{ tab: 'overview' }}
        className="absolute inset-0 z-0"
        aria-label={`Open ${campaign.name}`}
      />
      <CardHeader className="pt-4 pb-2">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className={`flex size-10 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${avatarColors[colorIndex]}`}
            >
              {getCampaignInitials(campaign.name)}
            </div>
            <div className="min-w-0">
              <CardTitle className="truncate text-base">
                {campaign.name}
              </CardTitle>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${complexity.color}`}
                >
                  {complexity.label}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${statusCfg.color}`}
                >
                  {statusCfg.icon}
                  {statusCfg.label}
                </span>
              </div>
            </div>
          </div>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="text-destructive hover:bg-destructive/10 relative z-10 size-8"
                onClick={event => {
                  event.preventDefault();
                  event.stopPropagation();
                  onDelete(campaign);
                }}
              >
                <Trash2 className="size-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Move to trash</TooltipContent>
          </Tooltip>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-muted-foreground line-clamp-2 text-sm leading-relaxed">
          {campaign.frame.pitch || 'No pitch defined'}
        </p>

        <CampaignContentBar campaign={campaign} />

        <div className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          <span className="inline-flex items-center gap-1">
            <User className="size-3" />
            {campaign.players.length}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3" />
            {campaign.sessions.length} sessions
          </span>
          <span className="ml-auto inline-flex items-center gap-1">
            <SlidersHorizontal className="size-3" />
            {formatRelativeTime(campaign.updatedAt)}
          </span>
        </div>

        {campaign.frame.themes.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {campaign.frame.themes.slice(0, 3).map(theme => (
              <span
                key={theme}
                className="bg-secondary rounded-full px-2 py-0.5 text-[10px] font-medium"
              >
                {theme}
              </span>
            ))}
            {campaign.frame.themes.length > 3 && (
              <span className="text-muted-foreground text-[10px]">
                +{campaign.frame.themes.length - 3}
              </span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface CampaignGridProps {
  campaigns: Campaign[];
  onDelete: (campaign: Campaign) => void;
  isFiltered?: boolean;
  onClearFilters?: () => void;
}

function CampaignGrid({
  campaigns,
  onDelete,
  isFiltered,
  onClearFilters,
}: CampaignGridProps) {
  if (campaigns.length === 0) {
    if (isFiltered) {
      return (
        <Card className="border-dashed">
          <CardContent className="py-16">
            <EmptyState
              icon={Search}
              title="No matching campaigns"
              description="Try adjusting your search terms or clearing the filters to see more results."
              action={
                onClearFilters
                  ? {
                      label: 'Clear Filters',
                      onClick: onClearFilters,
                      variant: 'outline',
                    }
                  : undefined
              }
            />
          </CardContent>
        </Card>
      );
    }
    return (
      <Card className="border-dashed">
        <CardContent className="py-16">
          <EmptyState
            icon={FolderOpen}
            title="No campaigns yet"
            description="Your adventure begins with a single campaign. Create one now and start building your world."
            action={{
              label: 'Create Campaign',
              to: '/gm/campaigns/new',
              variant: 'default',
            }}
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {campaigns.map(campaign => (
        <CampaignCard
          key={campaign.id}
          campaign={campaign}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

interface RecycleBinSectionProps {
  trashedCampaigns: TrashedCampaign[];
  trashOpen: boolean;
  onTrashOpenChange: (open: boolean) => void;
  onEmptyTrash: () => void;
  onRestore: (id: string) => void;
  onPermanentDelete: (campaign: TrashedCampaign) => void;
}

function RecycleBinSection({
  trashedCampaigns,
  trashOpen,
  onTrashOpenChange,
  onEmptyTrash,
  onRestore,
  onPermanentDelete,
}: RecycleBinSectionProps) {
  if (trashedCampaigns.length === 0) return null;

  return (
    <Collapsible
      open={trashOpen}
      onOpenChange={onTrashOpenChange}
      className="mt-8"
    >
      <div className="flex items-center justify-between">
        <CollapsibleTrigger asChild>
          <Button variant="ghost" className="text-muted-foreground gap-2">
            <Trash2 className="size-4" />
            Recycle Bin ({trashedCampaigns.length})
            <ChevronDown
              className={`size-4 transition-transform ${trashOpen ? 'rotate-180' : ''}`}
            />
          </Button>
        </CollapsibleTrigger>
        {trashOpen && (
          <Button
            variant="outline"
            size="sm"
            className="text-destructive hover:bg-destructive/10"
            onClick={onEmptyTrash}
          >
            Empty Trash
          </Button>
        )}
      </div>
      <CollapsibleContent className="mt-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {trashedCampaigns.map(campaign => {
            const complexity = getComplexityLabel(campaign.frame.complexity);
            return (
              <Card
                key={campaign.id}
                className="border-dashed opacity-70 transition-opacity hover:opacity-100"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="min-w-0 flex-1">
                      <CardTitle className="truncate text-base">
                        {campaign.name}
                      </CardTitle>
                      <CardDescription className="mt-1">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${complexity.color}`}
                        >
                          {complexity.label}
                        </span>
                        <span className="text-muted-foreground ml-2 text-xs">
                          Deleted {formatDeletedDate(campaign.deletedAt)}
                        </span>
                      </CardDescription>
                    </div>
                    <div className="flex gap-1">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 text-green-600 hover:bg-green-500/10"
                            onClick={() => onRestore(campaign.id)}
                          >
                            <RotateCcw className="size-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Restore campaign</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:bg-destructive/10 size-8"
                            onClick={() => onPermanentDelete(campaign)}
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Delete permanently</TooltipContent>
                      </Tooltip>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground line-clamp-2 text-sm">
                    {campaign.frame.pitch || 'No pitch defined'}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

interface CampaignSearchBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  complexityFilter: string | null;
  onComplexityFilterChange: (value: string | null) => void;
  sortOrder: 'asc' | 'desc';
  onSortOrderToggle: () => void;
}

function CampaignSearchBar({
  searchQuery,
  onSearchChange,
  complexityFilter,
  onComplexityFilterChange,
  sortOrder,
  onSortOrderToggle,
}: CampaignSearchBarProps) {
  const activeFiltersCount = complexityFilter ? 1 : 0;

  return (
    <div className="mb-6 space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            placeholder="Search campaigns by name, pitch, or theme..."
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            className="pl-10"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2 text-xs"
            >
              Clear
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={onSortOrderToggle}
            title={sortOrder === 'asc' ? 'Sort A→Z' : 'Sort Z→A'}
            className="shrink-0"
          >
            {sortOrder === 'asc' ? (
              <ArrowDownAZ className="size-4" />
            ) : (
              <ArrowUpAZ className="size-4" />
            )}
          </Button>
        </div>
      </div>

      {/* Filter chips */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-muted-foreground text-xs font-medium">
          Filter by complexity:
        </span>
        {(['1', '2', '3', '4'] as const).map(level => {
          const { label, color } = getComplexityLabel(level);
          const isActive = complexityFilter === level;
          return (
            <button
              key={level}
              onClick={() => onComplexityFilterChange(isActive ? null : level)}
              className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium transition-all ${
                isActive
                  ? `${color} ring-1 ring-current`
                  : 'bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              }`}
            >
              {isActive && (
                <span className="mr-1.5 inline-block size-1.5 rounded-full bg-current" />
              )}
              {label}
            </button>
          );
        })}
        {activeFiltersCount > 0 && (
          <button
            onClick={() => onComplexityFilterChange(null)}
            className="text-muted-foreground hover:text-foreground text-xs underline underline-offset-2"
          >
            Reset
          </button>
        )}
      </div>
    </div>
  );
}

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
}

function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  actionLabel,
  onAction,
}: ConfirmDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={onAction}
            className="bg-destructive hover:bg-destructive/90 text-white"
          >
            {actionLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function CampaignsLoadingSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 flex items-center gap-3">
        <Skeleton className="size-12 rounded-xl" />
        <div className="space-y-2">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-5 w-56" />
        </div>
      </div>
      <div className="mb-6 space-y-3">
        <Skeleton className="h-10 w-full" />
        <div className="flex gap-2">
          <Skeleton className="h-7 w-16 rounded-full" />
          <Skeleton className="h-7 w-20 rounded-full" />
          <Skeleton className="h-7 w-20 rounded-full" />
          <Skeleton className="h-7 w-16 rounded-full" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map(i => (
          <div key={i} className="overflow-hidden rounded-xl border">
            <Skeleton className="h-1 w-full" />
            <div className="p-4">
              <div className="flex items-start gap-3">
                <Skeleton className="size-10 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-3/4" />
                  <div className="flex gap-2">
                    <Skeleton className="h-4 w-14 rounded-full" />
                    <Skeleton className="h-4 w-14 rounded-full" />
                  </div>
                </div>
              </div>
              <Skeleton className="mt-4 h-4 w-full" />
              <Skeleton className="mt-2 h-4 w-5/6" />
              <div className="mt-4 flex gap-3">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-3 w-16" />
                <Skeleton className="ml-auto h-3 w-20" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export const Route = createFileRoute('/gm/campaigns/')({
  component: CampaignsList,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <RouteErrorFallback error={error} />
  ),
});

function CampaignsList() {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();

  // Use extracted hook for state management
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

  const [searchQuery, setSearchQuery] = useState('');
  const [complexityFilter, setComplexityFilter] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const filteredCampaigns = useMemo(() => {
    let result = campaigns;

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        c =>
          c.name.toLowerCase().includes(query) ||
          c.frame.pitch.toLowerCase().includes(query) ||
          c.frame.themes.some(t => t.toLowerCase().includes(query))
      );
    }

    if (complexityFilter) {
      result = result.filter(c => c.frame.complexity === complexityFilter);
    }

    result = [...result].sort((a, b) => {
      const cmp = a.name.localeCompare(b.name);
      return sortOrder === 'asc' ? cmp : -cmp;
    });

    return result;
  }, [campaigns, searchQuery, complexityFilter, sortOrder]);

  const toggleSortOrder = () =>
    setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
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
          isFiltered={!!searchQuery.trim() || !!complexityFilter}
          onClearFilters={() => {
            setSearchQuery('');
            setComplexityFilter(null);
          }}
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
