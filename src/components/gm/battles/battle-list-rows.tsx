import { Link } from '@tanstack/react-router';
import {
  Calendar,
  Clock,
  FolderOpen,
  Play,
  Swords,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';

import { GmEmptyState, GmListRow } from '@/components/gm/gm-surface';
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
import type { StandaloneBattleSummary } from '@/features/campaigns/campaign-storage';
import { BATTLE_STATUS_COLORS } from '@/lib/battle-status-config';
import { cn } from '@/lib/utils';

export function BattleListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-muted h-[4.25rem] animate-pulse rounded-xl"
        />
      ))}
    </div>
  );
}

export function BattlesEmptyState({
  filter,
}: {
  filter: 'all' | 'standalone' | 'campaign' | 'live';
}) {
  if (filter === 'live') {
    return (
      <GmEmptyState
        icon={Swords}
        title="No live battles"
        description="Start or resume a battle to track Fear, spotlight, and adversaries in real time."
      />
    );
  }

  if (filter === 'campaign') {
    return (
      <GmEmptyState
        icon={FolderOpen}
        title="No campaign battles"
        description="Create battles from a campaign's GM tools tab, or start a standalone battle and link it later."
        action={
          <Button asChild variant="outline" size="sm">
            <Link to="/gm/campaigns">
              <FolderOpen className="mr-2 size-4" />
              View campaigns
            </Link>
          </Button>
        }
      />
    );
  }

  if (filter === 'standalone') {
    return (
      <GmEmptyState
        icon={Swords}
        title="No standalone battles"
        description="Name a battle below and open the tracker — add adversaries from the SRD or your homebrew."
      />
    );
  }

  return (
    <GmEmptyState
      icon={Swords}
      title="No battles yet"
      description="Create your first battle — standalone for one-shots, or tied to a campaign for your chronicle."
    />
  );
}

export function StandaloneBattleRow({
  battle,
  onDelete,
}: {
  battle: StandaloneBattleSummary;
  onDelete: (id: string) => void;
}) {
  const updatedDate = new Date(battle.updatedAt);
  const [now] = useState(() => Date.now());
  const isRecent = now - updatedDate.getTime() < 86_400_000;

  return (
    <GmListRow
      stripeTone="rose"
      icon={Swords}
      title={battle.name}
      subtitle={
        <span className="inline-flex items-center gap-1">
          <Clock className="size-3" />
          Updated {updatedDate.toLocaleDateString()}
          <span className="text-muted-foreground/70">· Standalone</span>
        </span>
      }
      meta={
        isRecent ? (
          <Badge variant="outline" className="h-5 text-[10px]">
            Today
          </Badge>
        ) : null
      }
      trailing={
        <>
          <Button variant="outline" size="sm" asChild className="h-8 gap-1">
            <Link to="/gm/battles" search={{ battleId: battle.id }}>
              <Play className="size-3.5" />
              <span className="hidden sm:inline">Open</span>
            </Link>
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="text-destructive size-8 opacity-70 group-hover:opacity-100"
                aria-label={`Delete ${battle.name}`}
              >
                <Trash2 className="size-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete battle</AlertDialogTitle>
                <AlertDialogDescription>
                  Permanently delete &ldquo;{battle.name}&rdquo;? This cannot be
                  undone.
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
        </>
      }
    />
  );
}

export function CampaignBattleRow({
  battle,
}: {
  battle: {
    id: string;
    name: string;
    status: string;
    campaignId: string;
    campaignName: string;
    updatedAt?: string;
  };
}) {
  const isLive = battle.status === 'active' || battle.status === 'paused';

  return (
    <GmListRow
      stripeTone="blue"
      icon={FolderOpen}
      title={battle.name}
      subtitle={
        <span className="inline-flex items-center gap-1">
          <Calendar className="size-3" />
          {battle.campaignName}
        </span>
      }
      meta={
        <Badge
          variant="outline"
          className={cn('h-5 text-[10px]', BATTLE_STATUS_COLORS[battle.status])}
        >
          {battle.status}
        </Badge>
      }
      trailing={
        <Button variant="outline" size="sm" asChild className="h-8 gap-1">
          <Link
            to="/gm/campaigns/$id/battle"
            params={{ id: battle.campaignId }}
            search={{ tab: 'gm-tools', battleId: battle.id }}
          >
            <Play className="size-3.5" />
            <span className="hidden sm:inline">Open</span>
          </Link>
        </Button>
      }
      className={isLive ? 'ring-primary/30 ring-1' : undefined}
    />
  );
}
