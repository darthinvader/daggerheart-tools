import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import {
  Calendar,
  Clock,
  FolderOpen,
  Play,
  Plus,
  Swords,
  Trash2,
} from 'lucide-react';
import { type KeyboardEvent, useMemo, useState } from 'react';
import { toast } from 'sonner';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  createStandaloneBattle,
  deleteStandaloneBattle,
  listStandaloneBattles,
  type StandaloneBattleSummary,
} from '@/features/campaigns/campaign-storage';
import { listCampaigns } from '@/features/campaigns/campaign-storage';
import { cn } from '@/lib/utils';

export const Route = createFileRoute('/gm/saved-encounters')({
  component: SavedEncountersPage,
});

const STATUS_STYLES: Record<string, string> = {
  planning: 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300',
  active:
    'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300',
  paused:
    'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  completed: 'bg-gray-100 text-gray-800 dark:bg-gray-900/40 dark:text-gray-300',
};

function EncounterLoadingSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-muted h-20 animate-pulse rounded-xl" />
      ))}
    </div>
  );
}

interface StandaloneEncounterItemProps {
  battle: StandaloneBattleSummary;
  onDelete: (id: string) => void;
}

function StandaloneEncounterItem({
  battle,
  onDelete,
}: StandaloneEncounterItemProps) {
  const [now] = useState(() => Date.now());
  const updatedDate = new Date(battle.updatedAt);
  const isRecent = useMemo(
    () => now - updatedDate.getTime() < 24 * 60 * 60 * 1000,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [now, battle.updatedAt]
  );

  return (
    <div className="group hover:bg-muted/50 flex items-center gap-3 rounded-xl border p-3 transition-all hover:shadow-sm">
      <div className="bg-primary/5 flex size-10 shrink-0 items-center justify-center rounded-lg">
        <Swords className="size-5 text-red-500" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate font-semibold">{battle.name}</p>
          {isRecent && (
            <Badge variant="outline" className="h-5 text-[10px]">
              Today
            </Badge>
          )}
        </div>
        <div className="text-muted-foreground mt-0.5 flex items-center gap-2 text-xs">
          <span className="flex items-center gap-1">
            <Clock className="size-3" />
            {updatedDate.toLocaleDateString()}
          </span>
          {/* Character/adversary counts not available on StandaloneBattleSummary */}
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <Button variant="outline" size="sm" asChild className="gap-1.5">
          <Link to="/gm/battle-tracker" search={{ battleId: battle.id }}>
            <Play className="size-3.5" />
            <span className="hidden sm:inline">Open</span>
          </Link>
        </Button>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="text-destructive opacity-0 group-hover:opacity-100"
              aria-label="Delete"
            >
              <Trash2 className="size-4" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Encounter</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete "{battle.name}". This action cannot
                be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={() => onDelete(battle.id)}>
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}

interface CampaignEncounterItemProps {
  battle: {
    id: string;
    name: string;
    status: string;
    campaignId: string;
    campaignName: string;
  };
}

function CampaignEncounterItem({ battle }: CampaignEncounterItemProps) {
  return (
    <div className="group hover:bg-muted/50 flex items-center gap-3 rounded-xl border p-3 transition-all hover:shadow-sm">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue-500/10">
        <FolderOpen className="size-5 text-blue-500" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate font-semibold">{battle.name}</p>
          <Badge
            variant="outline"
            className={cn('h-5 text-[10px]', STATUS_STYLES[battle.status])}
          >
            {battle.status}
          </Badge>
        </div>
        <p className="text-muted-foreground mt-0.5 flex items-center gap-1 text-xs">
          <Calendar className="size-3" />
          {battle.campaignName}
        </p>
      </div>

      <Button variant="outline" size="sm" asChild className="gap-1.5">
        <Link
          to="/gm/campaigns/$id/battle"
          params={{ id: battle.campaignId }}
          search={{ tab: 'gm-tools', battleId: battle.id }}
        >
          <Play className="size-3.5" />
          <span className="hidden sm:inline">Open</span>
        </Link>
      </Button>
    </div>
  );
}

function SavedEncountersPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [newBattleName, setNewBattleName] = useState('');

  // Standalone battles
  const { data: standaloneBattles = [], isLoading: isLoadingStandalone } =
    useQuery({
      queryKey: ['standalone-battles'],
      queryFn: listStandaloneBattles,
    });

  // Campaign battles (for the campaign section)
  const { data: campaigns = [], isLoading: isLoadingCampaigns } = useQuery({
    queryKey: ['campaigns'],
    queryFn: listCampaigns,
  });

  const createBattleMutation = useMutation({
    mutationFn: async (name: string) => {
      return createStandaloneBattle({
        name: name.trim() || 'New Encounter',
        characters: [],
        adversaries: [],
        environments: [],
        spotlight: null,
        spotlightHistory: [],
        spotlightHistoryTimeline: [],
        rollHistory: [],
        currentRound: 1,
        fearPool: 0,
        useMassiveThreshold: false,
        notes: '',
        status: 'planning',
      });
    },
    onSuccess: battle => {
      setNewBattleName('');
      void queryClient.invalidateQueries({ queryKey: ['standalone-battles'] });
      // Navigate to battle tracker with this battle loaded
      void navigate({
        to: '/gm/battle-tracker',
        search: { battleId: battle.id },
      });
    },
    onError: () => {
      toast.error('Failed to create encounter');
    },
  });

  const deleteBattleMutation = useMutation({
    mutationFn: deleteStandaloneBattle,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['standalone-battles'] });
    },
    onError: () => {
      toast.error('Failed to delete encounter');
    },
  });

  const handleCreateBattle = () => {
    if (!createBattleMutation.isPending) {
      createBattleMutation.mutate(newBattleName);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleCreateBattle();
  };

  // Collect all campaign battles for the campaign section
  const campaignBattles = campaigns.flatMap(campaign =>
    (campaign.battles ?? []).map(battle => ({
      ...battle,
      campaignId: campaign.id,
      campaignName: campaign.name,
    }))
  );

  return (
    <div className="container mx-auto px-4 py-6 sm:py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-red-500/10">
            <Swords className="size-6 text-red-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Combat Encounters</h1>
            <p className="text-muted-foreground text-sm">
              Manage your combat encounters for one-off sessions or campaigns
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Standalone Encounters */}
        <Card>
          <CardHeader className="to-background bg-gradient-to-r from-red-500/5">
            <CardTitle className="flex items-center gap-2 text-base">
              <Swords className="size-5 text-red-500" />
              Standalone Encounters
            </CardTitle>
            <CardDescription>
              Combat encounters not linked to any campaign
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Create new encounter */}
            <div className="flex gap-2">
              <Input
                placeholder="New encounter name..."
                value={newBattleName}
                onChange={e => setNewBattleName(e.target.value)}
                onKeyDown={handleKeyDown}
                className="h-10"
              />
              <Button
                onClick={handleCreateBattle}
                disabled={createBattleMutation.isPending}
                className="h-10 gap-1.5"
              >
                <Plus className="size-4" />
                <span className="hidden sm:inline">
                  {createBattleMutation.isPending ? 'Creating...' : 'Create'}
                </span>
              </Button>
            </div>

            {/* List of standalone battles */}
            {isLoadingStandalone ? (
              <EncounterLoadingSkeleton />
            ) : standaloneBattles.length === 0 ? (
              <div className="border-muted-foreground/15 bg-muted/20 flex flex-col items-center rounded-xl border-2 border-dashed py-10 text-center">
                <Swords className="text-muted-foreground mb-3 size-10 opacity-30" />
                <p className="text-muted-foreground text-sm font-medium">
                  No standalone encounters yet
                </p>
                <p className="text-muted-foreground mt-1 text-xs">
                  Create one above to get started
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {standaloneBattles.map(battle => (
                  <StandaloneEncounterItem
                    key={battle.id}
                    battle={battle}
                    onDelete={id => deleteBattleMutation.mutate(id)}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Campaign Encounters */}
        <Card>
          <CardHeader className="to-background bg-gradient-to-r from-blue-500/5">
            <CardTitle className="flex items-center gap-2 text-base">
              <FolderOpen className="size-5 text-blue-500" />
              Campaign Encounters
            </CardTitle>
            <CardDescription>
              Combat encounters linked to your campaigns
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoadingCampaigns ? (
              <EncounterLoadingSkeleton count={2} />
            ) : campaignBattles.length === 0 ? (
              <div className="border-muted-foreground/15 bg-muted/20 flex flex-col items-center rounded-xl border-2 border-dashed py-10 text-center">
                <FolderOpen className="text-muted-foreground mb-3 size-10 opacity-30" />
                <p className="text-muted-foreground text-sm font-medium">
                  No campaign encounters yet
                </p>
                <p className="text-muted-foreground mt-1 text-xs">
                  Create encounters from within a campaign
                </p>
                <Button variant="outline" className="mt-4 gap-1.5" asChild>
                  <Link to="/gm/campaigns">
                    <FolderOpen className="size-4" />
                    View Campaigns
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                {campaignBattles.map(battle => (
                  <CampaignEncounterItem
                    key={`${battle.campaignId}-${battle.id}`}
                    battle={battle}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
