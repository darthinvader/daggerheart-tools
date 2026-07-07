import { Link } from '@tanstack/react-router';
import {
  ExternalLink,
  Library,
  Pause,
  Play,
  Plus,
  Swords,
  Trash2,
} from 'lucide-react';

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
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  BATTLE_STATUS_COLORS,
  BATTLE_STATUS_ICONS,
} from '@/lib/battle-status-config';
import type { BattleState } from '@/lib/schemas/battle';
import { cn } from '@/lib/utils';

import { GmToolCard } from './gm-tool-card';

interface BattleTrackerCardProps {
  campaignId: string;
  battles: BattleState[];
  onDeleteBattle: (battleId: string) => void | Promise<void>;
}

export function BattleTrackerCard({
  campaignId,
  battles,
  onDeleteBattle,
}: BattleTrackerCardProps) {
  const activeBattle = battles.find(
    b => b.status === 'active' || b.status === 'paused'
  );

  return (
    <GmToolCard
      id="battle-tracker"
      title="Battle Tracker"
      hint="Combat encounters linked to this campaign"
      icon={Swords}
      iconClassName="text-rose-500"
      className="md:col-span-2"
    >
      <div className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row">
          <Link
            to="/gm/campaigns/$id/battle"
            params={{ id: campaignId }}
            search={{ new: true }}
            className="block flex-1"
          >
            <Button className="battle-workspace-fight-builder-btn w-full gap-2">
              <Plus className="size-4" />
              New combat encounter
            </Button>
          </Link>
          {activeBattle ? (
            <Link
              to="/gm/campaigns/$id/battle"
              params={{ id: campaignId }}
              search={{ battleId: activeBattle.id }}
              className="block flex-1"
            >
              <Button variant="outline" className="w-full gap-2">
                <Play className="size-4" />
                Resume {activeBattle.name}
              </Button>
            </Link>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-2">
          <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
            Saved encounters ({battles.length})
          </p>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 gap-1 text-xs"
            asChild
          >
            <Link to="/gm/saved-encounters">
              <Library className="size-3.5" />
              All encounters
            </Link>
          </Button>
        </div>

        {battles.length > 0 ? (
          <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
            {battles.map(battle => {
              const isLive =
                battle.status === 'active' || battle.status === 'paused';

              return (
                <div
                  key={battle.id}
                  className={cn(
                    'battle-encounter-row group flex items-center justify-between gap-2 p-2.5',
                    isLive && 'battle-encounter-row--active'
                  )}
                >
                  <Link
                    to="/gm/campaigns/$id/battle"
                    params={{ id: campaignId }}
                    search={{ battleId: battle.id }}
                    className="min-w-0 flex-1"
                  >
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-medium">
                        {battle.name}
                      </p>
                      <Badge
                        variant="outline"
                        className={cn(
                          'shrink-0 gap-0.5 text-[10px] capitalize',
                          BATTLE_STATUS_COLORS[battle.status]
                        )}
                      >
                        {BATTLE_STATUS_ICONS[battle.status]}
                        {battle.status}
                      </Badge>
                    </div>
                    <div className="text-muted-foreground mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0 text-xs">
                      <span>{battle.characters.length} PCs</span>
                      <span aria-hidden>·</span>
                      <span>{battle.adversaries.length} foes</span>
                      {battle.environments.length > 0 ? (
                        <>
                          <span aria-hidden>·</span>
                          <span>{battle.environments.length} env</span>
                        </>
                      ) : null}
                      {battle.currentRound > 1 ? (
                        <>
                          <span aria-hidden>·</span>
                          <span>Round {battle.currentRound}</span>
                        </>
                      ) : null}
                    </div>
                  </Link>
                  <div className="flex shrink-0 items-center gap-1">
                    <Link
                      to="/gm/campaigns/$id/battle"
                      params={{ id: campaignId }}
                      search={{ battleId: battle.id }}
                    >
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="size-7"
                          >
                            {isLive ? (
                              <Pause className="size-3.5" />
                            ) : (
                              <ExternalLink className="size-3.5" />
                            )}
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          {isLive ? 'Resume encounter' : 'Open encounter'}
                        </TooltipContent>
                      </Tooltip>
                    </Link>
                    <AlertDialog>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <AlertDialogTrigger asChild>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="size-7 opacity-0 transition-opacity group-hover:opacity-100"
                            >
                              <Trash2 className="text-destructive size-3.5" />
                            </Button>
                          </AlertDialogTrigger>
                        </TooltipTrigger>
                        <TooltipContent>Delete encounter</TooltipContent>
                      </Tooltip>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete encounter</AlertDialogTitle>
                          <AlertDialogDescription>
                            Delete &ldquo;{battle.name}&rdquo;? This cannot be
                            undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => onDeleteBattle(battle.id)}
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-muted-foreground rounded-xl border border-dashed py-6 text-center text-sm">
            No saved encounters yet. Start combat to track spotlight, fear, and
            HP in one place.
          </p>
        )}
      </div>
    </GmToolCard>
  );
}
